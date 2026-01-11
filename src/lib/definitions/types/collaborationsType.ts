import "server-only";
import { Pagination } from "./paginationType";

export type Collaboration = {
  id: number;
  project_id: number;
  user_id: number;
  status: string;
  created_at: string;
};

export type NewCollaborationInput = Pick<
  Collaboration,
  "project_id" | "user_id"
>;

export type CollaborationProjectOutput = {
  id: number;
  name: string;
  project_owner: string;
};

export type CollaborationProjectPaginationOutput = {
  data: CollaborationProjectOutput[];
  pagination: Pagination;
};

export type CollaboratorOutput = {
  user_id: number;
  name: string;
  email: string;
};
