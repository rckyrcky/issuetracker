import "server-only";

import winston, { format } from "winston";
import { AuthRequest } from "./authUtils";
import { getUserIp } from "./dataUtils";

const {
  combine,
  colorize,
  timestamp,
  align,
  printf,
  errors,
  json,
  prettyPrint,
} = format;

/**
 * ----------------------------------
 * Formatter
 * ----------------------------------
 */
const outputLogFormatter = ({
  level,
  message,
  timestamp,
  service,
  method,
  path,
  ...meta
}: winston.Logform.TransformableInfo) => {
  const metaStr = Object.keys(meta).length ? `${JSON.stringify(meta)}` : "";
  return `[${timestamp}] [${level}] ${service ? `[${service}]` : ""} ${
    method ? `[${method}]` : ""
  } ${path ? `[${path}]` : ""}: ${message} ${metaStr}`;
};

const baseFormatter = [
  timestamp({ format: "YYYY-MM-DD HH:mm:ss" }),
  align(),
  printf(outputLogFormatter),
];

const infoOnlyFilter = winston.format((info) => {
  return info.level === "info" ? info : false;
});

const consoleFormat = combine(colorize({ all: true }), ...baseFormatter);

const errorFileFormat = combine(...baseFormatter);

const auditFileFormat = combine(infoOnlyFilter(), ...baseFormatter);

const prodFormat = combine(
  timestamp({ format: "YYYY-MM-DD HH:mm:ss" }),
  errors({ stack: true }),
  json(),
  prettyPrint()
);

/**
 * ----------------------------------
 * Transport
 * ----------------------------------
 */
const localTransport = () => [
  new winston.transports.File({
    filename: "logs/error.log",
    level: "error",
    format: errorFileFormat,
  }),
  new winston.transports.File({
    filename: "logs/audit.log",
    format: auditFileFormat,
  }),
  new winston.transports.Console({ format: consoleFormat }),
];

const prodTransport = [new winston.transports.Console({ format: prodFormat })];

/**
 * ----------------------------------
 * Helper
 * ----------------------------------
 */
export function winstonLogger(appStatus: string) {
  return winston.createLogger({
    level: "info",
    transports: appStatus === "local" ? localTransport() : prodTransport,
  });
}

export function generateErrorLogMessage(message: string, error: unknown) {
  return `${message} - "${(error as Error).message}"`;
}

export function generateRequestLogData(req: AuthRequest) {
  const ip = getUserIp(req);
  return {
    method: req.method,
    service: "API",
    user_id: req.authData?.id,
    path: req.nextUrl.pathname,
    ip: ip,
    userAgent: req.headers.get("user-agent") || "unknown",
  };
}
