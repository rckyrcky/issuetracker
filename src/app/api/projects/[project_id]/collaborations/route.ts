import { UserError } from "@/lib/exceptions/customErrorClass";
import {
  CustomErrorMessages,
  CustomSuccessMessages,
} from "@/lib/exceptions/customMessages";
import { authOnly } from "@/lib/utils/authUtils";
import { collaborationHandler, loggingHandler } from "@/lib/utils/containers";
import { safeJson } from "@/lib/utils/dataUtils";
import {
  handleSuccessNextResponse,
  handleErrorNextResponse,
} from "@/lib/utils/responseUtils";
import { AddCollaborationSchema } from "@/lib/validators/collaborationsSchema";
import { ProjectsParamsSchema } from "@/lib/validators/projectsSchema";
import { UserEmailSchema } from "@/lib/validators/usersSchema";

/**
 * Handle POST /api/projects/{project_id}/collaborations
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

  body["project_id"] = validatedParams.data.id;

  const validatedBody = AddCollaborationSchema.safeParse(body);

  if (!validatedBody.success) {
    return handleErrorNextResponse(
      new UserError(CustomErrorMessages.etc.checkInput)
    );
  }

  try {
    const id = await collaborationHandler.handlePostCollaboration(
      validatedBody.data.project_id,
      validatedBody.data.email,
      req.authData!.id!
    );
    return handleSuccessNextResponse({
      message: CustomSuccessMessages.collaborations.post,
      statusCode: 201,
      data: { id },
    });
  } catch (error) {
    loggingHandler.logErrorResponse(req, error);
    return handleErrorNextResponse(error);
  }
});

/**
 * Handle DELETE /api/projects/{project_id}/collaborations
 */
export const DELETE = authOnly<{ project_id: string }>(async (req, ctx) => {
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

  const validatedBody = UserEmailSchema.safeParse(body);

  if (!validatedBody.success) {
    return handleErrorNextResponse(
      new UserError(CustomErrorMessages.etc.checkInput)
    );
  }

  try {
    const id = await collaborationHandler.handleDeleteCollaboration(
      validatedParams.data.id,
      validatedBody.data.email,
      req.authData!.id!
    );

    return handleSuccessNextResponse({
      message: CustomSuccessMessages.collaborations.delete,
      data: { id },
    });
  } catch (error) {
    loggingHandler.logErrorResponse(req, error);
    return handleErrorNextResponse(error);
  }
});
