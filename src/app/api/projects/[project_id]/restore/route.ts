import { UserError } from "@/lib/exceptions/customErrorClass";
import {
  CustomErrorMessages,
  CustomSuccessMessages,
} from "@/lib/exceptions/customMessages";
import { authOnly } from "@/lib/utils/authUtils";
import { loggingHandler, projectsHandler } from "@/lib/utils/containers";
import {
  handleSuccessNextResponse,
  handleErrorNextResponse,
} from "@/lib/utils/responseUtils";
import { ProjectsParamsSchema } from "@/lib/validators/projectsSchema";

/**
 * Handle PATCH /api/projects/{project_id}/restore
 */
export const PATCH = authOnly<{ project_id: string }>(async (req, ctx) => {
  const _params = await ctx!.params;
  const newParams = { id: _params.project_id };
  const validatedParams = ProjectsParamsSchema.safeParse(newParams);

  if (!validatedParams.success) {
    return handleErrorNextResponse(
      new UserError(CustomErrorMessages.etc.checkInput)
    );
  }

  try {
    const id = await projectsHandler.handleRestoreSoftDeletedProject(
      validatedParams.data.id,
      req.authData!.id!
    );
    loggingHandler.logSuccessResponse(req);
    return handleSuccessNextResponse({
      message: CustomSuccessMessages.projects.restore,
      data: {
        id,
      },
    });
  } catch (error) {
    loggingHandler.logErrorResponse(req, error);
    return handleErrorNextResponse(error);
  }
});
