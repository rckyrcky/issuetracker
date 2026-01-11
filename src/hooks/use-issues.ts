import {
  IssueOutput,
  IssueOutputPagination,
  IssuePriorityType,
  IssueStatusType,
} from "@/lib/definitions/types/issuesType";
import { ProjectOutput } from "@/lib/definitions/types/projectsType";
import { customFetch, errorToast, successToast } from "@/lib/utils/clientUtils";
import { ClientAddorEditIssueSchema } from "@/lib/validators/clientsSchema";
import {
  keepPreviousData,
  QueryClient,
  useMutation,
  useQuery,
} from "@tanstack/react-query";
import { AppRouterInstance } from "next/dist/shared/lib/app-router-context.shared-runtime";
import { UseFormReturn } from "react-hook-form";
import { projectsQueryKey } from "./use-projects";

export const issuesQueryKey = {
  index: ["issues"],
  histories: (issueId: number) => ["issues", { issueId }, "history"],
  comments: (issueId: number, page: number, orderByDate?: "asc" | "desc") => [
    "issues",
    { issueId },
    "comments",
    { page },
    { orderByDate },
  ],
};

export function useIssueQuery({
  projectId,
  page,
  status,
  priority,
}: {
  projectId: number;
  page: number;
  status?: IssueStatusType;
  priority?: IssuePriorityType;
}) {
  return useQuery({
    queryKey: projectsQueryKey.issues(projectId, page, status, priority),
    queryFn: async () => {
      let url = `/api/projects/${projectId}/issues?page=${page}`;

      if (status) {
        url += `&status=${status}`;
      }

      if (priority) {
        url += `&priority=${priority}`;
      }

      const { result } = await customFetch<IssueOutputPagination>({
        url,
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

export function useAddIssueMutation({
  project,
  queryClient,
  setOpen,
  form,
}: {
  project: ProjectOutput;
  queryClient: QueryClient;
  setOpen: (value: boolean) => void;
  form: UseFormReturn<ClientAddorEditIssueSchema>;
}) {
  return useMutation({
    mutationFn: async (values: ClientAddorEditIssueSchema) => {
      const { result } = await customFetch({
        url: `/api/projects/${project.id}/issues`,
        method: "post",
        values: values,
      });

      if (result.status !== "success") {
        throw new Error(result.message);
      }
      return result;
    },

    onSuccess: async (data) => {
      setOpen(false);
      successToast(data.message);
      form.reset();
      await queryClient.invalidateQueries({
        queryKey: projectsQueryKey.index(),
        exact: false,
      });
    },
    onError: (error) => {
      setOpen(false);
      errorToast(error.message);
    },
  });
}

export function useEditIssueMutation({
  issue,
  router,
  queryClient,
  setOpen,
}: {
  issue: IssueOutput;
  router: AppRouterInstance;
  queryClient: QueryClient;
  setOpen: (value: boolean) => void;
}) {
  return useMutation({
    mutationFn: async (values: ClientAddorEditIssueSchema) => {
      const { result } = await customFetch({
        url: `/api/projects/issues/${issue.id}`,
        method: "patch",
        values: values,
      });

      if (result.status !== "success") {
        throw new Error(result.message);
      }
      return result;
    },
    onSuccess: async (data) => {
      setOpen(false);
      successToast(data.message);
      router.refresh();
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: projectsQueryKey.index(),
          exact: false,
        }),
        queryClient.invalidateQueries({
          queryKey: issuesQueryKey.histories(issue.id),
        }),
      ]);
    },
    onError: (error) => {
      setOpen(false);
      errorToast(error.message);
    },
  });
}
