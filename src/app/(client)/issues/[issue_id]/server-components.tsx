import { IssueHistoriesTypeInput } from "@/lib/definitions/types/issueHistoriesType";
import {
  getIssuePriorityColor,
  getIssueStatusColor,
} from "@/lib/utils/clientUtils";

export function HistoryDescription({
  type,
  name,
  old_value,
  new_value,
}: {
  type: IssueHistoriesTypeInput;
  name: string;
  old_value?: string | null;
  new_value?: string | null;
}) {
  switch (type) {
    case "add_comment":
      return null;
    case "add_issue":
      return (
        <p>
          <span className="font-medium">{name}</span> created this issue
        </p>
      );
    case "edit_description":
      return (
        <p>
          <span className="font-medium">{name}</span> updated the description
        </p>
      );
    case "edit_title":
      return (
        <p>
          <span className="font-medium">{name}</span> renamed the title{" "}
          <span className="font-medium">{old_value?.toUpperCase()}</span> to{" "}
          <span className="font-medium">{new_value?.toUpperCase()}</span>
        </p>
      );
    case "edit_status":
      return (
        <p className="leading-relaxed">
          <span className="font-medium">{name}</span> changed the status from{" "}
          <span
            className={`font-semibold px-2 rounded-sm ${getIssueStatusColor(
              old_value!
            )}`}
          >
            {old_value?.toUpperCase()}
          </span>{" "}
          to{" "}
          <span
            className={`font-semibold px-2 rounded-sm ${getIssueStatusColor(
              new_value!
            )}`}
          >
            {new_value?.toUpperCase()}
          </span>
        </p>
      );
    case "edit_priority":
      return (
        <p className="leading-relaxed">
          <span className="font-medium">{name}</span> updated the priority from{" "}
          <span
            className={`font-semibold px-2 rounded-sm ${getIssuePriorityColor(
              old_value!
            )}`}
          >
            {old_value?.toUpperCase()}
          </span>{" "}
          to{" "}
          <span
            className={`font-semibold px-2 rounded-sm ${getIssuePriorityColor(
              new_value!
            )}`}
          >
            {new_value?.toUpperCase()}
          </span>
        </p>
      );
    default:
      <p>
        <span className="font-medium">{name}</span> edit this issue
      </p>;
      break;
  }
}
