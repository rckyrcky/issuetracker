import "server-only";

import IIssuesService from "@/lib/definitions/interfaces/IIssuesService";
import {
  NewIssueInput,
  IssueOutput,
  UpdateIssueInput,
  IssueStatusType,
  IssuePriorityType,
} from "@/lib/definitions/types/issuesType";
import {
  postgreErrorCode,
  ServerError,
  UserError,
} from "@/lib/exceptions/customErrorClass";
import { isPostgreError } from "@/lib/utils/dataUtils";
import { Pool } from "pg";
import IIssueHistoriesService from "@/lib/definitions/interfaces/IIssueHistoriesService";
import { IssueHistoriesTypeInput } from "@/lib/definitions/types/issueHistoriesType";
import ILoggingService from "@/lib/definitions/interfaces/ILoggingService";
import { generateErrorLogMessage } from "@/lib/utils/logUtils";

export default class IssuesService implements IIssuesService {
  constructor(
    private readonly _pool: Pool,
    private readonly _issueHistoriesService: IIssueHistoriesService,
    private readonly _loggingService: ILoggingService
  ) {}

  private readonly service = this.constructor.name;

  async addIssue(issue: NewIssueInput): Promise<{ id: number }[]> {
    let client;
    try {
      client = await this._pool.connect();
    } catch (error) {
      this._loggingService.error(
        generateErrorLogMessage("Failed to connect client", error),
        { error, method: this.addIssue.name, service: this.service }
      );
      throw new ServerError();
    }

    try {
      await client.query("BEGIN");

      const result = await client.query<{ id: number }>(
        `
      insert into issues(title, description, status, priority, project_id, user_id)
      values ($1,$2,$3,$4,$5,$6)
      returning id
      `,
        [
          issue.title,
          issue.description,
          issue.status,
          issue.priority,
          issue.project_id,
          issue.user_id,
        ]
      );

      await this._issueHistoriesService.addIssueHistory(
        {
          issue_id: result.rows[0].id,
          type: "add_issue",
          user_id: issue.user_id,
        },
        client
      );

      await client.query("COMMIT");

      if (result.rows.length !== 0) {
        this._loggingService.info("Add issue success", {
          method: this.addIssue.name,
          service: this.service,
          id: result.rows[0].id,
        });
      }

      return result.rows;
    } catch (error) {
      await client.query("ROLLBACK");

      this._loggingService.error(
        generateErrorLogMessage("Failed to add issue", error),
        { error, method: this.addIssue.name, service: this.service }
      );

      if (
        isPostgreError(error, postgreErrorCode.check) ||
        isPostgreError(error, postgreErrorCode.foreignKey)
      ) {
        throw new UserError();
      }

      throw new ServerError();
    } finally {
      client.release();
    }
  }

  async getAllIssues(
    projectId: number,
    page: number = 1,
    status?: IssueStatusType,
    priority?: IssuePriorityType
  ): Promise<IssueOutput[]> {
    const limit = 10;
    const offset = (page - 1) * limit;

    let query = `
      select i.id, i.title, i.description, i.status, i.priority, i.project_id, i.created_at, u.name as user_name
      from issues i
      join projects p
      on i.project_id = p.id
      join users u
      on i.user_id = u.id`;

    const params: unknown[] = [projectId];

    let filterQuery = " where i.project_id=$1 and p.deleted_at is null";

    if (status) {
      params.push(status);
      filterQuery += ` and i.status = $${params.length}`;
    }

    if (priority) {
      params.push(priority);
      filterQuery += ` and i.priority = $${params.length}`;
    }

    params.push(offset);
    filterQuery += ` order by i.created_at desc limit 10 offset $${params.length}`;

    query += filterQuery;

    try {
      const result = await this._pool.query<IssueOutput>(query, params);
      return result.rows;
    } catch (error) {
      this._loggingService.error(
        generateErrorLogMessage("Failed to all issues", error),
        {
          error,
          method: this.getAllIssues.name,
          service: this.service,
        }
      );
      throw new ServerError();
    }
  }

  async getTotalIssues(
    projectId: number,
    status?: IssueStatusType,
    priority?: IssuePriorityType
  ): Promise<number> {
    let query = `
      select count(*) 
      from issues i
      join projects p on i.project_id = p.id`;

    const params: unknown[] = [projectId];

    let filterQuery = " where i.project_id = $1 and p.deleted_at is null";

    if (status) {
      params.push(status);
      filterQuery += ` and i.status = $${params.length}`;
    }

    if (priority) {
      params.push(priority);
      filterQuery += ` and i.priority = $${params.length}`;
    }

    query += filterQuery;

    try {
      const result = await this._pool.query<{ count: string }>(query, params);
      return parseInt(result.rows[0].count, 10);
    } catch (error) {
      this._loggingService.error(
        generateErrorLogMessage("Failed to get total issues", error),
        {
          error,
          method: this.getTotalIssues.name,
          service: this.service,
        }
      );
      throw new ServerError();
    }
  }

  async getIssueById(issueId: number): Promise<IssueOutput[]> {
    try {
      const result = await this._pool.query<IssueOutput>(
        `
        select i.id, i.title, i.description, i.status, i.priority, i.project_id, i.created_at, i.user_id, u.name as user_name
        from issues i
        join projects p
        on i.project_id = p.id
        join users u
        on i.user_id = u.id
        where i.id=$1 and p.deleted_at is null
        `,
        [issueId]
      );

      return result.rows;
    } catch (error) {
      this._loggingService.error(
        generateErrorLogMessage("Failed to get issue by id", error),
        {
          error,
          method: this.getIssueById.name,
          service: this.service,
        }
      );
      throw new ServerError();
    }
  }

  async editIssue(
    issueId: number,
    userId: number,
    editedIssue: UpdateIssueInput,
    oldIssue: IssueOutput
  ): Promise<{ id: number }[]> {
    let client;
    try {
      client = await this._pool.connect();
    } catch (error) {
      this._loggingService.error(
        generateErrorLogMessage("Failed to connect client", error),
        { error, method: this.editIssue.name, service: this.service }
      );
      throw new ServerError();
    }

    const changes: {
      field: string;
      oldValue?: string;
      newValue?: string;
    }[] = [];

    const fields: (keyof UpdateIssueInput)[] = [
      "description",
      "priority",
      "status",
      "title",
    ];

    try {
      await client.query("BEGIN");

      const result = await client.query<{ id: number }>(
        `
        update issues
        set title=$1, description=$2, status=$3, priority=$4
        where id=$5
        returning id
        `,
        [
          editedIssue.title,
          editedIssue.description,
          editedIssue.status,
          editedIssue.priority,
          issueId,
        ]
      );

      for (const field of fields) {
        if (
          oldIssue[field]?.toLowerCase() !== editedIssue[field]?.toLowerCase()
        ) {
          changes.push({
            field: field,
            oldValue: oldIssue[field],
            newValue: editedIssue[field],
          });
        }
      }

      await Promise.all(
        changes.map((c) =>
          this._issueHistoriesService.addIssueHistory(
            {
              issue_id: issueId,
              type: `edit_${c.field}` as IssueHistoriesTypeInput,
              user_id: userId,
              old_value: c.oldValue,
              new_value: c.newValue,
            },
            client
          )
        )
      );

      await client.query("COMMIT");

      if (result.rows.length !== 0) {
        this._loggingService.info("Edit issue success", {
          method: this.editIssue.name,
          service: this.service,
          issueId,
        });
      }

      return result.rows;
    } catch (error) {
      await client.query("ROLLBACK");

      this._loggingService.error(
        generateErrorLogMessage("Failed to edit issue", error),
        {
          error,
          method: this.editIssue.name,
          service: this.service,
        }
      );

      if (isPostgreError(error, postgreErrorCode.check)) {
        throw new UserError();
      }
      throw new ServerError();
    } finally {
      client.release();
    }
  }
}
