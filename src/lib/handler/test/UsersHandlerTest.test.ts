import bcrypt from "bcrypt";
import UsersHandler from "../UsersHandler";
import IUsersService from "../../definitions/interfaces/IUsersService";
import {
  CurrentUserInfo,
  UserEditInput,
} from "../../definitions/types/usersType";
import { NotFoundError, UserError } from "../../exceptions/customErrorClass";
import { CustomErrorMessages } from "../../exceptions/customMessages";
import { EnvObject } from "@/lib/utils/env";

jest.mock("bcrypt", () => ({
  hash: jest.fn(),
}));

jest.mock("@/lib/utils/env", () => ({
  EnvObject: {
    appStatus: "local",
  },
}));

const mockBcryptHash = bcrypt.hash as jest.Mock;
const mockEnvObject = EnvObject;

describe("UsersHandler", () => {
  let handler: UsersHandler;
  let mockUsersService: jest.Mocked<IUsersService>;

  const mockUser: CurrentUserInfo = {
    id: 1,
    name: "John Doe",
    email: "john@example.com",
  } as CurrentUserInfo;

  beforeEach(() => {
    mockUsersService = {
      getUserById: jest.fn(),
      getUserIdByEmail: jest.fn(),
      editUser: jest.fn(),
    } as unknown as jest.Mocked<IUsersService>;

    handler = new UsersHandler(mockUsersService);

    jest.clearAllMocks();
  });

  describe("getCurrentUser", () => {
    it("should return user info if found", async () => {
      // Arrange
      (mockUsersService.getUserById as jest.Mock).mockResolvedValue([mockUser]);

      // Act
      const result = await handler.getCurrentUser(1);

      // Assert
      expect(mockUsersService.getUserById).toHaveBeenCalledWith(1);
      expect(result).toEqual(mockUser);
    });

    it("should throw NotFoundError if user not found", async () => {
      // Arrange
      (mockUsersService.getUserById as jest.Mock).mockResolvedValue([]);

      // Act & Assert
      await expect(handler.getCurrentUser(1)).rejects.toThrow(NotFoundError);
    });
  });

  describe("editUser", () => {
    const userId = 1;
    const baseInput: UserEditInput = { name: "New Name" };

    it("should edit user basic info (no email, no password) successfully", async () => {
      // Arrange
      (mockUsersService.editUser as jest.Mock).mockResolvedValue([
        { id: userId },
      ]);

      // Act
      const result = await handler.editUser(userId, baseInput);

      // Assert
      expect(mockUsersService.getUserIdByEmail).not.toHaveBeenCalled();
      expect(mockBcryptHash).not.toHaveBeenCalled();
      expect(mockUsersService.editUser).toHaveBeenCalledWith(userId, baseInput);
      expect(result).toEqual({ id: userId });
    });

    it("should hash password before editing if password is provided", async () => {
      // Arrange
      const inputWithPass: UserEditInput = { password: "password123" };
      const hashedPassword = "hashed_secret";

      mockBcryptHash.mockResolvedValue(hashedPassword);
      (mockUsersService.editUser as jest.Mock).mockResolvedValue([
        { id: userId },
      ]);

      // Act
      await handler.editUser(userId, inputWithPass);

      // Assert
      expect(mockBcryptHash).toHaveBeenCalledWith("password123", 12);
      expect(mockUsersService.editUser).toHaveBeenCalledWith(userId, {
        password: hashedPassword,
      });
    });

    it("should throw UserError if email is taken by ANOTHER user", async () => {
      // Arrange
      const inputWithEmail: UserEditInput = { email: "taken@example.com" };
      (mockUsersService.getUserIdByEmail as jest.Mock).mockResolvedValue([
        { id: 99 },
      ]);

      // Act & Assert
      await expect(handler.editUser(userId, inputWithEmail)).rejects.toThrow(
        UserError
      );
      await expect(handler.editUser(userId, inputWithEmail)).rejects.toThrow(
        CustomErrorMessages.unique("email")
      );
      expect(mockUsersService.editUser).not.toHaveBeenCalled();
    });

    it("should allow edit if email exists but belongs to CURRENT user (self)", async () => {
      // Arrange
      const inputWithEmail: UserEditInput = { email: "my_own@example.com" };
      (mockUsersService.getUserIdByEmail as jest.Mock).mockResolvedValue([
        { id: userId },
      ]);
      (mockUsersService.editUser as jest.Mock).mockResolvedValue([
        { id: userId },
      ]);

      // Act
      const result = await handler.editUser(userId, inputWithEmail);

      // Assert
      expect(result).toEqual({ id: userId });
      expect(mockUsersService.editUser).toHaveBeenCalledWith(
        userId,
        inputWithEmail
      );
    });

    it("should allow edit if email is new (not found in DB)", async () => {
      // Arrange
      const inputWithEmail: UserEditInput = { email: "new@example.com" };
      (mockUsersService.getUserIdByEmail as jest.Mock).mockResolvedValue([]);
      (mockUsersService.editUser as jest.Mock).mockResolvedValue([
        { id: userId },
      ]);

      // Act
      await handler.editUser(userId, inputWithEmail);

      // Assert
      expect(mockUsersService.editUser).toHaveBeenCalled();
    });

    it("should throw NotFoundError if editUser service returns empty", async () => {
      // Arrange
      (mockUsersService.editUser as jest.Mock).mockResolvedValue([]);

      // Act & Assert
      await expect(handler.editUser(userId, baseInput)).rejects.toThrow(
        NotFoundError
      );
    });

    it("should throw UserError if user is demo account", async () => {
      // Arrange
      mockEnvObject.appStatus = "production";

      // Act & Assert
      await expect(handler.editUser(userId, baseInput)).rejects.toThrow(
        UserError
      );
      expect(mockUsersService.editUser).not.toHaveBeenCalled();
    });

    it("should not throw UserError if user is not demo account", async () => {
      // Arrange
      mockEnvObject.appStatus = "production";
      (mockUsersService.editUser as jest.Mock).mockResolvedValue([{ id: 6 }]);

      // Act
      const result = await handler.editUser(6, baseInput);

      // Assert
      expect(mockUsersService.getUserIdByEmail).not.toHaveBeenCalled();
      expect(mockBcryptHash).not.toHaveBeenCalled();
      expect(mockUsersService.editUser).toHaveBeenCalledWith(6, baseInput);
      expect(result).toEqual({ id: 6 });
    });
  });
});
