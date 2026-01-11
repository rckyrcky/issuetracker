import "server-only";

import AuthenticationHandler from "../handler/AuthenticationHandler";
import CollaborationsHandler from "../handler/CollaborationsHandler";
import CommentsHandler from "../handler/CommentsHandler";
import IssuesHandler from "../handler/IssuesHandler";
import ProjectsHandler from "../handler/ProjectsHandler";
import UsersHandler from "../handler/UsersHandler";
import CollaborationsService from "../services/postgre/CollaborationsService";
import CommentsService from "../services/postgre/CommentsService";
import IssuesService from "../services/postgre/IssuesService";
import ProjectsService from "../services/postgre/ProjectsService";
import UsersService from "../services/postgre/UsersService";
import { Pool } from "pg";
import IssueHistoriesService from "../services/postgre/IssueHistoriesService";
import IssueHistoriesHandler from "../handler/IssueHistoriesHandler";
import NotificationsService from "../services/postgre/NotificationsService";
import NotificationsHandler from "../handler/NotificationsHandler";
import { LoggingService } from "../services/winston/LoggingService";
import { LoggingHandler } from "../handler/LoggingHandler";
import { winstonLogger } from "./logUtils";
import { EnvObject } from "./env";

// postgre
export const pool = new Pool({
  // ssl: {
  //   rejectUnauthorized: true,
  //   ca: EnvObject.pgCertificate,
  // },
  max: 1,
  idleTimeoutMillis: 10_000,
  connectionTimeoutMillis: 2_000,
});

// winston
export const logger = winstonLogger(EnvObject.appStatus);

// Service
export const loggingService = new LoggingService(logger);
export const usersService = new UsersService(pool, loggingService);
export const projectsService = new ProjectsService(pool, loggingService);
export const notificationsService = new NotificationsService(
  pool,
  loggingService
);
export const collaborationService = new CollaborationsService(
  pool,
  notificationsService,
  loggingService
);
export const issueHistoriesService = new IssueHistoriesService(
  pool,
  loggingService
);
export const issuesService = new IssuesService(
  pool,
  issueHistoriesService,
  loggingService
);
export const commentsService = new CommentsService(
  pool,
  issueHistoriesService,
  notificationsService,
  loggingService
);

// Handler
export const usersHandler = new UsersHandler(usersService);
export const collaborationHandler = new CollaborationsHandler(
  collaborationService,
  projectsService,
  usersService
);
export const projectsHandler = new ProjectsHandler(
  projectsService,
  collaborationService
);
export const issuesHandler = new IssuesHandler(
  projectsService,
  collaborationService,
  issuesService
);

export const issueHistoriesHandler = new IssueHistoriesHandler(
  issueHistoriesService,
  issuesService,
  projectsService,
  collaborationService
);

export const commentsHandler = new CommentsHandler(
  commentsService,
  issuesService,
  projectsService,
  collaborationService
);

export const notificationsHandler = new NotificationsHandler(
  notificationsService
);

export const authenticationHandler = new AuthenticationHandler(usersService);

export const loggingHandler = new LoggingHandler(loggingService);
