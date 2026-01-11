import "server-only";
import { CollaboratorOutput } from "./collaborationsType";
import { CursorPagination, Pagination } from "./paginationType";

export type Project = {
  id: number;
  name: string;
  user_id: number;
  created_at: string;
  deleted_at: string | null;
};

export type NewProjectInput = Pick<Project, "name" | "user_id">;

export type UpdateProjectInput = Pick<Project, "name">;

export type ProjectOutput = {
  id: number;
  name: string;
  collaborator?: CollaboratorOutput[];
};

export type ProjectPaginationOutput = {
  data: ProjectOutput[];
  pagination: Pagination;
};

export type ProjectCursorOutput = {
  data: ProjectOutput[];
  pagination: CursorPagination;
};
