import { UserError } from "@/lib/exceptions/customErrorClass";
import {
  CustomErrorMessages,
  CustomSuccessMessages,
} from "@/lib/exceptions/customMessages";
import { authOnly } from "@/lib/utils/authUtils";
import { commentsHandler, loggingHandler } from "@/lib/utils/containers";
import {
  handleSuccessNextResponse,
  handleErrorNextResponse,
} from "@/lib/utils/responseUtils";
import { CommentsParamsSchema } from "@/lib/validators/commentsSchema";

/**
 * Handle GET /api/projects/issues/comments/{comment_id}
 */
export const GET = authOnly<{ comment_id: string }>(async (req, ctx) => {
  const _params = await ctx!.params;
  const newParams = { id: _params.comment_id };
  const validatedParams = CommentsParamsSchema.safeParse(newParams);

  if (!validatedParams.success) {
    return handleErrorNextResponse(
      new UserError(CustomErrorMessages.etc.checkInput)
    );
  }

  try {
    const data = await commentsHandler.handleGetCommentById(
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
 * Handle DELETE /api/projects/issues/comments/{comment_id}
 */
export const DELETE = authOnly<{ comment_id: string }>(async (req, ctx) => {
  const _params = await ctx!.params;
  const newParams = { id: _params.comment_id };
  const validatedParams = CommentsParamsSchema.safeParse(newParams);

  if (!validatedParams.success) {
    return handleErrorNextResponse(
      new UserError(CustomErrorMessages.etc.checkInput)
    );
  }

  try {
    const data = await commentsHandler.handleDeleteComment(
      validatedParams.data.id,
      req.authData!.id!
    );

    return handleSuccessNextResponse({
      message: CustomSuccessMessages.comments.delete,
      data,
    });
  } catch (error) {
    loggingHandler.logErrorResponse(req, error);
    return handleErrorNextResponse(error);
  }
});
