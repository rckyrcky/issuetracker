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
import { AddProjectSchema } from "@/lib/validators/projectsSchema";
import { SearchParamsSchema } from "@/lib/validators/searchParamsSchema";

/**
 * Handle POST /api/projects
 */
export const POST = authOnly(async (req) => {
  const body = await safeJson(req);

  if (!body) {
    return handleErrorNextResponse(
      new UserError(CustomErrorMessages.etc.checkInput)
    );
  }

  body["user_id"] = req.authData!.id!;

  const validatedBody = AddProjectSchema.safeParse(body);

  if (!validatedBody.success) {
    return handleErrorNextResponse(
      new UserError(CustomErrorMessages.etc.checkInput)
    );
  }

  try {
    const id = await projectsHandler.handlePostProject(validatedBody.data);
    loggingHandler.logSuccessResponse(req);
    return handleSuccessNextResponse({
      message: CustomSuccessMessages.projects.post,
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
 * Handle GET /api/projects
 */
export const GET = authOnly(async (req) => {
  const searchParams = req.nextUrl.searchParams;
  const page = searchParams.get("page") ?? undefined;
  const search = searchParams.get("search") ?? undefined;
  const validatedSearchParams = SearchParamsSchema.safeParse({
    page,
    search,
  });

  if (!validatedSearchParams.success) {
    return handleErrorNextResponse(
      new UserError(CustomErrorMessages.etc.checkInput)
    );
  }

  try {
    const data = await projectsHandler.handleGetAllProjects(
      req.authData!.id!,
      validatedSearchParams.data.page,
      validatedSearchParams.data.search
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
