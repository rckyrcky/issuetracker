import bcrypt from "bcrypt";
import AuthenticationHandler from "../AuthenticationHandler";
import IUsersService from "../../definitions/interfaces/IUsersService";
import {
  UserLoginInput,
  UserSignupInput,
  UserLoginOutput,
} from "../../definitions/types/usersType";
import { UserError } from "../../exceptions/customErrorClass";
import { CustomErrorMessages } from "../../exceptions/customMessages";

jest.mock("bcrypt", () => ({
  hash: jest.fn(),
  compare: jest.fn(),
}));

const mockedBcryptHash = bcrypt.hash as jest.Mock;
const mockedBcryptCompare = bcrypt.compare as jest.Mock;

describe("AuthenticationHandler", () => {
  let handler: AuthenticationHandler;
  let mockUsersService: jest.Mocked<IUsersService>;

  beforeEach(() => {
    mockUsersService = {
      signup: jest.fn(),
      login: jest.fn(),
    } as unknown as jest.Mocked<IUsersService>;

    handler = new AuthenticationHandler(mockUsersService);

    jest.clearAllMocks();
  });

  describe("signup", () => {
    const userInput: UserSignupInput = {
      name: "Test User",
      email: "test@example.com",
      password: "plainpassword",
    };
    const hashedPassword = "hashedpassword123";

    it("should hash password and call usersService.signup", async () => {
      // Arrange
      const expectedResult = { id: 1 };
      mockedBcryptHash.mockResolvedValue(hashedPassword);
      (mockUsersService.signup as jest.Mock).mockResolvedValue([
        expectedResult,
      ]);

      // Act
      const result = await handler.signup(userInput);

      // Assert
      expect(mockedBcryptHash).toHaveBeenCalledWith(userInput.password, 12);
      expect(mockUsersService.signup).toHaveBeenCalledWith({
        name: userInput.name,
        email: userInput.email,
        password: hashedPassword,
      });
      expect(mockUsersService.signup).not.toHaveBeenCalledWith(userInput);
      expect(result).toEqual(expectedResult);
    });

    it("should propagate error if usersService.signup fails", async () => {
      // Arrange
      const signupError = new Error("Signup failed");
      mockedBcryptHash.mockResolvedValue(hashedPassword);
      (mockUsersService.signup as jest.Mock).mockRejectedValue(signupError);

      // Act & Assert
      await expect(handler.signup(userInput)).rejects.toThrow(signupError);

      // Assert
      expect(mockUsersService.signup).toHaveBeenCalled();
    });
  });

  describe("login", () => {
    const userInput: UserLoginInput = {
      email: "test@example.com",
      password: "plainpassword",
    };

    it("should return user id on successful login", async () => {
      // Arrange
      const hashedPassword = "hashedpassword123";
      const userFromDb: UserLoginOutput = {
        id: 123,
        password: hashedPassword,
      };
      (mockUsersService.login as jest.Mock).mockResolvedValue([userFromDb]);
      mockedBcryptCompare.mockResolvedValue(true);

      // Act
      const result = await handler.login(userInput);

      // Assert
      expect(mockUsersService.login).toHaveBeenCalledWith(userInput);
      expect(mockedBcryptCompare).toHaveBeenCalledWith(
        userInput.password,
        hashedPassword
      );

      expect(result).toEqual({ id: userFromDb.id });
    });

    it("should throw UserError if user not found", async () => {
      // Arrange
      (mockUsersService.login as jest.Mock).mockResolvedValue([]);

      // Act & Assert
      await expect(handler.login(userInput)).rejects.toThrow(UserError);
      await expect(handler.login(userInput)).rejects.toThrow(
        CustomErrorMessages.etc.failedLogin
      );

      // Assert
      expect(mockedBcryptCompare).not.toHaveBeenCalled();
    });

    it("should throw UserError if password does not match", async () => {
      // Arrange
      const hashedPassword = "hashedpassword123";
      const userFromDb: UserLoginOutput = {
        id: 123,
        password: hashedPassword,
      };
      (mockUsersService.login as jest.Mock).mockResolvedValue([userFromDb]);
      mockedBcryptCompare.mockResolvedValue(false);

      // Act & Assert
      await expect(handler.login(userInput)).rejects.toThrow(UserError);
      await expect(handler.login(userInput)).rejects.toThrow(
        CustomErrorMessages.etc.failedLogin
      );

      // Assert
      expect(mockedBcryptCompare).toHaveBeenCalledWith(
        userInput.password,
        hashedPassword
      );
    });
  });
});
