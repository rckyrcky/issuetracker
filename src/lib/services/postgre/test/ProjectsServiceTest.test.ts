import { Pool } from "pg";
import ProjectsService from "../ProjectsService"; // Sesuaikan path
import ILoggingService from "@/lib/definitions/interfaces/ILoggingService";
import {
  NewProjectInput,
  ProjectOutput,
  UpdateProjectInput,
} from "@/lib/definitions/types/projectsType";
import {
  NotFoundError,
  postgreErrorCode,
  ServerError,
} from "@/lib/exceptions/customErrorClass";

describe("ProjectsService", () => {
  let service: ProjectsService;
  let mockPool: jest.Mocked<Pool>;
  let mockLoggingService: jest.Mocked<ILoggingService>;

  beforeEach(() => {
    mockPool = {
      query: jest.fn(),
      connect: jest.fn(),
    } as unknown as jest.Mocked<Pool>;

    mockLoggingService = {
      error: jest.fn(),
      info: jest.fn(),
      warning: jest.fn(),
    } as jest.Mocked<ILoggingService>;

    service = new ProjectsService(mockPool, mockLoggingService);
  });

  describe("addProject", () => {
    const newProject: NewProjectInput = { name: "Test Project", user_id: 1 };
    const expectedResult = [{ id: 123 }];

    it("should add a project and log info on success", async () => {
      // Arrange
      (mockPool.query as jest.Mock).mockResolvedValue({
        rows: expectedResult,
      });

      // Act
      const result = await service.addProject(newProject);

      // Assert
      expect(mockPool.query).toHaveBeenCalledWith(expect.any(String), [
        newProject.name,
        newProject.user_id,
      ]);
      expect(mockLoggingService.info).toHaveBeenCalledWith(
        expect.any(String),
        expect.any(Object)
      );
      expect(mockLoggingService.error).not.toHaveBeenCalled();
      expect(result).toEqual(expectedResult);
    });

    it("should throw NotFoundError on foreign key violation", async () => {
      // Arrange
      (mockPool.query as jest.Mock).mockRejectedValue({
        code: postgreErrorCode.foreignKey,
      });

      // Act & Assert
      await expect(service.addProject(newProject)).rejects.toThrow(
        NotFoundError
      );

      // Assert
      expect(mockLoggingService.error).toHaveBeenCalled();
      expect(mockLoggingService.info).not.toHaveBeenCalled();
    });

    it("should throw ServerError on general database error", async () => {
      // Arrange
      const generalError = new Error("DB Failed");
      (mockPool.query as jest.Mock).mockRejectedValue(generalError);

      // Act & Assert
      await expect(service.addProject(newProject)).rejects.toThrow(ServerError);

      // Assert
      expect(mockLoggingService.error).toHaveBeenCalled();
    });
  });

  describe("getAllProjects", () => {
    const userId = 1;

    it("should get projects with default params (page 1, no search)", async () => {
      // Arrange
      const expectedProjects: ProjectOutput[] = [];
      (mockPool.query as jest.Mock).mockResolvedValue({
        rows: expectedProjects,
      });

      // Act
      const result = await service.getAllProjects(userId);

      // Assert
      expect(mockPool.query).toHaveBeenCalledWith(expect.any(String), [
        userId,
        0,
      ]);
      expect(result).toEqual(expectedProjects);
    });

    it("should get projects with search and page 2", async () => {
      // Arrange
      const search = "Test";
      const page = 2;
      const offset = 10;
      (mockPool.query as jest.Mock).mockResolvedValue({ rows: [] });

      // Act
      await service.getAllProjects(userId, page, search);

      // Assert
      expect(mockPool.query).toHaveBeenCalledWith(expect.any(String), [
        userId,
        `%${search}%`,
        offset,
      ]);
    });

    it("should throw ServerError on database error", async () => {
      // Arrange
      const dbError = new Error("DB Failed");
      (mockPool.query as jest.Mock).mockRejectedValue(dbError);

      // Act & Assert
      await expect(service.getAllProjects(userId)).rejects.toThrow(ServerError);
    });
  });

  describe("getTotalProjects", () => {
    const userId = 1;

    it("should return total count as a number (no search)", async () => {
      // Arrange
      (mockPool.query as jest.Mock).mockResolvedValue({
        rows: [{ count: "15" }],
      });

      // Act
      const result = await service.getTotalProjects(userId);

      // Assert
      expect(mockPool.query).toHaveBeenCalledWith(expect.any(String), [userId]);
      expect(result).toBe(15);
    });

    it("should return total count with search", async () => {
      // Arrange
      const search = "Test";
      (mockPool.query as jest.Mock).mockResolvedValue({
        rows: [{ count: "2" }],
      });

      // Act
      const result = await service.getTotalProjects(userId, search);

      // Assert
      expect(mockPool.query).toHaveBeenCalledWith(expect.any(String), [
        userId,
        `%${search}%`,
      ]);
      expect(result).toBe(2);
    });

    it("should throw ServerError on database error", async () => {
      // Arrange
      const dbError = new Error("DB Failed");
      (mockPool.query as jest.Mock).mockRejectedValue(dbError);

      // Act & Assert
      await expect(service.getTotalProjects(userId)).rejects.toThrow(
        ServerError
      );
    });
  });

  describe("getAllSoftDeletedProjects", () => {
    const userId = 1;

    it("should get projects without cursor (first page)", async () => {
      // Arrange
      const limit = 10;
      (mockPool.query as jest.Mock).mockResolvedValue({ rows: [] });

      // Act
      await service.getAllSoftDeletedProjects(userId);

      // Assert
      expect(mockPool.query).toHaveBeenCalledWith(expect.any(String), [
        userId,
        limit + 1,
      ]);
    });

    it("should get projects with cursor", async () => {
      // Arrange
      const cursor = 50;
      const limit = 10;
      (mockPool.query as jest.Mock).mockResolvedValue({ rows: [] });

      // Act
      await service.getAllSoftDeletedProjects(userId, cursor);

      // Assert
      expect(mockPool.query).toHaveBeenCalledWith(expect.any(String), [
        userId,
        cursor,
        limit + 1,
      ]);
    });

    it("should throw ServerError on database error", async () => {
      // Arrange
      const dbError = new Error("DB Failed");
      (mockPool.query as jest.Mock).mockRejectedValue(dbError);

      // Act & Assert
      await expect(service.getAllSoftDeletedProjects(userId)).rejects.toThrow(
        ServerError
      );
    });
  });

  describe("getProjectById", () => {
    it("should return project array if found", async () => {
      // Arrange
      const expectedProject = [{ id: 1, name: "Test" }];
      (mockPool.query as jest.Mock).mockResolvedValue({
        rows: expectedProject,
      });

      // Act
      const result = await service.getProjectById(1);

      // Assert
      expect(mockPool.query).toHaveBeenCalledWith(expect.any(String), [1]);
      expect(result).toEqual(expectedProject);
    });

    it("should return empty array if not found", async () => {
      // Arrange
      (mockPool.query as jest.Mock).mockResolvedValue({ rows: [] });

      // Act
      const result = await service.getProjectById(999);

      // Assert
      expect(result).toEqual([]);
    });

    it("should throw ServerError on database error", async () => {
      // Arrange
      const dbError = new Error("DB Failed");
      (mockPool.query as jest.Mock).mockRejectedValue(dbError);

      // Act & Assert
      await expect(service.getProjectById(1)).rejects.toThrow(ServerError);
    });
  });

  describe("getSoftDeletedProjectById", () => {
    it("should return project array if found", async () => {
      // Arrange
      const expectedProject = [{ id: 1, name: "Deleted" }];
      (mockPool.query as jest.Mock).mockResolvedValue({
        rows: expectedProject,
      });

      // Act
      const result = await service.getSoftDeletedProjectById(1);

      // Assert
      expect(mockPool.query).toHaveBeenCalledWith(expect.any(String), [1]);
      expect(result).toEqual(expectedProject);
    });

    it("should throw ServerError on database error", async () => {
      // Arrange
      const dbError = new Error("DB Failed");
      (mockPool.query as jest.Mock).mockRejectedValue(dbError);

      // Act & Assert
      await expect(service.getSoftDeletedProjectById(1)).rejects.toThrow(
        ServerError
      );
    });
  });

  describe("editProject", () => {
    const project: UpdateProjectInput = { name: "New Name" };

    it("should edit project and log info on success", async () => {
      // Arrange
      const expectedResult = [{ id: 1 }];
      (mockPool.query as jest.Mock).mockResolvedValue({
        rows: expectedResult,
      });

      // Act
      const result = await service.editProject(1, project);

      // Assert
      expect(mockPool.query).toHaveBeenCalledWith(expect.any(String), [
        project.name,
        1,
      ]);
      expect(mockLoggingService.info).toHaveBeenCalledWith(
        expect.any(String),
        expect.any(Object)
      );
      expect(result).toEqual(expectedResult);
    });

    it("should return empty array and not log info if project not found", async () => {
      // Arrange
      (mockPool.query as jest.Mock).mockResolvedValue({ rows: [] });

      // Act
      const result = await service.editProject(999, project);

      // Assert
      expect(result).toEqual([]);
      expect(mockLoggingService.info).not.toHaveBeenCalled();
    });

    it("should throw ServerError on database error", async () => {
      // Arrange
      const dbError = new Error("DB Failed");
      (mockPool.query as jest.Mock).mockRejectedValue(dbError);

      // Act & Assert
      await expect(service.editProject(1, project)).rejects.toThrow(
        ServerError
      );
    });
  });

  describe("softDeleteProject", () => {
    it("should soft delete project and log info on success", async () => {
      // Arrange
      const expectedResult = [{ id: 1 }];
      (mockPool.query as jest.Mock).mockResolvedValue({
        rows: expectedResult,
      });

      // Act
      const result = await service.softDeleteProject(1);

      // Assert
      expect(mockPool.query).toHaveBeenCalledWith(expect.any(String), [1]);
      expect(mockLoggingService.info).toHaveBeenCalledWith(
        expect.any(String),
        expect.any(Object)
      );
      expect(result).toEqual(expectedResult);
    });

    it("should return empty array and not log info if project not found", async () => {
      // Arrange
      (mockPool.query as jest.Mock).mockResolvedValue({ rows: [] });

      // Act
      const result = await service.softDeleteProject(999);

      // Assert
      expect(result).toEqual([]);
      expect(mockLoggingService.info).not.toHaveBeenCalled();
    });

    it("should throw ServerError on database error", async () => {
      // Arrange
      const dbError = new Error("DB Failed");
      (mockPool.query as jest.Mock).mockRejectedValue(dbError);

      // Act & Assert
      await expect(service.softDeleteProject(1)).rejects.toThrow(ServerError);
    });
  });

  describe("restoreSoftDeletedProject", () => {
    it("should restore project and log info on success", async () => {
      // Arrange
      const expectedResult = [{ id: 1 }];
      (mockPool.query as jest.Mock).mockResolvedValue({
        rows: expectedResult,
      });

      // Act
      const result = await service.restoreSoftDeletedProject(1);

      // Assert
      expect(mockPool.query).toHaveBeenCalledWith(expect.any(String), [1]);
      expect(mockLoggingService.info).toHaveBeenCalledWith(
        expect.any(String),
        expect.any(Object)
      );
      expect(result).toEqual(expectedResult);
    });

    it("should return empty array and not log info if project not found", async () => {
      // Arrange
      (mockPool.query as jest.Mock).mockResolvedValue({ rows: [] });

      // Act
      const result = await service.restoreSoftDeletedProject(999);

      // Assert
      expect(result).toEqual([]);
      expect(mockLoggingService.info).not.toHaveBeenCalled();
    });

    it("should throw ServerError on database error", async () => {
      // Arrange
      const dbError = new Error("DB Failed");
      (mockPool.query as jest.Mock).mockRejectedValue(dbError);

      // Act & Assert
      await expect(service.restoreSoftDeletedProject(1)).rejects.toThrow(
        ServerError
      );
    });
  });

  describe("verifyProjectOwner", () => {
    it("should return project array if owner is verified", async () => {
      // Arrange
      const expectedProject = [{ id: 1, name: "Test" }];
      (mockPool.query as jest.Mock).mockResolvedValue({
        rows: expectedProject,
      });

      // Act
      const result = await service.verifyProjectOwner(1, 1);

      // Assert
      expect(mockPool.query).toHaveBeenCalledWith(expect.any(String), [1, 1]);
      expect(result).toEqual(expectedProject);
    });

    it("should return empty array if owner is not verified", async () => {
      // Arrange
      (mockPool.query as jest.Mock).mockResolvedValue({ rows: [] });

      // Act
      const result = await service.verifyProjectOwner(1, 999);

      // Assert
      expect(result).toEqual([]);
    });

    it("should throw ServerError on database error", async () => {
      // Arrange
      const dbError = new Error("DB Failed");
      (mockPool.query as jest.Mock).mockRejectedValue(dbError);

      // Act & Assert
      await expect(service.verifyProjectOwner(1, 1)).rejects.toThrow(
        ServerError
      );
    });
  });
});
