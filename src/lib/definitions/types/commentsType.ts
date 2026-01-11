import "server-only";
import { Pagination } from "./paginationType";

export type Comment = {
  id: number;
  content: string;
  issue_id: number;
  user_id: number;
  created_at: string;
};

export type NewCommentInput = Pick<Comment, "content" | "issue_id" | "user_id">;

export type CommentOutput = Comment & {
  user_name?: string;
};

export type CommentOutputPagination = {
  data: CommentOutput[];
  pagination: Pagination;
};
