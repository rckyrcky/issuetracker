import { customFetch } from "@/lib/utils/clientUtils";
import { EnvObject } from "@/lib/utils/env";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import IssueAppbar from "./issue-appbar";
import IssueContent from "./issue-content";
import { IssueOutput } from "@/lib/definitions/types/issuesType";
import { IssueFloatingMenu } from "./floating-menu";
import { CurrentUserInfo } from "@/lib/definitions/types/usersType";

export default async function IssueIDPage({
  params,
}: {
  params: Promise<{ issue_id: string }>;
}) {
  const [_param, cookie] = await Promise.all([params, cookies()]);

  try {
    const [issue, currentUser] = await Promise.all([
      customFetch<IssueOutput>({
        url: `${EnvObject.appUrl}/api/projects/issues/${_param.issue_id}`,
        method: "get",
        otherOption: {
          headers: {
            Cookie: cookie.toString(),
          },
        },
      }),
      customFetch<CurrentUserInfo>({
        url: `${EnvObject.appUrl}/api/auth/me`,
        method: "get",
        otherOption: {
          headers: {
            Cookie: cookie.toString(),
          },
        },
      }),
    ]);

    if (issue.result.status !== "success") {
      throw new Error(issue.result.message);
    }

    if (currentUser.result.status !== "success") {
      throw new Error(currentUser.result.message);
    }

    return (
      <section className="space-y-8 pb-10">
        <IssueAppbar issue={issue.result.data!}></IssueAppbar>
        <IssueContent
          issue={issue.result.data!}
          currentUser={currentUser.result.data!}
        ></IssueContent>
        <IssueFloatingMenu issue={issue.result.data!}></IssueFloatingMenu>
      </section>
    );
  } catch (_) {
    notFound();
  }
}
