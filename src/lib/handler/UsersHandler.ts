import "server-only";
import IUsersService from "../definitions/interfaces/IUsersService";
import { NotFoundError, UserError } from "../exceptions/customErrorClass";
import { CurrentUserInfo, UserEditInput } from "../definitions/types/usersType";
import bcrypt from "bcrypt";
import { CustomErrorMessages } from "../exceptions/customMessages";
import { EnvObject } from "../utils/env";

export default class UsersHandler {
  constructor(private readonly _usersService: IUsersService) {}

  /**
   * Handle GET /api/auth/me
   * @param id 
   * @returns 
   */
  async getCurrentUser(id: number): Promise<CurrentUserInfo> {
    const result: CurrentUserInfo[] = await this._usersService.getUserById(id);

    if (result.length === 0) {
      throw new NotFoundError();
    }

    return result[0];
  }

  /**
   * Handle PATCH /api/auth/me
   * @param id 
   * @param user 
   * @returns 
   */
  async editUser(id: number, user: UserEditInput): Promise<{ id: number }> {
    const demoIds = id === 1 || id === 2 || id === 3 || id === 4;
    if (demoIds && EnvObject.appStatus === "production") {
      throw new UserError("Demo account only!");
    }

    if (user.email) {
      const existingUser = await this._usersService.getUserIdByEmail(
        user.email
      );

      if (existingUser.length !== 0 && existingUser[0].id !== id) {
        throw new UserError(CustomErrorMessages.unique("email"));
      }
    }

    const newData = {
      ...user,
    };

    if (user.password) {
      const hashedPassword = await bcrypt.hash(user.password, 12);
      newData.password = hashedPassword;
    }

    const result = await this._usersService.editUser(id, newData);

    if (result?.length === 0) {
      throw new NotFoundError();
    }

    return result![0];
  }
}
