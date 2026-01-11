"use client";

import { FloatingButton } from "@/components/mods/button-mods";
import { ProjectAddOrEditForm } from "@/components/mods/form-mods";
import { useAddProjectMutation } from "@/hooks/use-projects";
import { ClientAddOrEditProjectSchema } from "@/lib/validators/clientsSchema";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useForm } from "react-hook-form";

export function HomeFloatingMenu() {
  const queryClient = useQueryClient();

  const [isAddProjectDialogOpen, setIsAddProjectDialogOpen] = useState(false);

  const projectForm = useForm<ClientAddOrEditProjectSchema>({
    resolver: zodResolver(ClientAddOrEditProjectSchema),
    defaultValues: {
      name: "",
    },
  });

  const addProjectMutation = useAddProjectMutation({
    form: projectForm,
    queryClient,
    setOpen: setIsAddProjectDialogOpen,
  });

  function onSubmitAddProject(values: ClientAddOrEditProjectSchema) {
    addProjectMutation.mutate(values);
  }

  return (
    <>
      <FloatingButton
        onClick={() => setIsAddProjectDialogOpen(true)}
      ></FloatingButton>
      <ProjectAddOrEditForm
        form={projectForm}
        isAddForm={true}
        open={isAddProjectDialogOpen}
        setOpen={setIsAddProjectDialogOpen}
        isLoading={addProjectMutation.isPending}
        onSubmit={onSubmitAddProject}
      ></ProjectAddOrEditForm>
    </>
  );
}
