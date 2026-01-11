import ProjectsHandler from "../ProjectsHandler";
import ICollaborationsService from "../../definitions/interfaces/ICollaborationsService";
import IProjectsService from "../../definitions/interfaces/IProjectsService";
import {
  NewProjectInput,
  UpdateProjectInput,
  ProjectOutput,
} from "../../definitions/types/projectsType";
import {
  AuthorizationError,
  NotFoundError,
} from "../../exceptions/customErrorClass";
import {
  generateCursorPaginationData,
  generatePaginationData,
} from "../../utils/dataUtils";

jest.mock("../../utils/dataUtils", () => ({
  generateCursorPaginationData: jest.fn(),
  generatePaginationData: jest.fn(),
}));

const mockedGenerateCursorPaginationData =
  generateCursorPaginationData as jest.Mock;
const mockedGeneratePaginationData = generatePaginationData as jest.Mock;

describe("ProjectsHandler", () => {
  let handler: ProjectsHandler;
  let mockProjectsService: jest.Mocked<IProjectsService>;
  let mockCollaborationsService: jest.Mocked<ICollaborationsService>;

  const mockProject: ProjectOutput = { id: 1, name: "Test Project" };
  const userId = 1;

  beforeEach(() => {
    mockProjectsService = {
      addProject: jest.fn(),
      getAllProjects: jest.fn(),
      getTotalProjects: jest.fn(),
      getAllSoftDeletedProjects: jest.fn(),
      getProjectById: jest.fn(),
      editProject: jest.fn(),
      softDeleteProject: jest.fn(),
      restoreSoftDeletedProject: jest.fn(),
      verifyProjectOwner: jest.fn(),
      getSoftDeletedProjectById: jest.fn(),
    } as unknown as jest.Mocked<IProjectsService>;

    mockCollaborationsService = {
      getListOfCollaborators: jest.fn(),
      verifyCollaboration: jest.fn(),
    } as unknown as jest.Mocked<ICollaborationsService>;

    handler = new ProjectsHandler(
      mockProjectsService,
      mockCollaborationsService
    );

    jest.clearAllMocks();
    mockedGenerateCursorPaginationData.mockClear();
    mockedGeneratePaginationData.mockClear();
  });

  describe("handlePostProject", () => {
    it("should add project and return id", async () => {
      // Arrange
      const input: NewProjectInput = { name: "New Proj", user_id: 1 };
      (mockProjectsService.addProject as jest.Mock).mockResolvedValue([
        { id: 100 },
      ]);

      // Act
      const result = await handler.handlePostProject(input);

      // Assert
      expect(mockProjectsService.addProject).toHaveBeenCalledWith(input);
      expect(result).toBe(100);
    });
  });

  describe("handleGetAllProjects", () => {
    it("should return paginated projects", async () => {
      // Arrange
      const mockData = [mockProject];
      const mockPagination = {
        hasMorePage: false,
        limit: 10,
        nextPage: null,
        totalPages: 1,
      };

      (mockProjectsService.getAllProjects as jest.Mock).mockResolvedValue(
        mockData
      );
      (mockProjectsService.getTotalProjects as jest.Mock).mockResolvedValue(1);
      mockedGeneratePaginationData.mockReturnValue(mockPagination);

      // Act
      const result = await handler.handleGetAllProjects(userId, 1, "search");

      // Assert
      expect(mockProjectsService.getAllProjects).toHaveBeenCalledWith(
        userId,
        1,
        "search"
      );
      expect(mockProjectsService.getTotalProjects).toHaveBeenCalledWith(
        userId,
        "search"
      );
      expect(mockedGeneratePaginationData).toHaveBeenCalledWith(1, 1);
      expect(result).toEqual({
        data: mockData,
        pagination: {
          total: 1,
          page: 1,
          ...mockPagination,
        },
      });
    });
  });

  describe("handleGetAllSoftDeletedProjects", () => {
    it("should return cursor paginated soft deleted projects", async () => {
      // Arrange
      const mockData = [mockProject];
      const mockCursorRes = {
        data: mockData,
        hasMore: false,
        nextCursor: null,
      };

      (
        mockProjectsService.getAllSoftDeletedProjects as jest.Mock
      ).mockResolvedValue(mockData);
      mockedGenerateCursorPaginationData.mockReturnValue(mockCursorRes);

      // Act
      const result = await handler.handleGetAllSoftDeletedProjects(userId, 50);

      // Assert
      expect(
        mockProjectsService.getAllSoftDeletedProjects
      ).toHaveBeenCalledWith(userId, 50);
      expect(result).toEqual({
        data: mockData,
        pagination: { hasMore: false, nextCursor: null },
      });
    });
  });

  describe("handleGetProjectById", () => {
    const projectId = 1;

    it("should return project with collaborators if authorized", async () => {
      // Arrange
      (mockProjectsService.verifyProjectOwner as jest.Mock).mockResolvedValue([
        mockProject,
      ]);
      (
        mockCollaborationsService.verifyCollaboration as jest.Mock
      ).mockResolvedValue([]);

      (mockProjectsService.getProjectById as jest.Mock).mockResolvedValue([
        mockProject,
      ]);
      (
        mockCollaborationsService.getListOfCollaborators as jest.Mock
      ).mockResolvedValue([]);

      // Act
      const result = await handler.handleGetProjectById(projectId, userId);

      // Assert
      expect(mockProjectsService.verifyProjectOwner).toHaveBeenCalled();
      expect(mockProjectsService.getProjectById).toHaveBeenCalledWith(
        projectId
      );
      expect(result).toEqual({
        id: mockProject.id,
        name: mockProject.name,
        collaborator: [],
      });
    });

    it("should throw AuthorizationError if user has no permission", async () => {
      // Arrange
      (mockProjectsService.verifyProjectOwner as jest.Mock).mockResolvedValue(
        []
      );
      (
        mockCollaborationsService.verifyCollaboration as jest.Mock
      ).mockResolvedValue([]);

      // Act & Assert
      await expect(
        handler.handleGetProjectById(projectId, userId)
      ).rejects.toThrow(AuthorizationError);
      expect(mockProjectsService.getProjectById).not.toHaveBeenCalled();
    });

    it("should throw NotFoundError if project not found after auth", async () => {
      // Arrange
      (mockProjectsService.verifyProjectOwner as jest.Mock).mockResolvedValue([
        mockProject,
      ]);
      (
        mockCollaborationsService.verifyCollaboration as jest.Mock
      ).mockResolvedValue([]);

      (mockProjectsService.getProjectById as jest.Mock).mockResolvedValue([]);
      (
        mockCollaborationsService.getListOfCollaborators as jest.Mock
      ).mockResolvedValue([]);

      // Act & Assert
      await expect(
        handler.handleGetProjectById(projectId, userId)
      ).rejects.toThrow(NotFoundError);
    });
  });

  describe("handlePatchProject", () => {
    const projectId = 1;
    const updateInput: UpdateProjectInput = { name: "Updated" };

    it("should update project if user is owner", async () => {
      // Arrange
      (mockProjectsService.verifyProjectOwner as jest.Mock).mockResolvedValue([
        mockProject,
      ]);
      (mockProjectsService.editProject as jest.Mock).mockResolvedValue([
        { id: 1 },
      ]);

      // Act
      const result = await handler.handlePatchProject(
        projectId,
        userId,
        updateInput
      );

      // Assert
      expect(mockProjectsService.verifyProjectOwner).toHaveBeenCalledWith(
        projectId,
        userId
      );
      expect(mockProjectsService.editProject).toHaveBeenCalledWith(
        projectId,
        updateInput
      );
      expect(result).toBe(1);
    });

    it("should throw AuthorizationError if user is not owner", async () => {
      // Arrange
      (mockProjectsService.verifyProjectOwner as jest.Mock).mockResolvedValue(
        []
      );

      // Act & Assert
      await expect(
        handler.handlePatchProject(projectId, userId, updateInput)
      ).rejects.toThrow(AuthorizationError);
      expect(mockProjectsService.editProject).not.toHaveBeenCalled();
    });

    it("should throw NotFoundError if update returns no result", async () => {
      // Arrange
      (mockProjectsService.verifyProjectOwner as jest.Mock).mockResolvedValue([
        mockProject,
      ]);
      (mockProjectsService.editProject as jest.Mock).mockResolvedValue([]);

      // Act & Assert
      await expect(
        handler.handlePatchProject(projectId, userId, updateInput)
      ).rejects.toThrow(NotFoundError);
    });
  });

  describe("handleSoftDeleteProject", () => {
    const projectId = 1;

    it("should soft delete project if user is owner", async () => {
      // Arrange
      (mockProjectsService.verifyProjectOwner as jest.Mock).mockResolvedValue([
        mockProject,
      ]);
      (mockProjectsService.softDeleteProject as jest.Mock).mockResolvedValue([
        { id: 1 },
      ]);

      // Act
      const result = await handler.handleSoftDeleteProject(projectId, userId);

      // Assert
      expect(mockProjectsService.verifyProjectOwner).toHaveBeenCalledWith(
        projectId,
        userId
      );
      expect(mockProjectsService.softDeleteProject).toHaveBeenCalledWith(
        projectId
      );
      expect(result).toBe(1);
    });

    it("should throw AuthorizationError if user is not owner", async () => {
      // Arrange
      (mockProjectsService.verifyProjectOwner as jest.Mock).mockResolvedValue(
        []
      );

      // Act & Assert
      await expect(
        handler.handleSoftDeleteProject(projectId, userId)
      ).rejects.toThrow(AuthorizationError);
      expect(mockProjectsService.softDeleteProject).not.toHaveBeenCalled();
    });

    it("should throw NotFoundError if delete returns no result", async () => {
      // Arrange
      (mockProjectsService.verifyProjectOwner as jest.Mock).mockResolvedValue([
        mockProject,
      ]);
      (mockProjectsService.softDeleteProject as jest.Mock).mockResolvedValue(
        []
      );

      // Act & Assert
      await expect(
        handler.handleSoftDeleteProject(projectId, userId)
      ).rejects.toThrow(NotFoundError);
    });
  });

  describe("handleRestoreSoftDeletedProject", () => {
    const projectId = 1;

    it("should restore project if user is owner", async () => {
      // Arrange
      (mockProjectsService.verifyProjectOwner as jest.Mock).mockResolvedValue([
        mockProject,
      ]);
      (
        mockProjectsService.restoreSoftDeletedProject as jest.Mock
      ).mockResolvedValue([{ id: 1 }]);

      // Act
      const result = await handler.handleRestoreSoftDeletedProject(
        projectId,
        userId
      );

      // Assert
      expect(mockProjectsService.verifyProjectOwner).toHaveBeenCalledWith(
        projectId,
        userId
      );
      expect(
        mockProjectsService.restoreSoftDeletedProject
      ).toHaveBeenCalledWith(projectId);
      expect(result).toBe(1);
    });

    it("should throw AuthorizationError if user is not owner", async () => {
      // Arrange
      (mockProjectsService.verifyProjectOwner as jest.Mock).mockResolvedValue(
        []
      );

      // Act & Assert
      await expect(
        handler.handleRestoreSoftDeletedProject(projectId, userId)
      ).rejects.toThrow(AuthorizationError);
      expect(
        mockProjectsService.restoreSoftDeletedProject
      ).not.toHaveBeenCalled();
    });

    it("should throw NotFoundError if restore returns no result", async () => {
      // Arrange
      (mockProjectsService.verifyProjectOwner as jest.Mock).mockResolvedValue([
        mockProject,
      ]);
      (
        mockProjectsService.restoreSoftDeletedProject as jest.Mock
      ).mockResolvedValue([]);

      // Act & Assert
      await expect(
        handler.handleRestoreSoftDeletedProject(projectId, userId)
      ).rejects.toThrow(NotFoundError);
    });
  });
});
