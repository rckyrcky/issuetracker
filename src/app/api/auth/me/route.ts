import { UserError } from "@/lib/exceptions/customErrorClass";
import {
  CustomErrorMessages,
  CustomSuccessMessages,
} from "@/lib/exceptions/customMessages";
import { authOnly } from "@/lib/utils/authUtils";
import { loggingHandler, usersHandler } from "@/lib/utils/containers";
import { safeJson } from "@/lib/utils/dataUtils";
import {
  handleSuccessNextResponse,
  handleErrorNextResponse,
} from "@/lib/utils/responseUtils";
import { UserEditSchema } from "@/lib/validators/usersSchema";

/**
 * Handle GET /api/auth/me
 */
export const GET = authOnly(async (req) => {
  try {
    const { email, name } = await usersHandler.getCurrentUser(
      req.authData!.id!
    );
    return handleSuccessNextResponse({
      data: {
        id: req.authData?.id,
        name,
        email,
      },
      message: CustomSuccessMessages.fetch,
    });
  } catch (error) {
    loggingHandler.logErrorResponse(req, error);
    return handleErrorNextResponse(error);
  }
});

/**
 * Handle PATCH /api/auth/me
 */
export const PATCH = authOnly(async (req) => {
  const body = await safeJson(req);

  if (!body) {
    return handleErrorNextResponse(
      new UserError(CustomErrorMessages.etc.checkInput)
    );
  }

  const validatedBody = UserEditSchema.safeParse(body);

  if (!validatedBody.success) {
    return handleErrorNextResponse(
      new UserError(CustomErrorMessages.etc.checkInput)
    );
  }

  try {
    const data = await usersHandler.editUser(
      req.authData!.id!,
      validatedBody.data
    );
    loggingHandler.logSuccessResponse(req);
    return handleSuccessNextResponse({
      data,
      message: CustomSuccessMessages.users.patch,
    });
  } catch (error) {
    loggingHandler.logErrorResponse(req, error);
    return handleErrorNextResponse(error);
  }
});
