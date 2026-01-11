import INotificationsService from "@/lib/definitions/interfaces/INotificationsService";
import CollaborationsService from "../CollaborationsService";
import { Pool, PoolClient } from "pg";
import ILoggingService from "@/lib/definitions/interfaces/ILoggingService";
import {
  CollaborationProjectOutput,
  CollaboratorOutput,
  NewCollaborationInput,
} from "@/lib/definitions/types/collaborationsType";
import {
  postgreErrorCode,
  ServerError,
  UserError,
} from "@/lib/exceptions/customErrorClass";
import { CustomErrorMessages } from "@/lib/exceptions/customMessages";

describe("CollaborationsService", () => {
  let service: CollaborationsService;
  let mockPool: jest.Mocked<Pool>;
  let mockNotificationsService: jest.Mocked<INotificationsService>;
  let mockLoggingService: jest.Mocked<ILoggingService>;
  let mockClient: jest.Mocked<PoolClient>;

  beforeEach(() => {
    mockClient = {
      query: jest.fn(),
      release: jest.fn(),
    } as unknown as jest.Mocked<PoolClient>;

    mockPool = {
      query: jest.fn(),
      connect: jest.fn().mockResolvedValue(mockClient),
    } as unknown as jest.Mocked<Pool>;

    mockNotificationsService = {
      addNotification: jest.fn(),
    } as unknown as jest.Mocked<INotificationsService>;

    mockLoggingService = {
      error: jest.fn(),
    } as unknown as jest.Mocked<ILoggingService>;

    service = new CollaborationsService(
      mockPool,
      mockNotificationsService,
      mockLoggingService
    );
  });

  describe("addCollaboration", () => {
    const projectOwnerId = 1;
    const collaboration: NewCollaborationInput = {
      project_id: 10,
      user_id: 2,
    };
    const projectTitle = "Test Project";
    const expectedResult = [{ id: 123 }];

    it("should throw error and not release client if pool.connect fails", async () => {
      // Arrange
      const connectionError = new ServerError();

      (mockPool.connect as jest.Mock).mockRejectedValue(connectionError);

      // Act & Assert
      await expect(
        service.addCollaboration(projectOwnerId, collaboration, projectTitle)
      ).rejects.toThrow(connectionError);

      // Assert
      expect(mockPool.connect).toHaveBeenCalled();
      expect(mockClient.query).not.toHaveBeenCalled();
      expect(mockClient.release).not.toHaveBeenCalled();
      expect(mockLoggingService.error).toHaveBeenCalled();
    });

    it("should add a collaboration and send notification on success", async () => {
      // Arrange
      mockClient.query = jest.fn().mockResolvedValue({
        rows: expectedResult,
      });

      // Act
      const result = await service.addCollaboration(
        projectOwnerId,
        collaboration,
        projectTitle
      );

      // Assert
      expect(mockPool.connect).toHaveBeenCalled();
      expect(mockClient.query).toHaveBeenCalledWith("BEGIN");
      expect(mockClient.query).toHaveBeenCalledWith(expect.any(String), [
        collaboration.project_id,
        collaboration.user_id,
      ]);
      expect(mockNotificationsService.addNotification).toHaveBeenCalledWith(
        expect.any(Object),
        mockClient
      );
      expect(mockClient.query).toHaveBeenCalledWith("COMMIT");
      expect(result).toEqual(expectedResult);
      expect(mockLoggingService.error).not.toHaveBeenCalled();
      expect(mockClient.query).not.toHaveBeenCalledWith("ROLLBACK");
      expect(mockClient.release).toHaveBeenCalled();
    });

    it("should throw UserError on foreign key violation", async () => {
      // Arrange
      mockClient.query = jest.fn().mockImplementation((query) => {
        if (query === "BEGIN") return Promise.resolve();
        if (query.includes("insert into collaborations")) {
          return Promise.reject({ code: postgreErrorCode.foreignKey });
        }
        return Promise.resolve({ rows: [] });
      });

      // Act & Assert
      await expect(
        service.addCollaboration(projectOwnerId, collaboration, projectTitle)
      ).rejects.toThrow(UserError);

      // Assert
      expect(mockPool.connect).toHaveBeenCalled();
      expect(mockClient.query).toHaveBeenCalledWith("BEGIN");
      expect(mockClient.query).toHaveBeenCalledWith(expect.any(String), [
        collaboration.project_id,
        collaboration.user_id,
      ]);
      expect(mockClient.query).toHaveBeenCalledWith("ROLLBACK");
      expect(mockLoggingService.error).toHaveBeenCalledWith(
        expect.any(String),
        expect.any(Object)
      );
      expect(mockNotificationsService.addNotification).not.toHaveBeenCalled();
      expect(mockClient.query).not.toHaveBeenCalledWith("COMMIT");
      expect(mockClient.release).toHaveBeenCalled();
    });

    it("should throw UserError with specific message on unique constraint violation", async () => {
      // Arrange
      mockClient.query = jest.fn().mockImplementation((query) => {
        if (query === "BEGIN") return Promise.resolve();
        if (query.includes("insert into collaborations")) {
          return Promise.reject({ code: postgreErrorCode.unique });
        }
        return Promise.resolve({ rows: [] });
      });

      // Act & Assert
      await expect(
        service.addCollaboration(projectOwnerId, collaboration, projectTitle)
      ).rejects.toThrow(CustomErrorMessages.etc.doubleCollaborator);

      // AssertF
      expect(mockClient.query).not.toHaveBeenCalledWith("COMMIT");
      expect(mockClient.query).toHaveBeenCalledWith("ROLLBACK");
      expect(mockLoggingService.error).toHaveBeenCalledWith(
        expect.any(String),
        expect.any(Object)
      );
      expect(mockNotificationsService.addNotification).not.toHaveBeenCalled();
      expect(mockClient.release).toHaveBeenCalled();
    });

    it("should throw ServerError on general database error", async () => {
      // Arrange
      mockClient.query = jest.fn().mockImplementation((query) => {
        if (query === "BEGIN") return Promise.resolve();
        if (query.includes("insert into collaborations")) {
          return Promise.reject(new ServerError());
        }
        return Promise.resolve({ rows: [] });
      });

      // Act & Assert
      await expect(
        service.addCollaboration(projectOwnerId, collaboration, projectTitle)
      ).rejects.toThrow(ServerError);

      // Assert
      expect(mockClient.query).toHaveBeenCalledWith("ROLLBACK");
      expect(mockLoggingService.error).toHaveBeenCalledWith(
        expect.any(String),
        expect.any(Object)
      );
      expect(mockClient.query).not.toHaveBeenCalledWith("COMMIT");
      expect(mockClient.release).toHaveBeenCalled();
    });

    it("should throw ServerError if notification service fails", async () => {
      // Arrange
      const error = new Error("Notification service failed");
      mockClient.query = jest.fn().mockImplementation((query) => {
        if (query === "BEGIN") return Promise.resolve();
        if (query.includes("insert into notifications")) {
          return Promise.reject(new ServerError());
        }
        return Promise.resolve({ rows: [] });
      });
      (mockNotificationsService.addNotification as jest.Mock).mockRejectedValue(
        error
      );

      // Act & Assert
      await expect(
        service.addCollaboration(1, { project_id: 10, user_id: 2 }, "Test")
      ).rejects.toThrow(ServerError);

      // Assert
      expect(mockClient.query).toHaveBeenCalledWith("BEGIN");
      expect(mockClient.query).toHaveBeenCalledWith(
        expect.any(String),
        expect.any(Array)
      );
      expect(mockNotificationsService.addNotification).toHaveBeenCalled();
      expect(mockClient.query).toHaveBeenCalledWith("ROLLBACK");
      expect(mockClient.query).not.toHaveBeenCalledWith("COMMIT");
      expect(mockLoggingService.error).toHaveBeenCalledWith(
        expect.any(String),
        expect.any(Object)
      );
      expect(mockClient.release).toHaveBeenCalled();
    });
  });

  describe("getListOfCollaborators", () => {
    it("should return a list of collaborators", async () => {
      // Arrange
      const projectId = 1;
      const expectedCollaborators: CollaboratorOutput[] = [
        { user_id: 2, name: "Collaborator 1", email: "collab1@test.com" },
        { user_id: 3, name: "Collaborator 2", email: "collab2@test.com" },
      ];
      (mockPool.query as jest.Mock).mockResolvedValue({
        rows: expectedCollaborators,
      });

      // Act
      const result = await service.getListOfCollaborators(projectId);

      // Assert
      expect(mockPool.query).toHaveBeenCalledWith(expect.any(String), [
        projectId,
      ]);
      expect(result).toEqual(expectedCollaborators);
      expect(mockLoggingService.error).not.toHaveBeenCalled();
    });

    it("should return an empty list if no collaborators found", async () => {
      // Arrange
      const projectId = 1;
      (mockPool.query as jest.Mock).mockResolvedValue({ rows: [] });

      // Act
      const result = await service.getListOfCollaborators(projectId);

      // Assert
      expect(mockPool.query).toHaveBeenCalledWith(expect.any(String), [
        projectId,
      ]);
      expect(result).toEqual([]);
      expect(mockLoggingService.error).not.toHaveBeenCalled();
    });

    it("should throw ServerError on database error", async () => {
      // Arrange
      const projectId = 1;
      const error = new Error("DB Query Failed");
      (mockPool.query as jest.Mock).mockRejectedValue(error);

      // Act & Assert
      await expect(service.getListOfCollaborators(projectId)).rejects.toThrow(
        ServerError
      );

      // Assert
      expect(mockPool.query).toHaveBeenCalled();
      expect(mockLoggingService.error).toHaveBeenCalledWith(
        expect.any(String),
        expect.any(Object)
      );
    });
  });

  describe("getListOfCollaborationProjects", () => {
    it("should return a list of projects for page 1", async () => {
      // Arrange
      const userId = 1;
      const page = 1;
      const offset = 0;
      const expectedProjects: CollaborationProjectOutput[] = [
        { id: 10, name: "Project A", project_owner: "Owner A" },
        { id: 11, name: "Project B", project_owner: "Owner B" },
      ];
      (mockPool.query as jest.Mock).mockResolvedValue({
        rows: expectedProjects,
      });

      // Act
      const result = await service.getListOfCollaborationProjects(userId, page);

      // Assert
      expect(mockPool.query).toHaveBeenCalledWith(expect.any(String), [
        userId,
        offset,
      ]);
      expect(result).toEqual(expectedProjects);
      expect(mockLoggingService.error).not.toHaveBeenCalled();
    });

    it("should return a list of projects for page 2", async () => {
      // Arrange
      const userId = 1;
      const page = 2;
      const offset = 10;
      const expectedProjects: CollaborationProjectOutput[] = [
        { id: 12, name: "Project C", project_owner: "Owner C" },
      ];
      (mockPool.query as jest.Mock).mockResolvedValue({
        rows: expectedProjects,
      });

      // Act
      const result = await service.getListOfCollaborationProjects(userId, page);

      // Assert
      expect(mockPool.query).toHaveBeenCalledWith(expect.any(String), [
        userId,
        offset,
      ]);
      expect(result).toEqual(expectedProjects);
    });

    it("should default to page 1 if page is not provided", async () => {
      // Arrange
      const userId = 1;
      const offset = 0;
      (mockPool.query as jest.Mock).mockResolvedValue({ rows: [] });

      // Act
      await service.getListOfCollaborationProjects(userId);

      // Assert
      expect(mockPool.query).toHaveBeenCalledWith(expect.any(String), [
        userId,
        offset,
      ]);
    });

    it("should throw ServerError on database error", async () => {
      // Arrange
      const userId = 1;
      const error = new Error("DB Query Failed");
      (mockPool.query as jest.Mock).mockRejectedValue(error);

      // Act & Assert
      await expect(
        service.getListOfCollaborationProjects(userId)
      ).rejects.toThrow(ServerError);

      // Assert
      expect(mockPool.query).toHaveBeenCalled();
      expect(mockLoggingService.error).toHaveBeenCalledWith(
        expect.any(String),
        expect.any(Object)
      );
    });
  });

  describe("getTotalListOfCollaborationProjects", () => {
    it("should return the total count of collaboration projects", async () => {
      // Arrange
      const userId = 1;
      const expectedCount = "15";
      (mockPool.query as jest.Mock).mockResolvedValue({
        rows: [{ count: expectedCount }],
      });

      // Act
      const result = await service.getTotalListOfCollaborationProjects(userId);

      // Assert
      expect(mockPool.query).toHaveBeenCalledWith(expect.any(String), [userId]);
      expect(result).toBe(15);
      expect(mockLoggingService.error).not.toHaveBeenCalled();
    });

    it("should return 0 if no projects found", async () => {
      // Arrange
      const userId = 1;
      (mockPool.query as jest.Mock).mockResolvedValue({
        rows: [{ count: "0" }],
      });

      // Act
      const result = await service.getTotalListOfCollaborationProjects(userId);

      // Assert
      expect(result).toBe(0);
      expect(mockLoggingService.error).not.toHaveBeenCalled();
    });

    it("should throw ServerError on database error", async () => {
      // Arrange
      const userId = 1;
      const error = new Error("DB Query Failed");
      (mockPool.query as jest.Mock).mockRejectedValue(error);

      // Act & Assert
      await expect(
        service.getTotalListOfCollaborationProjects(userId)
      ).rejects.toThrow(ServerError);

      // Assert
      expect(mockPool.query).toHaveBeenCalled();
      expect(mockLoggingService.error).toHaveBeenCalledWith(
        expect.any(String),
        expect.any(Object)
      );
    });
  });

  describe("deleteCollaboration", () => {
    it("should delete a collaboration and return its id", async () => {
      // Arrange
      const projectId = 10;
      const userId = 2;
      const expectedResult = [{ id: 123 }];
      (mockPool.query as jest.Mock).mockResolvedValue({ rows: expectedResult });

      // Act
      const result = await service.deleteCollaboration(projectId, userId);

      // Assert
      expect(mockPool.query).toHaveBeenCalledWith(expect.any(String), [
        projectId,
        userId,
      ]);
      expect(result).toEqual(expectedResult);
      expect(mockLoggingService.error).not.toHaveBeenCalled();
    });

    it("should return an empty array if no collaboration was deleted", async () => {
      // Arrange
      const projectId = 999;
      const userId = 999;
      (mockPool.query as jest.Mock).mockResolvedValue({ rows: [] });

      // Act
      const result = await service.deleteCollaboration(projectId, userId);

      // Assert
      expect(result).toEqual([]);
    });

    it("should throw UserError on foreign key violation", async () => {
      // Arrange
      const projectId = 10;
      const userId = 2;
      (mockPool.query as jest.Mock).mockRejectedValue({
        code: postgreErrorCode.foreignKey,
      });

      // Act & Assert
      await expect(
        service.deleteCollaboration(projectId, userId)
      ).rejects.toThrow(UserError);

      // Assert
      expect(mockPool.query).toHaveBeenCalled();
      expect(mockLoggingService.error).toHaveBeenCalled();
    });

    it("should throw ServerError on general database error", async () => {
      // Arrange
      const projectId = 10;
      const userId = 2;
      const error = new Error("General DB error");
      (mockPool.query as jest.Mock).mockRejectedValue(error);

      // Act & Assert
      await expect(
        service.deleteCollaboration(projectId, userId)
      ).rejects.toThrow(ServerError);

      // Assert
      expect(mockPool.query).toHaveBeenCalled();
      expect(mockLoggingService.error).toHaveBeenCalled();
    });
  });

  describe("verifyCollaboration", () => {
    it("should return the collaboration id if found", async () => {
      // Arrange
      const projectId = 10;
      const userId = 2;
      const expectedResult = [{ id: 123 }];
      (mockPool.query as jest.Mock).mockResolvedValue({ rows: expectedResult });

      // Act
      const result = await service.verifyCollaboration(projectId, userId);

      // Assert
      expect(mockPool.query).toHaveBeenCalledWith(expect.any(String), [
        projectId,
        userId,
      ]);
      expect(result).toEqual(expectedResult);
      expect(mockLoggingService.error).not.toHaveBeenCalled();
    });

    it("should return an empty array if collaboration not found", async () => {
      // Arrange
      const projectId = 999;
      const userId = 999;
      (mockPool.query as jest.Mock).mockResolvedValue({ rows: [] });

      // Act
      const result = await service.verifyCollaboration(projectId, userId);

      // Assert
      expect(result).toEqual([]);
    });

    it("should throw ServerError on database error", async () => {
      // Arrange
      const projectId = 10;
      const userId = 2;
      const error = new Error("DB Query Failed");
      (mockPool.query as jest.Mock).mockRejectedValue(error);

      // Act & Assert
      await expect(
        service.verifyCollaboration(projectId, userId)
      ).rejects.toThrow(ServerError);

      // Assert
      expect(mockPool.query).toHaveBeenCalled();
      expect(mockLoggingService.error).toHaveBeenCalledWith(
        expect.any(String),
        expect.any(Object)
      );
    });
  });
});
