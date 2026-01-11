import { ActionMenu } from "@/components/mods/wrapper";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { BurgerMenu } from "./burger-menu";
import { ListNotificationPreview, NotificationIcon } from "./notifications";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ListProject, ListCollaborationProjects } from "./projects";
import { LoadMoreButton } from "@/components/mods/button-mods";

export function HomeAppbar({ name }: { name: string }) {
  return (
    <>
      <div className="flex gap-4 sm:gap-2 justify-between">
        <div className="flex-1 space-y-1.5 max-w-[80%]">
          <h1 className="text-4xl font-bold break-words line-clamp-3">
            Hello, {name}!
          </h1>
          <span className="">Let&apos;s create an amazing project today</span>
        </div>
        <div className="pt-2">
          <ActionMenu>
            <NotificationMenu></NotificationMenu>
            <BurgerMenu></BurgerMenu>
          </ActionMenu>
        </div>
      </div>
    </>
  );
}

export function NotificationMenu() {
  return (
    <Tooltip>
      <Popover>
        <TooltipTrigger asChild>
          <PopoverTrigger asChild>
            <div className="hidden sm:block">
              <NotificationIcon></NotificationIcon>
            </div>
          </PopoverTrigger>
        </TooltipTrigger>
        <TooltipContent>
          <span>Notification</span>
        </TooltipContent>
        <PopoverContent>
          <NotificationMiniBox></NotificationMiniBox>
        </PopoverContent>
      </Popover>
    </Tooltip>
  );
}

export function TabsMenu() {
  return (
    <Tabs defaultValue="projects" className="w-full space-y-2">
      <TabsList className="bg-white space-x-4 overflow-x-auto whitespace-nowrap w-full block">
        <TabsTrigger
          className="cursor-pointer text-base data-[state=active]:shadow-none data-[state=active]:underline data-[state=inactive]:text-gray-400 p-0"
          value="projects"
        >
          Projects
        </TabsTrigger>
        <TabsTrigger
          className="cursor-pointer text-base data-[state=active]:shadow-none data-[state=active]:underline data-[state=inactive]:text-gray-400 p-0"
          value="collaboration"
        >
          Collaboration Projects
        </TabsTrigger>
      </TabsList>
      <TabsContent value="projects">
        <ListProject></ListProject>
      </TabsContent>
      <TabsContent value="collaboration">
        <ListCollaborationProjects></ListCollaborationProjects>
      </TabsContent>
    </Tabs>
  );
}

export function ListWrapper({
  children,
  fetchNextPage,
  hasNextPage,
  isFetching,
  isFetchingNextPage,
}: {
  hasNextPage: boolean;
  isFetching: boolean;
  isFetchingNextPage: boolean;
  fetchNextPage: () => void;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-8">
      {children}

      <LoadMoreButton
        hasNextPage={hasNextPage}
        isFetching={isFetching}
        isFetchingNextPage={isFetchingNextPage}
        onClick={fetchNextPage}
      ></LoadMoreButton>
    </div>
  );
}

export function NotificationMiniBox() {
  return (
    <>
      <h2 className="font-semibold mb-2">Notifications</h2>
      <ListNotificationPreview></ListNotificationPreview>
    </>
  );
}
