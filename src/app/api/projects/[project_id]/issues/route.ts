import { IssueOutputPagination } from "@/lib/definitions/types/issuesType";
import { UserError } from "@/lib/exceptions/customErrorClass";
import {
  CustomErrorMessages,
  CustomSuccessMessages,
} from "@/lib/exceptions/customMessages";
import { authOnly } from "@/lib/utils/authUtils";
import { issuesHandler, loggingHandler } from "@/lib/utils/containers";
import { safeJson } from "@/lib/utils/dataUtils";
import {
  handleSuccessNextResponse,
  handleErrorNextResponse,
} from "@/lib/utils/responseUtils";
import { AddIssueSchema } from "@/lib/validators/issuesSchema";
import { ProjectsParamsSchema } from "@/lib/validators/projectsSchema";
import { SearchParamsSchema } from "@/lib/validators/searchParamsSchema";

/**
 * Handle POST /api/projects/{project_id}/issues
 */
export const POST = authOnly<{ project_id: string }>(async (req, ctx) => {
  const [_params, body] = await Promise.all([ctx!.params, safeJson(req)]);

  const newParams = { id: _params.project_id };
  const validatedParams = ProjectsParamsSchema.safeParse(newParams);

  if (!validatedParams.success) {
    return handleErrorNextResponse(
      new UserError(CustomErrorMessages.etc.checkInput)
    );
  }

  if (!body) {
    return handleErrorNextResponse(
      new UserError(CustomErrorMessages.etc.checkInput)
    );
  }

  body["status"] = "open";
  body["project_id"] = validatedParams.data.id;
  body["user_id"] = req.authData!.id;

  const validatedBody = AddIssueSchema.safeParse(body);

  if (!validatedBody.success) {
    return handleErrorNextResponse(
      new UserError(CustomErrorMessages.etc.checkInput)
    );
  }

  try {
    const id = await issuesHandler.handlePostIssue(
      validatedBody.data,
      req.authData!.id!
    );
    loggingHandler.logSuccessResponse(req);
    return handleSuccessNextResponse({
      message: CustomSuccessMessages.issues.post,
      statusCode: 201,
      data: {
        id,
      },
    });
  } catch (error) {
    loggingHandler.logErrorResponse(req, error);
    return handleErrorNextResponse(error);
  }
});

/**
 * Handle GET /api/projects/{project_id}/issues
 */
export const GET = authOnly<{ project_id: string }>(async (req, ctx) => {
  const _params = await ctx!.params;
  const newParams = { id: _params.project_id };
  const searchParams = req.nextUrl.searchParams;
  const page = searchParams.get("page") ?? undefined;
  const status = searchParams.get("status") ?? undefined;
  const priority = searchParams.get("priority") ?? undefined;

  const validatedParams = ProjectsParamsSchema.safeParse(newParams);
  const validatedSearchParams = SearchParamsSchema.safeParse({
    page,
    status,
    priority,
  });

  if (!validatedParams.success || !validatedSearchParams.success) {
    return handleErrorNextResponse(
      new UserError(CustomErrorMessages.etc.checkInput)
    );
  }

  try {
    const data: IssueOutputPagination = await issuesHandler.handleGetAllIssues(
      validatedParams.data.id,
      req.authData!.id!,
      validatedSearchParams.data.page,
      validatedSearchParams.data.status,
      validatedSearchParams.data.priority
    );
    return handleSuccessNextResponse({
      data,
      message: CustomSuccessMessages.fetch,
    });
  } catch (error) {
    loggingHandler.logErrorResponse(req, error);
    return handleErrorNextResponse(error);
  }
});
