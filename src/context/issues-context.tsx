"use client";

import { useFilter } from "@/hooks/use-filters";
import { useIssueQuery } from "@/hooks/use-issues";
import { usePagination } from "@/hooks/use-paginations";
import {
  IssuePriorityType,
  IssueStatusType,
} from "@/lib/definitions/types/issuesType";
import { createContext, useContext, useEffect, useMemo } from "react";

type IssuesFilter = {
  status?: IssueStatusType;
  priority?: IssuePriorityType;
};

type IssuesContextType = {
  pagination: Omit<ReturnType<typeof usePagination>, "setTotalPages">;
  filters: ReturnType<typeof useFilter<IssuesFilter>>;
  query: ReturnType<typeof useIssueQuery>;
};

const IssuesContext = createContext<IssuesContextType | null>(null);

export function IssuesContextProvider({
  projectId,
  children,
}: {
  projectId: number;
  children: React.ReactNode;
}) {
  const { setTotalPages, ...pagination } = usePagination(0);
  const filters = useFilter<IssuesFilter>();

  const query = useIssueQuery({
    projectId,
    page: pagination.currentPage,
    status: filters.filter?.status,
    priority: filters.filter?.priority,
  });

  useEffect(() => {
    if (query.data?.pagination.totalPages) {
      setTotalPages(query.data.pagination.totalPages);
    }
  }, [query.data?.pagination.totalPages, setTotalPages]);

  const values = useMemo(
    () => ({
      pagination,
      filters,
      query,
    }),
    [pagination, filters, query]
  );

  return <IssuesContext value={values}>{children}</IssuesContext>;
}

export function useIssuesContext() {
  const context = useContext(IssuesContext);
  if (!context) {
    throw new Error(
      "useIssuesContext must be used within a IssuesContextProvider"
    );
  }
  return context;
}
