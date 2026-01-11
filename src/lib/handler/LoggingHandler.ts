import "server-only";
import ILoggingService, {
  LogData,
} from "../definitions/interfaces/ILoggingService";
import { AuthRequest } from "../utils/authUtils";
import {
  generateErrorLogMessage,
  generateRequestLogData,
} from "../utils/logUtils";

export class LoggingHandler {
  constructor(private readonly _loggingService: ILoggingService) {}

  info(
    message: string,
    data?: Omit<LogData, "error"> & Record<string, unknown>
  ) {
    this._loggingService.info(message, data);
  }

  warning(
    message: string,
    data?: Omit<LogData, "error"> & Record<string, unknown>
  ) {
    this._loggingService.warning(message, data);
  }

  error(message: string, data?: LogData & Record<string, unknown>) {
    this._loggingService.error(message, data);
  }

  logSuccessResponse(req: AuthRequest) {
    this.info("API Request success", generateRequestLogData(req));
  }

  logErrorResponse(req: AuthRequest, error: unknown) {
    this.error(generateErrorLogMessage("API Request failed", error), {
      error,
      ...generateRequestLogData(req),
    });
  }
}
