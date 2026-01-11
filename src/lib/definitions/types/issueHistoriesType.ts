import "server-only";
import { CursorPagination } from "./paginationType";
import { User } from "./usersType";

export type IssueHistoriesTypeInput =
  | "add_comment"
  | "add_issue"
  | "edit_title"
  | "edit_description"
  | "edit_status"
  | "edit_priority";

export type IssueHistories = {
  id: number;
  issue_id: number;
  user_id: number;
  type: IssueHistoriesTypeInput;
  old_value?: string;
  new_value?: string;
  created_at: string;
};

export type IssueHistoriesInput = Pick<
  IssueHistories,
  "issue_id" | "user_id" | "type" | "old_value" | "new_value"
>;

export type IssueHistoriesOutput = Pick<
  IssueHistories,
  "id" | "type" | "old_value" | "new_value" | "created_at"
> &
  Pick<User, "name">;

export type IssueHistoriesCursorOutput = {
  data: IssueHistoriesOutput[];
  pagination: CursorPagination;
};
