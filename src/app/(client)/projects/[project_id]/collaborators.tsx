import {
  EmptyCard,
  CollaboratorCard,
} from "@/components/mods/cards/card-server";
import { CollaboratorOutput } from "@/lib/definitions/types/collaborationsType";

export function ListCollaborator({
  collaborators,
}: {
  collaborators: CollaboratorOutput[];
}) {
  if (collaborators.length === 0) {
    return <EmptyCard variant="collaborators"></EmptyCard>;
  }

  return (
    <div className="flex w-full max-w-lg flex-col">
      {collaborators.map((c, i) => (
        <CollaboratorCard key={i} collaborator={c}></CollaboratorCard>
      ))}
    </div>
  );
}
