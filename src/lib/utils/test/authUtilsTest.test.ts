import { NextResponse } from "next/server";
import {
  isUserAuthenticated,
  authOnly,
  guestOnly,
  AuthRequest,
} from "../authUtils";
import { verifyAccessToken } from "../tokenUtils";
import { handleErrorNextResponse } from "../responseUtils";
import {
  AuthenticationError,
  RateLimitError,
  UserError,
} from "../../exceptions/customErrorClass";
import { CustomErrorMessages } from "../../exceptions/customMessages";
import { checkRateLimit } from "../rateLimitUtils";
import { EnvObject } from "../env";
import { getUserIp } from "../dataUtils";

jest.mock("../tokenUtils", () => ({
  verifyAccessToken: jest.fn(),
}));

jest.mock("../responseUtils", () => ({
  handleErrorNextResponse: jest.fn(),
}));

jest.mock("@upstash/ratelimit", () => ({
  Ratelimit: jest.fn(),
}));

jest.mock("../rateLimitUtils", () => ({
  checkRateLimit: jest.fn(),
  rateLimit: {
    mutation: {
      limit: jest.fn(),
    },
    login: {
      limit: jest.fn(),
    },
    signup: {
      limit: jest.fn(),
    },
  },
}));

jest.mock("../env", () => ({
  EnvObject: {
    appStatus: "local",
  },
}));

jest.mock("../dataUtils", () => ({
  getUserIp: jest.fn(),
}));

const mockVerifyAccessToken = verifyAccessToken as jest.Mock;
const mockHandleErrorNextResponse = handleErrorNextResponse as jest.Mock;
const mockCheckRateLimit = checkRateLimit as jest.Mock;
const mockEnvObject = EnvObject;
const mockGetUserIp = getUserIp as jest.Mock;

describe("authUtils", () => {
  const createMockRequest = (
    token?: string,
    method: string = "POST",
    pathname: string = ""
  ): AuthRequest => {
    return {
      cookies: {
        get: jest.fn((name) => {
          if (name === "accessToken" && token) {
            return { value: token };
          }
          return undefined;
        }),
      },
      authData: undefined,
      method: method,
      nextUrl: {
        pathname: pathname,
      },
    } as unknown as AuthRequest;
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("isUserAuthenticated", () => {
    it("should return isLogin: false if no access token cookie exists", async () => {
      // Arrange
      const req = createMockRequest(undefined);

      // Act
      const result = await isUserAuthenticated(req);

      // Assert
      expect(result).toEqual({ isLogin: false, id: null });
      expect(mockVerifyAccessToken).not.toHaveBeenCalled();
    });

    it("should return isLogin: false if token exists but is invalid", async () => {
      // Arrange
      const req = createMockRequest("invalid_token");
      mockVerifyAccessToken.mockResolvedValue({ isValid: false });

      // Act
      const result = await isUserAuthenticated(req);

      // Assert
      expect(mockVerifyAccessToken).toHaveBeenCalledWith("invalid_token");
      expect(result).toEqual({ isLogin: false, id: null });
    });

    it("should return isLogin: true and user id if token is valid", async () => {
      // Arrange
      const req = createMockRequest("valid_token");
      mockVerifyAccessToken.mockResolvedValue({
        isValid: true,
        data: { id: 123 },
      });

      // Act
      const result = await isUserAuthenticated(req);

      // Assert
      expect(mockVerifyAccessToken).toHaveBeenCalledWith("valid_token");
      expect(result).toEqual({ isLogin: true, id: 123 });
    });
  });

  describe("authOnly", () => {
    const mockHandler = jest.fn();

    it("should SKIP rate limit check if environment is NOT production", async () => {
      // Arrange
      const req = createMockRequest("valid_token");
      const successResponse = new NextResponse("Success");

      mockVerifyAccessToken.mockResolvedValue({
        isValid: true,
        data: { id: 123 },
      });
      mockHandler.mockResolvedValue(successResponse);

      mockEnvObject.appStatus = "local";

      mockGetUserIp.mockReturnValue("111");
      mockCheckRateLimit.mockResolvedValue(false);

      const wrappedHandler = authOnly(mockHandler);

      // Act
      const result = await wrappedHandler(req);

      // Assert
      expect(mockHandler).toHaveBeenCalled();
      expect(mockCheckRateLimit).not.toHaveBeenCalled();
      expect(result).toBe(successResponse);
    });

    it("should return AuthenticationError if user is NOT logged in", async () => {
      // Arrange
      const req = createMockRequest(undefined);
      const wrappedHandler = authOnly(mockHandler);
      const errorResponse = new NextResponse("Error", { status: 401 });

      mockHandleErrorNextResponse.mockReturnValue(errorResponse);

      // Act
      const result = await wrappedHandler(req);

      // Assert
      expect(mockHandler).not.toHaveBeenCalled();

      expect(mockHandleErrorNextResponse).toHaveBeenCalledWith(
        expect.any(AuthenticationError)
      );

      expect(result).toBe(errorResponse);
    });

    it("should call the handler and inject authData if user IS logged in and NOT rate limited", async () => {
      // Arrange
      const req = createMockRequest("valid_token");
      const successResponse = new NextResponse("Success");

      mockVerifyAccessToken.mockResolvedValue({
        isValid: true,
        data: { id: 123 },
      });
      mockHandler.mockResolvedValue(successResponse);
      mockEnvObject.appStatus = "production";
      mockGetUserIp.mockReturnValue("111");
      mockCheckRateLimit.mockResolvedValue(true);

      const wrappedHandler = authOnly(mockHandler);

      // Act
      const result = await wrappedHandler(req);

      // Assert
      expect(mockHandler).toHaveBeenCalledWith(req);

      expect(req.authData).toEqual({ isLogin: true, id: 123 });

      expect(mockGetUserIp).toHaveBeenCalled();

      expect(mockCheckRateLimit).toHaveBeenCalled();

      expect(result).toBe(successResponse);
    });

    it("should NOT call the handler and inject authData if user IS logged in and rate limited", async () => {
      // Arrange
      const req = createMockRequest("valid_token");
      const errorResponse = new RateLimitError();

      mockVerifyAccessToken.mockResolvedValue({
        isValid: true,
        data: { id: 123 },
      });
      mockEnvObject.appStatus = "production";
      mockGetUserIp.mockReturnValue("111");
      mockCheckRateLimit.mockResolvedValue(false);
      mockHandleErrorNextResponse.mockReturnValue(errorResponse);

      const wrappedHandler = authOnly(mockHandler);

      // Act and Assert
      await expect(wrappedHandler(req)).resolves.toBe(errorResponse);

      // Assert
      expect(mockHandler).not.toHaveBeenCalledWith(req);

      expect(req.authData).toEqual(undefined);

      expect(mockGetUserIp).toHaveBeenCalled();

      expect(mockCheckRateLimit).toHaveBeenCalled();
    });

    it("should NOT call checkRateLimit if request method is GET", async () => {
      // Arrange
      const req = createMockRequest("valid_token", "get");
      const successResponse = new NextResponse();
      mockHandler.mockResolvedValue(successResponse);
      mockVerifyAccessToken.mockResolvedValue({
        isValid: true,
        data: { id: 123 },
      });
      mockEnvObject.appStatus = "production";

      const wrappedHandler = authOnly(mockHandler);

      // Act and Assert
      await expect(wrappedHandler(req)).resolves.toBe(successResponse);

      // Assert
      expect(mockHandler).toHaveBeenCalledWith(req);

      expect(req.authData).toEqual({ isLogin: true, id: 123 });

      expect(mockGetUserIp).not.toHaveBeenCalled();

      expect(mockCheckRateLimit).not.toHaveBeenCalled();
    });
  });

  describe("guestOnly", () => {
    const mockHandler = jest.fn();

    it("should SKIP rate limit check if environment is NOT production", async () => {
      // Arrange
      const req = createMockRequest(undefined);
      const successResponse = new NextResponse("Success");

      mockHandler.mockResolvedValue(successResponse);
      mockEnvObject.appStatus = "local";
      mockGetUserIp.mockReturnValue("111");
      mockCheckRateLimit.mockResolvedValue(false);

      const wrappedHandler = guestOnly(mockHandler);

      // Act
      const result = await wrappedHandler(req);

      // Assert
      expect(mockHandler).toHaveBeenCalledWith(req);
      expect(req.authData).toEqual({ isLogin: false, id: null });
      expect(result).toBe(successResponse);
      expect(mockCheckRateLimit).not.toHaveBeenCalled();
    });

    it("should return UserError if user IS logged in (Guest Only Violation), pathName is signup, and NOT rate limited", async () => {
      // Arrange
      const req = createMockRequest("valid_token", "POST", "/api/auth/signup");
      const errorResponse = new NextResponse("Error", { status: 400 });

      mockVerifyAccessToken.mockResolvedValue({
        isValid: true,
        data: { id: 123 },
      });
      mockHandleErrorNextResponse.mockReturnValue(errorResponse);
      mockEnvObject.appStatus = "production";
      mockCheckRateLimit.mockResolvedValue(true);

      const wrappedHandler = guestOnly(mockHandler);

      // Act
      const result = await wrappedHandler(req);

      // Assert
      expect(mockHandler).not.toHaveBeenCalled();
      expect(mockHandleErrorNextResponse).toHaveBeenCalledWith(
        expect.any(UserError)
      );
      expect(mockHandleErrorNextResponse).toHaveBeenCalledWith(
        expect.objectContaining({ message: CustomErrorMessages.etc.loggedIn })
      );
      expect(result).toBe(errorResponse);

      expect(mockGetUserIp).toHaveBeenCalled();

      expect(mockCheckRateLimit).toHaveBeenCalled();
    });

    it("should return UserError if user IS logged in (Guest Only Violation), pathName is login, and NOT rate limited", async () => {
      // Arrange
      const req = createMockRequest("valid_token", "POST", "/api/auth/login");
      const errorResponse = new NextResponse("Error", { status: 400 });

      mockVerifyAccessToken.mockResolvedValue({
        isValid: true,
        data: { id: 123 },
      });
      mockHandleErrorNextResponse.mockReturnValue(errorResponse);
      mockEnvObject.appStatus = "production";
      mockCheckRateLimit.mockResolvedValue(true);

      const wrappedHandler = guestOnly(mockHandler);

      // Act
      const result = await wrappedHandler(req);

      // Assert
      expect(mockHandler).not.toHaveBeenCalled();
      expect(mockHandleErrorNextResponse).toHaveBeenCalledWith(
        expect.any(UserError)
      );
      expect(mockHandleErrorNextResponse).toHaveBeenCalledWith(
        expect.objectContaining({ message: CustomErrorMessages.etc.loggedIn })
      );
      expect(result).toBe(errorResponse);

      expect(mockGetUserIp).toHaveBeenCalled();

      expect(mockCheckRateLimit).toHaveBeenCalled();
    });

    it("should return RateLimitError if user IS logged in (Guest Only Violation), pathName is signup and IS rate limited", async () => {
      // Arrange
      const req = createMockRequest("valid_token", "POST", "/api/auth/signup");
      const errorResponse = new RateLimitError();

      mockVerifyAccessToken.mockResolvedValue({
        isValid: true,
        data: { id: 123 },
      });
      mockHandleErrorNextResponse.mockReturnValue(errorResponse);
      mockEnvObject.appStatus = "production";
      mockCheckRateLimit.mockResolvedValue(false);

      const wrappedHandler = guestOnly(mockHandler);

      // Act
      const result = await wrappedHandler(req);

      // Assert
      expect(mockHandler).not.toHaveBeenCalled();
      expect(mockHandleErrorNextResponse).toHaveBeenCalledWith(
        expect.any(RateLimitError)
      );

      expect(result).toBe(errorResponse);

      expect(mockGetUserIp).toHaveBeenCalled();

      expect(mockCheckRateLimit).toHaveBeenCalled();
    });

    it("should return RateLimitError if user IS logged in (Guest Only Violation), pathName is login and IS rate limited", async () => {
      // Arrange
      const req = createMockRequest("valid_token", "POST", "/api/auth/login");
      const errorResponse = new RateLimitError();

      mockVerifyAccessToken.mockResolvedValue({
        isValid: true,
        data: { id: 123 },
      });
      mockHandleErrorNextResponse.mockReturnValue(errorResponse);
      mockEnvObject.appStatus = "production";
      mockCheckRateLimit.mockResolvedValue(false);

      const wrappedHandler = guestOnly(mockHandler);

      // Act
      const result = await wrappedHandler(req);

      // Assert
      expect(mockHandler).not.toHaveBeenCalled();
      expect(mockHandleErrorNextResponse).toHaveBeenCalledWith(
        expect.any(RateLimitError)
      );

      expect(result).toBe(errorResponse);

      expect(mockGetUserIp).toHaveBeenCalled();

      expect(mockCheckRateLimit).toHaveBeenCalled();
    });

    it("should call the handler if user is NOT logged in", async () => {
      // Arrange
      const req = createMockRequest(undefined);
      const successResponse = new NextResponse("Success");

      mockHandler.mockResolvedValue(successResponse);

      const wrappedHandler = guestOnly(mockHandler);

      // Act
      const result = await wrappedHandler(req);

      // Assert
      expect(mockHandler).toHaveBeenCalledWith(req);
      expect(req.authData).toEqual({ isLogin: false, id: null });
      expect(result).toBe(successResponse);
    });
  });
});
