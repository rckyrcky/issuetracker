import "server-only";
import ICollaborationsService from "../definitions/interfaces/ICollaborationsService";
import IProjectsService from "../definitions/interfaces/IProjectsService";
import { AuthorizationError } from "../exceptions/customErrorClass";
import { ProjectOutput } from "../definitions/types/projectsType";

export abstract class AuthorizationHandler {
  constructor(
    protected readonly _projectsService: IProjectsService,
    protected readonly _collaborationsService: ICollaborationsService
  ) {}

  /**
   * Verify project owner
   * @param projectId
   * @param userId
   */
  protected async verifyProjectOwner(
    projectId: number,
    userId: number
  ): Promise<ProjectOutput[]> {
    const _project = await this._projectsService.verifyProjectOwner(
      projectId,
      userId
    );
    if (_project.length === 0) {
      throw new AuthorizationError();
    }

    return _project;
  }

  /**
   * Verify project collaboration
   * @param projectId
   * @param userId
   */
  protected async verifyProjectCollaboration(
    projectId: number,
    userId: number
  ): Promise<void> {
    const _collaborations =
      await this._collaborationsService.verifyCollaboration(projectId, userId);
    if (_collaborations.length === 0) {
      throw new AuthorizationError();
    }
  }

  /**
   * Checks whether user is owner or collaborator
   * @param projectId
   * @param userId
   */
  protected async checkUserPermission(
    projectId: number,
    userId: number
  ): Promise<void> {
    const [owner, collaborator] = await Promise.all([
      this._projectsService.verifyProjectOwner(projectId, userId),
      this._collaborationsService.verifyCollaboration(projectId, userId),
    ]);

    if (owner.length === 0 && collaborator.length === 0) {
      throw new AuthorizationError();
    }
  }
}

/**
 * For testing only
 */
export class FakeAuthorizationHandler extends AuthorizationHandler {
  constructor(
    projectsService: IProjectsService,
    collaborationService: ICollaborationsService
  ) {
    super(projectsService, collaborationService);
  }

  async _verifyProjectOwner(projectId: number, userId: number) {
    return await this.verifyProjectOwner(projectId, userId);
  }

  async _verifyProjectCollaboration(projectId: number, userId: number) {
    return await this.verifyProjectCollaboration(projectId, userId);
  }

  async _checkUserPermission(projectId: number, userId: number) {
    return await this.checkUserPermission(projectId, userId);
  }
}
