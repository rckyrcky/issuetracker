import NotificationsHandler from "../NotificationsHandler";
import INotificationsService from "../../definitions/interfaces/INotificationsService";
import { NotFoundError } from "../../exceptions/customErrorClass";
import { generateCursorPaginationData } from "../../utils/dataUtils";

jest.mock("../../utils/dataUtils", () => ({
  generateCursorPaginationData: jest.fn(),
}));

const mockedGenerateCursorPaginationData =
  generateCursorPaginationData as jest.Mock;

describe("NotificationsHandler", () => {
  let handler: NotificationsHandler;
  let mockNotificationsService: jest.Mocked<INotificationsService>;

  beforeEach(() => {
    mockNotificationsService = {
      getAllNotifications: jest.fn(),
      getAllUnreadNotifications: jest.fn(),
      getNotificationById: jest.fn(),
      makeNotificationToBeRead: jest.fn(),

      addNotification: jest.fn(),
    } as unknown as jest.Mocked<INotificationsService>;

    handler = new NotificationsHandler(mockNotificationsService);

    jest.clearAllMocks();
    mockedGenerateCursorPaginationData.mockClear();
  });

  describe("handleGetAllNotifications", () => {
    const userId = 1;

    it("should return paginated notifications", async () => {
      // Arrange
      const mockData = [{ id: 1, message: "Notif 1" }];
      const mockPaginationResult = {
        data: mockData,
        hasMore: true,
        nextCursor: 10,
      };

      (
        mockNotificationsService.getAllNotifications as jest.Mock
      ).mockResolvedValue(mockData);
      mockedGenerateCursorPaginationData.mockReturnValue(mockPaginationResult);

      // Act
      const result = await handler.handleGetAllNotifications(userId, undefined);

      // Assert
      expect(mockNotificationsService.getAllNotifications).toHaveBeenCalledWith(
        userId,
        undefined
      );
      expect(mockedGenerateCursorPaginationData).toHaveBeenCalledWith(mockData);
      expect(result).toEqual({
        data: mockData,
        pagination: {
          hasMore: mockPaginationResult.hasMore,
          nextCursor: mockPaginationResult.nextCursor,
        },
      });
    });

    it("should pass cursor to service if provided", async () => {
      // Arrange
      const cursor = 50;
      (
        mockNotificationsService.getAllNotifications as jest.Mock
      ).mockResolvedValue([]);
      mockedGenerateCursorPaginationData.mockReturnValue({
        data: [],
        hasMore: false,
        nextCursor: null,
      });

      // Act
      await handler.handleGetAllNotifications(userId, cursor);

      // Assert
      expect(mockNotificationsService.getAllNotifications).toHaveBeenCalledWith(
        userId,
        cursor
      );
    });
  });

  describe("handleGetAllUnreadNotifications", () => {
    const userId = 1;

    it("should return the count of unread notifications", async () => {
      // Arrange
      const mockUnreadList = [{ id: 1 }, { id: 2 }, { id: 3 }];
      (
        mockNotificationsService.getAllUnreadNotifications as jest.Mock
      ).mockResolvedValue(mockUnreadList);

      // Act
      const result = await handler.handleGetAllUnreadNotifications(userId);

      // Assert
      expect(
        mockNotificationsService.getAllUnreadNotifications
      ).toHaveBeenCalledWith(userId);
      expect(result).toEqual({ unread: 3 });
    });

    it("should return 0 if there are no unread notifications", async () => {
      // Arrange
      (
        mockNotificationsService.getAllUnreadNotifications as jest.Mock
      ).mockResolvedValue([]);

      // Act
      const result = await handler.handleGetAllUnreadNotifications(userId);

      // Assert
      expect(result).toEqual({ unread: 0 });
    });
  });

  describe("handlePatchNotification", () => {
    const notificationId = 100;
    const userId = 1;

    it("should mark notification as read if currently unread", async () => {
      // Arrange
      (
        mockNotificationsService.getNotificationById as jest.Mock
      ).mockResolvedValue([{ id: notificationId, is_read: false }]);
      (
        mockNotificationsService.makeNotificationToBeRead as jest.Mock
      ).mockResolvedValue([{ id: notificationId }]);

      // Act
      const result = await handler.handlePatchNotification(
        notificationId,
        userId
      );

      // Assert
      expect(mockNotificationsService.getNotificationById).toHaveBeenCalledWith(
        notificationId,
        userId
      );
      expect(
        mockNotificationsService.makeNotificationToBeRead
      ).toHaveBeenCalledWith(notificationId, userId);
      expect(result).toEqual({ id: notificationId });
    });

    it("should return immediately if notification is already read", async () => {
      // Arrange
      (
        mockNotificationsService.getNotificationById as jest.Mock
      ).mockResolvedValue([{ id: notificationId, is_read: true }]);

      // Act
      const result = await handler.handlePatchNotification(
        notificationId,
        userId
      );

      // Assert
      expect(result).toEqual({ id: notificationId });
      expect(
        mockNotificationsService.makeNotificationToBeRead
      ).not.toHaveBeenCalled();
    });

    it("should throw NotFoundError if notification not found on get", async () => {
      // Arrange
      (
        mockNotificationsService.getNotificationById as jest.Mock
      ).mockResolvedValue([]); 

      // Act & Assert
      await expect(
        handler.handlePatchNotification(notificationId, userId)
      ).rejects.toThrow(NotFoundError);
      expect(
        mockNotificationsService.makeNotificationToBeRead
      ).not.toHaveBeenCalled();
    });

    it("should throw NotFoundError if update returns empty result", async () => {
      // Arrange
      (
        mockNotificationsService.getNotificationById as jest.Mock
      ).mockResolvedValue([{ id: notificationId, is_read: false }]);
      (
        mockNotificationsService.makeNotificationToBeRead as jest.Mock
      ).mockResolvedValue([]);

      // Act & Assert
      await expect(
        handler.handlePatchNotification(notificationId, userId)
      ).rejects.toThrow(NotFoundError);
    });
  });
});
