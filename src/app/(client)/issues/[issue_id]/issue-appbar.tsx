import { IssueOutput } from "@/lib/definitions/types/issuesType";
import { Appbar } from "@/components/mods/appbar";
import { EditIssueMenu, ViewIssueHistoriesMenu } from "./action-menu";
import {
  getIssuePriorityColor,
  getIssueStatusColor,
} from "@/lib/utils/clientUtils";
import { ActionMenu } from "@/components/mods/wrapper";

export default function IssueAppbar({ issue }: { issue: IssueOutput }) {
  return (
    <Appbar>
      <div className="flex gap-2.5">
        <span
          className={`px-4 py-1.5 text-sm font-bold rounded-md text-center ${getIssueStatusColor(
            issue.status
          )}`}
        >
          {issue.status?.toUpperCase()}
        </span>

        <span
          className={`px-4 py-1.5 text-sm font-bold rounded-md text-center ${getIssuePriorityColor(
            issue.priority
          )}`}
        >
          {issue.priority?.toUpperCase()}
        </span>
      </div>

      <div className="flex gap-3">
        <h1 className="text-3xl font-bold break-words line-clamp-3 inline flex-1">
          {issue.title}
        </h1>

        <ActionMenu>
          <EditIssueMenu issue={issue}></EditIssueMenu>
          <ViewIssueHistoriesMenu issue={issue}></ViewIssueHistoriesMenu>
        </ActionMenu>
      </div>
    </Appbar>
  );
}
