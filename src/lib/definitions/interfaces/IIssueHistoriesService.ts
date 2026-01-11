import "server-only";
import { PoolClient } from "pg";
import {
  IssueHistoriesInput,
  IssueHistoriesOutput,
} from "../types/issueHistoriesType";

export default interface IIssueHistoriesService {
  /**
   * Adds issue history
   * @param data
   * @param client
   */
  addIssueHistory(
    data: IssueHistoriesInput,
    client?: PoolClient
  ): Promise<void>;

  /**
   * Gets all issue histories
   * @param issueId
   * @param cursor
   */
  getIssueHistories(
    issueId: number,
    cursor?: number
  ): Promise<IssueHistoriesOutput[]>;
}
