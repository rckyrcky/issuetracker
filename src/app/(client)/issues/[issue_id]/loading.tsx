import { ListCommentSkeleton } from "@/components/mods/skeleton-mods";
import { Skeleton } from "@/components/ui/skeleton";

export default function LoadingIssue() {
  return (
    <aside>
      <Skeleton className="w-full h-3" />
      <ListCommentSkeleton></ListCommentSkeleton>
    </aside>
  );
}
