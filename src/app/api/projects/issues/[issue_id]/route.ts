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
import {
  EditIssueSchema,
  IssuesParamsSchema,
} from "@/lib/validators/issuesSchema";

/**
 * Handle GET /api/projects/issues/{issue_id}
 */
export const GET = authOnly<{ issue_id: string }>(async (req, ctx) => {
  const _params = await ctx!.params;
  const newParams = { id: _params.issue_id };
  const validatedParams = IssuesParamsSchema.safeParse(newParams);

  if (!validatedParams.success) {
    return handleErrorNextResponse(
      new UserError(CustomErrorMessages.etc.checkInput)
    );
  }

  try {
    const data = await issuesHandler.handleGetIssueById(
      validatedParams.data.id,
      req.authData!.id!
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

/**
 * Handle PATCH /api/projects/issues/{issue_id}
 */
export const PATCH = authOnly<{ issue_id: string }>(async (req, ctx) => {
  const [_params, body] = await Promise.all([ctx!.params, safeJson(req)]);
  const newParams = { id: _params.issue_id };
  const validatedParams = IssuesParamsSchema.safeParse(newParams);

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

  const validatedBody = EditIssueSchema.safeParse(body);

  if (!validatedBody.success) {
    return handleErrorNextResponse(
      new UserError(CustomErrorMessages.etc.checkInput)
    );
  }

  try {
    const id = await issuesHandler.handlePatchIssue(
      validatedParams.data.id,
      req.authData!.id!,
      validatedBody.data
    );
    loggingHandler.logSuccessResponse(req);
    return handleSuccessNextResponse({
      message: CustomSuccessMessages.issues.patch,
      data: {
        id,
      },
    });
  } catch (error) {
    loggingHandler.logErrorResponse(req, error);
    return handleErrorNextResponse(error);
  }
});
