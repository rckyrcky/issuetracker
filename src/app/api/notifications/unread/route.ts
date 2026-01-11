import { CustomSuccessMessages } from "@/lib/exceptions/customMessages";
import { authOnly } from "@/lib/utils/authUtils";
import { loggingHandler, notificationsHandler } from "@/lib/utils/containers";
import {
  handleSuccessNextResponse,
  handleErrorNextResponse,
} from "@/lib/utils/responseUtils";

/**
 * Handle GET /api/notifications/unread
 */
export const GET = authOnly(async (req) => {
  try {
    const data = await notificationsHandler.handleGetAllUnreadNotifications(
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
