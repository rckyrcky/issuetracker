"use client";

import { FloatingButton } from "@/components/mods/button-mods";
import { IssueAddOrEditForm } from "@/components/mods/form-mods";
import { useAddIssueMutation } from "@/hooks/use-issues";
import { ProjectOutput } from "@/lib/definitions/types/projectsType";
import { ClientAddorEditIssueSchema } from "@/lib/validators/clientsSchema";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useForm } from "react-hook-form";

export function ProjectFloatingMenu({ project }: { project: ProjectOutput }) {
  const queryClient = useQueryClient();

  const [isAddIssueDialogOpen, setIsAddIssueDialogOpen] = useState(false);

  const issueForm = useForm<ClientAddorEditIssueSchema>({
    resolver: zodResolver(ClientAddorEditIssueSchema),
    defaultValues: {
      description: "",
      priority: "low",
      status: "open",
      title: "",
    },
  });

  const addIssueMutation = useAddIssueMutation({
    form: issueForm,
    project,
    queryClient,
    setOpen: setIsAddIssueDialogOpen,
  });

  function onSubmitAddIssue(values: ClientAddorEditIssueSchema) {
    addIssueMutation.mutate(values);
  }
  return (
    <>
      <FloatingButton
        onClick={() => setIsAddIssueDialogOpen(true)}
      ></FloatingButton>

      <IssueAddOrEditForm
        form={issueForm}
        isLoading={addIssueMutation.isPending}
        onSubmit={onSubmitAddIssue}
        open={isAddIssueDialogOpen}
        setOpen={setIsAddIssueDialogOpen}
        isAddForm={true}
      ></IssueAddOrEditForm>
    </>
  );
}
