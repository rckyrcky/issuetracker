import { UserError } from "@/lib/exceptions/customErrorClass";
import {
  CustomErrorMessages,
  CustomSuccessMessages,
} from "@/lib/exceptions/customMessages";
import { authOnly } from "@/lib/utils/authUtils";
import { loggingHandler, projectsHandler } from "@/lib/utils/containers";
import { safeJson } from "@/lib/utils/dataUtils";
import {
  handleSuccessNextResponse,
  handleErrorNextResponse,
} from "@/lib/utils/responseUtils";
import {
  EditProjectSchema,
  ProjectsParamsSchema,
} from "@/lib/validators/projectsSchema";

/**
 * Handle GET /api/projects/{project_id}
 */
export const GET = authOnly<{ project_id: string }>(async (req, ctx) => {
  const _params = await ctx!.params;
  const newParams = { id: _params.project_id };
  const validatedParams = ProjectsParamsSchema.safeParse(newParams);

  if (!validatedParams.success) {
    return handleErrorNextResponse(
      new UserError(CustomErrorMessages.etc.checkInput)
    );
  }

  try {
    const data = await projectsHandler.handleGetProjectById(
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
 * Handle PATCH /api/projects/{project_id}
 */
export const PATCH = authOnly<{ project_id: string }>(async (req, ctx) => {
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

  const validatedBody = EditProjectSchema.safeParse(body);

  if (!validatedBody.success) {
    return handleErrorNextResponse(
      new UserError(CustomErrorMessages.etc.checkInput)
    );
  }

  try {
    const id = await projectsHandler.handlePatchProject(
      validatedParams.data.id,
      req.authData!.id!,
      validatedBody.data
    );
    loggingHandler.logSuccessResponse(req);
    return handleSuccessNextResponse({
      message: CustomSuccessMessages.projects.patch,
      data: { id },
    });
  } catch (error) {
    loggingHandler.logErrorResponse(req, error);
    return handleErrorNextResponse(error);
  }
});

/**
 * Handle DELETE /api/projects/{project_id} by soft deleting a project
 */
export const DELETE = authOnly<{ project_id: string }>(async (req, ctx) => {
  const _params = await ctx!.params;
  const newParams = { id: _params.project_id };
  const validatedParams = ProjectsParamsSchema.safeParse(newParams);

  if (!validatedParams.success) {
    return handleErrorNextResponse(
      new UserError(CustomErrorMessages.etc.checkInput)
    );
  }

  try {
    const id = await projectsHandler.handleSoftDeleteProject(
      validatedParams.data.id,
      req.authData!.id!
    );
    loggingHandler.logSuccessResponse(req);
    return handleSuccessNextResponse({
      message: CustomSuccessMessages.projects.delete,
      data: { id },
    });
  } catch (error) {
    loggingHandler.logErrorResponse(req, error);
    return handleErrorNextResponse(error);
  }
});
