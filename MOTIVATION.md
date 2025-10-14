Why our team is trying to enforce policiy within the company to forbid using `useSuspenseQuery` and `useSuspenseQueries`:

1. developers can put `useSuspendQuery` inside custom hooks like `useUserProfile`. When a specific page wants to use two such custom hooks, aka both `useUserProfile` and `useProducts`, while inside of both of the hooks there is a `useSuspendQuery`, this automatically creates a sequential, aka waterfall fetching, even if the queries don't depend on each other. We want to solve that by always using `useQuery` + `experimental_prefetchInRender` instead of `useSuspendQuery` and then the custom hooks should return a promise themselves that the developer of each page can compose how and when to suspense. For example they an decide suspense in parallel `useProducts` & `useUserProfile`. 

2. `useSuspendQuery` provides `refetch` but calling refetch **does not trigger** the `<Suspense/>` boundary so even if we had a fallback handle the initial loading, now we need another internal loading inside of the component.  We want to solve that by having the promise from `useQuery` passed to `use` which will trigger again the Suspense.

3. We also want to be able to have dependant queries and wrap them in custom hooks. These custom hooks should be able to return a single promise that returms specific value. So that consumers of that hook can control composition for when to suspend and get the data. **HOWEVER** this doesn't seem to work. Here's an example: https://github.com/antitoxic/tanstack-query-auto-prefetch-first-server-render/blob/2282224ff7b5a4412a57856b2a63783626efa4b1/src/routes/index.tsx#L19-L45

4. We see `useSuspendQueries` and `useSuspendQueries` as unnecessery API surface since we can achieve the same by having `useQuery` and now built-in `use` from react itself. So we want to minimize different ways of doing the same thing.

The problem is showcased here: https://github.com/antitoxic/tanstack-query-auto-prefetch-first-server-render/blob/2282224ff7b5a4412a57856b2a63783626efa4b1/src/routes/index.tsx#L19-L45

Fetching on initial render on the server works because of this patch here: https://github.com/antitoxic/tanstack-query-auto-prefetch-first-server-render/blob/main/patches/%40tanstack__react-query.patch, which is included in the same repo (*will be automatically applied by pnpm during installation*): 

The only workaround gor dependent queries inside of a custom hook that needs to export a single promise seems very hacky, and it is to create a custom `thenable`, which is a `Proxy` that will run `use()` for each dependent promise BEFORE its `then` is called. Example:

```ts
  const dependantQueryPromise = useMemo(() => {
    let __isInitialized = false;
    return new Proxy(
      {
        then: (onfulfilled, onrejected) => {
          return promise2
            .then((data) => {
              onfulfilled(data);
            })
            .catch(onrejected)
            .finally(() => {
              __isInitialized = false;
            });
        },
      },
      {
        get(target, prop, receiver) {
          /**
           * We take advatange of the fact react check `typeof` for `.then`
           *
           * @see https://github.com/facebook/react/blob/83ea655a0ba1de44c933368cd7f56c8f0418f07f/packages/react-reconciler/src/ReactFiberHooks.js#L1154
           */
          if (prop === 'then') {
            if (!__isInitialized) {
              [
                /**
                 * There's a weird point where isFetching is true but the promise is resolved so suspense is not triggered
                 */
                isFetching1 && !isLoading1 ? new Promise(() => {}) : promise1,
                isFetching2 && !isLoading2 ? new Promise(() => {}) : promise2,
              ].forEach((promise) => {
                use(promise);
              });
            }
            __isInitialized = true;
          }
          return Reflect.get(target, prop, receiver);
        },
      },
    );
  }, [isFetching1, isFetching2, isLoading1, isLoading2, promise1, promise2]);