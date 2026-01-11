import "server-only";
import ICollaborationsService from "../definitions/interfaces/ICollaborationsService";
import IProjectsService from "../definitions/interfaces/IProjectsService";
import IUsersService from "../definitions/interfaces/IUsersService";
import {
  CollaborationProjectPaginationOutput,
  NewCollaborationInput,
} from "../definitions/types/collaborationsType";
import { NotFoundError, UserError } from "../exceptions/customErrorClass";
import { CustomErrorMessages } from "../exceptions/customMessages";
import { AuthorizationHandler } from "./AuthorizationHandler";
import { generatePaginationData } from "../utils/dataUtils";

export default class CollaborationsHandler extends AuthorizationHandler {
  constructor(
    collaborationsService: ICollaborationsService,
    projectsService: IProjectsService,
    private readonly _usersService: IUsersService
  ) {
    super(projectsService, collaborationsService);
  }

  /**
   * Checks if project is already soft deleted
   * @param projectId
   */
  async isProjectSoftDeleted(projectId: number): Promise<void> {
    const project = await this._projectsService.getSoftDeletedProjectById(
      projectId
    );

    if (project.length !== 0) {
      throw new NotFoundError();
    }
  }

  /**
   * Handle POST /api/projects/{project_id}/collaborations
   * @param projectId
   * @param email
   * @param userId
   * @returns
   */
  async handlePostCollaboration(
    projectId: number,
    email: string,
    userId: number
  ): Promise<number> {
    await this.isProjectSoftDeleted(projectId);

    const [project] = await this.verifyProjectOwner(projectId, userId);

    const targetUser = await this._usersService.getUserIdByEmail(email);
    if (targetUser.length === 0) {
      throw new NotFoundError();
    }

    if (targetUser[0].id === userId) {
      throw new UserError(CustomErrorMessages.etc.collaborateWithSelf);
    }

    const collaboration: NewCollaborationInput = {
      project_id: projectId,
      user_id: targetUser[0].id,
    };

    const result = await this._collaborationsService.addCollaboration(
      userId,
      collaboration,
      project.name
    );

    return result[0].id;
  }

  /**
   * Handle GET /api/projects/collaborations
   * @param userId
   * @param page
   * @returns
   */
  async handleGetAllColaborationProjects(
    userId: number,
    page: number = 1
  ): Promise<CollaborationProjectPaginationOutput> {
    const [allCollaborationsProjects, totalAllCollaborationsProjects] =
      await Promise.all([
        this._collaborationsService.getListOfCollaborationProjects(
          userId,
          page
        ),
        this._collaborationsService.getTotalListOfCollaborationProjects(userId),
      ]);

    const { hasMorePage, limit, nextPage, totalPages } = generatePaginationData(
      totalAllCollaborationsProjects,
      page
    );

    return {
      data: allCollaborationsProjects,
      pagination: {
        hasMorePage,
        nextPage,
        limit,
        total: totalAllCollaborationsProjects,
        page,
        totalPages,
      },
    };
  }

  /**
   * Handle DELETE /api/projects/{project_id}/collaborations
   * @param projectId
   * @param email
   * @param userId
   * @returns
   */
  async handleDeleteCollaboration(
    projectId: number,
    email: string,
    userId: number
  ): Promise<number> {
    await this.isProjectSoftDeleted(projectId);

    await this.verifyProjectOwner(projectId, userId);

    const targetUser = await this._usersService.getUserIdByEmail(email);
    if (targetUser.length === 0) {
      throw new NotFoundError();
    }

    if (targetUser[0].id === userId) {
      throw new UserError();
    }

    const result = await this._collaborationsService.deleteCollaboration(
      projectId,
      targetUser[0].id!
    );

    if (result.length === 0) {
      throw new NotFoundError();
    }

    return result[0].id;
  }
}
