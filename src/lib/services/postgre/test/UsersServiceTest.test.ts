import { Pool } from "pg";
import UsersService from "../UsersService";
import ILoggingService from "@/lib/definitions/interfaces/ILoggingService";
import {
  postgreErrorCode,
  ServerError,
  UserError,
} from "@/lib/exceptions/customErrorClass";
import { UserEditInput } from "@/lib/definitions/types/usersType";

describe("UsersService", () => {
  let mockedPool: jest.Mocked<Pool>;
  let mockedLoggingService: jest.Mocked<ILoggingService>;
  let usersService: UsersService;

  beforeEach(() => {
    mockedPool = { query: jest.fn() } as unknown as jest.Mocked<Pool>;
    mockedLoggingService = {
      info: jest.fn(),
      error: jest.fn(),
      warning: jest.fn(),
    } as jest.Mocked<ILoggingService>;
    usersService = new UsersService(mockedPool, mockedLoggingService);
  });

  describe("signup", () => {
    const data = {
      email: "cleo@test.com",
      name: "cleo",
      password: "cleo123",
    };

    it("should create a new user and return the id", async () => {
      // Arrange
      mockedPool.query = jest.fn().mockResolvedValue({
        rows: [{ id: "999" }],
      });

      // Action
      const result = await usersService.signup(data);

      // Assert
      expect(mockedPool.query).toHaveBeenCalledWith(expect.any(String), [
        data.name,
        data.email,
        data.password,
      ]);
      expect(mockedLoggingService.info).toHaveBeenCalledWith(
        expect.any(String),
        expect.any(Object)
      );
      expect(result).toEqual([{ id: "999" }]);
      expect(result).toHaveLength(1);
      expect(result[0]).toHaveProperty("id", "999");
    });

    it("should NOT call info log when no rows returned", async () => {
      // Arrange
      mockedPool.query = jest.fn().mockResolvedValue({
        rows: [],
      });

      // Action
      const result = await usersService.signup(data);

      // Assert
      expect(result).toEqual([]);
      expect(result).toHaveLength(0);
      expect(mockedLoggingService.info).not.toHaveBeenCalled();
    });

    it("should throw UserError when email already exists", async () => {
      // Arrange
      mockedPool.query = jest.fn().mockRejectedValue({
        code: postgreErrorCode.unique,
      });

      // Action and Assert
      await expect(usersService.signup(data)).rejects.toThrow(UserError);
      expect(mockedLoggingService.error).toHaveBeenCalledWith(
        expect.any(String),
        expect.any(Object)
      );
    });

    it("should throw ServerError when unknown DB error occurs", async () => {
      // Arrange
      mockedPool.query = jest.fn().mockRejectedValue(new Error("DB broken"));

      // Action and Assert
      await expect(usersService.signup(data)).rejects.toThrow(ServerError);
      expect(mockedLoggingService.error).toHaveBeenCalledWith(
        expect.any(String),
        expect.any(Object)
      );
    });
  });

  describe("login", () => {
    const data = {
      email: "cleo@test.com",
      password: "halo1234",
    };

    it("should return user id and password for a valid email", async () => {
      // Arrange
      mockedPool.query = jest
        .fn()
        .mockResolvedValue({ rows: [{ id: 999, password: "halo1234" }] });

      // Action
      const result = await usersService.login(data);

      // Assert
      expect(result).toHaveLength(1);
      expect(result[0]).toHaveProperty("id", 999);
      expect(result[0]).toHaveProperty("password", data.password);
      expect(mockedPool.query).toHaveBeenCalledWith(expect.any(String), [
        data.email,
      ]);
    });

    it("should log error when login failed", async () => {
      // Arrange
      mockedPool.query = jest.fn().mockRejectedValue(new Error("Login error"));

      // Action and Assert
      await expect(usersService.login(data)).rejects.toThrow(ServerError);
      expect(mockedLoggingService.error).toHaveBeenCalledWith(
        expect.any(String),
        expect.any(Object)
      );
    });
  });

  describe("getUserIdByEmail", () => {
    const email = "cleo@test.com";

    it("should return id", async () => {
      // Arrange
      const mockedResult = [
        {
          id: 1,
        },
      ];

      mockedPool.query = jest.fn().mockResolvedValue({ rows: mockedResult });

      // Action
      const result = await usersService.getUserIdByEmail(email);

      // Assert
      expect(result).toEqual(mockedResult);
      expect(result).toHaveLength(1);
      expect(mockedPool.query).toHaveBeenCalledWith(expect.any(String), [
        email,
      ]);
    });

    it("should throw ServerError on database failure", async () => {
      // Arrange
      mockedPool.query = jest.fn().mockRejectedValue(new Error());

      // Action and Assert
      await expect(usersService.getUserIdByEmail(email)).rejects.toThrow(
        ServerError
      );
      expect(mockedLoggingService.error).toHaveBeenCalledWith(
        expect.any(String),
        expect.any(Object)
      );
    });
  });

  describe("getUserById", () => {
    const id = 1;

    it("should return user info for a given id", async () => {
      // Arrange
      const mockedResult = [
        {
          id: 1,
          name: "cleo",
          email: "cleo@test.com",
        },
      ];

      mockedPool.query = jest.fn().mockResolvedValue({ rows: mockedResult });

      // Action
      const result = await usersService.getUserById(id);

      // Assert
      expect(result).toEqual(mockedResult);
      expect(result).toHaveLength(1);
      expect(mockedPool.query).toHaveBeenCalledWith(expect.any(String), [id]);
    });

    it("should throw ServerError on database failure", async () => {
      // Arrange
      mockedPool.query = jest.fn().mockRejectedValue(new Error());

      // Action and Assert
      await expect(usersService.getUserById(id)).rejects.toThrow(ServerError);
      expect(mockedLoggingService.error).toHaveBeenCalledWith(
        expect.any(String),
        expect.any(Object)
      );
    });
  });

  describe("editUser", () => {
    const id = 1;

    it("should update user fields and return the id", async () => {
      // Arrange
      const editInput: UserEditInput = {
        name: "New Name",
        email: "new@mail.com",
        password: "newpassword",
      };
      mockedPool.query = jest.fn().mockResolvedValue({ rows: [{ id }] });

      // Action
      const result = await usersService.editUser(id, editInput);

      // Assert
      expect(result).toEqual([{ id: 1 }]);
      expect(mockedPool.query).toHaveBeenCalledWith(expect.any(String), [
        editInput.name,
        editInput.email,
        editInput.password,
        id,
      ]);
      expect(mockedLoggingService.info).toHaveBeenCalledWith(
        expect.any(String),
        expect.any(Object)
      );
    });

    it("should update only partial user fields", async () => {
      // Arrange
      const editInput: UserEditInput = { name: "Just Name" };
      mockedPool.query = jest.fn().mockResolvedValue({ rows: [{ id }] });

      // Act
      const result = await usersService.editUser(id, editInput);

      // Assert
      expect(result).toEqual([{ id: 1 }]);
      expect(mockedPool.query).toHaveBeenCalledWith(expect.any(String), [
        editInput.name,
        id,
      ]);
      expect(mockedLoggingService.info).toHaveBeenCalledWith(
        expect.any(String),
        expect.any(Object)
      );
    });

    it("should return null and not query database if no fields are provided", async () => {
      // Arrange
      const editInput: UserEditInput = { name: undefined, email: "" };

      // Action
      const result = await usersService.editUser(id, editInput);

      // Assert
      expect(result).toBeNull();
      expect(mockedPool.query).not.toHaveBeenCalled();
      expect(mockedLoggingService.info).not.toHaveBeenCalled();
    });

    it("should throw ServerError on update failure", async () => {
      // Arrange
      const editInput: UserEditInput = { name: "New Name" };
      mockedPool.query = jest
        .fn()
        .mockRejectedValue(new Error("Update failed"));

      // Action and Assert
      await expect(usersService.editUser(id, editInput)).rejects.toThrow(
        ServerError
      );
      expect(mockedLoggingService.error).toHaveBeenCalledWith(
        expect.any(String),
        expect.any(Object)
      );
    });
  });
});
