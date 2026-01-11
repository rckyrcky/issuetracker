import "server-only";
import ICollaborationsService from "../definitions/interfaces/ICollaborationsService";
import IIssuesService from "../definitions/interfaces/IIssuesService";
import IProjectsService from "../definitions/interfaces/IProjectsService";
import {
  IssueOutput,
  IssueOutputPagination,
  IssuePriorityType,
  IssueStatusType,
  NewIssueInput,
  UpdateIssueInput,
} from "../definitions/types/issuesType";
import { NotFoundError } from "../exceptions/customErrorClass";
import { AuthorizationHandler } from "./AuthorizationHandler";
import { generatePaginationData } from "../utils/dataUtils";

export default class IssuesHandler extends AuthorizationHandler {
  constructor(
    projectsService: IProjectsService,
    collaborationsService: ICollaborationsService,
    private readonly _issuesService: IIssuesService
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
   * Handle POST /api/projects/{project_id}/issues
   * @param issue
   * @param userId
   * @returns
   */
  async handlePostIssue(issue: NewIssueInput, userId: number): Promise<number> {
    await this.isProjectSoftDeleted(issue.project_id);

    await this.checkUserPermission(issue.project_id, userId);

    const result = await this._issuesService.addIssue(issue);
    return result[0].id;
  }

  /**
   * Handle GET /api/projects/{project_id}/issues
   * @param projectId
   * @param userId
   * @param page
   * @param status
   * @param priority
   * @returns
   */
  async handleGetAllIssues(
    projectId: number,
    userId: number,
    page: number = 1,
    status?: IssueStatusType,
    priority?: IssuePriorityType
  ): Promise<IssueOutputPagination> {
    await this.isProjectSoftDeleted(projectId);

    await this.checkUserPermission(projectId, userId);

    const [issues, total] = await Promise.all([
      this._issuesService.getAllIssues(projectId, page, status, priority),
      this._issuesService.getTotalIssues(projectId, status, priority),
    ]);

    const { hasMorePage, nextPage, totalPages, limit } = generatePaginationData(
      total,
      page
    );

    return {
      data: issues,
      pagination: {
        total,
        page,
        totalPages,
        hasMorePage,
        nextPage,
        limit,
      },
    };
  }

  /**
   * Handle GET /api/projects/issues/{issue_id}
   * @param issueId
   * @param userId
   * @returns
   */
  async handleGetIssueById(
    issueId: number,
    userId: number
  ): Promise<IssueOutput> {
    const result = await this._issuesService.getIssueById(issueId);
    if (result.length === 0) {
      throw new NotFoundError();
    }

    await this.checkUserPermission(result[0].project_id!, userId);
    return result[0];
  }

  /**
   * Handle PATCH /api/projects/issues/{issue_id}
   * @param issueId
   * @param userId
   * @param issue
   * @returns
   */
  async handlePatchIssue(
    issueId: number,
    userId: number,
    issue: UpdateIssueInput
  ): Promise<number> {
    const oldIssue = await this.handleGetIssueById(issueId, userId);
    const result = await this._issuesService.editIssue(
      issueId,
      userId,
      issue,
      oldIssue
    );
    if (result.length === 0) {
      throw new NotFoundError();
    }
    return result[0].id;
  }
}
