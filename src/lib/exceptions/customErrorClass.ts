import "server-only";

export class AppError extends Error {
  readonly statusCode: number;

  constructor(message: string, statusCode: number, name: string) {
    super(message);
    this.statusCode = statusCode;
    this.name = name;
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

export class NotFoundError extends AppError {
  constructor(message: string = "Sorry, we can't find that.") {
    super(message, 404, "Not Found");
  }
}

export class AuthenticationError extends AppError {
  constructor(message: string = "You must login first.") {
    super(message, 401, "Unauthenticated");
  }
}

export class AuthorizationError extends AppError {
  constructor(message: string = "Ooops, you don't have permission.") {
    super(message, 403, "Unauthorized");
  }
}

export class UserError extends AppError {
  constructor(message: string = "An error occured. Please retry.") {
    super(message, 400, "Client error");
  }
}

export class RateLimitError extends AppError {
  constructor(message: string = "Too many requests. Please try again later.") {
    super(message, 429, "Client error");
  }
}

export class ServerError extends AppError {
  constructor(message: string = "Server is unavailable now.") {
    super(message, 500, "Server error");
  }
}

export const postgreErrorCode = {
  check: "23514",
  foreignKey: "23503",
  unique: "23505",
};
