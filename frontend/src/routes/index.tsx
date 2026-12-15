import { createBrowserRouter } from 'react-router'
import { RouterProvider } from 'react-router/dom';
import { useQueryClient, QueryClient } from '@tanstack/react-query'
import type { ActionFunction, LoaderFunction } from 'react-router';
import { ErrorFallback } from '../components/errors/ErrorFallback';
import { Suspense, useEffect, useMemo, useState } from 'react';
import FullpageLoader from '../components/loaders/FullpageLoader';


type LazyModule = {
  default: React.ComponentType;
  clientLoader?: (queryClient: QueryClient) => LoaderFunction;
  clientAction?: (queryClient: QueryClient) => ActionFunction;
  [key: string]: any;
};

const convert = (queryClient: QueryClient) => (m: LazyModule) => {
  const { clientLoader, clientAction, default: Component, ...rest } = m;
  return {
    ...rest,
    loader: clientLoader?.(queryClient),
    action: clientAction?.(queryClient),
    Component,
  };
};

export const createAppRouter = (queryClient: QueryClient) =>
  createBrowserRouter(
    [
      {
        errorElement: <ErrorFallback />,
        children: [
          {
            // element: <LayoutWrapper />,
            errorElement: <ErrorFallback />,
            // loader: prefetchStatupData,
            children: [
              {
                path: "/",
                lazy: () => import('../features/home/HomePage').then(convert(queryClient)),
                errorElement: <ErrorFallback />,
              },
              {
                path: "/chat",
                lazy: () => import('../features/chat/ChatPage').then(convert(queryClient)),
                errorElement: <ErrorFallback />,
              },
              // {
              //   path: "/profile",
              //   lazy: () => import('./features/profile/ProfilePage').then(convert(queryClient)),
              //   errorElement: <ErrorFallback />,
              // },
              
            ],
          },
        ],
      },
    ],
    { basename: import.meta.env.BASE_PATH }
  );



export const AppRouter = () => {
  const queryClient = useQueryClient();

  const router = useMemo(() => createAppRouter(queryClient), [queryClient]);
  const [showInitLoader, setShowInitLoader] = useState(!router.state.initialized);
  /**
   * Subscribe to router state changes to manage initial loading screen
   * This ensures the loader is shown until the router is fully initialized
   */
  useEffect(() => {
    return router.subscribe((state) => {
      setShowInitLoader(!state.initialized);
    });
  }, [router]);

  return (
    <>
     <Suspense fallback={<FullpageLoader />}>
      {showInitLoader && (
        <div className="fixed inset-0 z-50 bg-bg-surface">
          <FullpageLoader />
        </div>
      )}
      <RouterProvider router={router} />
    </Suspense>
    </>
  );
};