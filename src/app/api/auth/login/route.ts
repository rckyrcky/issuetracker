import { UserError } from "@/lib/exceptions/customErrorClass";
import {
  CustomErrorMessages,
  CustomSuccessMessages,
} from "@/lib/exceptions/customMessages";
import { guestOnly } from "@/lib/utils/authUtils";
import { authenticationHandler, loggingHandler } from "@/lib/utils/containers";
import { safeJson } from "@/lib/utils/dataUtils";
import {
  handleSuccessNextResponse,
  handleErrorNextResponse,
} from "@/lib/utils/responseUtils";
import { createAccessToken } from "@/lib/utils/tokenUtils";
import { UserLoginSchema } from "@/lib/validators/usersSchema";

/**
 * Handle POST /api/auth/login
 */
export const POST = guestOnly(async (req) => {
  const body = await safeJson(req);

  if (!body) {
    return handleErrorNextResponse(
      new UserError(CustomErrorMessages.etc.checkInput)
    );
  }

  const validatedBody = UserLoginSchema.safeParse(body);

  if (!validatedBody.success) {
    return handleErrorNextResponse(
      new UserError(CustomErrorMessages.etc.checkInput)
    );
  }

  try {
    const user = await authenticationHandler.login(validatedBody.data);
    const token = await createAccessToken({
      id: user.id!,
    });

    loggingHandler.logSuccessResponse(req);

    return handleSuccessNextResponse({
      cookie: {
        name: "accessToken",
        value: token,
      },
      message: CustomSuccessMessages.login,
    });
  } catch (error) {
    loggingHandler.logErrorResponse(req, error);
    return handleErrorNextResponse(error);
  }
});
