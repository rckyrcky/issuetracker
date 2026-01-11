import "server-only";
import {
  CurrentUserInfo,
  UserEditInput,
  UserLoginInput,
  UserLoginOutput,
  UserSignupInput,
} from "../types/usersType";

export default interface IUsersService {
  /**
   * Handles user signup
   * @param user
   */
  signup(user: UserSignupInput): Promise<{ id: number }[]>;

  /**
   * Handles user login
   * @param userId
   */
  login(user: UserLoginInput): Promise<UserLoginOutput[]>;

  /**
   * Gets user ID by email
   * @param email
   */
  getUserIdByEmail(email: string): Promise<{ id: number }[]>;

  /**
   * Gets user by ID
   * @param id
   */
  getUserById(id: number): Promise<CurrentUserInfo[]>;

  /**
   * Edits user
   * @param id
   * @param user
   */
  editUser(id: number, user: UserEditInput): Promise<{ id: number }[] | null>;
}
