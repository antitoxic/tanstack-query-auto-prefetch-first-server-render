import { createFileRoute } from '@tanstack/react-router';
import { Suspense, use } from 'react';
import { useQuery } from '@tanstack/react-query';

export const Route = createFileRoute('/')({
  component: Index,
});



const waitFor4SecAndResolve = () => {
  return new Promise<string>((resolve) => {
    console.log('starts 4 sec');
    setTimeout(() => {
      resolve('4 sec');
      console.log('resolves 4 sec');
    }, 4000);
  });
};

function Index() {
  return <div>
    Index
    <Suspense fallback={<div>Loading...</div>}>
      <SuspendedComponent />
    </Suspense>
    </div>;
}

const SuspendedComponent = () => {
  const {
    data: data1,
    promise: promise1,
    isFetching: isFetching1,
  } = useQuery({
    queryKey: ['q1'],
    staleTime: Infinity,
    enabled: true,
    queryFn: waitFor4SecAndResolve,
  });
  use(promise1);
  const {
    data: data2,
    promise: promise2,
    isFetching: isFetching2,
  } = useQuery({
    queryKey: ['q2'],
    staleTime: Infinity,
    // works, query starts immediately:
    // enabled: true,
    // doesn't work, component is not rerendered after pormise1 is resolved:
    enabled: Boolean(data1),
    queryFn: waitFor4SecAndResolve,
  });

  use(promise2);

  return (
    <div>
      <div>
        <p>isFetching1: {isFetching1 ? 'true' : 'false'}</p>
      </div>
      <p>data1: {data1}</p>
      <div>
        <p>isFetching2: {isFetching2 ? 'true' : 'false'}</p>
      </div>
      <p>data2: {data2}</p>
    </div>
  );
};