import CommentsHandler from "../CommentsHandler";
import ICollaborationsService from "../../definitions/interfaces/ICollaborationsService";
import ICommentsService from "../../definitions/interfaces/ICommentsService";
import IIssuesService from "../../definitions/interfaces/IIssuesService";
import IProjectsService from "../../definitions/interfaces/IProjectsService";
import {
  CommentOutput,
  NewCommentInput,
} from "../../definitions/types/commentsType";
import {
  AuthorizationError,
  NotFoundError,
} from "../../exceptions/customErrorClass";
import { generatePaginationData } from "../../utils/dataUtils";
import { IssueOutput } from "../../definitions/types/issuesType";

jest.mock("../../utils/dataUtils", () => ({
  generatePaginationData: jest.fn(),
}));

const mockedGeneratePaginationData = generatePaginationData as jest.Mock;

describe("CommentsHandler", () => {
  let handler: CommentsHandler;
  let mockCommentsService: jest.Mocked<ICommentsService>;
  let mockIssuesService: jest.Mocked<IIssuesService>;
  let mockProjectsService: jest.Mocked<IProjectsService>;
  let mockCollaborationsService: jest.Mocked<ICollaborationsService>;

  const mockIssue: IssueOutput[] = [
    {
      id: 1,
      title: "Test Issue",
      project_id: 10,
      user_id: 2,
    } as IssueOutput,
  ];
  const mockComment: CommentOutput[] = [
    {
      id: 100,
      content: "Test Comment",
      issue_id: 1,
      user_id: 3,
      created_at: new Date().toDateString(),
    },
  ];

  beforeEach(() => {
    mockCommentsService = {
      addComment: jest.fn(),
      getAllCommentsByIssueId: jest.fn(),
      getTotalComments: jest.fn(),
      getCommentById: jest.fn(),
      deleteComment: jest.fn(),
    } as unknown as jest.Mocked<ICommentsService>;

    mockIssuesService = {
      getIssueById: jest.fn(),
    } as unknown as jest.Mocked<IIssuesService>;

    mockProjectsService = {
      getSoftDeletedProjectById: jest.fn(),
      verifyProjectOwner: jest.fn(),
    } as unknown as jest.Mocked<IProjectsService>;

    mockCollaborationsService = {
      verifyCollaboration: jest.fn(),
    } as unknown as jest.Mocked<ICollaborationsService>;

    handler = new CommentsHandler(
      mockCommentsService,
      mockIssuesService,
      mockProjectsService,
      mockCollaborationsService
    );

    jest.clearAllMocks();
    mockedGeneratePaginationData.mockClear();
  });

  describe("getIssueById", () => {
    it("should return issue if found", async () => {
      // Arrange
      (mockIssuesService.getIssueById as jest.Mock).mockResolvedValue(
        mockIssue
      );
      // Act
      const result = await handler.getIssueById(1);
      // Assert
      expect(result).toEqual(mockIssue);
    });

    it("should throw NotFoundError if issue not found", async () => {
      // Arrange
      (mockIssuesService.getIssueById as jest.Mock).mockResolvedValue([]);
      // Act & Assert
      await expect(handler.getIssueById(1)).rejects.toThrow(NotFoundError);
    });
  });

  describe("isProjectSoftDeleted", () => {
    it("should resolve if project is not soft deleted", async () => {
      // Arrange
      (
        mockProjectsService.getSoftDeletedProjectById as jest.Mock
      ).mockResolvedValue([]);
      // Act & Assert
      await expect(handler.isProjectSoftDeleted(1)).resolves.toBe(undefined);
    });

    it("should throw NotFoundError if project is soft deleted", async () => {
      // Arrange
      (
        mockProjectsService.getSoftDeletedProjectById as jest.Mock
      ).mockResolvedValue([{ id: 1 }]);
      // Act & Assert
      await expect(handler.isProjectSoftDeleted(1)).rejects.toThrow(
        NotFoundError
      );
    });
  });

  describe("handlePostComment", () => {
    const newComment: NewCommentInput = {
      content: "New comment",
      issue_id: 1,
      user_id: 3,
    };
    const userId = 3;

    it("should post a comment on success", async () => {
      // Arrange
      (mockIssuesService.getIssueById as jest.Mock).mockResolvedValue(
        mockIssue
      );
      (
        mockProjectsService.getSoftDeletedProjectById as jest.Mock
      ).mockResolvedValue([]);
      (mockProjectsService.verifyProjectOwner as jest.Mock).mockResolvedValue(
        []
      );
      (
        mockCollaborationsService.verifyCollaboration as jest.Mock
      ).mockResolvedValue([{ id: 1 }]);
      (mockCommentsService.addComment as jest.Mock).mockResolvedValue([
        { id: 123 },
      ]);

      // Act
      const result = await handler.handlePostComment(newComment, userId);

      // Assert
      expect(result).toBe(123);
      expect(mockIssuesService.getIssueById).toHaveBeenCalledWith(
        newComment.issue_id
      );
      expect(
        mockProjectsService.getSoftDeletedProjectById
      ).toHaveBeenCalledWith(mockIssue[0].project_id);
      expect(mockProjectsService.verifyProjectOwner).toHaveBeenCalledWith(
        mockIssue[0].project_id,
        userId
      );
      expect(mockCommentsService.addComment).toHaveBeenCalledWith(
        newComment,
        mockIssue[0].user_id,
        mockIssue[0].title
      );
    });

    it("should throw NotFoundError if issue not found", async () => {
      // Arrange
      (mockIssuesService.getIssueById as jest.Mock).mockResolvedValue([]);

      // Act & Assert
      await expect(
        handler.handlePostComment(newComment, userId)
      ).rejects.toThrow(NotFoundError);
      expect(
        mockProjectsService.getSoftDeletedProjectById
      ).not.toHaveBeenCalled();
    });

    it("should throw AuthorizationError if user has no permission", async () => {
      // Arrange
      (mockIssuesService.getIssueById as jest.Mock).mockResolvedValue(
        mockIssue
      );
      (
        mockProjectsService.getSoftDeletedProjectById as jest.Mock
      ).mockResolvedValue([]);
      (mockProjectsService.verifyProjectOwner as jest.Mock).mockResolvedValue(
        []
      );
      (
        mockCollaborationsService.verifyCollaboration as jest.Mock
      ).mockResolvedValue([]);

      // Act & Assert
      await expect(
        handler.handlePostComment(newComment, userId)
      ).rejects.toThrow(AuthorizationError);
      expect(mockCommentsService.addComment).not.toHaveBeenCalled();
    });
  });

  describe("handleGetAllComments", () => {
    it("should return paginated comments on success", async () => {
      // Arrange
      const userId = 3;
      const issueId = 1;
      const page = 1;
      const total = 5;
      const mockPagination = {
        hasMorePage: false,
        nextPage: null,
        limit: 10,
        totalPages: 1,
      };

      (mockIssuesService.getIssueById as jest.Mock).mockResolvedValue(
        mockIssue
      );
      (
        mockProjectsService.getSoftDeletedProjectById as jest.Mock
      ).mockResolvedValue([]);
      (mockProjectsService.verifyProjectOwner as jest.Mock).mockResolvedValue([
        { id: 1 },
      ]);
      (
        mockCollaborationsService.verifyCollaboration as jest.Mock
      ).mockResolvedValue([]);
      (
        mockCommentsService.getAllCommentsByIssueId as jest.Mock
      ).mockResolvedValue(mockComment);
      (mockCommentsService.getTotalComments as jest.Mock).mockResolvedValue(
        total
      );
      mockedGeneratePaginationData.mockReturnValue(mockPagination);

      // Act
      const result = await handler.handleGetAllComments(issueId, userId, page);

      // Assert
      expect(mockIssuesService.getIssueById).toHaveBeenCalledWith(issueId);
      expect(mockProjectsService.verifyProjectOwner).toHaveBeenCalled();

      expect(mockCommentsService.getAllCommentsByIssueId).toHaveBeenCalledWith(
        issueId,
        page,
        undefined
      );
      expect(mockCommentsService.getTotalComments).toHaveBeenCalledWith(
        issueId
      );

      expect(mockedGeneratePaginationData).toHaveBeenCalledWith(total, page);
      expect(result.data).toEqual(mockComment);
      expect(result.pagination).toEqual({
        ...mockPagination,
        page,
        total,
      });
    });

    it("should pass sorting parameters to service", async () => {
      // Arrange
      (mockIssuesService.getIssueById as jest.Mock).mockResolvedValue(
        mockIssue
      );
      (
        mockProjectsService.getSoftDeletedProjectById as jest.Mock
      ).mockResolvedValue([]);
      (mockProjectsService.verifyProjectOwner as jest.Mock).mockResolvedValue([
        { id: 1 },
      ]);
      (
        mockCommentsService.getAllCommentsByIssueId as jest.Mock
      ).mockResolvedValue([]);
      (mockCommentsService.getTotalComments as jest.Mock).mockResolvedValue(0);
      mockedGeneratePaginationData.mockReturnValue({});

      // Act
      await handler.handleGetAllComments(1, 3, 2, "descending");

      // Assert
      expect(mockCommentsService.getAllCommentsByIssueId).toHaveBeenCalledWith(
        1,
        2,
        "descending"
      );
    });

    it("should throw AuthorizationError if user has no permission", async () => {
      // Arrange
      (mockIssuesService.getIssueById as jest.Mock).mockResolvedValue(
        mockIssue
      );
      (
        mockProjectsService.getSoftDeletedProjectById as jest.Mock
      ).mockResolvedValue([]);
      (mockProjectsService.verifyProjectOwner as jest.Mock).mockResolvedValue(
        []
      );
      (
        mockCollaborationsService.verifyCollaboration as jest.Mock
      ).mockResolvedValue([]);

      // Act & Assert
      await expect(handler.handleGetAllComments(1, 3)).rejects.toThrow(
        AuthorizationError
      );
      expect(
        mockCommentsService.getAllCommentsByIssueId
      ).not.toHaveBeenCalled();
    });
  });

  describe("handleGetCommentById", () => {
    it("should return the comment on success", async () => {
      // Arrange
      (mockCommentsService.getCommentById as jest.Mock).mockResolvedValue(
        mockComment
      );
      (mockIssuesService.getIssueById as jest.Mock).mockResolvedValue(
        mockIssue
      );
      (
        mockProjectsService.getSoftDeletedProjectById as jest.Mock
      ).mockResolvedValue([]);
      (mockProjectsService.verifyProjectOwner as jest.Mock).mockResolvedValue([
        { id: 1 },
      ]);

      // Act
      const result = await handler.handleGetCommentById(100, 3);

      // Assert
      expect(result).toEqual(mockComment[0]);
      expect(mockCommentsService.getCommentById).toHaveBeenCalledWith(100);
      expect(mockIssuesService.getIssueById).toHaveBeenCalledWith(
        mockComment[0].issue_id
      );
    });

    it("should throw NotFoundError if comment not found", async () => {
      // Arrange
      (mockCommentsService.getCommentById as jest.Mock).mockResolvedValue([]);

      // Act & Assert
      await expect(handler.handleGetCommentById(100, 3)).rejects.toThrow(
        NotFoundError
      );
      expect(mockIssuesService.getIssueById).not.toHaveBeenCalled();
    });

    it("should throw AuthorizationError if user has no permission", async () => {
      // Arrange
      (mockCommentsService.getCommentById as jest.Mock).mockResolvedValue(
        mockComment
      );
      (mockIssuesService.getIssueById as jest.Mock).mockResolvedValue(
        mockIssue
      );
      (
        mockProjectsService.getSoftDeletedProjectById as jest.Mock
      ).mockResolvedValue([]);
      (mockProjectsService.verifyProjectOwner as jest.Mock).mockResolvedValue(
        []
      );
      (
        mockCollaborationsService.verifyCollaboration as jest.Mock
      ).mockResolvedValue([]);

      // Act & Assert
      await expect(handler.handleGetCommentById(100, 3)).rejects.toThrow(
        AuthorizationError
      );
    });
  });

  describe("handleDeleteComment", () => {
    let spyHandleGetCommentById: jest.SpyInstance;

    beforeEach(() => {
      spyHandleGetCommentById = jest
        .spyOn(handler, "handleGetCommentById")
        .mockResolvedValue(mockComment[0]);
    });

    afterEach(() => {
      spyHandleGetCommentById.mockRestore();
    });

    it("should delete the comment if user is the owner", async () => {
      // Arrange
      const userId = 3;
      (mockCommentsService.deleteComment as jest.Mock).mockResolvedValue([
        { id: 100 },
      ]);
      spyHandleGetCommentById.mockResolvedValue({
        ...mockComment[0],
        user_id: userId,
      });

      // Act
      const result = await handler.handleDeleteComment(100, userId);

      // Assert
      expect(spyHandleGetCommentById).toHaveBeenCalledWith(100, userId);
      expect(mockCommentsService.deleteComment).toHaveBeenCalledWith(100);
      expect(result).toEqual({ id: 100 });
    });

    it("should throw AuthorizationError if user is not the comment owner", async () => {
      // Arrange
      const userId = 999;
      spyHandleGetCommentById.mockResolvedValue({
        ...mockComment[0],
        user_id: 3,
      });

      // Act & Assert
      await expect(handler.handleDeleteComment(100, userId)).rejects.toThrow(
        AuthorizationError
      );
      expect(mockCommentsService.deleteComment).not.toHaveBeenCalled();
    });

    it("should propagate NotFoundError if handleGetCommentById fails", async () => {
      // Arrange
      const userId = 3;
      spyHandleGetCommentById.mockRejectedValue(new NotFoundError());

      // Act & Assert
      await expect(handler.handleDeleteComment(100, userId)).rejects.toThrow(
        NotFoundError
      );
      expect(mockCommentsService.deleteComment).not.toHaveBeenCalled();
    });
  });
});
