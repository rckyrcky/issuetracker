import "server-only";
import ICommentsService from "@/lib/definitions/interfaces/ICommentsService";
import {
  NewCommentInput,
  CommentOutput,
} from "@/lib/definitions/types/commentsType";
import {
  postgreErrorCode,
  ServerError,
  UserError,
} from "@/lib/exceptions/customErrorClass";
import { isPostgreError } from "@/lib/utils/dataUtils";
import { Pool } from "pg";
import IIssueHistoriesService from "@/lib/definitions/interfaces/IIssueHistoriesService";
import INotificationsService from "@/lib/definitions/interfaces/INotificationsService";
import ILoggingService from "@/lib/definitions/interfaces/ILoggingService";
import { generateErrorLogMessage } from "@/lib/utils/logUtils";

export default class CommentsService implements ICommentsService {
  constructor(
    private readonly _pool: Pool,
    private readonly _issueHistoriesService: IIssueHistoriesService,
    private readonly _notificationsService: INotificationsService,
    private readonly _loggingService: ILoggingService
  ) {}

  private readonly service = this.constructor.name;

  async addComment(
    comment: NewCommentInput,
    issueOwnerId: number,
    issueTitle: string
  ): Promise<{ id: number }[]> {
    let client;
    try {
      client = await this._pool.connect();
    } catch (error) {
      this._loggingService.error(
        generateErrorLogMessage("Failed to connect client", error),
        { error, method: this.addComment.name, service: this.service }
      );
      throw new ServerError();
    }

    try {
      await client.query("BEGIN");

      const result = await client.query<{ id: number }>(
        `
          insert into comments(content, issue_id, user_id)
          values ($1,$2,$3)
          returning id
          `,
        [comment.content, comment.issue_id, comment.user_id]
      );

      await this._issueHistoriesService.addIssueHistory(
        {
          issue_id: comment.issue_id,
          user_id: comment.user_id,
          type: "add_comment",
        },
        client
      );

      await this._notificationsService.addNotification(
        {
          user_id: issueOwnerId,
          type: "new_comment",
          message: "left a comment on your issue",
          actor_id: comment.user_id,
          entity_type: "issue",
          entity_id: comment.issue_id,
          entity_name: issueTitle,
        },
        client
      );

      await client.query("COMMIT");

      return result.rows;
    } catch (error) {
      await client.query("ROLLBACK");

      this._loggingService.error(
        generateErrorLogMessage("Failed to add comment", error),
        {
          error,
          method: this.addComment.name,
          service: this.service,
        }
      );
      if (isPostgreError(error, postgreErrorCode.foreignKey)) {
        throw new UserError();
      }
      throw new ServerError();
    } finally {
      client.release();
    }
  }

  async getAllCommentsByIssueId(
    issueId: number,
    page: number = 1,
    orderByDate?: "ascending" | "descending"
  ): Promise<CommentOutput[]> {
    const limit = 10;
    const offset = (page - 1) * limit;

    let query = `
           select c.id, c.content, c.issue_id, c.user_id, u.name as user_name, c.created_at
           from comments c
           join users u
           on u.id = c.user_id
         `;

    const params: unknown[] = [issueId];

    let filterQuery = ` where c.issue_id=$1`;

    if (orderByDate === "descending") {
      filterQuery += ` order by c.created_at desc`;
    } else {
      filterQuery += ` order by c.created_at asc`;
    }

    params.push(offset);
    filterQuery += ` limit 10 offset $${params.length}`;

    query += filterQuery;

    try {
      const result = await this._pool.query<CommentOutput>(query, params);
      return result.rows;
    } catch (error) {
      this._loggingService.error(
        generateErrorLogMessage("Failed to get all comments", error),
        {
          error,
          method: this.getAllCommentsByIssueId.name,
          service: this.service,
        }
      );
      throw new ServerError();
    }
  }

  async getTotalComments(issueId: number): Promise<number> {
    try {
      const result = await this._pool.query<{ count: string }>(
        `select count(*)
         from comments c
         where c.issue_id=$1
         `,
        [issueId]
      );

      return parseInt(result.rows[0].count, 10);
    } catch (error) {
      this._loggingService.error(
        generateErrorLogMessage("Failed to get total comments", error),
        {
          error,
          method: this.getTotalComments.name,
          service: this.service,
        }
      );
      throw new ServerError();
    }
  }

  async getCommentById(commentId: number): Promise<CommentOutput[]> {
    try {
      const result = await this._pool.query<CommentOutput>(
        `
           select c.id, c.content, c.issue_id, c.user_id, c.created_at
           from comments c
           where c.id=$1
         `,
        [commentId]
      );
      return result.rows;
    } catch (error) {
      this._loggingService.error(
        generateErrorLogMessage("Failed to get comment by id", error),
        {
          error,
          method: this.getCommentById.name,
          service: this.service,
        }
      );
      throw new ServerError();
    }
  }

  async deleteComment(commentId: number): Promise<{ id: number }[]> {
    try {
      const result = await this._pool.query<{ id: number }>(
        `
            delete from comments
            where id=$1
            returning id
            `,
        [commentId]
      );
      return result.rows;
    } catch (error) {
      this._loggingService.error(
        generateErrorLogMessage("Failed to delete comment", error),
        {
          error,
          method: this.deleteComment.name,
          service: this.service,
        }
      );
      throw new ServerError();
    }
  }
}
