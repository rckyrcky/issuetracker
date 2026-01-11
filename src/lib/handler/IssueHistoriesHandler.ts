import ICollaborationsService from "../definitions/interfaces/ICollaborationsService";
import IIssueHistoriesService from "../definitions/interfaces/IIssueHistoriesService";
import IIssuesService from "../definitions/interfaces/IIssuesService";
import IProjectsService from "../definitions/interfaces/IProjectsService";
import { IssueHistoriesCursorOutput } from "../definitions/types/issueHistoriesType";
import { NotFoundError } from "../exceptions/customErrorClass";
import { generateCursorPaginationData } from "../utils/dataUtils";
import { AuthorizationHandler } from "./AuthorizationHandler";

export default class IssueHistoriesHandler extends AuthorizationHandler {
  constructor(
    private readonly _issueHistoriesService: IIssueHistoriesService,
    private readonly _issuesService: IIssuesService,
    _projectsService: IProjectsService,
    _collaborationsService: ICollaborationsService
  ) {
    super(_projectsService, _collaborationsService);
  }

  /**
   * Handle GET /api/projects/issues/{issue_id}/history
   * @param issueId
   * @param userId
   * @param cursor
   * @returns
   */
  async handleGetIssueHistories(
    issueId: number,
    userId: number,
    cursor?: number
  ): Promise<IssueHistoriesCursorOutput> {
    const result = await this._issuesService.getIssueById(issueId);
    if (result.length === 0) {
      throw new NotFoundError();
    }

    await this.checkUserPermission(result[0].project_id!, userId);

    const result2 = await this._issueHistoriesService.getIssueHistories(
      issueId,
      cursor
    );

    const { data, hasMore, nextCursor } = generateCursorPaginationData(result2);

    return {
      data,
      pagination: { hasMore, nextCursor },
    };
  }
}
