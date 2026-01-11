"use client";

import { ErrorCard } from "@/components/mods/cards/card-clients";
import { useQueryClient } from "@tanstack/react-query";
import { CustomDialog } from "@/components/mods/dialog-mods";
import { useRef, useState } from "react";
import { useDeleteCommentMutation } from "@/hooks/use-comments";
import { ListCommentSkeleton } from "@/components/mods/skeleton-mods";
import { PaginationBar } from "@/components/mods/pagination-mods";
import FilterBar, { FilterConfig } from "@/components/mods/filter-bar";
import { useCommentsContext } from "@/context/comments-context";
import { MessagesSquare } from "lucide-react";
import { CommentOutput } from "@/lib/definitions/types/commentsType";
import { CurrentUserInfo } from "@/lib/definitions/types/usersType";
import { CommentCard, EmptyCard } from "@/components/mods/cards/card-server";

const filters: FilterConfig[] = [
  {
    title: "Sort by date",
    query: "orderByDate",
    options: ["ascending", "descending"],
    filterBadgeLabel: "sort",
  },
];

function CommentsPagination() {
  const { pagination, query } = useCommentsContext();
  const { data } = query;

  return (
    <PaginationBar
      totalPages={data!.pagination.totalPages}
      hasMorePage={data!.pagination.hasMorePage}
      page={pagination.currentPage}
      onPreviousPage={pagination.onPreviousPage}
      onLeftEllipsis={pagination.onLeftEllipsis}
      onRightEllipsis={pagination.onRightEllipsis}
      onPageChange={pagination.onPageChange}
      onNextPage={pagination.onNextPage}
    ></PaginationBar>
  );
}

function CommentsFilter() {
  const { filters: f, pagination } = useCommentsContext();
  const {
    filter,
    isFilterPopoverOpen,
    setFilter,
    setIsFilterPopoverOpen,
    setTemporaryFilter,
    temporaryFilter,
  } = f;

  return (
    <FilterBar
      triggerTitle="Sort"
      temporaryFilter={temporaryFilter}
      setTemporaryFilter={setTemporaryFilter}
      filter={filter}
      setFilter={setFilter}
      isFilterPopoverOpen={isFilterPopoverOpen}
      setIsFilterPopoverOpen={setIsFilterPopoverOpen}
      setCurrentPage={pagination.setCurrentPage}
      filters={filters}
    ></FilterBar>
  );
}

export function Comments() {
  const { query, currentUser } = useCommentsContext();
  const { isPending, isError, data, error } = query;

  if (isPending) {
    return <ListCommentSkeleton length={10}></ListCommentSkeleton>;
  }

  if (isError) {
    return <ErrorCard message={error.message}></ErrorCard>;
  }

  return (
    <div className="grid grid-cols-1 gap-4">
      <div className="mt-8 flex gap-2 items-center">
        <MessagesSquare />
        <h3 className="text-lg font-semibold">
          Comments{" "}
          {data?.pagination.total === 0 ? "" : `(${data?.pagination.total})`}
        </h3>
      </div>
      {data?.data.length === 0 ? (
        <EmptyCard variant="comments" />
      ) : (
        <>
          <CommentsPagination></CommentsPagination>
          <CommentsFilter></CommentsFilter>

          <ListComments
            currentUser={currentUser}
            data={data!.data}
          ></ListComments>

          <CommentsPagination></CommentsPagination>
        </>
      )}
    </div>
  );
}

function ListComments({
  data,
  currentUser,
}: {
  data: CommentOutput[];
  currentUser: CurrentUserInfo;
}) {
  const queryClient = useQueryClient();
  const idToDelete = useRef<number>(null);

  const [isDeleteCommentDialogOpen, setIsDeleteCommentDialogOpen] =
    useState(false);

  const deleteCommentMutation = useDeleteCommentMutation({
    queryClient,
    setOpen: setIsDeleteCommentDialogOpen,
  });

  return (
    <>
      <div>
        {data.map((c) => (
          <CommentCard
            key={c.id}
            comment={c}
            currentUserId={currentUser.id}
            onDelete={() => {
              setIsDeleteCommentDialogOpen(true);
              idToDelete.current = c.id;
            }}
          />
        ))}
      </div>
      <CustomDialog
        dialogType="delete"
        isOpen={isDeleteCommentDialogOpen}
        setIsOpen={(open) => {
          setIsDeleteCommentDialogOpen(open);
          if (!open) {
            idToDelete.current = null;
          }
        }}
        isLoading={deleteCommentMutation.isPending}
        onDelete={() => deleteCommentMutation.mutate(idToDelete.current)}
        dialogTitle="Delete comment"
        dialogDescription="This will delete your comment."
      ></CustomDialog>
    </>
  );
}
