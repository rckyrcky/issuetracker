import "server-only";
import {
  UserLoginInput,
  UserLoginOutput,
  UserSignupInput,
} from "../definitions/types/usersType";
import bcrypt from "bcrypt";
import { UserError } from "../exceptions/customErrorClass";
import { CustomErrorMessages } from "../exceptions/customMessages";
import IUsersService from "../definitions/interfaces/IUsersService";

export default class AuthenticationHandler {
  constructor(private readonly _usersService: IUsersService) {}

  /**
   * Handle user signup
   * @param user
   * @returns
   */
  async signup(user: UserSignupInput): Promise<{ id: number }> {
    const hashedPassword = await bcrypt.hash(user.password, 12);
    const data: UserSignupInput = {
      name: user.name,
      email: user.email,
      password: hashedPassword,
    };

    const result = await this._usersService.signup(data);
    return result[0];
  }

  /**
   * Handle user login
   * @param user
   * @returns
   */
  async login(user: UserLoginInput): Promise<{ id: number }> {
    const result: UserLoginOutput[] = await this._usersService.login(user);
    if (result.length === 0) {
      throw new UserError(CustomErrorMessages.etc.failedLogin);
    }

    const hashedPassword = result[0].password;
    const isValid = await bcrypt.compare(user.password, hashedPassword!);
    if (!isValid) {
      throw new UserError(CustomErrorMessages.etc.failedLogin);
    }

    return {
      id: result[0].id,
    };
  }
}
