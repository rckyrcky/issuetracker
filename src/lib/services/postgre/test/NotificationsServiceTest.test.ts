import { Pool, PoolClient } from "pg";
import NotificationsService from "../NotificationsService"; // Sesuaikan path
import ILoggingService from "@/lib/definitions/interfaces/ILoggingService";
import {
  NotificationInput,
  NotificationOutput,
} from "@/lib/definitions/types/notificationsType";
import { ServerError } from "@/lib/exceptions/customErrorClass";

describe("NotificationsService", () => {
  let service: NotificationsService;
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

    service = new NotificationsService(mockPool, mockLoggingService);
  });

  describe("addNotification", () => {
    const notificationInput: NotificationInput = {
      user_id: 1,
      message: "left a comment on your issue",
      type: "new_comment",
      actor_id: 2,
      entity_type: "issue",
      entity_id: 10,
      entity_name: "Test Issue",
    };

    it("should throw ServerError and log error if client is not provided", async () => {
      // Arrange

      // Act & Assert
      await expect(
        service.addNotification(notificationInput, undefined)
      ).rejects.toThrow(ServerError);

      // Assert
      expect(mockLoggingService.error).toHaveBeenCalledWith(
        expect.any(String),
        expect.any(Object)
      );
      expect(mockClient.query).not.toHaveBeenCalled();
    });

    it("should add notification using the provided client", async () => {
      // Arrange
      (mockClient.query as jest.Mock).mockResolvedValue({ rows: [] });

      // Act
      await service.addNotification(notificationInput, mockClient);

      // Assert
      expect(mockClient.query).toHaveBeenCalledTimes(1);
      expect(mockClient.query).toHaveBeenCalledWith(expect.any(String), [
        notificationInput.user_id,
        notificationInput.message,
        notificationInput.type,
        notificationInput.actor_id,
        notificationInput.entity_type,
        notificationInput.entity_id,
        notificationInput.entity_name,
      ]);
      expect(mockLoggingService.error).not.toHaveBeenCalled();
    });

    it("should propagate error if client.query fails", async () => {
      // Arrange
      const dbError = new Error("Database query failed");
      (mockClient.query as jest.Mock).mockRejectedValue(dbError);

      // Act & Assert
      await expect(
        service.addNotification(notificationInput, mockClient)
      ).rejects.toThrow(dbError);

      // Assert
      expect(mockClient.query).toHaveBeenCalled();
      expect(mockLoggingService.error).not.toHaveBeenCalled();
    });
  });

  describe("getAllNotifications", () => {
    const userId = 1;

    it("should get notifications without cursor (first page)", async () => {
      // Arrange
      const limit = 10;
      const expectedNotifications: NotificationOutput[] = [];
      (mockPool.query as jest.Mock).mockResolvedValue({
        rows: expectedNotifications,
      });

      // Act
      const result = await service.getAllNotifications(userId);

      // Assert
      expect(mockPool.query).toHaveBeenCalledTimes(1);
      expect(mockPool.query).toHaveBeenCalledWith(expect.any(String), [
        userId,
        limit + 1,
      ]);
      expect(result).toEqual(expectedNotifications);
      expect(mockLoggingService.error).not.toHaveBeenCalled();
    });

    it("should get notifications with cursor (pagination)", async () => {
      // Arrange
      const cursor = 50;
      const limit = 10;
      (mockPool.query as jest.Mock).mockResolvedValue({ rows: [] });

      // Act
      await service.getAllNotifications(userId, cursor);

      // Assert
      expect(mockPool.query).toHaveBeenCalledTimes(1);
      expect(mockPool.query).toHaveBeenCalledWith(
        expect.stringContaining("and n.id < $2"),
        [userId, cursor, limit + 1]
      );
    });

    it("should throw ServerError on database error", async () => {
      // Arrange
      const dbError = new Error("DB Query Failed");
      (mockPool.query as jest.Mock).mockRejectedValue(dbError);

      // Act & Assert
      await expect(service.getAllNotifications(userId)).rejects.toThrow(
        ServerError
      );

      // Assert
      expect(mockPool.query).toHaveBeenCalled();
      expect(mockLoggingService.error).toHaveBeenCalledWith(
        expect.any(String),
        expect.objectContaining({ error: dbError })
      );
    });
  });

  describe("getAllUnreadNotifications", () => {
    const userId = 1;

    it("should return unread notification IDs", async () => {
      // Arrange
      const expectedUnread = [{ id: 1 }, { id: 2 }];
      (mockPool.query as jest.Mock).mockResolvedValue({
        rows: expectedUnread,
      });

      // Act
      const result = await service.getAllUnreadNotifications(userId);

      // Assert
      expect(mockPool.query).toHaveBeenCalledWith(expect.any(String), [userId]);
      expect(result).toEqual(expectedUnread);
      expect(mockLoggingService.error).not.toHaveBeenCalled();
    });

    it("should throw ServerError on database error", async () => {
      // Arrange
      const dbError = new Error("DB Query Failed");
      (mockPool.query as jest.Mock).mockRejectedValue(dbError);

      // Act & Assert
      await expect(service.getAllUnreadNotifications(userId)).rejects.toThrow(
        ServerError
      );

      // Assert
      expect(mockLoggingService.error).toHaveBeenCalled();
    });
  });

  describe("getNotificationById", () => {
    const notificationId = 1;
    const userId = 1;

    it("should return notification if found", async () => {
      // Arrange
      const expectedNotification = [{ id: 1, is_read: false }];
      (mockPool.query as jest.Mock).mockResolvedValue({
        rows: expectedNotification,
      });

      // Act
      const result = await service.getNotificationById(notificationId, userId);

      // Assert
      expect(mockPool.query).toHaveBeenCalledWith(expect.any(String), [
        notificationId,
        userId,
      ]);
      expect(result).toEqual(expectedNotification);
    });

    it("should return empty array if not found", async () => {
      // Arrange
      (mockPool.query as jest.Mock).mockResolvedValue({ rows: [] });

      // Act
      const result = await service.getNotificationById(999, userId);

      // Assert
      expect(result).toEqual([]);
    });

    it("should throw ServerError on database error", async () => {
      // Arrange
      const dbError = new Error("DB Query Failed");
      (mockPool.query as jest.Mock).mockRejectedValue(dbError);

      // Act & Assert
      await expect(
        service.getNotificationById(notificationId, userId)
      ).rejects.toThrow(ServerError);
    });
  });

  describe("makeNotificationToBeRead", () => {
    const notificationId = 1;
    const userId = 1;

    it("should update notification and return id", async () => {
      // Arrange
      const expectedResult = [{ id: 1 }];
      (mockPool.query as jest.Mock).mockResolvedValue({
        rows: expectedResult,
      });

      // Act
      const result = await service.makeNotificationToBeRead(
        notificationId,
        userId
      );

      // Assert
      expect(mockPool.query).toHaveBeenCalledWith(expect.any(String), [
        notificationId,
        userId,
      ]);
      expect(result).toEqual(expectedResult);
    });

    it("should return empty array if not found", async () => {
      // Arrange
      (mockPool.query as jest.Mock).mockResolvedValue({ rows: [] });

      // Act
      const result = await service.makeNotificationToBeRead(999, userId);

      // Assert
      expect(result).toEqual([]);
    });

    it("should throw ServerError on database error", async () => {
      // Arrange
      const dbError = new Error("DB Query Failed");
      (mockPool.query as jest.Mock).mockRejectedValue(dbError);

      // Act & Assert
      await expect(
        service.makeNotificationToBeRead(notificationId, userId)
      ).rejects.toThrow(ServerError);
    });
  });
});
