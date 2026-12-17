"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createApiClient, createTokenSource, retryDelay, shouldRetry, type ApiClient } from "@/lib/api/client";

/**
 * State choices:
 * - Server state (artworks, valuations) lives in TanStack Query: caching, dedupe, retries, pagination.
 * - The API client is a stable, app-wide dependency that rarely changes, so it goes in React Context.
 * - The watchlist is client state that many components read and update, so it lives in a Zustand
 *   store (see lib/store/watchlist.ts): components subscribe to slices and avoid provider re-renders.
 */
const ApiContext = createContext<ApiClient | null>(null);

export function useApi() {
  const api = useContext(ApiContext);
  if (!api) throw new Error("useApi must be used inside <Providers>");
  return api;
}

export function Providers({ children }: { children: ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 30_000,
            gcTime: 5 * 60_000,
            retry: shouldRetry,
            retryDelay,
            refetchOnWindowFocus: false,
          },
        },
      }),
  );
  const [api] = useState(() => createApiClient(createTokenSource()));

  return (
    <QueryClientProvider client={queryClient}>
      <ApiContext.Provider value={api}>{children}</ApiContext.Provider>
    </QueryClientProvider>
  );
}
