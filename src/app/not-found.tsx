import { Button } from "@/components/ui/button";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { FileQuestionMark, House } from "lucide-react";
import Link from "next/link";

export default function NotFoundPage() {
  return (
    <Empty className="">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <FileQuestionMark />
        </EmptyMedia>
        <EmptyTitle>Oops! Couldn&apos;t find that page</EmptyTitle>
        <EmptyDescription>
          Looks like you&apos;ve hit a dead end. Let&apos;s get you back on
          track.
        </EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button asChild type="button" variant="outline" size="sm">
          <Link href={"/"}>
            <House />
            Return home
          </Link>
        </Button>
      </EmptyContent>
    </Empty>
  );
}
