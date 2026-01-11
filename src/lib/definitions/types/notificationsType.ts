import "server-only";
import { CursorPagination } from "./paginationType";
import { User } from "./usersType";

export type NotificationTypeInput = "new_comment" | "add_collaboration";
export type NotificationMessageInput =
  | "left a comment on your issue"
  | "added you as a collaborator on";
export type NotificationEntityTypeInput = "issue" | "project";

export type Notification = {
  id: number;
  user_id: number;
  actor_id: number;
  type: NotificationTypeInput;
  entity_type: NotificationEntityTypeInput;
  entity_id: number;
  entity_name: string;
  message: NotificationMessageInput;
  is_read: boolean;
  created_at: string;
};

export type NotificationInput = Pick<
  Notification,
  | "user_id"
  | "type"
  | "message"
  | "actor_id"
  | "entity_type"
  | "entity_id"
  | "entity_name"
>;

export type NotificationOutput = Omit<Notification, "user_id" | "actor_id"> &
  Pick<User, "name">;

export type NotificationCursorOutput = {
  data: NotificationOutput[];
  pagination: CursorPagination;
};
