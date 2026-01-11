"use client";

import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { customFetch, errorToast } from "@/lib/utils/clientUtils";
import { useQueryClient } from "@tanstack/react-query";
import { Trash2, LogOut, Ellipsis, CircleUserRound } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { NotificationIcon } from "./notifications";

export function BurgerMenu() {
  const router = useRouter();
  const queryClient = useQueryClient();

  const logout = async () => {
    try {
      const { result } = await customFetch({
        url: "/api/auth/logout",
        method: "post",
      });

      if (result.status !== "success") {
        throw new Error(result.message);
      }

      router.replace("/");
      queryClient.clear();
    } catch (error) {
      errorToast((error as Error).message);
    }
  };

  return (
    <DropdownMenu modal={false}>
      <Tooltip>
        <TooltipTrigger asChild>
          <DropdownMenuTrigger asChild>
            <Ellipsis className="cursor-pointer" />
          </DropdownMenuTrigger>
        </TooltipTrigger>
        <TooltipContent>
          <span>More</span>
        </TooltipContent>
      </Tooltip>
      <DropdownMenuContent className="w-44" align="start">
        <DropdownMenuItem asChild className="cursor-pointer p-3 sm:hidden">
          <Link className="flex gap-3 items-center" href={"/notifications"}>
            <NotificationIcon></NotificationIcon>
            <span>Notification</span>
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild className="cursor-pointer p-3">
          <Link className="flex gap-3 items-center" href={"/profile"}>
            <CircleUserRound className="size-6 text-black" />
            <span>Profile</span>
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild className="cursor-pointer p-3">
          <Link className="flex gap-3 items-center" href={"/trash"}>
            <Trash2 className="size-6 text-black" />
            <span>Trash</span>
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild className="cursor-pointer p-3">
          <div className="flex gap-3 items-center" onClick={logout}>
            <LogOut className="cursor-pointer size-6 text-black" />
            <span>Log out</span>
          </div>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
