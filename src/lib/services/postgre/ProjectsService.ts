import "server-only";
import IProjectsService from "@/lib/definitions/interfaces/IProjectsService";
import {
  NewProjectInput,
  ProjectOutput,
  UpdateProjectInput,
} from "@/lib/definitions/types/projectsType";
import {
  NotFoundError,
  postgreErrorCode,
  ServerError,
} from "@/lib/exceptions/customErrorClass";
import { isPostgreError } from "@/lib/utils/dataUtils";
import { Pool } from "pg";
import ILoggingService from "@/lib/definitions/interfaces/ILoggingService";
import { generateErrorLogMessage } from "@/lib/utils/logUtils";

export default class ProjectsService implements IProjectsService {
  constructor(
    private readonly _pool: Pool,
    private readonly _loggingService: ILoggingService
  ) {}

  private readonly service = this.constructor.name;

  async addProject(project: NewProjectInput): Promise<{ id: number }[]> {
    try {
      const result = await this._pool.query<{ id: number }>(
        `
      insert into projects(name, user_id)
      values ($1, $2)
      returning id
      `,
        [project.name, project.user_id]
      );

      if (result.rows.length !== 0) {
        this._loggingService.info("Create project success", {
          id: result.rows[0].id,
          user_id: project.user_id,
          service: this.service,
          method: this.addProject.name,
        });
      }

      return result.rows;
    } catch (error) {
      this._loggingService.error(
        generateErrorLogMessage("Failed to create project", error),
        { error, service: this.service, method: this.addProject.name }
      );

      if (isPostgreError(error, postgreErrorCode.foreignKey)) {
        throw new NotFoundError();
      }
      throw new ServerError();
    }
  }

  async getAllProjects(
    userId: number,
    page: number = 1,
    search?: string
  ): Promise<ProjectOutput[]> {
    const limit = 10;
    const offset = (page - 1) * limit;

    let query = `
        select p.id, p.name from projects p
        `;

    const params: unknown[] = [userId];

    let filterQuery = ` where p.deleted_at is null`;

    if (search) {
      params.push(`%${search}%`);
      filterQuery += ` and (p.user_id=$1 or exists(select 1 from collaborations c where c.user_id=$1 and c.project_id=p.id)) and p.name ilike $${params.length}`;
    } else {
      filterQuery += ` and p.user_id=$1`;
    }

    params.push(offset);
    filterQuery += ` order by p.created_at desc limit 10 offset $${params.length}`;

    query += filterQuery;

    try {
      const result = await this._pool.query<ProjectOutput>(query, params);
      return result.rows;
    } catch (error) {
      this._loggingService.error(
        generateErrorLogMessage("Failed to get all projects", error),
        { error, service: this.service, method: this.getAllProjects.name }
      );
      throw new ServerError();
    }
  }

  async getTotalProjects(userId: number, search?: string): Promise<number> {
    let query = `
        select count(*) from projects p
        `;

    const params: unknown[] = [userId];

    let filterQuery = ` where p.deleted_at is null`;

    if (search) {
      params.push(`%${search}%`);
      filterQuery += ` and (p.user_id=$1 or exists(select 1 from collaborations c where c.user_id=$1 and c.project_id=p.id)) and p.name ilike $${params.length}`;
    } else {
      filterQuery += ` and p.user_id=$1`;
    }

    query += filterQuery;

    try {
      const result = await this._pool.query<{ count: string }>(query, params);
      return parseInt(result.rows[0].count, 10);
    } catch (error) {
      this._loggingService.error(
        generateErrorLogMessage("Failed to get total projects", error),
        { error, service: this.service, method: this.getTotalProjects.name }
      );
      throw new ServerError();
    }
  }

  async getAllSoftDeletedProjects(
    userId: number,
    cursor?: number
  ): Promise<ProjectOutput[]> {
    const limit = 10;
    let query = `select id,name from projects`;

    const params: unknown[] = [userId];

    let filterQuery = ` where user_id=$1 and deleted_at is not null`;

    if (typeof cursor === "number") {
      params.push(cursor);
      filterQuery += ` and id < $${params.length}`;
    }

    params.push(limit + 1);
    filterQuery += ` order by id desc limit $${params.length}`;

    query += filterQuery;

    try {
      const result = await this._pool.query<ProjectOutput>(query, params);
      return result.rows;
    } catch (error) {
      this._loggingService.error(
        generateErrorLogMessage("Failed to get soft deleted projects", error),
        {
          error,
          service: this.service,
          method: this.getAllSoftDeletedProjects.name,
        }
      );
      throw new ServerError();
    }
  }

  async getProjectById(projectId: number): Promise<ProjectOutput[]> {
    try {
      const result = await this._pool.query<ProjectOutput>(
        `select id,name from projects
      where id=$1 and deleted_at is null
      `,
        [projectId]
      );

      return result.rows;
    } catch (error) {
      this._loggingService.error(
        generateErrorLogMessage("Failed to get project by id", error),
        { error, service: this.service, method: this.getProjectById.name }
      );
      throw new ServerError();
    }
  }

  async getSoftDeletedProjectById(projectId: number): Promise<ProjectOutput[]> {
    try {
      const result = await this._pool.query<ProjectOutput>(
        `select id,name from projects
      where id=$1 and deleted_at is not null
      `,
        [projectId]
      );

      return result.rows;
    } catch (error) {
      this._loggingService.error(
        generateErrorLogMessage(
          "Failed to get soft deleted project by id",
          error
        ),
        {
          error,
          service: this.service,
          method: this.getSoftDeletedProjectById.name,
        }
      );
      throw new ServerError();
    }
  }

  async editProject(
    projectId: number,
    project: UpdateProjectInput
  ): Promise<{ id: number }[]> {
    try {
      const result = await this._pool.query<{ id: number }>(
        `
        update projects
        set name=$1
        where id=$2 and deleted_at is null
        returning id
      `,
        [project.name, projectId]
      );

      if (result.rows.length !== 0) {
        this._loggingService.info("Edit project success", {
          projectId,
          service: this.service,
          method: this.editProject.name,
        });
      }

      return result.rows;
    } catch (error) {
      this._loggingService.error(
        generateErrorLogMessage("Failed to edit project", error),
        { error, service: this.service, method: this.editProject.name }
      );
      throw new ServerError();
    }
  }

  async softDeleteProject(projectId: number): Promise<{ id: number }[]> {
    try {
      const result = await this._pool.query<{ id: number }>(
        `
        update projects
        set deleted_at=NOW()
        where id=$1 and deleted_at is null
        returning id
      `,
        [projectId]
      );

      if (result.rows.length !== 0) {
        this._loggingService.info("Soft delete project success", {
          method: this.softDeleteProject.name,
          service: this.service,
          projectId,
        });
      }

      return result.rows;
    } catch (error) {
      this._loggingService.error(
        generateErrorLogMessage("Failed to soft delete project", error),
        { error, service: this.service, method: this.softDeleteProject.name }
      );
      throw new ServerError();
    }
  }

  async restoreSoftDeletedProject(
    projectId: number
  ): Promise<{ id: number }[]> {
    try {
      const result = await this._pool.query<{ id: number }>(
        `
        update projects
        set deleted_at=null
        where id=$1 and deleted_at is not null
        returning id
      `,
        [projectId]
      );

      if (result.rows.length !== 0) {
        this._loggingService.info("Restore project success", {
          method: this.restoreSoftDeletedProject.name,
          service: this.service,
          projectId,
        });
      }

      return result.rows;
    } catch (error) {
      this._loggingService.error(
        generateErrorLogMessage("Failed to restore project", error),
        {
          error,
          service: this.service,
          method: this.restoreSoftDeletedProject.name,
        }
      );
      throw new ServerError();
    }
  }

  async verifyProjectOwner(
    projectId: number,
    userId: number
  ): Promise<ProjectOutput[]> {
    try {
      const result = await this._pool.query<ProjectOutput>(
        `
        select id, name from projects
        where id=$1 and user_id=$2
      `,
        [projectId, userId]
      );
      return result.rows;
    } catch (error) {
      this._loggingService.error(
        generateErrorLogMessage("Verify project owner failed", error),
        { method: this.verifyProjectOwner.name, service: this.service, error }
      );
      throw new ServerError();
    }
  }
}
