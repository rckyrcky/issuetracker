import { customFetch } from "@/lib/utils/clientUtils";
import { EnvObject } from "@/lib/utils/env";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import ProjectAppbar from "./project-appbar";
import { ProjectOutput } from "@/lib/definitions/types/projectsType";
import { CurrentUserInfo } from "@/lib/definitions/types/usersType";
import { ProjectFloatingMenu } from "./floating-menu";
import { IssuesContextProvider } from "@/context/issues-context";
import { Issues } from "./projects-content";

export default async function ProjectIDPage({
  params,
}: {
  params: Promise<{ project_id: string }>;
}) {
  const [_param, cookie] = await Promise.all([params, cookies()]);

  try {
    const [project, currentUser] = await Promise.all([
      customFetch<ProjectOutput>({
        url: `${EnvObject.appUrl}/api/projects/${_param.project_id}`,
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

    if (project.result.status !== "success") {
      throw new Error(project.result.message);
    }

    if (currentUser.result.status !== "success") {
      throw new Error(currentUser.result.message);
    }

    return (
      <section className="space-y-8 pb-10">
        <ProjectAppbar
          project={project.result.data!}
          currentUser={currentUser.result.data!}
        ></ProjectAppbar>
        <IssuesContextProvider projectId={project.result.data!.id}>
          <Issues></Issues>
        </IssuesContextProvider>
        <ProjectFloatingMenu
          project={project.result.data!}
        ></ProjectFloatingMenu>
      </section>
    );
  } catch (_) {
    notFound();
  }
}
