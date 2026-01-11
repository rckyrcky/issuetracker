import { NotificationCursorOutput } from "@/lib/definitions/types/notificationsType";
import { customFetch } from "@/lib/utils/clientUtils";
import {
  InfiniteData,
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

export const notificationsQueryKey = {
  index: ["notifications"],
  unread: ["notifications", "unread"],
};

export function useNotificationQuery() {
  return useInfiniteQuery({
    queryKey: notificationsQueryKey.index,
    queryFn: async ({ pageParam }) => {
      let url = `/api/notifications`;

      if (pageParam !== undefined) {
        url += `?cursor=${pageParam}`;
      }

      const { result } = await customFetch<NotificationCursorOutput>({
        url: url,
        method: "get",
      });

      if (result.status !== "success") {
        throw new Error(result.message);
      }

      return result.data;
    },
    initialPageParam: undefined as number | undefined,
    getNextPageParam: (lastPage) => lastPage?.pagination.nextCursor,
    staleTime: 1000 * 60 * 0.5,
    gcTime: 1000 * 60 * 1,
    refetchOnWindowFocus: false,
    refetchInterval: 30 * 1000,
  });
}

export function useUnreadNotificationQuery() {
  return useQuery({
    queryKey: notificationsQueryKey.unread,
    queryFn: async () => {
      const url = `/api/notifications/unread`;

      const { result } = await customFetch<{ unread: number }>({
        url: url,
        method: "get",
      });

      if (result.status !== "success") {
        throw new Error(result.message);
      }

      return result.data;
    },
    staleTime: 1000 * 60 * 0.5,
    gcTime: 1000 * 60 * 1,
    refetchOnWindowFocus: false,
    refetchInterval: 30 * 1000,
  });
}

export function useEditNotificationMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      notificationId,
    }: {
      notificationId: number;
      page: number;
      indexInPage: number;
    }) => {
      const { result } = await customFetch({
        url: `/api/notifications/${notificationId}`,
        method: "patch",
      });

      if (result.status !== "success") {
        throw new Error(result.message);
      }
      return result;
    },
    onMutate: async ({ page, indexInPage }) => {
      await queryClient.cancelQueries({
        queryKey: notificationsQueryKey.index,
      });

      const previousNotifications = queryClient.getQueryData(
        notificationsQueryKey.index
      );

      queryClient.setQueryData(
        notificationsQueryKey.index,
        (
          oldData: InfiniteData<NotificationCursorOutput | undefined, unknown>
        ) => {
          if (!oldData?.pages?.[page]?.data?.[indexInPage]) return oldData;

          const newData = [...oldData.pages[page].data];
          newData[indexInPage] = {
            ...oldData.pages[page].data[indexInPage],
            is_read: true,
          };

          const newPages = [...oldData.pages];
          newPages[page] = { ...oldData.pages[page], data: newData };

          return {
            ...oldData,
            pages: newPages,
          };
        }
      );

      return { previousNotifications };
    },
    onError: (_, __, context) => {
      if (context?.previousNotifications) {
        queryClient.setQueryData(
          notificationsQueryKey.index,
          context.previousNotifications
        );
      }
    },
    onSettled: async () => {
      await queryClient.invalidateQueries({
        queryKey: notificationsQueryKey.unread,
      });
    },
  });
}
