import { Skeleton } from "../ui/skeleton";

export function ListProjectSkeleton({ length = 12 }: { length?: number }) {
  return (
    <aside className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      {Array.from({ length }).map((_, i) => (
        <Skeleton key={i} className="h-20"></Skeleton>
      ))}
    </aside>
  );
}

export function ListIssueSkeleton({ length = 12 }: { length?: number }) {
  return (
    <aside className="grid grid-cols-1 gap-4">
      {Array.from({ length }).map((_, i) => (
        <Skeleton key={i} className="h-20"></Skeleton>
      ))}
    </aside>
  );
}

export function ListCommentSkeleton({ length = 12 }: { length?: number }) {
  return (
    <aside className="grid grid-cols-1 gap-4">
      {Array.from({ length }).map((_, i) => (
        <Skeleton key={i} className="h-20"></Skeleton>
      ))}
    </aside>
  );
}

export function ListDeletedProjectSkeleton({
  length = 12,
}: {
  length?: number;
}) {
  return (
    <aside className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      {Array.from({ length }).map((_, i) => (
        <Skeleton key={i} className="h-20"></Skeleton>
      ))}
    </aside>
  );
}

export function ListHistorySkeleton({ length = 12 }: { length?: number }) {
  return (
    <aside className="grid grid-cols-1 gap-4">
      {Array.from({ length }).map((_, i) => (
        <Skeleton key={i} className="h-14"></Skeleton>
      ))}
    </aside>
  );
}

export function ListNotificationPreviewSkeleton({
  length = 12,
}: {
  length?: number;
}) {
  return (
    <aside className="grid grid-cols-1 gap-4">
      {Array.from({ length }).map((_, i) => (
        <Skeleton key={i} className="h-14"></Skeleton>
      ))}
    </aside>
  );
}

export function ListNotificationSkeleton({ length = 12 }: { length?: number }) {
  return (
    <aside className="grid grid-cols-1 gap-4">
      {Array.from({ length }).map((_, i) => (
        <Skeleton key={i} className="h-14"></Skeleton>
      ))}
    </aside>
  );
}

export function ListCollaboratorSkeleton({ length = 12 }: { length?: number }) {
  return (
    <aside className="grid grid-cols-1 gap-4">
      {Array.from({ length }).map((_, i) => (
        <Skeleton key={i} className="h-14"></Skeleton>
      ))}
    </aside>
  );
}
