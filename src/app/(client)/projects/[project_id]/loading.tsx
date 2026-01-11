import { ListIssueSkeleton } from "@/components/mods/skeleton-mods";
import { Skeleton } from "@/components/ui/skeleton";

export default function LoadingProject() {
  return (
    <aside>
      <Skeleton className="w-full h-3" />
      <ListIssueSkeleton></ListIssueSkeleton>
    </aside>
  );
}
