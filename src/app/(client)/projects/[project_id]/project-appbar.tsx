import { ProjectOutput } from "@/lib/definitions/types/projectsType";
import { Appbar } from "@/components/mods/appbar";
import {
  EditCollaboratorMenu,
  EditProjectMenu,
  ViewCollaboratorMenu,
} from "./action-menu";
import { CurrentUserInfo } from "@/lib/definitions/types/usersType";
import { ActionMenu } from "@/components/mods/wrapper";

export default function ProjectAppbar({
  project,
  currentUser,
}: {
  project: ProjectOutput;
  currentUser: CurrentUserInfo;
}) {
  return (
    <Appbar>
      <div className="flex gap-3">
        <h1 className="text-3xl font-bold break-all flex-1 ">{project.name}</h1>
        <ActionMenu>
          {project.collaborator?.some((p) => p.user_id === currentUser.id) ? (
            <ViewCollaboratorMenu project={project}></ViewCollaboratorMenu>
          ) : (
            <>
              <EditProjectMenu project={project}></EditProjectMenu>
              <EditCollaboratorMenu project={project}></EditCollaboratorMenu>
            </>
          )}
        </ActionMenu>
      </div>
    </Appbar>
  );
}
