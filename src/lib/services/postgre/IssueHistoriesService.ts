import IIssueHistoriesService from "@/lib/definitions/interfaces/IIssueHistoriesService";
import ILoggingService from "@/lib/definitions/interfaces/ILoggingService";
import {
  IssueHistoriesInput,
  IssueHistoriesOutput,
} from "@/lib/definitions/types/issueHistoriesType";
import { ServerError } from "@/lib/exceptions/customErrorClass";
import { generateErrorLogMessage } from "@/lib/utils/logUtils";
import { Pool, PoolClient } from "pg";

export default class IssueHistoriesService implements IIssueHistoriesService {
  constructor(
    private readonly _pool: Pool,
    private readonly _loggingService: ILoggingService
  ) {}

  private readonly service = this.constructor.name;

  async addIssueHistory(
    data: IssueHistoriesInput,
    client?: PoolClient
  ): Promise<void> {
    if (!client) {
      this._loggingService.error("Client is not defined", {
        error: "client is not defined",
        method: this.addIssueHistory.name,
        service: this.service,
      });
      throw new ServerError();
    }

    await client.query(
      `
          insert into issue_histories(issue_id, user_id, type, old_value, new_value)
          values ($1,$2,$3,$4,$5)
          `,
      [
        data.issue_id,
        data.user_id,
        data.type,
        data.old_value ?? null,
        data.new_value ?? null,
      ]
    );
  }

  async getIssueHistories(
    issueId: number,
    cursor?: number
  ): Promise<IssueHistoriesOutput[]> {
    const limit = 10;
    let query = `
        select ih.id, ih.type, ih.old_value, ih.new_value, ih.created_at, u.name
        from issue_histories ih
        join users u
        on ih.user_id = u.id
    `;

    const params: unknown[] = [issueId];

    let filterQuery = ` where ih.issue_id = $1 and ih.type != 'add_comment'`;

    if (typeof cursor === "number") {
      params.push(cursor);
      filterQuery += ` and ih.id < $${params.length}`;
    }

    params.push(limit + 1);
    filterQuery += ` order by ih.id desc limit $${params.length}`;

    query += filterQuery;

    try {
      const result = await this._pool.query<IssueHistoriesOutput>(
        query,
        params
      );
      return result.rows;
    } catch (error) {
      this._loggingService.error(
        generateErrorLogMessage("Failed to get issue histories", error),
        {
          error,
          method: this.getIssueHistories.name,
          service: this.service,
        }
      );
      throw new ServerError();
    }
  }
}
