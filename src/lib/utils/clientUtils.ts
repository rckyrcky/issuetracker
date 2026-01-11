import { Poppins } from "next/font/google";
import { toast } from "sonner";
import { NotificationEntityTypeInput } from "../definitions/types/notificationsType";
import {
  CustomResponse,
  ErrorResponse,
  SuccessResponse,
} from "../definitions/types/responsesType";

const poppins = Poppins({
  weight: ["100", "200", "300", "400", "500", "600", "700", "800", "900"],
  subsets: ["latin"],
});

/**
 * Gets color for issue status
 * @param status
 * @returns
 */
export function getIssueStatusColor(status: string) {
  switch (status) {
    case "open":
      return "bg-green-700 text-white";
    case "in progress":
      return "bg-yellow-300 text-black";
    default:
      return "bg-gray-400 text-white";
  }
}

/**
 * Gets color for issue priority
 * @param priority
 * @returns
 */
export function getIssuePriorityColor(priority: string) {
  switch (priority) {
    case "high":
      return "bg-red-100 text-red-700";
    case "medium":
      return "bg-yellow-100 text-yellow-700";
    default:
      return "bg-green-100 text-green-700";
  }
}

/**
 * Custom fetch wrapper
 * @param fetchOption
 * @returns
 */
export async function customFetch<TData = unknown>({
  url,
  method = "get",
  values,
  otherOption,
}: {
  url: string;
  method: "get" | "post" | "patch" | "delete";
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  values?: any;
  otherOption?: RequestInit;
}): Promise<{ response: Response; result: CustomResponse<TData> }> {
  const response = await fetch(url, {
    method: method.toUpperCase(),
    headers: {
      "Content-Type": "application/json",
    },
    body: values ? JSON.stringify(values) : undefined,
    ...otherOption,
  });

  let json;

  try {
    json = await response.json();
  } catch (_) {
    json = {};
  }

  let result;

  if (response.ok) {
    result = { ...json, status: "success" } as SuccessResponse<TData>;
  } else {
    result = { ...json, status: "error" } as ErrorResponse;
  }

  return { response, result } as const;
}

/**
 * Calls the error toast
 * @param message
 */
export function errorToast(message: string) {
  toast.error(message, {
    classNames: {
      toast: "!bg-red-100",
      title: `${poppins.className} !text-sm !sm:text-base !text-red-500 !font-semibold`,
      icon: "!text-red-500",
    },
  });
}

/**
 * Calls the success toast
 * @param message
 */
export function successToast(message: string) {
  toast.success(message, {
    classNames: {
      toast: "!bg-green-100",
      title: `${poppins.className} !text-sm !sm:text-base !text-green-500 !font-semibold`,
      icon: "!text-green-500",
    },
  });
}

/**
 * Capitalizes words
 * @param word
 * @returns
 */
export function capitalize(word: string) {
  return word.split("")[0].toUpperCase() + word.split("").slice(1).join("");
}

/**
 * Gets avatar fallback
 * @param word
 * @returns
 */
export function getAvatarFallback(word: string) {
  return word
    .split(" ")
    .map((w) => w[0].toUpperCase())
    .join("");
}

/**
 * Formats date
 * @param isoString
 * @param withTime
 * @returns
 */
export function formatDate(isoString: string, withTime = false) {
  const date = new Date(isoString);

  const options: Intl.DateTimeFormatOptions = {
    day: "numeric",
    month: "short",
    year: "numeric",
  };

  if (withTime) {
    options.hour = "2-digit";
    options.minute = "2-digit";
  }

  return date.toLocaleString("en-US", options);
}

/**
 * Redirects notification link
 * @param entityType
 * @param entityId
 * @returns
 */
export function redirectNotificationLink(
  entityType: NotificationEntityTypeInput,
  entityId: number
) {
  switch (entityType) {
    case "issue":
      return `/issues/${entityId}`;
    case "project":
      return `/projects/${entityId}`;
    default:
      return "/notfound";
  }
}
