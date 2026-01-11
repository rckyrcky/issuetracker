"use client";

import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { ProjectOutput } from "@/lib/definitions/types/projectsType";
import {
  ClientAddorDeleteCollaborationSchema,
  ClientAddOrEditProjectSchema,
} from "@/lib/validators/clientsSchema";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import { Pencil, UserRoundPlus, UsersRound } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import {
  CollaboratorForm,
  ProjectAddOrEditForm,
} from "@/components/mods/form-mods";
import {
  useDeleteProjectMutation,
  useEditProjectMutation,
} from "@/hooks/use-projects";
import { CustomDialog, Modal } from "@/components/mods/dialog-mods";
import {
  useAddColaboratorMutation,
  useDeleteCollaboratorMutation,
} from "@/hooks/use-collaborators";
import { ListCollaborator } from "./collaborators";

export function EditProjectMenu({ project }: { project: ProjectOutput }) {
  const router = useRouter();
  const queryClient = useQueryClient();

  const [isEditProjectDialogOpen, setIsEditProjectDialogOpen] = useState(false);
  const [isDeleteProjectDialogOpen, setIsDeleteProjectDialogOpen] =
    useState(false);

  const projectForm = useForm({
    resolver: zodResolver(ClientAddOrEditProjectSchema),
    defaultValues: {
      name: project.name ?? "",
    },
  });

  const editProjectMutation = useEditProjectMutation({
    project,
    queryClient,
    router,
    setOpen: setIsEditProjectDialogOpen,
    form: projectForm,
  });

  const deleteProjectMutation = useDeleteProjectMutation({
    project,
    queryClient,
    router,
    setOpen: setIsDeleteProjectDialogOpen,
  });

  function onSubmitEditProject(values: ClientAddOrEditProjectSchema) {
    editProjectMutation.mutate(values);
  }

  useEffect(() => {
    projectForm.reset({ name: project.name ?? "" });
  }, [project, projectForm]);

  return (
    <>
      <Tooltip>
        <TooltipTrigger asChild>
          <Pencil
            onClick={() => setIsEditProjectDialogOpen(true)}
            className="cursor-pointer"
          />
        </TooltipTrigger>
        <TooltipContent>
          <span>Edit project</span>
        </TooltipContent>
      </Tooltip>

      <ProjectAddOrEditForm
        isAddForm={false}
        form={projectForm}
        isLoading={editProjectMutation.isPending}
        onSubmit={onSubmitEditProject}
        open={isEditProjectDialogOpen}
        setOpen={setIsEditProjectDialogOpen}
        onDelete={() => setIsDeleteProjectDialogOpen(true)}
      ></ProjectAddOrEditForm>

      <CustomDialog
        dialogType="delete"
        isOpen={isDeleteProjectDialogOpen}
        setIsOpen={setIsDeleteProjectDialogOpen}
        isLoading={deleteProjectMutation.isPending}
        onDelete={() => deleteProjectMutation.mutate()}
        dialogTitle="Delete project"
        dialogDescription="This will delete your projects."
      ></CustomDialog>
    </>
  );
}

export function EditCollaboratorMenu({ project }: { project: ProjectOutput }) {
  const router = useRouter();
  const emailToDelete = useRef<string>(null);

  const [isAddCollaboratorDialogOpen, setIsAddCollaboratorDialogOpen] =
    useState(false);
  const [isDeleteCollaboratorDialogOpen, setIsDeleteCollaboratorDialogOpen] =
    useState(false);

  const collaboratorForm = useForm({
    resolver: zodResolver(ClientAddorDeleteCollaborationSchema),
    defaultValues: {
      email: "",
    },
  });

  const addCollaboratorMutation = useAddColaboratorMutation({
    form: collaboratorForm,
    projectId: project.id,
    router,
    setOpen: setIsAddCollaboratorDialogOpen,
  });

  const deleteCollaboratorMutation = useDeleteCollaboratorMutation({
    projectId: project.id,
    setOpen: setIsDeleteCollaboratorDialogOpen,
    router,
  });

  function onSubmitAddCollaborator(
    values: ClientAddorDeleteCollaborationSchema
  ) {
    addCollaboratorMutation.mutate(values);
  }

  return (
    <>
      <Tooltip>
        <TooltipTrigger asChild>
          <UserRoundPlus
            onClick={() => setIsAddCollaboratorDialogOpen(true)}
            className="cursor-pointer"
          />
        </TooltipTrigger>
        <TooltipContent>
          <span>Add collaborators</span>
        </TooltipContent>
      </Tooltip>

      <CollaboratorForm
        form={collaboratorForm}
        isLoading={addCollaboratorMutation.isPending}
        onSubmit={onSubmitAddCollaborator}
        open={isAddCollaboratorDialogOpen}
        setOpen={setIsAddCollaboratorDialogOpen}
        collaborator={project.collaborator}
        onDelete={() => {
          setIsAddCollaboratorDialogOpen(false);
          setIsDeleteCollaboratorDialogOpen(true);
        }}
        emailToDelete={emailToDelete}
      ></CollaboratorForm>

      <CustomDialog
        dialogType="delete"
        isOpen={isDeleteCollaboratorDialogOpen}
        setIsOpen={(open) => {
          setIsDeleteCollaboratorDialogOpen(open);
          if (!open) {
            emailToDelete.current = null;
          }
        }}
        isLoading={deleteCollaboratorMutation.isPending}
        onDelete={() =>
          deleteCollaboratorMutation.mutate({
            email: emailToDelete.current ?? "",
          })
        }
        dialogTitle="Delete collaborator"
        dialogDescription="This will delete your collaborator."
      ></CustomDialog>
    </>
  );
}

export function ViewCollaboratorMenu({ project }: { project: ProjectOutput }) {
  const [isListCollaboratorOpen, setIsListCollaboratorOpen] = useState(false);

  return (
    <>
      <Tooltip>
        <TooltipTrigger asChild>
          <UsersRound
            onClick={() => setIsListCollaboratorOpen(true)}
            className="cursor-pointer"
          />
        </TooltipTrigger>
        <TooltipContent>
          <span>Collaborators</span>
        </TooltipContent>
      </Tooltip>

      <Modal
        isOpen={isListCollaboratorOpen}
        setIsOpen={setIsListCollaboratorOpen}
        title={`Collaborators (${
          project.collaborator?.length === 0 ? "" : project.collaborator?.length
        })`}
      >
        <ListCollaborator
          collaborators={project.collaborator!}
        ></ListCollaborator>
      </Modal>
    </>
  );
}
