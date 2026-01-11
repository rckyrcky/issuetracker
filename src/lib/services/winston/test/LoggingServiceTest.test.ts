import { LoggingService } from "../LoggingService"; // Sesuaikan path
import winston from "winston";
import { LogData } from "@/lib/definitions/interfaces/ILoggingService"; // Asumsi path

describe("LoggingService", () => {
  let service: LoggingService;
  let mockLogger: jest.Mocked<winston.Logger>;
  let consoleErrorSpy: jest.SpyInstance;

  beforeEach(() => {
    mockLogger = {
      info: jest.fn(),
      warning: jest.fn(),
      error: jest.fn(),
    } as unknown as jest.Mocked<winston.Logger>;

    consoleErrorSpy = jest.spyOn(console, "error").mockImplementation(() => {});

    service = new LoggingService(mockLogger);
  });

  describe("info", () => {
    it("should call logger.info with correct data on success", async () => {
      // Arrange
      const message = "Info log message";
      const data = { service: "test" } as Omit<LogData, "error"> &
        Record<string, unknown>;

      // Act
      service.info(message, data);

      // Assert
      expect(mockLogger.info).toHaveBeenCalledTimes(1);
      expect(mockLogger.info).toHaveBeenCalledWith(message, data);
      expect(consoleErrorSpy).not.toHaveBeenCalled();
    });

    it("should call console.error if logger.info throws an error", async () => {
      // Arrange
      const message = "Info log message";
      const data = { service: "test" } as Omit<LogData, "error"> &
        Record<string, unknown>;
      const loggerError = new Error("Winston failed to write log");

      (mockLogger.info as jest.Mock).mockImplementation(() => {
        throw loggerError;
      });

      // Act
      service.info(message, data);

      // Assert
      expect(mockLogger.info).toHaveBeenCalledTimes(1);
      expect(consoleErrorSpy).toHaveBeenCalledTimes(2);
      expect(consoleErrorSpy).toHaveBeenCalledWith(
        "[Logger Error] Failed to write info log:",
        loggerError
      );
      expect(consoleErrorSpy).toHaveBeenCalledWith("[Original Log Attempt]", {
        message,
        data,
      });
    });
  });

  describe("warning", () => {
    it("should call logger.warning with correct data on success", async () => {
      // Arrange
      const message = "Warning log message";
      const data = { service: "test-warning" } as Omit<LogData, "error"> &
        Record<string, unknown>;

      // Act
      service.warning(message, data);

      // Assert
      expect(mockLogger.warning).toHaveBeenCalledTimes(1);
      expect(mockLogger.warning).toHaveBeenCalledWith(message, data);
      expect(consoleErrorSpy).not.toHaveBeenCalled();
    });

    it("should call console.error if logger.warning throws an error", async () => {
      // Arrange
      const message = "Warning log message";
      const data = { service: "test-warning" } as Omit<LogData, "error"> &
        Record<string, unknown>;
      const loggerError = new Error("Winston failed to write log");
      (mockLogger.warning as jest.Mock).mockImplementation(() => {
        throw loggerError;
      });

      // Act
      service.warning(message, data);

      // Assert
      expect(mockLogger.warning).toHaveBeenCalledTimes(1);
      expect(consoleErrorSpy).toHaveBeenCalledTimes(2);
      expect(consoleErrorSpy).toHaveBeenCalledWith(
        "[Logger Error] Failed to write warning log:",
        loggerError
      );
      expect(consoleErrorSpy).toHaveBeenCalledWith("[Original Log Attempt]", {
        message,
        data,
      });
    });
  });

  describe("error", () => {
    it("should call logger.error with correct data on success", async () => {
      // Arrange
      const message = "Error log message";
      const errorData: LogData = {
        error: new Error("Actual error"),
        service: "test-error",
        method: "method",
      };

      // Act
      service.error(message, errorData);

      // Assert
      expect(mockLogger.error).toHaveBeenCalledTimes(1);
      expect(mockLogger.error).toHaveBeenCalledWith(message, errorData);
      expect(consoleErrorSpy).not.toHaveBeenCalled();
    });

    it("should call console.error if logger.error throws an error", async () => {
      // Arrange
      const message = "Error log message";
      const errorData: LogData = {
        error: new Error("Actual error"),
        service: "test-error",
        method: "method",
      };
      const loggerError = new Error("Winston failed to write log");
      (mockLogger.error as jest.Mock).mockImplementation(() => {
        throw loggerError;
      });

      // Act
      service.error(message, errorData);

      // Assert
      expect(mockLogger.error).toHaveBeenCalledTimes(1);
      expect(consoleErrorSpy).toHaveBeenCalledTimes(2);
      expect(consoleErrorSpy).toHaveBeenCalledWith(
        "[Logger Error] Failed to write error log:",
        loggerError
      );
      expect(consoleErrorSpy).toHaveBeenCalledWith("[Original Log Attempt]", {
        message,
        data: errorData,
      });
    });
  });
});
