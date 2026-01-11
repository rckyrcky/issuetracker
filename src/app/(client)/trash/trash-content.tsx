"use client";

import { LoadMoreButton } from "@/components/mods/button-mods";
import { ErrorCard } from "@/components/mods/cards/card-clients";
import { EmptyCard, ProjectCard } from "@/components/mods/cards/card-server";
import { CustomDialog } from "@/components/mods/dialog-mods";
import { ListDeletedProjectSkeleton } from "@/components/mods/skeleton-mods";
import {
  useDeletedProjectQuery,
  useRestoreProjectMutation,
} from "@/hooks/use-projects";
import { ProjectCursorOutput } from "@/lib/definitions/types/projectsType";
import { InfiniteData, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";

export default function TrashContent() {
  const {
    isPending,
    isError,
    data,
    error,
    hasNextPage,
    isFetching,
    isFetchingNextPage,
    fetchNextPage,
  } = useDeletedProjectQuery();

  if (isPending) {
    return <ListDeletedProjectSkeleton></ListDeletedProjectSkeleton>;
  }

  if (isError) {
    return <ErrorCard message={error.message}></ErrorCard>;
  }

  if (data.pages[0]?.data.length === 0) {
    return <EmptyCard variant="trash"></EmptyCard>;
  }

  return (
    <>
      <ListDeletedProject data={data}></ListDeletedProject>
      <LoadMoreButton
        hasNextPage={hasNextPage}
        isFetching={isFetching}
        isFetchingNextPage={isFetchingNextPage}
        onClick={fetchNextPage}
      ></LoadMoreButton>
    </>
  );
}

function ListDeletedProject({
  data,
}: {
  data: InfiniteData<ProjectCursorOutput | undefined, unknown> | undefined;
}) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [isRestoreDialogOpen, setIsRestoreDialogOpen] = useState(false);

  const idToRestore = useRef<number>(null);

  const mutationRestore = useRestoreProjectMutation({
    idToRestore,
    queryClient,
    router,
    setOpen: setIsRestoreDialogOpen,
  });

  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {data!.pages.map((d) =>
          d?.data.map((p) => (
            <ProjectCard
              key={p.id}
              cardType="restore"
              name={p.name}
              onClick={() => {
                setIsRestoreDialogOpen(true);
                idToRestore.current = p.id;
              }}
            ></ProjectCard>
          ))
        )}
      </div>
      <CustomDialog
        dialogType="confirm"
        isOpen={isRestoreDialogOpen}
        setIsOpen={(open) => {
          setIsRestoreDialogOpen(open);
          if (!open) {
            idToRestore.current = null;
          }
        }}
        isLoading={mutationRestore.isPending}
        onConfirm={() => mutationRestore.mutate(idToRestore.current)}
        onConfirmLabel="Restore"
        dialogTitle="Restore project"
        dialogDescription="This will restore your project."
      ></CustomDialog>
    </>
  );
}
