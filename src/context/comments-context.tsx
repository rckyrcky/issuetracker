"use client";

import { useCommentQuery } from "@/hooks/use-comments";
import { useFilter } from "@/hooks/use-filters";
import { usePagination } from "@/hooks/use-paginations";
import { CurrentUserInfo } from "@/lib/definitions/types/usersType";
import { createContext, useContext, useEffect, useMemo } from "react";

type OrderByDate = {
  orderByDate?: "asc" | "desc";
};

type CommentContextType = {
  pagination: Omit<ReturnType<typeof usePagination>, "setTotalPages">;
  filters: ReturnType<typeof useFilter<OrderByDate>>;
  query: ReturnType<typeof useCommentQuery>;
  issueId: number;
  currentUser: CurrentUserInfo;
};

const CommentsContext = createContext<CommentContextType | null>(null);

export function CommentsContextProvider({
  issueId,
  currentUser,
  children,
}: {
  issueId: number;
  currentUser: CurrentUserInfo;
  children: React.ReactNode;
}) {
  const { setTotalPages, ...pagination } = usePagination(0);

  const filters = useFilter<OrderByDate>();

  const query = useCommentQuery(
    issueId,
    pagination.currentPage,
    filters.filter?.orderByDate
  );

  useEffect(() => {
    if (query.data?.pagination.totalPages) {
      setTotalPages(query.data.pagination.totalPages);
    }
  }, [query.data?.pagination.totalPages, setTotalPages]);

  const value = useMemo(
    () => ({
      pagination,
      filters,
      query,
      issueId,
      currentUser,
    }),
    [pagination, filters, query, issueId, currentUser]
  );

  return <CommentsContext value={value}>{children}</CommentsContext>;
}

export function useCommentsContext() {
  const context = useContext(CommentsContext);
  if (!context) {
    throw new Error(
      "useCommentsContext must be used within a CommentsContextProvider"
    );
  }
  return context;
}
