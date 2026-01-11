import { successToast, errorToast, customFetch } from "@/lib/utils/clientUtils";
import { ClientAddorDeleteCollaborationSchema } from "@/lib/validators/clientsSchema";
import { useMutation } from "@tanstack/react-query";
import { AppRouterInstance } from "next/dist/shared/lib/app-router-context.shared-runtime";
import { UseFormReturn } from "react-hook-form";

export function useAddColaboratorMutation({
  projectId,
  form,
  router,
  setOpen,
}: {
  projectId: number;

  form: UseFormReturn<ClientAddorDeleteCollaborationSchema>;
  router: AppRouterInstance;
  setOpen: (value: boolean) => void;
}) {
  return useMutation({
    mutationFn: async (values: ClientAddorDeleteCollaborationSchema) => {
      const { result } = await customFetch({
        url: `/api/projects/${projectId}/collaborations`,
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
    },
    onError: (error) => {
      setOpen(false);
      form.reset();
      errorToast(error.message);
    },
  });
}

export function useDeleteCollaboratorMutation({
  setOpen,
  projectId,
  router,
}: {
  projectId: number;
  setOpen: (value: boolean) => void;
  router: AppRouterInstance;
}) {
  return useMutation({
    mutationFn: async (values: ClientAddorDeleteCollaborationSchema) => {
      const { result } = await customFetch({
        url: `/api/projects/${projectId}/collaborations`,
        method: "delete",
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
    },
    onError: (error) => {
      setOpen(false);
      errorToast(error.message);
    },
  });
}
