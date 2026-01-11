import "server-only";
import { CommentOutput, NewCommentInput } from "../types/commentsType";

export default interface ICommentsService {
  /**
   * Creates a new comment
   * @param comment
   * @param issueOwnerId
   * @param issueTitle
   */
  addComment(
    comment: NewCommentInput,
    issueOwnerId: number,
    issueTitle: string
  ): Promise<{ id: number }[]>;

  /**
   * Gets all comments by issue ID
   * @param issueId
   * @param page
   * @param orderByDate
   */
  getAllCommentsByIssueId(
    issueId: number,
    page?: number,
    orderByDate?: "ascending" | "descending"
  ): Promise<CommentOutput[]>;

  /**
   * Gets total number of comments
   * @param issueId
   */
  getTotalComments(issueId: number): Promise<number>;

  /**
   * Gets an comment by ID
   * @param commentId
   */
  getCommentById(commentId: number): Promise<CommentOutput[]>;

  /**
   * Deletes an comment by ID
   * @param commentId
   */
  deleteComment(commentId: number): Promise<{ id: number }[]>;
}
