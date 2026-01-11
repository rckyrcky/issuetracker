import ICollaborationsService from "@/lib/definitions/interfaces/ICollaborationsService";
import IProjectsService from "@/lib/definitions/interfaces/IProjectsService";
import { FakeAuthorizationHandler } from "../AuthorizationHandler";
import { ProjectOutput } from "@/lib/definitions/types/projectsType";
import { AuthorizationError } from "@/lib/exceptions/customErrorClass";

describe("AuthorizationHandler", () => {
  let projectsService: jest.Mocked<IProjectsService>;
  let collaborationsService: jest.Mocked<ICollaborationsService>;
  let handler: FakeAuthorizationHandler;

  beforeEach(() => {
    projectsService = {
      verifyProjectOwner: jest.fn(),
    } as unknown as jest.Mocked<IProjectsService>;
    collaborationsService = {
      verifyCollaboration: jest.fn(),
    } as unknown as jest.Mocked<ICollaborationsService>;
    handler = new FakeAuthorizationHandler(
      projectsService,
      collaborationsService
    );
  });

  describe("verifyProjectOwner", () => {
    const projectId = 1;
    const userId = 1;

    it("should return project", async () => {
      // Arrange
      const expectedResult: ProjectOutput[] = [
        { id: 1, name: "project 1", collaborator: [] },
      ];
      projectsService.verifyProjectOwner = jest
        .fn()
        .mockResolvedValue(expectedResult);

      // Action
      const result = await handler._verifyProjectOwner(projectId, userId);

      // Assert
      expect(result).toBe(expectedResult);
    });

    it("should throw AuthorizationError", async () => {
      // Arrange
      const expectedResult: ProjectOutput[] = [];
      projectsService.verifyProjectOwner = jest
        .fn()
        .mockResolvedValue(expectedResult);

      // Action and Assert
      await expect(
        handler._verifyProjectOwner(projectId, userId)
      ).rejects.toThrow(AuthorizationError);
    });
  });

  describe("verifyProjectCollaboration", () => {
    const projectId = 1;
    const userId = 1;

    it("should not throw AuthorizationError", async () => {
      // Arrange
      const expectedResult = [{ id: 1 }];
      collaborationsService.verifyCollaboration = jest
        .fn()
        .mockResolvedValue(expectedResult);

      // Action and Assert
      await expect(
        handler._verifyProjectCollaboration(projectId, userId)
      ).resolves.toBe(undefined);
    });

    it("should throw AuthorizationError", async () => {
      // Arrange
      const expectedResult = [] as { id: number }[];
      collaborationsService.verifyCollaboration = jest
        .fn()
        .mockResolvedValue(expectedResult);

      // Action and Assert
      await expect(
        handler._verifyProjectCollaboration(projectId, userId)
      ).rejects.toThrow(AuthorizationError);
    });
  });

  describe("checkUserPermission", () => {
    const projectId = 1;
    const userId = 1;

    it("should not throw AuthorizationError if user is BOTH owner and collaborator", async () => {
      // Arrange
      const expectedResultProjects: ProjectOutput[] = [
        { id: 1, name: "project 1", collaborator: [] },
      ];
      const expectedResultCollaborations = [{ id: 1 }];

      projectsService.verifyProjectOwner = jest
        .fn()
        .mockResolvedValue(expectedResultProjects);
      collaborationsService.verifyCollaboration = jest
        .fn()
        .mockResolvedValue(expectedResultCollaborations);

      // Action and Assert
      await expect(
        handler._checkUserPermission(projectId, userId)
      ).resolves.toBe(undefined);
    });

    it("should not throw AuthorizationError if user is owner BUT NOT collaborator", async () => {
      // Arrange
      const expectedResultProjects: ProjectOutput[] = [
        { id: 1, name: "project 1", collaborator: [] },
      ];
      const expectedResultCollaborations = [] as { id: number }[];

      projectsService.verifyProjectOwner = jest
        .fn()
        .mockResolvedValue(expectedResultProjects);
      collaborationsService.verifyCollaboration = jest
        .fn()
        .mockResolvedValue(expectedResultCollaborations);

      // Action and Assert
      await expect(
        handler._checkUserPermission(projectId, userId)
      ).resolves.toBe(undefined);
    });

    it("should not throw AuthorizationError if user is collaborator BUT NOT owner", async () => {
      // Arrange
      const expectedResultProjects: ProjectOutput[] = [];
      const expectedResultCollaborations = [{ id: 1 }];

      projectsService.verifyProjectOwner = jest
        .fn()
        .mockResolvedValue(expectedResultProjects);
      collaborationsService.verifyCollaboration = jest
        .fn()
        .mockResolvedValue(expectedResultCollaborations);

      // Action and Assert
      await expect(
        handler._checkUserPermission(projectId, userId)
      ).resolves.toBe(undefined);
    });

    it("should throw AuthorizationError if user is NEITHER owner NOR collaborator", async () => {
      // Arrange
      const expectedResultProjects: ProjectOutput[] = [];
      const expectedResultCollaborations = [] as { id: number }[];

      projectsService.verifyProjectOwner = jest
        .fn()
        .mockResolvedValue(expectedResultProjects);
      collaborationsService.verifyCollaboration = jest
        .fn()
        .mockResolvedValue(expectedResultCollaborations);

      // Action and Assert
      await expect(
        handler._checkUserPermission(projectId, userId)
      ).rejects.toThrow(AuthorizationError);
    });
  });
});
