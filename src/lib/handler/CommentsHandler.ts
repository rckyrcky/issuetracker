import "server-only";
import ICollaborationsService from "../definitions/interfaces/ICollaborationsService";
import ICommentsService from "../definitions/interfaces/ICommentsService";
import IIssuesService from "../definitions/interfaces/IIssuesService";
import IProjectsService from "../definitions/interfaces/IProjectsService";
import {
  CommentOutput,
  CommentOutputPagination,
  NewCommentInput,
} from "../definitions/types/commentsType";
import {
  AuthorizationError,
  NotFoundError,
} from "../exceptions/customErrorClass";
import { AuthorizationHandler } from "./AuthorizationHandler";
import { generatePaginationData } from "../utils/dataUtils";
import { IssueOutput } from "../definitions/types/issuesType";

export default class CommentsHandler extends AuthorizationHandler {
  constructor(
    private readonly _commentsService: ICommentsService,
    private readonly _issuesService: IIssuesService,
    projectsService: IProjectsService,
    collaborationsService: ICollaborationsService
  ) {
    super(projectsService, collaborationsService);
  }

  /**
   * Gets issue by issue ID
   * @param issueId
   */
  async getIssueById(issueId: number): Promise<IssueOutput[]> {
    const issue = await this._issuesService.getIssueById(issueId);
    if (issue.length === 0) {
      throw new NotFoundError();
    }
    return issue;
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
   * Handle POST /api/projects/issues/{issue_id}/comments
   * @param comment
   * @param userId
   * @returns
   */
  async handlePostComment(
    comment: NewCommentInput,
    userId: number
  ): Promise<number> {
    const issue = await this.getIssueById(comment.issue_id);

    await this.isProjectSoftDeleted(issue[0].project_id!);

    await this.checkUserPermission(issue[0].project_id!, userId);

    const result = await this._commentsService.addComment(
      comment,
      issue[0].user_id,
      issue[0].title
    );

    return result[0].id;
  }

  /**
   * Handle GET /api/projects/issues/{issue_id}/comments
   * @param issueId
   * @param userId
   * @param page
   * @param orderByDate
   * @returns
   */
  async handleGetAllComments(
    issueId: number,
    userId: number,
    page: number = 1,
    orderByDate?: "ascending" | "descending"
  ): Promise<CommentOutputPagination> {
    const issue = await this.getIssueById(issueId);

    await this.isProjectSoftDeleted(issue[0].project_id!);

    await this.checkUserPermission(issue[0].project_id!, userId);

    const [comments, total] = await Promise.all([
      this._commentsService.getAllCommentsByIssueId(issueId, page, orderByDate),
      this._commentsService.getTotalComments(issueId),
    ]);

    const { hasMorePage, limit, nextPage, totalPages } = generatePaginationData(
      total,
      page
    );

    return {
      data: comments,
      pagination: { hasMorePage, nextPage, page, total, totalPages, limit },
    };
  }

  /**
   * Handle GET /api/projects/issues/comments/{comment_id}
   * @param commentId
   * @param userId
   * @returns
   */
  async handleGetCommentById(
    commentId: number,
    userId: number
  ): Promise<CommentOutput> {
    const _comment = await this._commentsService.getCommentById(commentId);

    if (_comment.length === 0) {
      throw new NotFoundError();
    }

    const issue = await this.getIssueById(_comment[0].issue_id!);

    await this.isProjectSoftDeleted(issue[0].project_id!);

    await this.checkUserPermission(issue[0].project_id!, userId);

    return _comment[0];
  }

  /**
   * Handle DELETE /api/projects/issues/comments/{comment_id}
   * @param commentId
   * @param userId
   * @returns
   */
  async handleDeleteComment(
    commentId: number,
    userId: number
  ): Promise<{ id: number }> {
    const _comment = await this.handleGetCommentById(commentId, userId);
    if (_comment.user_id !== userId) {
      throw new AuthorizationError();
    }

    const result = await this._commentsService.deleteComment(_comment.id!);
    return result[0];
  }
}
