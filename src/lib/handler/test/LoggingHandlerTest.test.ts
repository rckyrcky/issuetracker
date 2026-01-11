import { LoggingHandler } from "../LoggingHandler";
import ILoggingService from "../../definitions/interfaces/ILoggingService";
import { AuthRequest } from "../../utils/authUtils";
import {
  generateErrorLogMessage,
  generateRequestLogData,
} from "../../utils/logUtils";

jest.mock("../../utils/logUtils", () => ({
  generateErrorLogMessage: jest.fn(),
  generateRequestLogData: jest.fn(),
}));

const mockGenerateErrorLogMessage = generateErrorLogMessage as jest.Mock;
const mockGenerateRequestLogData = generateRequestLogData as jest.Mock;

describe("LoggingHandler", () => {
  let handler: LoggingHandler;
  let mockLoggingService: jest.Mocked<ILoggingService>;

  const mockReq = {
    method: "GET",
    url: "/api/test",
  } as unknown as AuthRequest;

  const logData = { method: "method", service: "service" };

  beforeEach(() => {
    mockLoggingService = {
      info: jest.fn(),
      warning: jest.fn(),
      error: jest.fn(),
    } as unknown as jest.Mocked<ILoggingService>;

    handler = new LoggingHandler(mockLoggingService);

    jest.clearAllMocks();
  });

  describe("info", () => {
    it("should delegate info log to logging service", () => {
      // Arrange
      const message = "Info message";

      // Act
      handler.info(message, logData);

      // Assert
      expect(mockLoggingService.info).toHaveBeenCalledTimes(1);
      expect(mockLoggingService.info).toHaveBeenCalledWith(message, logData);
    });
  });

  describe("warning", () => {
    it("should delegate warning log to logging service", () => {
      // Arrange
      const message = "Warning message";

      // Act
      handler.warning(message, logData);

      // Assert
      expect(mockLoggingService.warning).toHaveBeenCalledTimes(1);
      expect(mockLoggingService.warning).toHaveBeenCalledWith(message, logData);
    });
  });

  describe("error", () => {
    it("should delegate error log to logging service", () => {
      // Arrange
      const message = "Error message";

      // Act
      handler.error(message, { ...logData, error: "" });

      // Assert
      expect(mockLoggingService.error).toHaveBeenCalledTimes(1);
      expect(mockLoggingService.error).toHaveBeenCalledWith(message, {
        ...logData,
        error: "",
      });
    });
  });

  describe("logSuccessResponse", () => {
    it("should generate request data and log info", () => {
      // Arrange
      const mockLogData = { method: "GET", path: "/api/test" };
      mockGenerateRequestLogData.mockReturnValue(mockLogData);

      const spyInfo = jest.spyOn(handler, "info");

      // Act
      handler.logSuccessResponse(mockReq);

      // Assert
      expect(mockGenerateRequestLogData).toHaveBeenCalledWith(mockReq);
      expect(spyInfo).toHaveBeenCalledWith("API Request success", mockLogData);
      expect(mockLoggingService.info).toHaveBeenCalledWith(
        "API Request success",
        mockLogData
      );
    });
  });

  describe("logErrorResponse", () => {
    it("should generate error message, request data, and log error", () => {
      // Arrange
      const error = new Error("Something went wrong");
      const mockLogData = { method: "POST", path: "/api/submit" };
      const mockErrorMessage = "Formatted Error Message";

      mockGenerateRequestLogData.mockReturnValue(mockLogData);
      mockGenerateErrorLogMessage.mockReturnValue(mockErrorMessage);
      const spyError = jest.spyOn(handler, "error");

      // Act
      handler.logErrorResponse(mockReq, error);

      // Assert
      expect(mockGenerateErrorLogMessage).toHaveBeenCalledWith(
        "API Request failed",
        error
      );
      expect(mockGenerateRequestLogData).toHaveBeenCalledWith(mockReq);
      const expectedData = {
        error,
        ...mockLogData,
      };

      expect(spyError).toHaveBeenCalledWith(mockErrorMessage, expectedData);
      expect(mockLoggingService.error).toHaveBeenCalledWith(
        mockErrorMessage,
        expectedData
      );
    });
  });
});
