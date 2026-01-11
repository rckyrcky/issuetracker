import { Card } from "@/components/ui/card";
import { IssueOutput } from "@/lib/definitions/types/issuesType";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { formatDate, getAvatarFallback } from "@/lib/utils/clientUtils";
import { Calendar1 } from "lucide-react";
import { CurrentUserInfo } from "@/lib/definitions/types/usersType";
import { CommentsContextProvider } from "@/context/comments-context";
import { Comments } from "./comments";

export default function IssueContent({
  issue,
  currentUser,
}: {
  issue: IssueOutput;
  currentUser: CurrentUserInfo;
}) {
  return (
    <>
      <Card className="p-4 gap-4">
        <div className="flex gap-2.5 items-center">
          <Avatar className="size-8 shrink-0">
            <AvatarFallback className="bg-black text-white text-base">
              {getAvatarFallback(issue.user_name ?? "")}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 space-y-1">
            <h2 className="text-lg font-semibold">{issue.user_name}</h2>
            <div className="flex gap-1 items-center">
              <Calendar1 size={15} />
              <span className="text-sm text-gray-500">
                {formatDate(issue.created_at ?? "", true)}
              </span>
            </div>
          </div>
        </div>
        <p>{issue.description}</p>
      </Card>
      <CommentsContextProvider issueId={issue.id} currentUser={currentUser}>
        <Comments></Comments>
      </CommentsContextProvider>
    </>
  );
}
