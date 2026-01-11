import Link from "next/link";
import { Card } from "../../ui/card";
import {
  Bell,
  Bug,
  Calendar1,
  Folder,
  FolderClosed,
  Ghost,
  History,
  LucideIcon,
  MessageSquare,
  SearchX,
  Trash,
  UsersRound,
} from "lucide-react";
import { Avatar, AvatarFallback } from "../../ui/avatar";
import { IssueOutput } from "@/lib/definitions/types/issuesType";
import {
  formatDate,
  getAvatarFallback,
  getIssuePriorityColor,
  getIssueStatusColor,
} from "@/lib/utils/clientUtils";
import { CommentOutput } from "@/lib/definitions/types/commentsType";
import { Button } from "../../ui/button";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "../../ui/empty";
import {
  Item,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "../../ui/item";
import { CollaboratorOutput } from "@/lib/definitions/types/collaborationsType";

type EmptyContentMap = {
  [key: string]: {
    icon: LucideIcon;
    title: string;
    description: string;
  };
};

const emptyContentMap: EmptyContentMap = {
  "projects-self": {
    icon: Folder,
    title: "No projects yet",
    description:
      "Ready to bring your ideas to life? Start by creating your first project!",
  },
  "projects-collaborations": {
    icon: UsersRound,
    title: "No collaboration projects yet",
    description:
      "You haven't been added to any shared projects yet. Once someone invites you, they'll appear here.",
  },
  comments: {
    icon: MessageSquare,
    title: "No comments yet",
    description: "Add one to provide context, updates, or suggestions.",
  },
  issues: {
    icon: Bug,
    title: "No issues yet",
    description:
      "Looks like this project is running smoothly. Got something to fix or improve? Add an issue!",
  },
  collaborators: {
    icon: UsersRound,
    title: "No collaborators yet",
    description:
      "Teamwork makes the dream work. Invite others to join your project!",
  },
  trash: {
    icon: Trash,
    title: "Trash is empty",
    description:
      "No deleted projects at the moment. Deleted items will show up here.",
  },
  "issue-histories": {
    icon: History,
    title: "No issue edits yet",
    description:
      "This issue hasn't been edited yet. Once changes are made, the history will appear here.",
  },
  notifications: {
    icon: Bell,
    title: "No notifications",
    description:
      "You're all caught up! New notifications will show up here when there's activity.",
  },
  search: {
    icon: SearchX,
    title: "Nothing matches yet",
    description:
      "Looks like your search came up empty. Refine your keywords and discover more!",
  },

  default: {
    icon: Ghost,
    title: "Nothing here yet",
    description: "Start by adding something to bring this space to life.",
  },
};

export function EmptyCard({
  variant,
}: {
  variant?:
    | "projects-self"
    | "projects-collaborations"
    | "comments"
    | "issues"
    | "collaborators"
    | "trash"
    | "issue-histories"
    | "notifications"
    | "search"
    | "default";
}) {
  const {
    icon: Icon,
    title,
    description,
  } = emptyContentMap[variant ?? "default"];

  return (
    <Empty>
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <Icon size={80} className="" />
        </EmptyMedia>
        <EmptyTitle>{title}</EmptyTitle>
        <EmptyDescription>{description}</EmptyDescription>
      </EmptyHeader>
    </Empty>
  );
}

type ProjectCardProps =
  | {
      cardType: "collaboration";
      name: string;
      projectId: number;
      projectOwner: string;
    }
  | {
      cardType: "self";
      name: string;
      projectId: number;
    }
  | {
      cardType: "restore";
      name: string;
      onClick: () => void;
    };

export function ProjectCard(props: ProjectCardProps) {
  switch (props.cardType) {
    case "collaboration":
      return (
        <Link
          prefetch={true}
          href={`/projects/${props.projectId}`}
          className="hover:scale-105 duration-300 h-36"
        >
          <Card className="p-4 h-full justify-between">
            <span className="line-clamp-2 break-words">{props.name}</span>
            <div className="flex items-center gap-2">
              <Avatar className="size-6">
                <AvatarFallback className="bg-black text-white text-xs">
                  {getAvatarFallback(props.projectOwner)}
                </AvatarFallback>
              </Avatar>
              <p className="text-sm text-gray-500">{props.projectOwner}</p>
            </div>
          </Card>
        </Link>
      );
    case "restore":
      return (
        <div
          className="cursor-pointer h-36 hover:scale-105 duration-300"
          onClick={props.onClick}
        >
          <Card className="p-4 space-y-2 h-full block">
            <FolderClosed />
            <span className="line-clamp-2 break-words">{props.name}</span>
          </Card>
        </div>
      );

    default:
      return (
        <Link
          prefetch={true}
          href={`/projects/${props.projectId}`}
          className="hover:scale-105 duration-300 h-36"
        >
          <Card className="p-4 space-y-2 h-full block">
            <FolderClosed />
            <span className="line-clamp-2 break-words">{props.name}</span>
          </Card>
        </Link>
      );
  }
}

export function IssueCard({ issue }: { issue: IssueOutput }) {
  return (
    <Link href={`/issues/${issue.id}`}>
      <Card className="p-4 space-y-5 justify-between gap-4">
        <div className="grid grid-cols-1 sm:grid-cols-5 gap-4">
          <div className="sm:col-span-1">
            <div className="flex sm:flex-col gap-2.5">
              <span
                className={`px-4 sm:px-2 py-1 text-xs font-bold rounded-md text-center ${getIssueStatusColor(
                  issue.status
                )}`}
              >
                {issue.status?.toUpperCase()}
              </span>

              <span
                className={`px-4 sm:px-2 py-1 text-xs font-bold rounded-md text-center ${getIssuePriorityColor(
                  issue.priority
                )}`}
              >
                {issue.priority?.toUpperCase()}
              </span>
            </div>
          </div>
          <div className="sm:col-span-4 space-y-2">
            <h2 className="font-semibold text-xl break-words line-clamp-3">
              {issue.title}
            </h2>
            <p className="text-gray-700 break-words text-sm line-clamp-3">
              {issue.description}
            </p>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2.5">
          <div className="flex items-center gap-2">
            <Avatar className="size-6">
              <AvatarFallback className="bg-black text-white text-xs">
                {getAvatarFallback(issue.user_name ?? "")}
              </AvatarFallback>
            </Avatar>
            <p className="text-xs sm:text-sm text-gray-500">
              {issue.user_name}
            </p>
          </div>
          <div className="flex justify-end items-center gap-2">
            <Calendar1 size={20} />
            <span className="text-xs sm:text-sm text-gray-500">
              {formatDate(issue.created_at ?? "")}
            </span>
          </div>
        </div>
      </Card>
    </Link>
  );
}

export function CommentCard({
  comment,
  currentUserId,
  onDelete,
}: {
  comment: CommentOutput;
  currentUserId?: number;
  onDelete: () => void;
}) {
  return (
    <div className="flex gap-3 mb-4">
      <div className="py-4">
        <Avatar className="size-8 shrink-0">
          <AvatarFallback className="bg-black text-white text-base">
            {getAvatarFallback(comment.user_name ?? "")}
          </AvatarFallback>
        </Avatar>
      </div>
      <Card className="p-4 w-full">
        <div className="grid grid-cols-1 gap-4">
          <div className="space-x-1.5 border-b-2 pb-2 flex">
            <span className="text-sm font-semibold overflow-ellipsis break-all">
              {comment.user_name}
            </span>
            <span className="text-sm overflow-ellipsis break-all text-gray-500">
              {formatDate(comment.created_at ?? "", true)}
            </span>
          </div>
          <p className="text-sm mb-4 break-words">{comment.content}</p>
          {currentUserId && comment.user_id === currentUserId && (
            <div className="flex justify-end">
              <Button
                variant={"link"}
                className="text-red-500"
                onClick={onDelete}
              >
                Delete
              </Button>
            </div>
          )}
        </div>
      </Card>
    </div>
  );
}

export function CollaboratorCard({
  collaborator,
  children,
}: {
  collaborator: CollaboratorOutput;
  children?: React.ReactNode;
}) {
  return (
    <Item variant="outline" className="mb-4">
      <ItemMedia className="p-3 rounded-full size-10">
        <Avatar className="size-10">
          <AvatarFallback className="bg-black text-white text-xl">
            {getAvatarFallback(collaborator.name)}
          </AvatarFallback>
        </Avatar>
      </ItemMedia>
      <ItemContent className="">
        <ItemTitle>{collaborator.name}</ItemTitle>
        <ItemDescription>{collaborator.email}</ItemDescription>
      </ItemContent>
      {children}
    </Item>
  );
}
