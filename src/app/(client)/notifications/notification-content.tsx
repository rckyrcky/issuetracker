"use client";

import { LoadMoreButton } from "@/components/mods/button-mods";
import {

  ErrorCard,
  NotificationCard,
} from "@/components/mods/cards/card-clients";
import { EmptyCard } from "@/components/mods/cards/card-server";
import { ListNotificationSkeleton } from "@/components/mods/skeleton-mods";
import { useNotificationQuery } from "@/hooks/use-notifications";

export default function NotificationContent() {
  const {
    isPending,
    isError,
    error,
    data,
    hasNextPage,
    isFetching,
    isFetchingNextPage,
    fetchNextPage,
  } = useNotificationQuery();

  if (isPending) {
    return <ListNotificationSkeleton></ListNotificationSkeleton>;
  }

  if (isError) {
    return <ErrorCard message={error.message}></ErrorCard>;
  }

  if (data.pages[0]?.data.length === 0) {
    return <EmptyCard variant="notifications"></EmptyCard>;
  }

  return (
    <>
      <div className="flex flex-col gap-2.5 mb-7">
        {data.pages.map((d, i) =>
          d?.data.map((n, j) => (
            <NotificationCard
              page={i}
              indexInPage={j}
              key={n.id}
              notification={n}
            ></NotificationCard>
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
