import INotificationsService from "../definitions/interfaces/INotificationsService";
import { NotificationCursorOutput } from "../definitions/types/notificationsType";
import { NotFoundError } from "../exceptions/customErrorClass";
import { generateCursorPaginationData } from "../utils/dataUtils";

export default class NotificationsHandler {
  constructor(private readonly _notificationsService: INotificationsService) {}

  /**
   * Handle GET /api/notifications
   * @param userId
   * @param cursor
   * @returns
   */
  async handleGetAllNotifications(
    userId: number,
    cursor?: number
  ): Promise<NotificationCursorOutput> {
    const result = await this._notificationsService.getAllNotifications(
      userId,
      cursor
    );

    const { data, hasMore, nextCursor } = generateCursorPaginationData(result);

    return {
      data,
      pagination: { hasMore, nextCursor },
    };
  }

  /**
   * Handle GET /api/notifications/unread
   * @param userId
   * @returns
   */
  async handleGetAllUnreadNotifications(
    userId: number
  ): Promise<{ unread: number }> {
    const result = await this._notificationsService.getAllUnreadNotifications(
      userId
    );

    return {
      unread: result.length,
    };
  }

  /**
   * Handle PATCH /api/notifications/{notification_id}
   * @param notificationId
   * @param userId
   * @returns
   */
  async handlePatchNotification(
    notificationId: number,
    userId: number
  ): Promise<{ id: number }> {
    const notification = await this._notificationsService.getNotificationById(
      notificationId,
      userId
    );

    if (notification.length === 0) {
      throw new NotFoundError();
    }

    if (notification[0].is_read) {
      return { id: notification[0].id };
    }

    const result = await this._notificationsService.makeNotificationToBeRead(
      notificationId,
      userId
    );

    if (result.length === 0) {
      throw new NotFoundError();
    }

    return result[0];
  }
}
