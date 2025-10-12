import { createFileRoute } from '@tanstack/react-router';
import { Suspense, use } from 'react';
import { useQuery } from '@tanstack/react-query';

export const Route = createFileRoute('/')({
  component: Index,
});

function Index() {
  return <div>
    Index
    <Suspense fallback={<div>Loading...</div>}>
      <SuspendedComponent />
    </Suspense>
    </div>;
}

const SuspendedComponent = () => {
  const { promise: promise1, data: data1 } = useQuery({
    queryKey: ['q1'],
    staleTime: Infinity,
    enabled: true,
    queryFn: () =>
      new Promise((resolve) => {
        setTimeout(() => {
          resolve('q1 result');
        }, 1000);
      }),
  });

  const { promise: promise2 } = useQuery({
    queryKey: ['q2', data1],
    staleTime: Infinity,
    enabled: Boolean(data1),
    queryFn: () =>
      new Promise((resolve) => {
        setTimeout(() => {
          resolve('q2 result + ' + data1!);
        }, 1000);
      }),
  });

  // THERE IS NO WAY to await "promise2" in use(...) — "promise2" being the second promise of dependant useQuery
  use(promise2); // does not work since `use` block rerenders which means the second query never gets enabled
  use(data1 ? promise2 : promise1); // causes hydration issue and duplicate request of the second query on both server & client

  return (
    <div>
      Loaded
    </div>
  );
};