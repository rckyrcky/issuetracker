import { UserError } from "@/lib/exceptions/customErrorClass";
import {
  CustomErrorMessages,
  CustomSuccessMessages,
} from "@/lib/exceptions/customMessages";
import { authOnly } from "@/lib/utils/authUtils";
import { collaborationHandler, loggingHandler } from "@/lib/utils/containers";
import {
  handleSuccessNextResponse,
  handleErrorNextResponse,
} from "@/lib/utils/responseUtils";

import { SearchParamsSchema } from "@/lib/validators/searchParamsSchema";

/**
 * Handle GET /api/projects/collaborations
 */
export const GET = authOnly(async (req) => {
  const searchParams = req.nextUrl.searchParams;
  const page = searchParams.get("page") ?? undefined;
  const validatedSearchParams = SearchParamsSchema.safeParse({
    page,
  });

  if (!validatedSearchParams.success) {
    return handleErrorNextResponse(
      new UserError(CustomErrorMessages.etc.checkInput)
    );
  }

  try {
    const data = await collaborationHandler.handleGetAllColaborationProjects(
      req.authData!.id!,
      validatedSearchParams.data.page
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
