"use client";

import { FloatingButton } from "@/components/mods/button-mods";
import { CommentForm } from "@/components/mods/form-mods";
import { useAddCommentMutation } from "@/hooks/use-comments";
import { IssueOutput } from "@/lib/definitions/types/issuesType";
import { ClientAddCommentSchema } from "@/lib/validators/clientsSchema";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import { MessageSquarePlus } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";

export function IssueFloatingMenu({ issue }: { issue: IssueOutput }) {
  const queryClient = useQueryClient();
  const router = useRouter();
  const commentForm = useForm({
    resolver: zodResolver(ClientAddCommentSchema),
    defaultValues: {
      content: "",
    },
  });

  const [IsAddCommentDialogOpen, setIsAddCommentDialogOpen] = useState(false);
  const addCommentMutation = useAddCommentMutation({
    form: commentForm,
    issueId: issue.id,
    queryClient,
    router,
    setOpen: setIsAddCommentDialogOpen,
  });

  async function onSubmitAddComment(values: ClientAddCommentSchema) {
    addCommentMutation.mutate(values);
  }

  return (
    <>
      <FloatingButton
        onClick={() => setIsAddCommentDialogOpen(true)}
        Icon={MessageSquarePlus}
      ></FloatingButton>
      <CommentForm
        form={commentForm}
        isLoading={addCommentMutation.isPending}
        onSubmit={onSubmitAddComment}
        open={IsAddCommentDialogOpen}
        setOpen={setIsAddCommentDialogOpen}
      ></CommentForm>
    </>
  );
}
