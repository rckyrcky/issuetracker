"use client";

import { ArrowLeft } from "lucide-react";
import { Tooltip, TooltipContent, TooltipTrigger } from "../ui/tooltip";
import { useRouter } from "next/navigation";

export function Appbar({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  return (
    <nav className="grid grid-cols-1 gap-5">
      <Tooltip>
        <TooltipTrigger asChild>
          <ArrowLeft
            onClick={() => router.back()}
            className="cursor-pointer shrink-0"
          />
        </TooltipTrigger>
        <TooltipContent>
          <span>Back</span>
        </TooltipContent>
      </Tooltip>
      {children}
    </nav>
  );
}
