import CollaborationsHandler from "../CollaborationsHandler";
import ICollaborationsService from "@/lib/definitions/interfaces/ICollaborationsService";
import IProjectsService from "@/lib/definitions/interfaces/IProjectsService";
import IUsersService from "@/lib/definitions/interfaces/IUsersService";
import {
  AuthorizationError,
  NotFoundError,
  UserError,
} from "@/lib/exceptions/customErrorClass";
import { CustomErrorMessages } from "@/lib/exceptions/customMessages";
import { ProjectOutput } from "@/lib/definitions/types/projectsType";
import { generatePaginationData } from "@/lib/utils/dataUtils";

jest.mock("@/lib/utils/dataUtils", () => ({
  generatePaginationData: jest.fn(),
}));
const mockedGeneratePaginationData = generatePaginationData as jest.Mock;

describe("CollaborationsHandler", () => {
  let handler: CollaborationsHandler;
  let mockCollaborationsService: jest.Mocked<ICollaborationsService>;
  let mockProjectsService: jest.Mocked<IProjectsService>;
  let mockUsersService: jest.Mocked<IUsersService>;
  const mockProject: ProjectOutput[] = [{ id: 1, name: "Test Project" }];
  const mockTargetUser = [{ id: 2 }];

  beforeEach(() => {
    mockCollaborationsService = {
      addCollaboration: jest.fn(),
      getListOfCollaborationProjects: jest.fn(),
      getTotalListOfCollaborationProjects: jest.fn(),
      deleteCollaboration: jest.fn(),
      verifyCollaboration: jest.fn(),
    } as unknown as jest.Mocked<ICollaborationsService>;

    mockProjectsService = {
      getSoftDeletedProjectById: jest.fn(),
      verifyProjectOwner: jest.fn(),
    } as unknown as jest.Mocked<IProjectsService>;

    mockUsersService = {
      getUserIdByEmail: jest.fn(),
    } as unknown as jest.Mocked<IUsersService>;

    handler = new CollaborationsHandler(
      mockCollaborationsService,
      mockProjectsService,
      mockUsersService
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

    it("should resolve if project is not soft deleted", async () => {
      // Arrange
      (
        mockProjectsService.getSoftDeletedProjectById as jest.Mock
      ).mockResolvedValue([]);

      // Act & Assert
      await expect(handler.isProjectSoftDeleted(1)).resolves.toBe(undefined);
    });
  });

  describe("handlePostCollaboration", () => {
    const projectId = 1;
    const targetEmail = "target@example.com";
    const userId = 1;

    it("should add a collaboration on success", async () => {
      // Arrange
      (
        mockProjectsService.getSoftDeletedProjectById as jest.Mock
      ).mockResolvedValue([]);
      (mockProjectsService.verifyProjectOwner as jest.Mock).mockResolvedValue(
        mockProject
      );
      (mockUsersService.getUserIdByEmail as jest.Mock).mockResolvedValue(
        mockTargetUser
      );
      (
        mockCollaborationsService.addCollaboration as jest.Mock
      ).mockResolvedValue([{ id: 123 }]);

      // Act
      const result = await handler.handlePostCollaboration(
        projectId,
        targetEmail,
        userId
      );

      // Assert
      expect(result).toBe(123);
      expect(
        mockProjectsService.getSoftDeletedProjectById
      ).toHaveBeenCalledWith(projectId);
      expect(mockProjectsService.verifyProjectOwner).toHaveBeenCalledWith(
        projectId,
        userId
      );
      expect(mockUsersService.getUserIdByEmail).toHaveBeenCalledWith(
        targetEmail
      );
      expect(mockCollaborationsService.addCollaboration).toHaveBeenCalledWith(
        userId,
        {
          project_id: projectId,
          user_id: mockTargetUser[0].id,
        },
        mockProject[0].name
      );
    });

    it("should throw NotFoundError if project is soft deleted", async () => {
      // Arrange
      (
        mockProjectsService.getSoftDeletedProjectById as jest.Mock
      ).mockResolvedValue(mockProject);

      // Act & Assert
      await expect(
        handler.handlePostCollaboration(projectId, targetEmail, userId)
      ).rejects.toThrow(NotFoundError);
      expect(mockProjectsService.verifyProjectOwner).not.toHaveBeenCalled();
    });

    it("should throw AuthorizationError if user is not project owner", async () => {
      // Arrange
      (
        mockProjectsService.getSoftDeletedProjectById as jest.Mock
      ).mockResolvedValue([]);
      (mockProjectsService.verifyProjectOwner as jest.Mock).mockResolvedValue(
        []
      );

      // Act & Assert
      await expect(
        handler.handlePostCollaboration(projectId, targetEmail, userId)
      ).rejects.toThrow(AuthorizationError);
      expect(mockUsersService.getUserIdByEmail).not.toHaveBeenCalled();
    });

    it("should throw NotFoundError if target user email not found", async () => {
      // Arrange
      (
        mockProjectsService.getSoftDeletedProjectById as jest.Mock
      ).mockResolvedValue([]);
      (mockProjectsService.verifyProjectOwner as jest.Mock).mockResolvedValue(
        mockProject
      );
      (mockUsersService.getUserIdByEmail as jest.Mock).mockResolvedValue([]);

      // Act & Assert
      await expect(
        handler.handlePostCollaboration(projectId, targetEmail, userId)
      ).rejects.toThrow(NotFoundError);
      expect(mockCollaborationsService.addCollaboration).not.toHaveBeenCalled();
    });

    it("should throw UserError when trying to collaborate with self", async () => {
      // Arrange
      (
        mockProjectsService.getSoftDeletedProjectById as jest.Mock
      ).mockResolvedValue([]);
      (mockProjectsService.verifyProjectOwner as jest.Mock).mockResolvedValue(
        mockProject
      );
      (mockUsersService.getUserIdByEmail as jest.Mock).mockResolvedValue([
        { id: userId },
      ]);

      // Act & Assert
      await expect(
        handler.handlePostCollaboration(projectId, targetEmail, userId)
      ).rejects.toThrow(UserError);
      await expect(
        handler.handlePostCollaboration(projectId, targetEmail, userId)
      ).rejects.toThrow(CustomErrorMessages.etc.collaborateWithSelf);
    });
  });

  describe("handleGetAllColaborationProjects", () => {
    it("should return paginated collaboration projects", async () => {
      // Arrange
      const userId = 1;
      const page = 1;
      const mockData = [{ id: 1, name: "Collab Project", project_owner: "A" }];
      const total = 15;
      const mockPagination = {
        hasMorePage: true,
        nextPage: 2,
        limit: 10,
        totalPages: 2,
      };

      (
        mockCollaborationsService.getListOfCollaborationProjects as jest.Mock
      ).mockResolvedValue(mockData);
      (
        mockCollaborationsService.getTotalListOfCollaborationProjects as jest.Mock
      ).mockResolvedValue(total);
      mockedGeneratePaginationData.mockReturnValue(mockPagination);

      // Act
      const result = await handler.handleGetAllColaborationProjects(
        userId,
        page
      );

      // Assert
      expect(
        mockCollaborationsService.getListOfCollaborationProjects
      ).toHaveBeenCalledWith(userId, page);
      expect(
        mockCollaborationsService.getTotalListOfCollaborationProjects
      ).toHaveBeenCalledWith(userId);

      expect(mockedGeneratePaginationData).toHaveBeenCalledWith(total, page);
      expect(result.data).toEqual(mockData);
      expect(result.pagination).toEqual({
        ...mockPagination,
        total,
        page,
      });
    });

    it("should default to page 1 if page is not provided", async () => {
      // Arrange
      (
        mockCollaborationsService.getListOfCollaborationProjects as jest.Mock
      ).mockResolvedValue([]);
      (
        mockCollaborationsService.getTotalListOfCollaborationProjects as jest.Mock
      ).mockResolvedValue(0);
      mockedGeneratePaginationData.mockReturnValue({});

      // Act
      await handler.handleGetAllColaborationProjects(1);

      // Assert
      expect(
        mockCollaborationsService.getListOfCollaborationProjects
      ).toHaveBeenCalledWith(1, 1);
      expect(mockedGeneratePaginationData).toHaveBeenCalledWith(0, 1);
    });
  });

  describe("handleDeleteCollaboration", () => {
    const projectId = 1;
    const targetEmail = "target@example.com";
    const userId = 1;

    it("should delete a collaboration on success", async () => {
      // Arrange
      (
        mockProjectsService.getSoftDeletedProjectById as jest.Mock
      ).mockResolvedValue([]);
      (mockProjectsService.verifyProjectOwner as jest.Mock).mockResolvedValue(
        mockProject
      );
      (mockUsersService.getUserIdByEmail as jest.Mock).mockResolvedValue(
        mockTargetUser
      );
      (
        mockCollaborationsService.deleteCollaboration as jest.Mock
      ).mockResolvedValue([{ id: 123 }]);

      // Act
      const result = await handler.handleDeleteCollaboration(
        projectId,
        targetEmail,
        userId
      );

      // Assert
      expect(result).toBe(123);
      expect(
        mockCollaborationsService.deleteCollaboration
      ).toHaveBeenCalledWith(projectId, mockTargetUser[0].id);
    });

    it("should throw NotFoundError when target user is not found", async () => {
      // Arrange
      (
        mockProjectsService.getSoftDeletedProjectById as jest.Mock
      ).mockResolvedValue([]);
      (mockProjectsService.verifyProjectOwner as jest.Mock).mockResolvedValue(
        mockProject
      );
      (mockUsersService.getUserIdByEmail as jest.Mock).mockResolvedValue([]);

      // Act & Assert
      await expect(
        handler.handleDeleteCollaboration(projectId, targetEmail, userId)
      ).rejects.toThrow(NotFoundError);
      expect(
        mockCollaborationsService.deleteCollaboration
      ).not.toHaveBeenCalled();
    });

    it("should throw UserError when trying to delete self", async () => {
      // Arrange
      (
        mockProjectsService.getSoftDeletedProjectById as jest.Mock
      ).mockResolvedValue([]);
      (mockProjectsService.verifyProjectOwner as jest.Mock).mockResolvedValue(
        mockProject
      );
      (mockUsersService.getUserIdByEmail as jest.Mock).mockResolvedValue([
        { id: userId },
      ]);

      // Act & Assert
      await expect(
        handler.handleDeleteCollaboration(projectId, targetEmail, userId)
      ).rejects.toThrow(UserError);
      expect(
        mockCollaborationsService.deleteCollaboration
      ).not.toHaveBeenCalled();
    });

    it("should throw NotFoundError if collaboration to delete is not found", async () => {
      // Arrange
      (
        mockProjectsService.getSoftDeletedProjectById as jest.Mock
      ).mockResolvedValue([]);
      (mockProjectsService.verifyProjectOwner as jest.Mock).mockResolvedValue(
        mockProject
      );
      (mockUsersService.getUserIdByEmail as jest.Mock).mockResolvedValue(
        mockTargetUser
      );
      (
        mockCollaborationsService.deleteCollaboration as jest.Mock
      ).mockResolvedValue([]);

      // Act & Assert
      await expect(
        handler.handleDeleteCollaboration(projectId, targetEmail, userId)
      ).rejects.toThrow(NotFoundError);
    });
  });
});
