import ILoggingService from "@/lib/definitions/interfaces/ILoggingService";
import INotificationsService from "@/lib/definitions/interfaces/INotificationsService";
import {
  NotificationInput,
  NotificationOutput,
} from "@/lib/definitions/types/notificationsType";
import { ServerError } from "@/lib/exceptions/customErrorClass";
import { generateErrorLogMessage } from "@/lib/utils/logUtils";
import { Pool, PoolClient } from "pg";

export default class NotificationsService implements INotificationsService {
  constructor(
    private readonly _pool: Pool,
    private readonly _loggingService: ILoggingService
  ) {}

  private readonly service = this.constructor.name;

  async addNotification(
    notification: NotificationInput,
    client?: PoolClient
  ): Promise<void> {
    if (!client) {
      this._loggingService.error("Client is not defined", {
        error: "client is not defined",
        method: this.addNotification.name,
        service: this.service,
      });

      throw new ServerError();
    }

    await client.query(
      `
        insert into notifications(user_id, message, type, actor_id, entity_type, entity_id, entity_name)
        values($1,$2,$3,$4,$5,$6,$7)
        `,
      [
        notification.user_id,
        notification.message,
        notification.type,
        notification.actor_id,
        notification.entity_type,
        notification.entity_id,
        notification.entity_name,
      ]
    );
  }

  async getAllNotifications(
    userId: number,
    cursor?: number
  ): Promise<NotificationOutput[]> {
    const limit = 10;
    let query = `
      select n.id, u.name, n.type, n.message, n.is_read, n.created_at, n.entity_type, n.entity_id, n.entity_name
      from notifications n
      join users u
      on n.actor_id = u.id`;

    const params: unknown[] = [userId];

    let filterQuery = ` where n.user_id = $1 and n.user_id != n.actor_id`;

    if (typeof cursor === "number") {
      params.push(cursor);
      filterQuery += ` and n.id < $${params.length}`;
    }

    params.push(limit + 1);
    filterQuery += ` order by n.id desc limit $${params.length}`;

    query += filterQuery;

    try {
      const result = await this._pool.query<NotificationOutput>(query, params);
      return result.rows;
    } catch (error) {
      this._loggingService.error(
        generateErrorLogMessage("Failed to get notifications", error),
        { error, method: this.getAllNotifications.name, service: this.service }
      );
      throw new ServerError();
    }
  }

  async getAllUnreadNotifications(userId: number): Promise<{ id: number }[]> {
    let query = `
      select n.id
      from notifications n
      `;

    const params: unknown[] = [userId];

    const filterQuery = ` where n.user_id = $1 and n.user_id != n.actor_id and n.is_read=false`;

    query += filterQuery;

    try {
      const result = await this._pool.query<{ id: number }>(query, params);
      return result.rows;
    } catch (error) {
      this._loggingService.error(
        generateErrorLogMessage("Failed to get unread notifications", error),
        {
          error,
          method: this.getAllUnreadNotifications.name,
          service: this.service,
        }
      );
      throw new ServerError();
    }
  }

  async getNotificationById(
    notificationId: number,
    userId: number
  ): Promise<{ id: number; is_read: boolean }[]> {
    try {
      const result = await this._pool.query<{ id: number; is_read: boolean }>(
        `
        select id, is_read
        from notifications
        where id=$1 and user_id=$2
        `,
        [notificationId, userId]
      );
      return result.rows;
    } catch (error) {
      this._loggingService.error(
        generateErrorLogMessage("Failed to get notification by id", error),
        {
          error,
          method: this.getNotificationById.name,
          service: this.service,
        }
      );
      throw new ServerError();
    }
  }

  async makeNotificationToBeRead(
    notificationId: number,
    userId: number
  ): Promise<{ id: number }[]> {
    try {
      const result = await this._pool.query<{ id: number }>(
        `
            update notifications
            set is_read=true
            where id=$1 and user_id=$2
            returning id
            `,
        [notificationId, userId]
      );
      return result.rows;
    } catch (error) {
      this._loggingService.error(
        generateErrorLogMessage(
          "Failed to make notification to be read",
          error
        ),
        {
          error,
          method: this.makeNotificationToBeRead.name,
          service: this.service,
        }
      );
      throw new ServerError();
    }
  }
}
