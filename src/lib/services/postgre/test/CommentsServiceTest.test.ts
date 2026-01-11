import { Pool, PoolClient } from "pg";
import CommentsService from "../CommentsService";
import IIssueHistoriesService from "@/lib/definitions/interfaces/IIssueHistoriesService";
import INotificationsService from "@/lib/definitions/interfaces/INotificationsService";
import ILoggingService from "@/lib/definitions/interfaces/ILoggingService";
import {
  NewCommentInput,
  CommentOutput,
} from "@/lib/definitions/types/commentsType";
import {
  postgreErrorCode,
  ServerError,
  UserError,
} from "@/lib/exceptions/customErrorClass";

describe("CommentsService", () => {
  let service: CommentsService;
  let mockPool: jest.Mocked<Pool>;
  let mockClient: jest.Mocked<PoolClient>;
  let mockIssueHistoriesService: jest.Mocked<IIssueHistoriesService>;
  let mockNotificationsService: jest.Mocked<INotificationsService>;
  let mockLoggingService: jest.Mocked<ILoggingService>;

  beforeEach(() => {
    mockClient = {
      query: jest.fn(),
      release: jest.fn(),
    } as unknown as jest.Mocked<PoolClient>;

    mockPool = {
      query: jest.fn(),
      connect: jest.fn(),
    } as unknown as jest.Mocked<Pool>;

    mockIssueHistoriesService = {
      addIssueHistory: jest.fn(),
    } as unknown as jest.Mocked<IIssueHistoriesService>;

    mockNotificationsService = {
      addNotification: jest.fn(),
    } as unknown as jest.Mocked<INotificationsService>;

    mockLoggingService = {
      error: jest.fn(),
      info: jest.fn(),
      warning: jest.fn(),
    } as jest.Mocked<ILoggingService>;

    (mockPool.connect as jest.Mock).mockResolvedValue(mockClient);

    service = new CommentsService(
      mockPool,
      mockIssueHistoriesService,
      mockNotificationsService,
      mockLoggingService
    );
  });

  describe("addComment", () => {
    const commentInput: NewCommentInput = {
      content: "New comment",
      issue_id: 1,
      user_id: 2,
    };
    const issueOwnerId = 1;
    const issueTitle = "Test Issue";

    it("should add comment, history, and notification on success", async () => {
      // Arrange
      const expectedResult = [{ id: 123 }];
      (mockClient.query as jest.Mock)
        .mockResolvedValueOnce({ rows: [] }) // BEGIN
        .mockResolvedValueOnce({ rows: expectedResult }) // INSERT
        .mockResolvedValueOnce({ rows: [] }); // COMMIT

      (
        mockIssueHistoriesService.addIssueHistory as jest.Mock
      ).mockResolvedValue(undefined);
      (mockNotificationsService.addNotification as jest.Mock).mockResolvedValue(
        undefined
      );

      // Act
      const result = await service.addComment(
        commentInput,
        issueOwnerId,
        issueTitle
      );

      // Assert
      expect(mockPool.connect).toHaveBeenCalled();
      expect(mockClient.query).toHaveBeenCalledWith("BEGIN");
      expect(mockClient.query).toHaveBeenCalledWith(expect.any(String), [
        commentInput.content,
        commentInput.issue_id,
        commentInput.user_id,
      ]);
      expect(mockIssueHistoriesService.addIssueHistory).toHaveBeenCalledWith(
        expect.any(Object),
        mockClient
      );
      expect(mockNotificationsService.addNotification).toHaveBeenCalledWith(
        expect.any(Object),
        mockClient
      );
      expect(mockClient.query).toHaveBeenCalledWith("COMMIT");
      expect(mockClient.query).not.toHaveBeenCalledWith("ROLLBACK");
      expect(mockClient.release).toHaveBeenCalled();
      expect(mockLoggingService.error).not.toHaveBeenCalled();
      expect(result).toEqual(expectedResult);
    });

    it("should throw UserError on foreign key violation", async () => {
      // Arrange
      (mockClient.query as jest.Mock)
        .mockResolvedValueOnce({ rows: [] }) // BEGIN
        .mockRejectedValueOnce({ code: postgreErrorCode.foreignKey }); // INSERT failed

      // Act & Assert
      await expect(
        service.addComment(commentInput, issueOwnerId, issueTitle)
      ).rejects.toThrow(UserError);

      // Assert
      expect(mockPool.connect).toHaveBeenCalled();
      expect(mockClient.query).toHaveBeenCalledWith("BEGIN");
      expect(mockClient.query).toHaveBeenCalledWith("ROLLBACK");
      expect(mockClient.query).not.toHaveBeenCalledWith("COMMIT");
      expect(mockLoggingService.error).toHaveBeenCalled();
      expect(mockIssueHistoriesService.addIssueHistory).not.toHaveBeenCalled();
      expect(mockNotificationsService.addNotification).not.toHaveBeenCalled();
      expect(mockClient.release).toHaveBeenCalled();
    });

    it("should throw ServerError on general database error", async () => {
      // Arrange
      const generalError = new Error("General DB error");
      (mockClient.query as jest.Mock)
        .mockResolvedValueOnce({ rows: [] }) // BEGIN
        .mockRejectedValueOnce(generalError); // INSERT failed

      // Act & Assert
      await expect(
        service.addComment(commentInput, issueOwnerId, issueTitle)
      ).rejects.toThrow(ServerError);

      // Assert
      expect(mockClient.query).toHaveBeenCalledWith("ROLLBACK");
      expect(mockLoggingService.error).toHaveBeenCalled();
      expect(mockClient.release).toHaveBeenCalled();
    });

    it("should rollback if issue history service fails", async () => {
      // Arrange
      const historyError = new ServerError("History service failed");
      (mockClient.query as jest.Mock)
        .mockResolvedValueOnce({ rows: [] }) // BEGIN
        .mockResolvedValueOnce({ rows: [{ id: 123 }] }); // INSERT success

      (
        mockIssueHistoriesService.addIssueHistory as jest.Mock
      ).mockRejectedValue(historyError); // History failed

      // Act & Assert
      await expect(
        service.addComment(commentInput, issueOwnerId, issueTitle)
      ).rejects.toThrow(ServerError);

      // Assert
      expect(mockClient.query).toHaveBeenCalledWith("ROLLBACK");
      expect(mockLoggingService.error).toHaveBeenCalledWith(
        expect.any(String),
        expect.any(Object)
      );
      expect(mockNotificationsService.addNotification).not.toHaveBeenCalled();
      expect(mockClient.release).toHaveBeenCalled();
    });

    it("should rollback if notification service fails", async () => {
      // Arrange
      const notificationError = new ServerError("Notification service failed");
      (mockClient.query as jest.Mock)
        .mockResolvedValueOnce({ rows: [] }) // BEGIN
        .mockResolvedValueOnce({ rows: [{ id: 123 }] }); // INSERT success

      (
        mockIssueHistoriesService.addIssueHistory as jest.Mock
      ).mockResolvedValue(undefined); // History success
      (mockNotificationsService.addNotification as jest.Mock).mockRejectedValue(
        notificationError
      );

      // Act & Assert
      await expect(
        service.addComment(commentInput, issueOwnerId, issueTitle)
      ).rejects.toThrow(ServerError);

      // Assert
      expect(mockClient.query).toHaveBeenCalledWith("ROLLBACK");
      expect(mockLoggingService.error).toHaveBeenCalledWith(
        expect.any(String),
        expect.any(Object)
      );
      expect(mockClient.release).toHaveBeenCalled();
    });

    it("should throw error if pool.connect fails", async () => {
      // Arrange
      const connectionError = new ServerError();
      (mockPool.connect as jest.Mock).mockRejectedValue(connectionError);

      // Act & Assert
      await expect(
        service.addComment(commentInput, issueOwnerId, issueTitle)
      ).rejects.toThrow(connectionError);

      // Assert
      expect(mockPool.connect).toHaveBeenCalled();
      expect(mockClient.query).not.toHaveBeenCalled();
      expect(mockLoggingService.error).toHaveBeenCalled();
      expect(mockClient.release).not.toHaveBeenCalled();
    });
  });

  describe("getAllCommentsByIssueId", () => {
    it("should get comments with default pagination and ascending order", async () => {
      // Arrange
      const issueId = 1;
      const expectedComments: CommentOutput[] = [
        {
          id: 1,
          content: "Comment 1",
          issue_id: 1,
          user_id: 2,
          user_name: "User A",
          created_at: new Date().toDateString(),
        },
      ];
      (mockPool.query as jest.Mock).mockResolvedValue({
        rows: expectedComments,
      });

      // Act
      const result = await service.getAllCommentsByIssueId(issueId);

      // Assert
      expect(mockPool.query).toHaveBeenCalledWith(expect.any(String), [
        issueId,
        0,
      ]);
      expect(result).toEqual(expectedComments);
      expect(mockLoggingService.error).not.toHaveBeenCalled();
    });

    it("should get comments with descending order", async () => {
      // Arrange
      const issueId = 1;
      (mockPool.query as jest.Mock).mockResolvedValue({ rows: [] });

      // Act
      await service.getAllCommentsByIssueId(issueId, 1, "descending");

      // Assert
      expect(mockPool.query).toHaveBeenCalledWith(expect.any(String), [
        issueId,
        0,
      ]);
    });

    it("should handle pagination (page 2)", async () => {
      // Arrange
      const issueId = 1;
      const offset = 10;
      (mockPool.query as jest.Mock).mockResolvedValue({ rows: [] });

      // Act
      await service.getAllCommentsByIssueId(issueId, 2);

      // Assert
      expect(mockPool.query).toHaveBeenCalledWith(expect.any(String), [
        issueId,
        offset,
      ]);
    });

    it("should throw ServerError on database error", async () => {
      // Arrange
      const error = new Error("DB Query Failed");
      (mockPool.query as jest.Mock).mockRejectedValue(error);

      // Act & Assert
      await expect(service.getAllCommentsByIssueId(1)).rejects.toThrow(
        ServerError
      );

      // Assert
      expect(mockLoggingService.error).toHaveBeenCalledWith(
        expect.any(String),
        expect.any(Object)
      );
    });
  });

  describe("getTotalComments", () => {
    it("should return the total count as a number", async () => {
      // Arrange
      const issueId = 1;
      (mockPool.query as jest.Mock).mockResolvedValue({
        rows: [{ count: "23" }],
      });

      // Act
      const result = await service.getTotalComments(issueId);

      // Assert
      expect(mockPool.query).toHaveBeenCalledWith(expect.any(String), [
        issueId,
      ]);
      expect(result).toBe(23);
      expect(mockLoggingService.error).not.toHaveBeenCalled();
    });

    it("should throw ServerError on database error", async () => {
      // Arrange
      const error = new Error("DB Query Failed");
      (mockPool.query as jest.Mock).mockRejectedValue(error);

      // Act & Assert
      await expect(service.getTotalComments(1)).rejects.toThrow(ServerError);

      // Assert
      expect(mockLoggingService.error).toHaveBeenCalled();
    });
  });

  describe("getCommentById", () => {
    it("should return the comment if found", async () => {
      // Arrange
      const commentId = 1;
      const expectedComment: CommentOutput[] = [
        {
          id: 1,
          content: "Comment 1",
          issue_id: 1,
          user_id: 2,
          created_at: new Date().toDateString(),
        },
      ];
      (mockPool.query as jest.Mock).mockResolvedValue({
        rows: expectedComment,
      });

      // Act
      const result = await service.getCommentById(commentId);

      // Assert
      expect(mockPool.query).toHaveBeenCalledWith(expect.any(String), [
        commentId,
      ]);
      expect(result).toEqual(expectedComment);
      expect(mockLoggingService.error).not.toHaveBeenCalled();
    });

    it("should return an empty array if not found", async () => {
      // Arrange
      (mockPool.query as jest.Mock).mockResolvedValue({ rows: [] });

      // Act
      const result = await service.getCommentById(999);

      // Assert
      expect(result).toEqual([]);
    });

    it("should throw ServerError on database error", async () => {
      // Arrange
      const error = new Error("DB Query Failed");
      (mockPool.query as jest.Mock).mockRejectedValue(error);

      // Act & Assert
      await expect(service.getCommentById(1)).rejects.toThrow(ServerError);

      // Assert
      expect(mockLoggingService.error).toHaveBeenCalled();
    });
  });

  describe("deleteComment", () => {
    it("should return the deleted id on success", async () => {
      // Arrange
      const commentId = 1;
      const expectedResult = [{ id: 1 }];
      (mockPool.query as jest.Mock).mockResolvedValue({
        rows: expectedResult,
      });

      // Act
      const result = await service.deleteComment(commentId);

      // Assert
      expect(mockPool.query).toHaveBeenCalledWith(expect.any(String), [
        commentId,
      ]);
      expect(result).toEqual(expectedResult);
      expect(mockLoggingService.error).not.toHaveBeenCalled();
    });

    it("should return an empty array if no comment was deleted", async () => {
      // Arrange
      (mockPool.query as jest.Mock).mockResolvedValue({ rows: [] });

      // Act
      const result = await service.deleteComment(999);

      // Assert
      expect(result).toEqual([]);
    });

    it("should throw ServerError on database error", async () => {
      // Arrange
      const error = new Error("DB Query Failed");
      (mockPool.query as jest.Mock).mockRejectedValue(error);

      // Act & Assert
      await expect(service.deleteComment(1)).rejects.toThrow(ServerError);

      // Assert
      expect(mockLoggingService.error).toHaveBeenCalled();
    });
  });
});
