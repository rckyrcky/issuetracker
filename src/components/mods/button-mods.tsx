import { LoaderCircle, LucideIcon, Plus } from "lucide-react";
import { Button } from "../ui/button";
import { cn } from "@/lib/utils/shadcn";

export function ButtonLoading({
  label,
  size = "sm",
  className,
}: {
  label: string;
  size?: "default" | "sm" | "lg" | "icon" | null | undefined;
  className?: string | undefined;
}) {
  return (
    <Button
      type="button"
      className={cn("py-5 cursor-not-allowed", className)}
      size={size}
      disabled
    >
      <LoaderCircle className="animate-spin" />
      {label}
    </Button>
  );
}

export function FloatingButton({
  onClick,
  Icon = Plus,
}: {
  onClick: () => void;
  Icon?: LucideIcon;
}) {
  return (
    <div className="relative flex justify-end">
      <button
        type="button"
        onClick={onClick}
        className="rounded-xl p-4 bg-black fixed bottom-5 cursor-pointer hover:shadow-2xl"
      >
        <Icon color="white" size={35} />
      </button>
    </div>
  );
}

export function LoadMoreButton({
  hasNextPage,
  isFetching,
  isFetchingNextPage,
  onClick,
}: {
  hasNextPage: boolean;
  isFetching: boolean;
  isFetchingNextPage: boolean;
  onClick: () => void;
}) {
  return (
    <Button
      type="button"
      onClick={onClick}
      disabled={!hasNextPage || isFetching}
      variant={"secondary"}
      className={`w-full ${!hasNextPage && "hidden"}`}
    >
      {isFetchingNextPage ? "Loading more..." : hasNextPage ? "Load more" : ""}
    </Button>
  );
}
