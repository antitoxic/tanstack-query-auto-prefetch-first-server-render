import { QueryClient } from '@tanstack/react-query';
import { createRouter } from '@tanstack/react-router';
import { setupRouterSsrQueryIntegration } from '@tanstack/react-router-ssr-query';


import { DefaultCatchBoundary } from './components/errors/DefaultCatchBoundary';
import { NotFound } from './components/errors/NotFound';
import { routeTree } from './routeTree.gen';


export function getRouter() {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        experimental_prefetchInRender: true,
      },
    },
  });

  const router = createRouter({
    routeTree,
    // don't init 18n with real value to simplify example repo
    context: { queryClient, i18next: { dummy: 'yes'} },
    defaultPreload: 'intent',
    defaultErrorComponent: DefaultCatchBoundary,
    defaultNotFoundComponent: () => <NotFound />,
    scrollRestoration: true,
  });

  setupRouterSsrQueryIntegration({
    router,
    queryClient,
  });

  return router;
}
