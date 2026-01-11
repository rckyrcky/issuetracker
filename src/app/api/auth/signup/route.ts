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
import { UserSignupSchema } from "@/lib/validators/usersSchema";

/**
 * Handle POST /api/auth/signup
 */
export const POST = guestOnly(async (req) => {
  const body = await safeJson(req);

  if (!body) {
    return handleErrorNextResponse(
      new UserError(CustomErrorMessages.etc.checkInput)
    );
  }
  const validatedBody = UserSignupSchema.safeParse(body);

  if (!validatedBody.success) {
    return handleErrorNextResponse(
      new UserError(CustomErrorMessages.etc.checkInput)
    );
  }

  try {
    const { id } = await authenticationHandler.signup(validatedBody.data);
    const token = await createAccessToken({
      id: id!,
    });
    loggingHandler.logSuccessResponse(req);
    return handleSuccessNextResponse({
      statusCode: 201,
      cookie: { name: "accessToken", value: token },
      message: CustomSuccessMessages.signup,
    });
  } catch (error) {
    loggingHandler.logErrorResponse(req, error);
    return handleErrorNextResponse(error);
  }
});
