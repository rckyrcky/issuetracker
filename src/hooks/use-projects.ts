import { CollaborationProjectPaginationOutput } from "@/lib/definitions/types/collaborationsType";
import {
  IssuePriorityType,
  IssueStatusType,
} from "@/lib/definitions/types/issuesType";
import {
  ProjectCursorOutput,
  ProjectOutput,
  ProjectPaginationOutput,
} from "@/lib/definitions/types/projectsType";
import { customFetch, errorToast, successToast } from "@/lib/utils/clientUtils";
import { ClientAddOrEditProjectSchema } from "@/lib/validators/clientsSchema";
import {
  QueryClient,
  useInfiniteQuery,
  useMutation,
} from "@tanstack/react-query";
import { AppRouterInstance } from "next/dist/shared/lib/app-router-context.shared-runtime";
import { RefObject } from "react";
import { UseFormReturn } from "react-hook-form";

export const projectsQueryKey = {
  index: (search?: string) => ["projects", { search }],
  softDeletedProjects: ["projects", "restore"],
  collaborationProjects: ["projects", "collaborations"],
  issues: (
    projectId: number,
    page: number,
    status?: IssueStatusType,
    priority?: IssuePriorityType
  ) => [
    "projects",
    { projectId },
    "issues",
    { page },
    { status },
    { priority },
  ],
};

export function useProjectQuery(search?: string) {
  return useInfiniteQuery<ProjectPaginationOutput>({
    queryKey: projectsQueryKey.index(search),
    queryFn: async ({ pageParam }) => {
      let url = `/api/projects?page=${pageParam}`;

      if (search) {
        url += `&search=${encodeURIComponent(search)}`;
      }

      const { result } = await customFetch<ProjectPaginationOutput>({
        url: url,
        method: "get",
      });

      if (result.status !== "success") {
        throw new Error(result.message);
      }

      return result.data!;
    },
    initialPageParam: 1,
    getNextPageParam: (lastPage) => lastPage.pagination.nextPage,
    staleTime: 1000 * 60 * 1,
    gcTime: 1000 * 60 * 2,
    refetchOnWindowFocus: false,
    retry: 1,
  });
}

export function useCollaborationProjectQuery() {
  return useInfiniteQuery<CollaborationProjectPaginationOutput>({
    queryKey: projectsQueryKey.collaborationProjects,
    queryFn: async ({ pageParam }) => {
      const { result } =
        await customFetch<CollaborationProjectPaginationOutput>({
          url: `/api/projects/collaborations?page=${pageParam}`,
          method: "get",
        });

      if (result.status !== "success") {
        throw new Error(result.message);
      }

      return result.data!;
    },
    initialPageParam: 1,
    getNextPageParam: (lastPage) => lastPage.pagination.nextPage,
    staleTime: 1000 * 60 * 1,
    gcTime: 1000 * 60 * 2,
    refetchOnWindowFocus: false,
    retry: 1,
  });
}

export function useDeletedProjectQuery() {
  return useInfiniteQuery({
    queryKey: projectsQueryKey.softDeletedProjects,
    queryFn: async ({ pageParam }) => {
      let url = "/api/projects/restore";

      if (pageParam !== undefined) {
        url += `?cursor=${pageParam}`;
      }

      const { result } = await customFetch<ProjectCursorOutput>({
        url: url,
        method: "get",
      });

      if (result.status !== "success") {
        throw new Error(result.message);
      }

      return result.data;
    },
    initialPageParam: undefined as number | undefined,
    getNextPageParam: (lastPage) => lastPage?.pagination.nextCursor,
    staleTime: 1000 * 60 * 1,
    gcTime: 1000 * 60 * 2,
    refetchOnWindowFocus: false,
    retry: 1,
  });
}

export function useAddProjectMutation({
  queryClient,
  setOpen,
  form,
}: {
  queryClient: QueryClient;
  setOpen: (value: boolean) => void;
  form: UseFormReturn<ClientAddOrEditProjectSchema>;
}) {
  return useMutation({
    mutationFn: async (values: ClientAddOrEditProjectSchema) => {
      const { result } = await customFetch({
        url: "/api/projects",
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

export function useEditProjectMutation({
  project,
  router,
  queryClient,
  setOpen,
  form,
}: {
  project: ProjectOutput;
  router: AppRouterInstance;
  queryClient: QueryClient;
  setOpen: (value: boolean) => void;
  form: UseFormReturn<ClientAddOrEditProjectSchema>;
}) {
  return useMutation({
    mutationFn: async (values: ClientAddOrEditProjectSchema) => {
      const { result } = await customFetch({
        url: `/api/projects/${project.id}`,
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
      await queryClient.invalidateQueries({
        queryKey: projectsQueryKey.index(),
        exact: false,
      });
    },
    onError: (error) => {
      setOpen(false);
      errorToast(error.message);
      form.reset();
    },
  });
}

export function useDeleteProjectMutation({
  project,
  router,
  queryClient,
  setOpen,
}: {
  project: ProjectOutput;
  router: AppRouterInstance;
  queryClient: QueryClient;
  setOpen: (value: boolean) => void;
}) {
  return useMutation({
    mutationFn: async () => {
      const { result } = await customFetch({
        url: `/api/projects/${project.id}`,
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
      router.replace("/home");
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

export function useRestoreProjectMutation({
  router,
  queryClient,
  setOpen,
  idToRestore,
}: {
  router: AppRouterInstance;
  queryClient: QueryClient;
  setOpen: (value: boolean) => void;
  idToRestore: RefObject<number | null>;
}) {
  return useMutation({
    mutationFn: async (projectId: number | null) => {
      const { result } = await customFetch({
        url: `/api/projects/${projectId}/restore`,
        method: "patch",
      });

      if (result.status !== "success") {
        throw new Error(result.message);
      }

      return result;
    },
    onSuccess: async (data) => {
      idToRestore.current = null;
      setOpen(false);
      successToast(data.message);
      router.refresh();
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
