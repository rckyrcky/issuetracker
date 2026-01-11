import "server-only";
import IUsersService from "@/lib/definitions/interfaces/IUsersService";
import {
  CurrentUserInfo,
  UserEditInput,
  UserLoginInput,
  UserLoginOutput,
  UserSignupInput,
} from "@/lib/definitions/types/usersType";
import {
  postgreErrorCode,
  ServerError,
  UserError,
} from "@/lib/exceptions/customErrorClass";
import { CustomErrorMessages } from "@/lib/exceptions/customMessages";
import { isPostgreError } from "@/lib/utils/dataUtils";
import { Pool } from "pg";
import ILoggingService from "@/lib/definitions/interfaces/ILoggingService";
import { generateErrorLogMessage } from "@/lib/utils/logUtils";

export default class UsersService implements IUsersService {
  constructor(
    private readonly _pool: Pool,
    private readonly _loggingService: ILoggingService
  ) {}

  private readonly service = this.constructor.name;

  async signup(user: UserSignupInput): Promise<{ id: number }[]> {
    try {
      const result = await this._pool.query<{ id: number }>(
        `
        insert into users(name, email, password)
        values ($1, $2, $3)
        returning id
        `,
        [user.name, user.email, user.password]
      );

      if (result.rows.length !== 0) {
        this._loggingService.info("Signup success", {
          id: result.rows[0].id,
          service: this.service,
          method: this.signup.name,
        });
      }

      return result.rows;
    } catch (error) {
      this._loggingService.error(
        generateErrorLogMessage("Failed to signup", error),
        { error, service: this.service, method: this.signup.name }
      );

      if (isPostgreError(error, postgreErrorCode.unique)) {
        throw new UserError(CustomErrorMessages.unique("email"));
      }

      throw new ServerError();
    }
  }

  async login(user: UserLoginInput): Promise<UserLoginOutput[]> {
    try {
      const result = await this._pool.query<UserLoginOutput>(
        `select id, password
      from users
      where email=$1
            `,
        [user.email]
      );
      return result.rows;
    } catch (error) {
      this._loggingService.error(
        generateErrorLogMessage("Failed to login", error),
        { error, service: this.service, method: this.login.name }
      );
      throw new ServerError();
    }
  }

  async getUserIdByEmail(email: string): Promise<{ id: number }[]> {
    try {
      const result = await this._pool.query<{ id: number }>(
        `select id
      from users
      where email=$1
            `,
        [email]
      );
      return result.rows;
    } catch (error) {
      this._loggingService.error(
        generateErrorLogMessage("Failed to get user id by email", error),
        { error, service: this.service, method: this.getUserIdByEmail.name }
      );
      throw new ServerError();
    }
  }

  async getUserById(id: number): Promise<CurrentUserInfo[]> {
    try {
      const result = await this._pool.query<CurrentUserInfo>(
        `select id, name, email
      from users
      where id=$1
            `,
        [id]
      );
      return result.rows;
    } catch (error) {
      this._loggingService.error(
        generateErrorLogMessage("Failed to get user by id", error),
        { error, service: this.service, method: this.getUserById.name }
      );
      throw new ServerError();
    }
  }

  async editUser(
    id: number,
    user: UserEditInput
  ): Promise<{ id: number }[] | null> {
    const fields = [];
    const params = [];
    let i = 1;

    for (const [key, value] of Object.entries(user)) {
      if (value !== undefined && value !== "") {
        fields.push(`${key} = $${i}`);
        params.push(value);
        i++;
      }
    }

    if (fields.length === 0) return null;

    params.push(id);

    const query = `
    update users
    set ${fields.join(", ")}
    where id = $${params.length}
    returning id
  `;

    try {
      const result = await this._pool.query<{ id: number }>(query, params);
      if (result.rows.length !== 0) {
        this._loggingService.info("User is updated", {
          method: this.editUser.name,
          service: this.service,
          id,
        });
      }
      return result.rows;
    } catch (error) {
      this._loggingService.error(
        generateErrorLogMessage("Failed to update user", error),
        { error, method: this.editUser.name, service: this.service }
      );
      throw new ServerError();
    }
  }
}
