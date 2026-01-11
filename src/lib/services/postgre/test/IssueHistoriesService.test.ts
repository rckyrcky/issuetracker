import { Pool, PoolClient } from "pg";
import IssueHistoriesService from "../IssueHistoriesService";
import ILoggingService from "@/lib/definitions/interfaces/ILoggingService";
import {
  IssueHistoriesInput,
  IssueHistoriesOutput,
} from "@/lib/definitions/types/issueHistoriesType";
import { ServerError } from "@/lib/exceptions/customErrorClass";

describe("IssueHistoriesService", () => {
  let service: IssueHistoriesService;
  let mockPool: jest.Mocked<Pool>;
  let mockLoggingService: jest.Mocked<ILoggingService>;
  let mockClient: jest.Mocked<PoolClient>;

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

    mockClient = {
      query: jest.fn(),
      release: jest.fn(),
    } as unknown as jest.Mocked<PoolClient>;

    // 3. Buat instance service
    service = new IssueHistoriesService(mockPool, mockLoggingService);
  });

  describe("addIssueHistory", () => {
    it("should throw ServerError and log error if client is not provided", async () => {
      // Arrange
      const data: IssueHistoriesInput = {
        issue_id: 1,
        user_id: 1,
        type: "add_issue",
      };

      // Act & Assert
      await expect(service.addIssueHistory(data, undefined)).rejects.toThrow(
        ServerError
      );

      // Assert (Side effects)
      expect(mockLoggingService.error).toHaveBeenCalledWith(
        expect.any(String),
        expect.any(Object)
      );
      expect(mockClient.query).not.toHaveBeenCalled();
    });

    it("should add issue history using the provided client", async () => {
      // Arrange
      const data: IssueHistoriesInput = {
        issue_id: 1,
        user_id: 2,
        type: "edit_status",
        old_value: "pen",
        new_value: "closed",
      };
      (mockClient.query as jest.Mock).mockResolvedValue({ rows: [] });

      // Act
      await service.addIssueHistory(data, mockClient);

      // Assert
      expect(mockClient.query).toHaveBeenCalledTimes(1);
      expect(mockClient.query).toHaveBeenCalledWith(expect.any(String), [
        data.issue_id,
        data.user_id,
        data.type,
        data.old_value,
        data.new_value,
      ]);
      expect(mockLoggingService.error).not.toHaveBeenCalled();
    });

    it("should correctly handle null values for optional fields", async () => {
      // Arrange
      const data: IssueHistoriesInput = {
        issue_id: 1,
        user_id: 2,
        type: "add_issue",
      };
      (mockClient.query as jest.Mock).mockResolvedValue({ rows: [] });

      // Act
      await service.addIssueHistory(data, mockClient);

      // Assert
      expect(mockClient.query).toHaveBeenCalledWith(expect.any(String), [
        data.issue_id,
        data.user_id,
        data.type,
        null,
        null,
      ]);
    });

    it("should propagate error if client.query fails", async () => {
      // Arrange
      const data: IssueHistoriesInput = {
        issue_id: 1,
        user_id: 1,
        type: "add_issue",
      };
      const dbError = new Error("Database query failed");
      (mockClient.query as jest.Mock).mockRejectedValue(dbError);

      // Act & Assert
      await expect(service.addIssueHistory(data, mockClient)).rejects.toThrow(
        dbError
      );

      // Assert
      expect(mockClient.query).toHaveBeenCalled();
      expect(mockLoggingService.error).not.toHaveBeenCalled();
    });
  });

  describe("getIssueHistories", () => {
    it("should get histories without cursor (first page)", async () => {
      // Arrange
      const issueId = 1;
      const limit = 10;
      const expectedHistories: IssueHistoriesOutput[] = [
        {
          id: 10,
          type: "edit_status",
          old_value: "open",
          new_value: "in progress",
          created_at: new Date().toDateString(),
          name: "User A",
        },
      ];
      (mockPool.query as jest.Mock).mockResolvedValue({
        rows: expectedHistories,
      });

      // Act
      const result = await service.getIssueHistories(issueId);

      // Assert
      expect(mockPool.query).toHaveBeenCalledTimes(1);
      expect(mockPool.query).toHaveBeenCalledWith(expect.any(String), [
        issueId,
        limit + 1,
      ]);
      expect(result).toEqual(expectedHistories);
      expect(mockLoggingService.error).not.toHaveBeenCalled();
    });

    it("should get histories with cursor (pagination)", async () => {
      // Arrange
      const issueId = 1;
      const cursor = 50;
      const limit = 10;
      (mockPool.query as jest.Mock).mockResolvedValue({ rows: [] });

      // Act
      await service.getIssueHistories(issueId, cursor);

      // Assert
      expect(mockPool.query).toHaveBeenCalledTimes(1);
      expect(mockPool.query).toHaveBeenCalledWith(expect.any(String), [
        issueId,
        cursor,
        limit + 1,
      ]);
    });

    it("should throw ServerError on database error", async () => {
      // Arrange
      const issueId = 1;
      const dbError = new ServerError("DB Query Failed");
      (mockPool.query as jest.Mock).mockRejectedValue(dbError);

      // Act & Assert
      await expect(service.getIssueHistories(issueId)).rejects.toThrow(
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
});
