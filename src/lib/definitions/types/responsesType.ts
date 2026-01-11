import "server-only";
export type SuccessResponse<TData = unknown> = {
  status: "success";
  message: string;
  data?: TData;
};

export type ErrorResponse = {
  status: "error";
  message: string;
  error?: unknown;
};

export type CustomResponse<TData = unknown> =
  | SuccessResponse<TData>
  | ErrorResponse;
