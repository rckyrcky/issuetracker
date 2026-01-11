import { UserError } from "@/lib/exceptions/customErrorClass";
import {
  CustomErrorMessages,
  CustomSuccessMessages,
} from "@/lib/exceptions/customMessages";
import { authOnly } from "@/lib/utils/authUtils";
import { commentsHandler, loggingHandler } from "@/lib/utils/containers";
import { safeJson } from "@/lib/utils/dataUtils";
import {
  handleSuccessNextResponse,
  handleErrorNextResponse,
} from "@/lib/utils/responseUtils";
import {
  AddCommentSchema,
  CommentsParamsSchema,
} from "@/lib/validators/commentsSchema";
import { IssuesParamsSchema } from "@/lib/validators/issuesSchema";
import { SearchParamsSchema } from "@/lib/validators/searchParamsSchema";

/**
 * Handle POST /api/projects/issues/{issue_id}/comments
 */
export const POST = authOnly<{ issue_id: string }>(async (req, ctx) => {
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

  body["issue_id"] = validatedParams.data.id;
  body["user_id"] = req.authData!.id!;

  const validatedBody = AddCommentSchema.safeParse(body);

  if (!validatedBody.success) {
    return handleErrorNextResponse(
      new UserError(CustomErrorMessages.etc.checkInput)
    );
  }

  try {
    const id = await commentsHandler.handlePostComment(
      validatedBody.data,
      req.authData!.id!
    );

    return handleSuccessNextResponse({
      message: CustomSuccessMessages.comments.post,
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
 * Handle GET /api/projects/issues/{issue_id}/comments
 */
export const GET = authOnly<{ issue_id: string }>(async (req, ctx) => {
  const _params = await ctx!.params;
  const newParams = { id: _params.issue_id };

  const searchParams = req.nextUrl.searchParams;
  const page = searchParams.get("page") ?? undefined;
  const orderByDate = searchParams.get("orderByDate") ?? undefined;

  const validatedParams = CommentsParamsSchema.safeParse(newParams);
  const validatedSearchParams = SearchParamsSchema.safeParse({
    page,
    orderByDate,
  });

  if (!validatedParams.success || !validatedSearchParams.success) {
    return handleErrorNextResponse(
      new UserError(CustomErrorMessages.etc.checkInput)
    );
  }

  try {
    const data = await commentsHandler.handleGetAllComments(
      validatedParams.data.id,
      req.authData!.id!,
      validatedSearchParams.data.page,
      validatedSearchParams.data.orderByDate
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
