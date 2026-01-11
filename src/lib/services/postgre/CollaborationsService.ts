import "server-only";
import ICollaborationsService from "@/lib/definitions/interfaces/ICollaborationsService";
import {
  NewCollaborationInput,
  CollaborationProjectOutput,
  CollaboratorOutput,
} from "@/lib/definitions/types/collaborationsType";
import {
  postgreErrorCode,
  ServerError,
  UserError,
} from "@/lib/exceptions/customErrorClass";
import { CustomErrorMessages } from "@/lib/exceptions/customMessages";
import { Pool } from "pg";
import INotificationsService from "@/lib/definitions/interfaces/INotificationsService";
import { isPostgreError } from "@/lib/utils/dataUtils";
import ILoggingService from "@/lib/definitions/interfaces/ILoggingService";
import { generateErrorLogMessage } from "@/lib/utils/logUtils";

export default class CollaborationsService implements ICollaborationsService {
  constructor(
    private readonly _pool: Pool,
    private readonly _notificationsService: INotificationsService,
    private readonly _loggingService: ILoggingService
  ) {}

  private readonly service = this.constructor.name;

  async addCollaboration(
    projectOwnerId: number,
    collaboration: NewCollaborationInput,
    projectTitle: string
  ): Promise<{ id: number }[]> {
    let client;

    try {
      client = await this._pool.connect();
    } catch (error) {
      this._loggingService.error(
        generateErrorLogMessage("Failed connect to client", error),
        { error, method: this.addCollaboration.name, service: this.service }
      );
      throw new ServerError();
    }

    try {
      await client.query("BEGIN");

      const result = await client.query<{ id: number }>(
        `
              insert into collaborations(project_id, user_id)
              values ($1,$2)
              returning id
              `,
        [collaboration.project_id, collaboration.user_id]
      );

      await this._notificationsService.addNotification(
        {
          message: "added you as a collaborator on",
          type: "add_collaboration",
          user_id: collaboration.user_id,
          actor_id: projectOwnerId,
          entity_id: collaboration.project_id,
          entity_type: "project",
          entity_name: projectTitle,
        },
        client
      );

      await client.query("COMMIT");
      return result.rows;
    } catch (error) {
      await client.query("ROLLBACK");

      this._loggingService.error(
        generateErrorLogMessage("Failed to add collaboration", error),
        {
          error,
          method: this.addCollaboration.name,
          service: this.service,
        }
      );

      if (isPostgreError(error, postgreErrorCode.foreignKey)) {
        throw new UserError();
      }

      if (isPostgreError(error, postgreErrorCode.unique)) {
        throw new UserError(CustomErrorMessages.etc.doubleCollaborator);
      }

      throw new ServerError();
    } finally {
      client.release();
    }
  }

  async getListOfCollaborators(
    projectId: number
  ): Promise<CollaboratorOutput[]> {
    try {
      const result = await this._pool.query<CollaboratorOutput>(
        `
          select c.user_id, coll.name, coll.email
          from collaborations c
          join projects p
          on c.project_id=p.id
          join users coll
          on c.user_id=coll.id
          where c.project_id=$1 and p.deleted_at is null
              `,
        [projectId]
      );
      return result.rows;
    } catch (error) {
      this._loggingService.error(
        generateErrorLogMessage("Failed to get list of collaborators", error),
        {
          error,
          method: this.getListOfCollaborators.name,
          service: this.service,
        }
      );
      throw new ServerError();
    }
  }

  async getListOfCollaborationProjects(
    userId: number,
    page: number = 1
  ): Promise<CollaborationProjectOutput[]> {
    const limit = 10;
    const offset = (page - 1) * limit;

    let query = `
          select p.id, p.name, u.name as project_owner
          from collaborations c
          join projects p
          on c.project_id=p.id
          join users u
          on p.user_id=u.id`;

    const params: unknown[] = [userId];

    let filterQuery = ` where c.user_id=$1 and p.deleted_at is null`;

    params.push(offset);
    filterQuery += ` order by p.created_at desc, p.name asc limit 10 offset $${params.length}`;

    query += filterQuery;

    try {
      const result = await this._pool.query<CollaborationProjectOutput>(
        query,
        params
      );
      return result.rows;
    } catch (error) {
      this._loggingService.error(
        generateErrorLogMessage(
          "Failed to get list collaboration projects",
          error
        ),
        {
          error,
          method: this.getListOfCollaborationProjects.name,
          service: this.service,
        }
      );
      throw new ServerError();
    }
  }

  async getTotalListOfCollaborationProjects(userId: number): Promise<number> {
    let query = `
          select count(*)
          from collaborations c
          join projects p
          on c.project_id=p.id
          join users u
          on p.user_id=u.id`;

    const params: unknown[] = [userId];

    const filterQuery = ` where c.user_id=$1 and p.deleted_at is null`;

    query += filterQuery;

    try {
      const result = await this._pool.query<{ count: string }>(query, params);
      return parseInt(result.rows[0].count, 10);
    } catch (error) {
      this._loggingService.error(
        generateErrorLogMessage(
          "Failed to get total list of collaboration projects",
          error
        ),
        {
          error,
          method: this.getTotalListOfCollaborationProjects.name,
          service: this.service,
        }
      );
      throw new ServerError();
    }
  }

  async deleteCollaboration(
    projectId: number,
    userId: number
  ): Promise<{ id: number }[]> {
    try {
      const result = await this._pool.query<{ id: number }>(
        `
              delete from collaborations
              where project_id=$1 and user_id=$2
              returning id
              `,
        [projectId, userId]
      );
      return result.rows;
    } catch (error) {
      this._loggingService.error(
        generateErrorLogMessage("Failed to delete collaboration", error),
        {
          error,
          method: this.deleteCollaboration.name,
          service: this.service,
        }
      );
      if (isPostgreError(error, postgreErrorCode.foreignKey)) {
        throw new UserError();
      }
      throw new ServerError();
    }
  }

  async verifyCollaboration(
    projectId: number,
    userId: number
  ): Promise<{ id: number }[]> {
    try {
      const result = await this._pool.query<{ id: number }>(
        `
        select id from collaborations
        where project_id=$1 and user_id=$2
              `,
        [projectId, userId]
      );
      return result.rows;
    } catch (error) {
      this._loggingService.error(
        generateErrorLogMessage("Verify collaboration failed", error),
        {
          error,
          method: this.verifyCollaboration.name,
          service: this.service,
        }
      );
      throw new ServerError();
    }
  }
}
