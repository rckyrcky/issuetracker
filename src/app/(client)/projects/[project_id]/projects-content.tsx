"use client";

import { ErrorCard } from "@/components/mods/cards/card-clients";
import { EmptyCard, IssueCard } from "@/components/mods/cards/card-server";
import FilterBar, { FilterConfig } from "@/components/mods/filter-bar";
import { PaginationBar } from "@/components/mods/pagination-mods";
import { ListIssueSkeleton } from "@/components/mods/skeleton-mods";
import { useIssuesContext } from "@/context/issues-context";
import {
  IssuePriorityType,
  IssueStatusType,
} from "@/lib/definitions/types/issuesType";

const statuses: IssueStatusType[] = ["open", "closed", "in progress"];
const priorities: IssuePriorityType[] = ["low", "medium", "high"];
const filters: FilterConfig[] = [
  {
    title: "Filter by status",
    query: "status",
    options: statuses,
    filterBadgeLabel: "status",
  },
  {
    title: "Filter by priority",
    query: "priority",
    options: priorities,
    filterBadgeLabel: "priority",
  },
];

export function Issues() {
  const { query } = useIssuesContext();
  const { isPending, isError, error, data } = query;

  if (isPending) {
    return <ListIssueSkeleton></ListIssueSkeleton>;
  }

  if (isError) {
    return <ErrorCard message={error.message}></ErrorCard>;
  }

  return (
    <div className="grid grid-cols-1 gap-4">
      <h2 className="text-lg font-semibold">Issues</h2>
      <IssuesPagination></IssuesPagination>
      <IssuesFilter></IssuesFilter>
      <div className="mt-2 grid grid-cols-1 gap-6">
        {data?.data.length === 0 ? (
          <EmptyCard variant="issues"></EmptyCard>
        ) : (
          data?.data.map((i) => <IssueCard key={i.id} issue={i}></IssueCard>)
        )}
      </div>
      <IssuesPagination></IssuesPagination>
    </div>
  );
}

function IssuesPagination() {
  const { pagination, query } = useIssuesContext();
  const { data } = query;

  return (
    <PaginationBar
      totalPages={data!.pagination.totalPages}
      hasMorePage={data!.pagination.hasMorePage}
      page={pagination.currentPage}
      onPreviousPage={pagination.onPreviousPage}
      onLeftEllipsis={pagination.onLeftEllipsis}
      onRightEllipsis={pagination.onRightEllipsis}
      onPageChange={pagination.onPageChange}
      onNextPage={pagination.onNextPage}
    ></PaginationBar>
  );
}

function IssuesFilter() {
  const { filters: f, pagination } = useIssuesContext();
  const {
    filter,
    isFilterPopoverOpen,
    setFilter,
    setIsFilterPopoverOpen,
    setTemporaryFilter,
    temporaryFilter,
  } = f;

  return (
    <FilterBar
      temporaryFilter={temporaryFilter}
      setTemporaryFilter={setTemporaryFilter}
      filter={filter}
      setFilter={setFilter}
      isFilterPopoverOpen={isFilterPopoverOpen}
      setIsFilterPopoverOpen={setIsFilterPopoverOpen}
      setCurrentPage={pagination.setCurrentPage}
      filters={filters}
    ></FilterBar>
  );
}
