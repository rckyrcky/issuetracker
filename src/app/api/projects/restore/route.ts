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
import { SearchParamsSchema } from "@/lib/validators/searchParamsSchema";

/**
 * Handle GET /api/projects/restore
 */
export const GET = authOnly(async (req) => {
  const searchParams = req.nextUrl.searchParams;
  const cursor = searchParams.get("cursor") ?? undefined;

  const validatedSearchParams = SearchParamsSchema.safeParse({ cursor });

  if (!validatedSearchParams.success) {
    return handleErrorNextResponse(
      new UserError(CustomErrorMessages.etc.checkInput)
    );
  }

  try {
    const data = await projectsHandler.handleGetAllSoftDeletedProjects(
      req.authData!.id!,
      validatedSearchParams.data.cursor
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
