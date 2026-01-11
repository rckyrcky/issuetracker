import { Pool, PoolClient } from "pg";
import IssuesService from "../IssuesService"; // Sesuaikan path
import IIssueHistoriesService from "@/lib/definitions/interfaces/IIssueHistoriesService";
import ILoggingService from "@/lib/definitions/interfaces/ILoggingService";
import {
  NewIssueInput,
  UpdateIssueInput,
  IssueOutput,
  IssueStatusType,
  IssuePriorityType,
} from "@/lib/definitions/types/issuesType";
import {
  postgreErrorCode,
  ServerError,
  UserError,
} from "@/lib/exceptions/customErrorClass";

describe("IssuesService", () => {
  let service: IssuesService;
  let mockPool: jest.Mocked<Pool>;
  let mockClient: jest.Mocked<PoolClient>;
  let mockIssueHistoriesService: jest.Mocked<IIssueHistoriesService>;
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

    mockLoggingService = {
      error: jest.fn(),
      info: jest.fn(),
      warning: jest.fn(),
    } as jest.Mocked<ILoggingService>;

    (mockPool.connect as jest.Mock).mockResolvedValue(mockClient);

    service = new IssuesService(
      mockPool,
      mockIssueHistoriesService,
      mockLoggingService
    );
  });

  describe("addIssue", () => {
    const newIssue: NewIssueInput = {
      title: "Test Issue",
      description: "Desc",
      status: "open",
      priority: "low",
      project_id: 1,
      user_id: 2,
    };
    const expectedResult = [{ id: 123 }];

    it("should add issue and history on success", async () => {
      // Arrange
      (mockClient.query as jest.Mock)
        .mockResolvedValueOnce({ rows: [] }) // BEGIN
        .mockResolvedValueOnce({ rows: expectedResult }) // INSERT
        .mockResolvedValueOnce({ rows: [] }); // COMMIT

      (
        mockIssueHistoriesService.addIssueHistory as jest.Mock
      ).mockResolvedValue(undefined);

      // Act
      const result = await service.addIssue(newIssue);

      // Assert
      expect(mockPool.connect).toHaveBeenCalled();
      expect(mockClient.query).toHaveBeenCalledWith("BEGIN");
      expect(mockClient.query).toHaveBeenCalledWith(expect.any(String), [
        newIssue.title,
        newIssue.description,
        newIssue.status,
        newIssue.priority,
        newIssue.project_id,
        newIssue.user_id,
      ]);
      expect(mockIssueHistoriesService.addIssueHistory).toHaveBeenCalledWith(
        {
          issue_id: expectedResult[0].id,
          type: "add_issue",
          user_id: newIssue.user_id,
        },
        mockClient
      );
      expect(mockClient.query).toHaveBeenCalledWith("COMMIT");
      expect(mockLoggingService.info).toHaveBeenCalledWith(
        expect.any(String),
        expect.any(Object)
      );
      expect(mockClient.release).toHaveBeenCalled();
      expect(result).toEqual(expectedResult);
    });

    it("should throw ServerError if pool.connect fails", async () => {
      // Arrange
      const connectError = new Error("Connect failed");
      (mockPool.connect as jest.Mock).mockRejectedValue(connectError);

      // Act & Assert
      await expect(service.addIssue(newIssue)).rejects.toThrow(ServerError);

      // Assert
      expect(mockLoggingService.error).toHaveBeenCalledWith(
        expect.any(String),
        expect.any(Object)
      );

      expect(mockClient.query).not.toHaveBeenCalled();
      expect(mockClient.release).not.toHaveBeenCalled();
    });

    it("should throw UserError on foreign key violation", async () => {
      // Arrange
      (mockClient.query as jest.Mock)
        .mockResolvedValueOnce({ rows: [] }) // BEGIN
        .mockRejectedValueOnce({ code: postgreErrorCode.foreignKey }); // INSERT failed

      // Act & Assert
      await expect(service.addIssue(newIssue)).rejects.toThrow(UserError);

      // Assert
      expect(mockClient.query).toHaveBeenCalledWith("ROLLBACK");
      expect(mockLoggingService.error).toHaveBeenCalled();
      expect(mockLoggingService.info).not.toHaveBeenCalled();
      expect(mockClient.release).toHaveBeenCalled();
    });

    it("should throw UserError on check violation", async () => {
      // Arrange
      (mockClient.query as jest.Mock)
        .mockResolvedValueOnce({ rows: [] }) // BEGIN
        .mockRejectedValueOnce({ code: postgreErrorCode.check }); // INSERT failed

      // Act & Assert
      await expect(service.addIssue(newIssue)).rejects.toThrow(UserError);

      // Assert
      expect(mockClient.query).toHaveBeenCalledWith("ROLLBACK");
      expect(mockClient.release).toHaveBeenCalled();
    });

    it("should throw ServerError on general error", async () => {
      // Arrange
      const generalError = new Error("General error");
      (mockClient.query as jest.Mock)
        .mockResolvedValueOnce({ rows: [] }) // BEGIN
        .mockRejectedValueOnce(generalError); // INSERT failed

      // Act & Assert
      await expect(service.addIssue(newIssue)).rejects.toThrow(ServerError);

      // Assert
      expect(mockClient.query).toHaveBeenCalledWith("ROLLBACK");
      expect(mockClient.release).toHaveBeenCalled();
    });

    it("should rollback if history service fails", async () => {
      // Arrange
      const historyError = new Error("History failed");
      (mockClient.query as jest.Mock)
        .mockResolvedValueOnce({ rows: [] }) // BEGIN
        .mockResolvedValueOnce({ rows: expectedResult }); // INSERT success

      (
        mockIssueHistoriesService.addIssueHistory as jest.Mock
      ).mockRejectedValue(historyError); // History failed

      // Act & Assert
      await expect(service.addIssue(newIssue)).rejects.toThrow(ServerError);

      // Assert
      expect(mockClient.query).toHaveBeenCalledWith("ROLLBACK");
      expect(mockLoggingService.error).toHaveBeenCalledWith(
        expect.any(String),
        expect.objectContaining({ error: historyError })
      );
      expect(mockClient.release).toHaveBeenCalled();
    });
  });

  describe("getAllIssues", () => {
    const projectId = 1;
    const mockIssues: IssueOutput[] = [];

    it("should get issues with default params (page 1, no filters)", async () => {
      // Arrange
      (mockPool.query as jest.Mock).mockResolvedValue({ rows: mockIssues });

      // Act
      const result = await service.getAllIssues(projectId);

      // Assert
      expect(mockPool.query).toHaveBeenCalledWith(expect.any(String), [
        projectId,
        0,
      ]);
      expect(result).toEqual(mockIssues);
    });

    it("should get issues with all filters and page 2", async () => {
      // Arrange
      const status: IssueStatusType = "open";
      const priority: IssuePriorityType = "high";
      const page = 2;
      const offset = 10;
      (mockPool.query as jest.Mock).mockResolvedValue({ rows: [] });

      // Act
      await service.getAllIssues(projectId, page, status, priority);

      // Assert
      expect(mockPool.query).toHaveBeenCalledWith(expect.any(String), [
        projectId,
        status,
        priority,
        offset,
      ]);
    });

    it("should throw ServerError on database error", async () => {
      // Arrange
      const dbError = new Error("DB Failed");
      (mockPool.query as jest.Mock).mockRejectedValue(dbError);

      // Act & Assert
      await expect(service.getAllIssues(projectId)).rejects.toThrow(
        ServerError
      );

      // Assert
      expect(mockLoggingService.error).toHaveBeenCalled();
    });
  });

  describe("getTotalIssues", () => {
    const projectId = 1;

    it("should return total count as a number (no filters)", async () => {
      // Arrange
      (mockPool.query as jest.Mock).mockResolvedValue({
        rows: [{ count: "42" }],
      });

      // Act
      const result = await service.getTotalIssues(projectId);

      // Assert
      expect(mockPool.query).toHaveBeenCalledWith(expect.any(String), [
        projectId,
      ]);
      expect(result).toBe(42);
    });

    it("should return total count with all filters", async () => {
      // Arrange
      const status: IssueStatusType = "in progress";
      const priority: IssuePriorityType = "medium";
      (mockPool.query as jest.Mock).mockResolvedValue({
        rows: [{ count: "5" }],
      });

      // Act
      const result = await service.getTotalIssues(projectId, status, priority);

      // Assert
      expect(mockPool.query).toHaveBeenCalledWith(expect.any(String), [
        projectId,
        status,
        priority,
      ]);
      expect(result).toBe(5);
    });

    it("should throw ServerError on database error", async () => {
      // Arrange
      const dbError = new ServerError("DB Failed");
      (mockPool.query as jest.Mock).mockRejectedValue(dbError);

      // Act & Assert
      await expect(service.getTotalIssues(projectId)).rejects.toThrow(
        ServerError
      );
    });
  });

  describe("getIssueById", () => {
    it("should return issue array if found", async () => {
      // Arrange
      const issueId = 1;
      const mockIssue: IssueOutput = {} as IssueOutput;
      (mockPool.query as jest.Mock).mockResolvedValue({ rows: [mockIssue] });

      // Act
      const result = await service.getIssueById(issueId);

      // Assert
      expect(mockPool.query).toHaveBeenCalledWith(expect.any(String), [
        issueId,
      ]);
      expect(result).toEqual([mockIssue]);
    });

    it("should return empty array if not found", async () => {
      // Arrange
      (mockPool.query as jest.Mock).mockResolvedValue({ rows: [] });

      // Act
      const result = await service.getIssueById(999);

      // Assert
      expect(result).toEqual([]);
    });

    it("should throw ServerError on database error", async () => {
      // Arrange
      const dbError = new ServerError("DB Failed");
      (mockPool.query as jest.Mock).mockRejectedValue(dbError);

      // Act & Assert
      await expect(service.getIssueById(1)).rejects.toThrow(ServerError);
    });
  });

  describe("editIssue", () => {
    const issueId = 1;
    const userId = 2;
    const oldIssue: IssueOutput = {
      id: 1,
      title: "Old Title",
      description: "Old Desc",
      status: "open",
      priority: "low",
      project_id: 1,
      user_id: 1,
      created_at: new Date().toDateString(),
      user_name: "User A",
    };
    const expectedResult = [{ id: 1 }];

    it("should edit issue and log multiple history changes", async () => {
      // Arrange
      const editedIssue: UpdateIssueInput = {
        title: "New Title",
        description: "New Desc",
        status: "closed",
        priority: "high",
      };
      (mockClient.query as jest.Mock)
        .mockResolvedValueOnce({ rows: [] }) // BEGIN
        .mockResolvedValueOnce({ rows: expectedResult }) // UPDATE
        .mockResolvedValueOnce({ rows: [] }); // COMMIT

      (
        mockIssueHistoriesService.addIssueHistory as jest.Mock
      ).mockResolvedValue(undefined);

      // Act
      const result = await service.editIssue(
        issueId,
        userId,
        editedIssue,
        oldIssue
      );

      // Assert
      expect(mockPool.connect).toHaveBeenCalled();
      expect(mockClient.query).toHaveBeenCalledWith(
        expect.stringContaining("update issues"),
        [
          editedIssue.title,
          editedIssue.description,
          editedIssue.status,
          editedIssue.priority,
          issueId,
        ]
      );

      expect(mockIssueHistoriesService.addIssueHistory).toHaveBeenCalledTimes(
        4
      );
      expect(mockIssueHistoriesService.addIssueHistory).toHaveBeenCalledWith(
        expect.objectContaining({
          type: "edit_title",
          old_value: "Old Title",
          new_value: "New Title",
        }),
        mockClient
      );
      expect(mockIssueHistoriesService.addIssueHistory).toHaveBeenCalledWith(
        expect.objectContaining({
          type: "edit_status",
          old_value: "open",
          new_value: "closed",
        }),
        mockClient
      );
      expect(mockClient.query).toHaveBeenCalledWith("COMMIT");
      expect(mockLoggingService.info).toHaveBeenCalledWith(
        "Edit issue success",
        expect.any(Object)
      );
      expect(mockClient.release).toHaveBeenCalled();
      expect(result).toEqual(expectedResult);
    });

    it("should not log history if fields did not change", async () => {
      // Arrange
      const editedIssue: UpdateIssueInput = { ...oldIssue };
      (mockClient.query as jest.Mock)
        .mockResolvedValueOnce({ rows: [] }) // BEGIN
        .mockResolvedValueOnce({ rows: expectedResult }) // UPDATE
        .mockResolvedValueOnce({ rows: [] }); // COMMIT

      // Act
      await service.editIssue(issueId, userId, editedIssue, oldIssue);

      // Assert
      expect(mockIssueHistoriesService.addIssueHistory).not.toHaveBeenCalled();
      expect(mockLoggingService.info).toHaveBeenCalled();
      expect(mockClient.release).toHaveBeenCalled();
    });

    it("should not log history if fields only changed case", async () => {
      // Arrange
      const editedIssue: UpdateIssueInput = {
        ...oldIssue,
        title: "old title",
      };
      (mockClient.query as jest.Mock)
        .mockResolvedValueOnce({ rows: [] }) // BEGIN
        .mockResolvedValueOnce({ rows: expectedResult }) // UPDATE
        .mockResolvedValueOnce({ rows: [] }); // COMMIT

      // Act
      await service.editIssue(issueId, userId, editedIssue, oldIssue);

      // Assert
      expect(mockIssueHistoriesService.addIssueHistory).not.toHaveBeenCalled();
      expect(mockClient.release).toHaveBeenCalled();
    });

    it("should throw ServerError if pool.connect fails", async () => {
      // Arrange
      const connectError = new ServerError("Connect failed");
      (mockPool.connect as jest.Mock).mockRejectedValue(connectError);

      // Act & Assert
      await expect(
        service.editIssue(issueId, userId, {} as UpdateIssueInput, oldIssue)
      ).rejects.toThrow(ServerError);
    });

    it("should throw UserError on check violation", async () => {
      // Arrange
      const editedIssue: UpdateIssueInput = {
        ...oldIssue,
        status: "invalid_status" as IssueStatusType,
      };
      (mockClient.query as jest.Mock)
        .mockResolvedValueOnce({ rows: [] }) // BEGIN
        .mockRejectedValueOnce({ code: postgreErrorCode.check }); // UPDATE failed

      // Act & Assert
      await expect(
        service.editIssue(issueId, userId, editedIssue, oldIssue)
      ).rejects.toThrow(UserError);

      // Assert
      expect(mockClient.query).toHaveBeenCalledWith("ROLLBACK");
      expect(mockClient.release).toHaveBeenCalled();
    });

    it("should rollback if history service fails", async () => {
      // Arrange
      const editedIssue: UpdateIssueInput = { ...oldIssue, title: "New" };
      const historyError = new ServerError("History failed");
      (mockClient.query as jest.Mock)
        .mockResolvedValueOnce({ rows: [] }) // BEGIN
        .mockResolvedValueOnce({ rows: expectedResult }); // UPDATE success

      (
        mockIssueHistoriesService.addIssueHistory as jest.Mock
      ).mockRejectedValue(historyError); // History failed

      // Act & Assert
      await expect(
        service.editIssue(issueId, userId, editedIssue, oldIssue)
      ).rejects.toThrow(ServerError);

      // Assert
      expect(mockClient.query).toHaveBeenCalledWith("ROLLBACK");
      expect(mockClient.release).toHaveBeenCalled();
    });
  });
});
