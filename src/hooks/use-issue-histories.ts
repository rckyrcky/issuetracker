import { IssueHistoriesCursorOutput } from "@/lib/definitions/types/issueHistoriesType";
import { customFetch } from "@/lib/utils/clientUtils";
import { useInfiniteQuery } from "@tanstack/react-query";
import { issuesQueryKey } from "./use-issues";

export function useIssueHistories(issueId: number) {
  return useInfiniteQuery({
    queryKey: issuesQueryKey.histories(issueId),
    queryFn: async ({ pageParam }) => {
      let url = `/api/projects/issues/${issueId}/history`;

      if (pageParam !== undefined) {
        url += `?cursor=${pageParam}`;
      }

      const { result } = await customFetch<IssueHistoriesCursorOutput>({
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
    staleTime: 1000 * 60 * 1,
    gcTime: 1000 * 60 * 2,
    refetchOnWindowFocus: false,
    retry: 1,
  });
}
