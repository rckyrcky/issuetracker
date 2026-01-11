import { CommentOutputPagination } from "@/lib/definitions/types/commentsType";
import { successToast, errorToast, customFetch } from "@/lib/utils/clientUtils";
import { ClientAddCommentSchema } from "@/lib/validators/clientsSchema";
import {
  keepPreviousData,
  QueryClient,
  useMutation,
  useQuery,
} from "@tanstack/react-query";
import { AppRouterInstance } from "next/dist/shared/lib/app-router-context.shared-runtime";

import { UseFormReturn } from "react-hook-form";
import { issuesQueryKey } from "./use-issues";

export function useCommentQuery(
  issueId: number,
  page: number,
  orderByDate?: "asc" | "desc"
) {
  return useQuery({
    queryKey: issuesQueryKey.comments(issueId, page, orderByDate),
    queryFn: async () => {
      let url = `/api/projects/issues/${issueId}/comments?page=${page}`;

      if (orderByDate) {
        url += `&orderByDate=${orderByDate}`;
      }

      const { result } = await customFetch<CommentOutputPagination>({
        url: url,
        method: "get",
      });

      if (result.status !== "success") {
        throw new Error(result.message);
      }

      return result.data;
    },
    placeholderData: keepPreviousData,
    staleTime: 1000 * 60 * 1,
    gcTime: 1000 * 60 * 2,
    refetchOnWindowFocus: false,
    retry: 1,
  });
}

export function useAddCommentMutation({
  issueId,
  queryClient,
  form,
  router,
  setOpen,
}: {
  issueId: number;
  queryClient: QueryClient;
  form: UseFormReturn<ClientAddCommentSchema>;
  router: AppRouterInstance;
  setOpen: (value: boolean) => void;
}) {
  return useMutation({
    mutationFn: async (values: ClientAddCommentSchema) => {
      const { result } = await customFetch({
        url: `/api/projects/issues/${issueId}/comments`,
        method: "post",
        values: values,
      });

      if (result.status !== "success") {
        throw new Error(result.message);
      }

      return result;
    },
    onSuccess: async (data) => {
      form.reset();
      setOpen(false);
      successToast(data.message);
      router.refresh();
      await queryClient.invalidateQueries({
        queryKey: issuesQueryKey.index,
        exact: false,
      });
    },
    onError: (error) => {
      setOpen(false);
      form.reset();
      errorToast(error.message);
    },
  });
}

export function useDeleteCommentMutation({
  queryClient,
  setOpen,
}: {
  queryClient: QueryClient;
  setOpen: (value: boolean) => void;
}) {
  return useMutation({
    mutationFn: async (commentId: number | null) => {
      const { result } = await customFetch({
        url: `/api/projects/issues/comments/${commentId}`,
        method: "delete",
      });

      if (result.status !== "success") {
        throw new Error(result.message);
      }

      return result;
    },
    onSuccess: async (data) => {
      setOpen(false);
      successToast(data.message);
      await queryClient.invalidateQueries({
        queryKey: issuesQueryKey.index,
        exact: false,
      });
    },
    onError: (error) => {
      setOpen(false);
      errorToast(error.message);
    },
  });
}
