"use client";

import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { ClientAddorEditIssueSchema } from "@/lib/validators/clientsSchema";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import { Pencil, History } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { IssueAddOrEditForm } from "@/components/mods/form-mods";
import { IssueOutput } from "@/lib/definitions/types/issuesType";
import { useEditIssueMutation } from "@/hooks/use-issues";
import { ListHistory } from "./history";
import { Modal } from "@/components/mods/dialog-mods";

export function EditIssueMenu({ issue }: { issue: IssueOutput }) {
  const queryClient = useQueryClient();
  const router = useRouter();

  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);

  const issueForm = useForm<ClientAddorEditIssueSchema>({
    resolver: zodResolver(ClientAddorEditIssueSchema),
    defaultValues: {
      title: issue.title,
      description: issue.description,
      priority: issue.priority,
      status: issue.status,
    },
  });

  const editIssueMutation = useEditIssueMutation({
    issue,
    queryClient,
    router,
    setOpen: setIsEditDialogOpen,
  });

  function onSubmit(values: ClientAddorEditIssueSchema) {
    editIssueMutation.mutate(values);
  }

  useEffect(() => {
    issueForm.reset({
      title: issue.title,
      description: issue.description,
      priority: issue.priority,
      status: issue.status,
    });
  }, [issue, issueForm]);

  return (
    <>
      <Tooltip>
        <TooltipTrigger asChild>
          <Pencil
            onClick={() => setIsEditDialogOpen(true)}
            className="cursor-pointer inline align-baseline"
          />
        </TooltipTrigger>
        <TooltipContent>
          <span>Edit</span>
        </TooltipContent>
      </Tooltip>

      <IssueAddOrEditForm
        form={issueForm}
        isLoading={editIssueMutation.isPending}
        onSubmit={onSubmit}
        open={isEditDialogOpen}
        setOpen={setIsEditDialogOpen}
        isAddForm={false}
      ></IssueAddOrEditForm>
    </>
  );
}

export function ViewIssueHistoriesMenu({ issue }: { issue: IssueOutput }) {
  const [isIssueHistory, setIsIssueHistory] = useState(false);

  return (
    <>
      <Tooltip>
        <TooltipTrigger asChild>
          <History
            onClick={() => setIsIssueHistory(true)}
            className="cursor-pointer inline align-baseline"
          />
        </TooltipTrigger>
        <TooltipContent>
          <span>History</span>
        </TooltipContent>
      </Tooltip>

      <Modal
        isOpen={isIssueHistory}
        setIsOpen={setIsIssueHistory}
        title="History"
      >
        <ListHistory issueId={issue.id}></ListHistory>
      </Modal>
    </>
  );
}
