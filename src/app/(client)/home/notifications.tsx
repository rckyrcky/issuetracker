"use client";
import {
  ErrorCard,
  NotificationCard,
} from "@/components/mods/cards/card-clients";
import { EmptyCard } from "@/components/mods/cards/card-server";
import { ListNotificationPreviewSkeleton } from "@/components/mods/skeleton-mods";
import {
  useNotificationQuery,
  useUnreadNotificationQuery,
} from "@/hooks/use-notifications";
import { Bell } from "lucide-react";
import Link from "next/link";

export function NotificationIcon() {
  const { data, isLoading } = useUnreadNotificationQuery();
  return (
    <div className="relative cursor-pointer h-fit">
      <Bell className="cursor-pointer size-6 text-black" />
      {!isLoading && data?.unread !== 0 && (
        <div className="flex items-center justify-center text-[0.65rem] bg-black text-white rounded-full size-6 absolute -top-2.5 -right-2.5">
          <span>{data && data.unread > 99 ? "99+" : data?.unread}</span>
        </div>
      )}
    </div>
  );
}

export function ListNotificationPreview() {
  const { isPending, isError, data, error } = useNotificationQuery();

  if (isPending) {
    return (
      <ListNotificationPreviewSkeleton
        length={3}
      ></ListNotificationPreviewSkeleton>
    );
  }

  if (isError) {
    return <ErrorCard message={error.message}></ErrorCard>;
  }

  if (data.pages[0]?.data.length === 0) {
    return (
      <>
        <EmptyCard variant="notifications"></EmptyCard>
        <Link
          className="text-sm text-center hover:underline block"
          href="/notifications"
        >
          See all notifications
        </Link>
      </>
    );
  }

  return (
    <>
      <div className="flex flex-col mb-3.5 gap-2.5">
        {data.pages[0]?.data.slice(0, 3).map((n, i) => (
          <NotificationCard
            page={0}
            indexInPage={i}
            key={n.id}
            notification={n}
            isMiniPreview={true}
          ></NotificationCard>
        ))}
      </div>
      <Link
        className="text-sm text-center hover:underline block"
        href="/notifications"
      >
        See all notifications
      </Link>
    </>
  );
}
