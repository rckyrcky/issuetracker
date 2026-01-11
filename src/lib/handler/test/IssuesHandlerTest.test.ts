import IssuesHandler from "../IssuesHandler";
import ICollaborationsService from "../../definitions/interfaces/ICollaborationsService";
import IIssuesService from "../../definitions/interfaces/IIssuesService";
import IProjectsService from "../../definitions/interfaces/IProjectsService";
import {
  NewIssueInput,
  UpdateIssueInput,
  IssueOutput,
} from "../../definitions/types/issuesType";
import {
  AuthorizationError,
  NotFoundError,
} from "../../exceptions/customErrorClass";
import { generatePaginationData } from "../../utils/dataUtils";
import { ProjectOutput } from "../../definitions/types/projectsType";

jest.mock("../../utils/dataUtils", () => ({
  generatePaginationData: jest.fn(),
}));

const mockedGeneratePaginationData = generatePaginationData as jest.Mock;

describe("IssuesHandler", () => {
  let handler: IssuesHandler;
  let mockProjectsService: jest.Mocked<IProjectsService>;
  let mockCollaborationsService: jest.Mocked<ICollaborationsService>;
  let mockIssuesService: jest.Mocked<IIssuesService>;

  const mockIssue: IssueOutput = {
    id: 1,
    title: "Test Issue",
    project_id: 10,
    user_id: 2,
  } as IssueOutput;

  const mockProject: ProjectOutput = {
    id: 10,
    name: "Test Project",
  } as ProjectOutput;

  beforeEach(() => {
    mockProjectsService = {
      getSoftDeletedProjectById: jest.fn(),
      verifyProjectOwner: jest.fn(),
    } as unknown as jest.Mocked<IProjectsService>;

    mockCollaborationsService = {
      verifyCollaboration: jest.fn(),
    } as unknown as jest.Mocked<ICollaborationsService>;

    mockIssuesService = {
      addIssue: jest.fn(),
      getAllIssues: jest.fn(),
      getTotalIssues: jest.fn(),
      getIssueById: jest.fn(),
      editIssue: jest.fn(),
    } as unknown as jest.Mocked<IIssuesService>;

    handler = new IssuesHandler(
      mockProjectsService,
      mockCollaborationsService,
      mockIssuesService
    );

    jest.clearAllMocks();
    mockedGeneratePaginationData.mockClear();
  });

  describe("isProjectSoftDeleted", () => {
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

    it("should resolve if project is NOT soft deleted", async () => {
      // Arrange
      (
        mockProjectsService.getSoftDeletedProjectById as jest.Mock
      ).mockResolvedValue([]);

      // Act & Assert
      await expect(handler.isProjectSoftDeleted(1)).resolves.toBe(undefined);
    });
  });

  describe("handlePostIssue", () => {
    const newIssue: NewIssueInput = {
      title: "New Bug",
      project_id: 10,
      user_id: 1,
      description: "Desc",
      priority: "high",
      status: "open",
    };
    const userId = 1;

    it("should add issue successfully when authorized", async () => {
      // Arrange
      (
        mockProjectsService.getSoftDeletedProjectById as jest.Mock
      ).mockResolvedValue([]);

      (mockProjectsService.verifyProjectOwner as jest.Mock).mockResolvedValue([
        mockProject,
      ]);
      (
        mockCollaborationsService.verifyCollaboration as jest.Mock
      ).mockResolvedValue([]);
      (mockIssuesService.addIssue as jest.Mock).mockResolvedValue([
        { id: 100 },
      ]);

      // Act
      const result = await handler.handlePostIssue(newIssue, userId);

      // Assert
      expect(result).toBe(100);
      expect(
        mockProjectsService.getSoftDeletedProjectById
      ).toHaveBeenCalledWith(newIssue.project_id);
      expect(mockIssuesService.addIssue).toHaveBeenCalledWith(newIssue);
    });

    it("should throw AuthorizationError if user has no permission", async () => {
      // Arrange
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
      await expect(handler.handlePostIssue(newIssue, userId)).rejects.toThrow(
        AuthorizationError
      );
      expect(mockIssuesService.addIssue).not.toHaveBeenCalled();
    });

    it("should throw NotFoundError if project is soft deleted", async () => {
      // Arrange
      (
        mockProjectsService.getSoftDeletedProjectById as jest.Mock
      ).mockResolvedValue([{ id: 10 }]);

      // Act & Assert
      await expect(handler.handlePostIssue(newIssue, userId)).rejects.toThrow(
        NotFoundError
      );
      expect(mockProjectsService.verifyProjectOwner).not.toHaveBeenCalled();
    });
  });

  describe("handleGetAllIssues", () => {
    const projectId = 10;
    const userId = 1;
    const page = 1;

    it("should return paginated issues", async () => {
      // Arrange
      const mockData = [mockIssue];
      const total = 50;
      const mockPagination = {
        hasMorePage: true,
        nextPage: 2,
        totalPages: 5,
        limit: 10,
      };

      (
        mockProjectsService.getSoftDeletedProjectById as jest.Mock
      ).mockResolvedValue([]);
      (mockProjectsService.verifyProjectOwner as jest.Mock).mockResolvedValue([
        mockProject,
      ]);
      (
        mockCollaborationsService.verifyCollaboration as jest.Mock
      ).mockResolvedValue([]);

      (mockIssuesService.getAllIssues as jest.Mock).mockResolvedValue(mockData);
      (mockIssuesService.getTotalIssues as jest.Mock).mockResolvedValue(total);
      mockedGeneratePaginationData.mockReturnValue(mockPagination);

      // Act
      const result = await handler.handleGetAllIssues(projectId, userId, page);

      // Assert
      expect(mockIssuesService.getAllIssues).toHaveBeenCalledWith(
        projectId,
        page,
        undefined,
        undefined
      );
      expect(mockIssuesService.getTotalIssues).toHaveBeenCalledWith(
        projectId,
        undefined,
        undefined
      );
      expect(mockedGeneratePaginationData).toHaveBeenCalledWith(total, page);
      expect(result).toEqual({
        data: mockData,
        pagination: {
          total,
          page,
          ...mockPagination,
        },
      });
    });

    it("should throw AuthorizationError if user has no permission", async () => {
      // Arrange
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
        handler.handleGetAllIssues(projectId, userId)
      ).rejects.toThrow(AuthorizationError);
      expect(mockIssuesService.getAllIssues).not.toHaveBeenCalled();
    });
  });

  describe("handleGetIssueById", () => {
    const issueId = 1;
    const userId = 1;

    it("should return issue if found and authorized", async () => {
      // Arrange
      (mockIssuesService.getIssueById as jest.Mock).mockResolvedValue([
        mockIssue,
      ]);
      (mockProjectsService.verifyProjectOwner as jest.Mock).mockResolvedValue([
        mockProject,
      ]);
      (
        mockCollaborationsService.verifyCollaboration as jest.Mock
      ).mockResolvedValue([]);

      // Act
      const result = await handler.handleGetIssueById(issueId, userId);

      // Assert
      expect(result).toEqual(mockIssue);
      expect(mockIssuesService.getIssueById).toHaveBeenCalledWith(issueId);
      expect(mockProjectsService.verifyProjectOwner).toHaveBeenCalledWith(
        mockIssue.project_id,
        userId
      );
    });

    it("should throw NotFoundError if issue not found", async () => {
      // Arrange
      (mockIssuesService.getIssueById as jest.Mock).mockResolvedValue([]);

      // Act & Assert
      await expect(handler.handleGetIssueById(issueId, userId)).rejects.toThrow(
        NotFoundError
      );
      expect(mockProjectsService.verifyProjectOwner).not.toHaveBeenCalled();
    });

    it("should throw AuthorizationError if user not authorized", async () => {
      // Arrange
      (mockIssuesService.getIssueById as jest.Mock).mockResolvedValue([
        mockIssue,
      ]);
      (mockProjectsService.verifyProjectOwner as jest.Mock).mockResolvedValue(
        []
      );
      (
        mockCollaborationsService.verifyCollaboration as jest.Mock
      ).mockResolvedValue([]);

      // Act & Assert
      await expect(handler.handleGetIssueById(issueId, userId)).rejects.toThrow(
        AuthorizationError
      );
    });
  });

  describe("handlePatchIssue", () => {
    const issueId = 1;
    const userId = 1;
    const updateData = { title: "Updated Title" } as UpdateIssueInput;
    let spyHandleGetIssueById: jest.SpyInstance;

    beforeEach(() => {
      spyHandleGetIssueById = jest
        .spyOn(handler, "handleGetIssueById")
        .mockResolvedValue(mockIssue);
    });

    afterEach(() => {
      spyHandleGetIssueById.mockRestore();
    });

    it("should update issue successfully", async () => {
      // Arrange
      (mockIssuesService.editIssue as jest.Mock).mockResolvedValue([
        { id: issueId },
      ]);

      // Act
      const result = await handler.handlePatchIssue(
        issueId,
        userId,
        updateData
      );

      // Assert
      expect(spyHandleGetIssueById).toHaveBeenCalledWith(issueId, userId);
      expect(mockIssuesService.editIssue).toHaveBeenCalledWith(
        issueId,
        userId,
        updateData,
        mockIssue
      );
      expect(result).toBe(issueId);
    });

    it("should throw NotFoundError if editIssue returns empty", async () => {
      // Arrange
      (mockIssuesService.editIssue as jest.Mock).mockResolvedValue([]);

      // Act & Assert
      await expect(
        handler.handlePatchIssue(issueId, userId, updateData)
      ).rejects.toThrow(NotFoundError);
    });

    it("should propagate error if handleGetIssueById fails", async () => {
      // Arrange
      spyHandleGetIssueById.mockRejectedValue(new AuthorizationError());

      // Act & Assert
      await expect(
        handler.handlePatchIssue(issueId, userId, updateData)
      ).rejects.toThrow(AuthorizationError);
      expect(mockIssuesService.editIssue).not.toHaveBeenCalled();
    });
  });
});
