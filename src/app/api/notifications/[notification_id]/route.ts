import { UserError } from "@/lib/exceptions/customErrorClass";
import {
  CustomErrorMessages,
  CustomSuccessMessages,
} from "@/lib/exceptions/customMessages";
import { authOnly } from "@/lib/utils/authUtils";
import { loggingHandler, notificationsHandler } from "@/lib/utils/containers";
import {
  handleSuccessNextResponse,
  handleErrorNextResponse,
} from "@/lib/utils/responseUtils";
import { NotificationsParamSchema } from "@/lib/validators/notificationsSchema";

/**
 * Hanlde PATCH /api/notifications/{notification_id}
 */
export const PATCH = authOnly<{ notification_id: string }>(async (req, ctx) => {
  const _params = await ctx!.params;
  const newParams = { id: _params.notification_id };
  const validatedParams = NotificationsParamSchema.safeParse(newParams);

  if (!validatedParams.success) {
    return handleErrorNextResponse(
      new UserError(CustomErrorMessages.etc.checkInput)
    );
  }

  try {
    const data = await notificationsHandler.handlePatchNotification(
      validatedParams.data.id,
      req.authData!.id!
    );
    return handleSuccessNextResponse({
      data,
      message: CustomSuccessMessages.update,
    });
  } catch (error) {
    loggingHandler.logErrorResponse(req, error);
    return handleErrorNextResponse(error);
  }
});
