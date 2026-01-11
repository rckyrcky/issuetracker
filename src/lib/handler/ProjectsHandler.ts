import "server-only";
import ICollaborationsService from "../definitions/interfaces/ICollaborationsService";
import IProjectsService from "../definitions/interfaces/IProjectsService";
import {
  NewProjectInput,
  ProjectCursorOutput,
  ProjectOutput,
  ProjectPaginationOutput,
  UpdateProjectInput,
} from "../definitions/types/projectsType";
import { NotFoundError } from "../exceptions/customErrorClass";
import { AuthorizationHandler } from "./AuthorizationHandler";
import {
  generateCursorPaginationData,
  generatePaginationData,
} from "../utils/dataUtils";

export default class ProjectsHandler extends AuthorizationHandler {
  constructor(
    projectsService: IProjectsService,
    collaborationsService: ICollaborationsService
  ) {
    super(projectsService, collaborationsService);
  }

  /**
   * Handle POST /api/projects
   * @param project
   * @returns
   */
  async handlePostProject(project: NewProjectInput): Promise<number> {
    const result = await this._projectsService.addProject(project);
    return result[0].id;
  }

  /**
   * Handle GET /api/projects
   * @param userId
   * @param page
   * @param search
   * @returns
   */
  async handleGetAllProjects(
    userId: number,
    page: number = 1,
    search?: string
  ): Promise<ProjectPaginationOutput> {
    const [allProjects, totalAllProjects] = await Promise.all([
      this._projectsService.getAllProjects(userId, page, search),
      this._projectsService.getTotalProjects(userId, search),
    ]);

    const { hasMorePage, limit, nextPage, totalPages } = generatePaginationData(
      totalAllProjects,
      page
    );

    return {
      data: allProjects,
      pagination: {
        hasMorePage,
        nextPage,
        page,
        total: totalAllProjects,
        totalPages,
        limit,
      },
    };
  }

  /**
   * Handle GET /api/projects/restore
   * @param userId
   * @param cursor
   * @returns
   */
  async handleGetAllSoftDeletedProjects(
    userId: number,
    cursor?: number
  ): Promise<ProjectCursorOutput> {
    const result = await this._projectsService.getAllSoftDeletedProjects(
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
   * Handle GET /api/projects/{project_id}
   * @param projectId
   * @param userId
   * @returns
   */
  async handleGetProjectById(
    projectId: number,
    userId: number
  ): Promise<ProjectOutput> {
    await this.checkUserPermission(projectId, userId);

    const [project, collaborator] = await Promise.all([
      this._projectsService.getProjectById(projectId),
      this._collaborationsService.getListOfCollaborators(projectId),
    ]);

    if (project.length === 0) {
      throw new NotFoundError();
    }

    return {
      id: project[0].id,
      name: project[0].name,
      collaborator,
    };
  }

  /**
   * Handle PATCH /api/projects/{project_id}
   * @param projectId
   * @param userId
   * @param project
   * @returns
   */
  async handlePatchProject(
    projectId: number,
    userId: number,
    project: UpdateProjectInput
  ): Promise<number> {
    await this.verifyProjectOwner(projectId, userId);

    const result = await this._projectsService.editProject(projectId, project);

    if (result.length === 0) {
      throw new NotFoundError();
    }
    return result[0].id;
  }

  /**
   * Handle DELETE /api/projects/{project_id}
   * @param projectId
   * @param userId
   * @returns
   */
  async handleSoftDeleteProject(
    projectId: number,
    userId: number
  ): Promise<number> {
    await this.verifyProjectOwner(projectId, userId);

    const result = await this._projectsService.softDeleteProject(projectId);

    if (result.length === 0) {
      throw new NotFoundError();
    }
    return result[0].id;
  }

  /**
   * Handle PATCH /api/projects/{project_id}/restore
   * @param projectId
   * @param userId
   * @returns
   */
  async handleRestoreSoftDeletedProject(
    projectId: number,
    userId: number
  ): Promise<number> {
    await this.verifyProjectOwner(projectId, userId);

    const result = await this._projectsService.restoreSoftDeletedProject(
      projectId
    );

    if (result.length === 0) {
      throw new NotFoundError();
    }

    return result[0].id;
  }
}
