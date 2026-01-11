import "server-only";
import { Pagination } from "./paginationType";

export type IssueStatusType = "open" | "in progress" | "closed";
export type IssuePriorityType = "low" | "medium" | "high";

export type Issue = {
  id: number;
  title: string;
  description: string;
  status: IssueStatusType;
  priority: IssuePriorityType;
  project_id: number;
  user_id: number;
  created_at: string;
};

export type NewIssueInput = Pick<
  Issue,
  "title" | "description" | "status" | "priority" | "project_id" | "user_id"
>;

export type UpdateIssueInput = Pick<
  Issue,
  "title" | "description" | "status" | "priority"
>;

export type IssueOutput = Issue & {
  user_name: string;
};

export type IssueOutputPagination = {
  data: IssueOutput[];
  pagination: Pagination;
};
