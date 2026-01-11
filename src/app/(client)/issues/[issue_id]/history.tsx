"use client";
import { LoadMoreButton } from "@/components/mods/button-mods";
import { ErrorCard } from "@/components/mods/cards/card-clients";
import { EmptyCard } from "@/components/mods/cards/card-server";
import { ListHistorySkeleton } from "@/components/mods/skeleton-mods";
import {
  Item,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "@/components/ui/item";
import { useIssueHistories } from "@/hooks/use-issue-histories";
import { formatDate } from "@/lib/utils/clientUtils";
import { ArrowRightLeft } from "lucide-react";
import { HistoryDescription } from "./server-components";

export function ListHistory({ issueId }: { issueId: number }) {
  const {
    isPending,
    isError,
    data,
    error,
    isFetching,
    isFetchingNextPage,
    hasNextPage,
    fetchNextPage,
  } = useIssueHistories(issueId);

  if (isPending) {
    return <ListHistorySkeleton length={4}></ListHistorySkeleton>;
  }

  if (isError) {
    return <ErrorCard message={error.message}></ErrorCard>;
  }

  if (data.pages[0]?.data.length === 0) {
    return <EmptyCard variant="issue-histories"></EmptyCard>;
  }

  return (
    <>
      <div className="flex w-full max-w-lg flex-col gap-6 mb-7">
        {data.pages.map((p) =>
          p?.data.map((h) => (
            <Item key={h.id} variant="default" className="p-0">
              <ItemMedia variant="icon">
                <ArrowRightLeft />
              </ItemMedia>
              <ItemContent>
                <ItemTitle className="font-normal">
                  <HistoryDescription
                    name={h.name}
                    old_value={h.old_value}
                    new_value={h.new_value}
                    type={h.type}
                  ></HistoryDescription>
                </ItemTitle>
                <ItemDescription className="text-xs">
                  {formatDate(h.created_at, true)}
                </ItemDescription>
              </ItemContent>
            </Item>
          ))
        )}
      </div>
      <LoadMoreButton
        hasNextPage={hasNextPage}
        isFetching={isFetching}
        isFetchingNextPage={isFetchingNextPage}
        onClick={fetchNextPage}
      ></LoadMoreButton>
    </>
  );
}
