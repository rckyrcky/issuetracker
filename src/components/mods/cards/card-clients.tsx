"use client";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import {
  ItemMedia,
  ItemContent,
  ItemTitle,
  ItemDescription,
  Item,
} from "@/components/ui/item";
import { useEditNotificationMutation } from "@/hooks/use-notifications";
import { NotificationOutput } from "@/lib/definitions/types/notificationsType";
import {
  redirectNotificationLink,
  getAvatarFallback,
  formatDate,
} from "@/lib/utils/clientUtils";
import { Ban, RefreshCcwIcon } from "lucide-react";
import { useRouter } from "next/navigation";

export function ErrorCard({
  message = "Something went wrong",
}: {
  message?: string;
}) {
  const router = useRouter();
  return (
    <Empty>
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <Ban size={80} className="" />
        </EmptyMedia>
        <EmptyTitle>Oopss!</EmptyTitle>
        <EmptyDescription>{message}</EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button
          type="button"
          onClick={() => router.refresh()}
          variant="outline"
          size="sm"
          className="w-fit self-center"
        >
          <RefreshCcwIcon />
          Refresh
        </Button>
      </EmptyContent>
    </Empty>
  );
}

export function NotificationCard({
  notification,
  isMiniPreview = false,
  page,
  indexInPage,
}: {
  notification: NotificationOutput;
  isMiniPreview?: boolean;
  page: number;
  indexInPage: number;
}) {
  const router = useRouter();
  const editNotificationMutation = useEditNotificationMutation();

  return (
    <Item
      variant="default"
      className={`cursor-pointer ${isMiniPreview ? "p-2.5" : "p-4"} ${
        !notification.is_read && "bg-gray-100"
      }`}
      onClick={() => {
        router.push(
          redirectNotificationLink(
            notification.entity_type,
            notification.entity_id
          )
        );
        editNotificationMutation.mutate({
          notificationId: notification.id,
          page,
          indexInPage,
        });
      }}
    >
      <ItemMedia>
        {!notification.is_read && (
          <span className="size-2 bg-gray-700 rounded-full block mr-1"></span>
        )}
        <Avatar className="size-8 shrink-0">
          <AvatarFallback
            className={`text-white text-base ${
              notification.is_read ? "bg-gray-500" : "bg-black"
            }`}
          >
            {getAvatarFallback(notification.name)}
          </AvatarFallback>
        </Avatar>
      </ItemMedia>
      <ItemContent className="">
        <ItemTitle
          className={`font-normal ${notification.is_read && "text-gray-500"}`}
        >
          <p>
            <span className="font-semibold">{notification.name} </span>
            {notification.message}{" "}
            <span className="font-semibold">{notification.entity_name}</span>
          </p>
        </ItemTitle>
        <ItemDescription className="text-xs">
          {formatDate(notification.created_at, true)}
        </ItemDescription>
      </ItemContent>
    </Item>
  );
}
