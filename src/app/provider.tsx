"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";

const queryClient = new QueryClient();

export function QueryProvider({
  children,
  appStatus,
}: {
  children: React.ReactNode;
  appStatus: string;
}) {
  return (
    <QueryClientProvider client={queryClient}>
      {children}
      {appStatus === "local" && <ReactQueryDevtools />}
    </QueryClientProvider>
  );
}
