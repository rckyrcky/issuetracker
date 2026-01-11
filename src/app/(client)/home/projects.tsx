"use client";

import { ErrorCard } from "@/components/mods/cards/card-clients";
import { ListProjectSkeleton } from "@/components/mods/skeleton-mods";
import {
  useCollaborationProjectQuery,
  useProjectQuery,
} from "@/hooks/use-projects";
import { ListWrapper } from "./server-component";
import { EmptyCard, ProjectCard } from "@/components/mods/cards/card-server";

export function ListProject() {
  const {
    isPending,
    isError,
    data,
    error,
    hasNextPage,
    isFetching,
    fetchNextPage,
    isFetchingNextPage,
  } = useProjectQuery();

  if (isPending) {
    return <ListProjectSkeleton />;
  }

  if (isError) {
    return <ErrorCard message={error.message} />;
  }

  if (data.pages[0].data.length === 0) {
    return <EmptyCard variant="projects-self"></EmptyCard>;
  }

  return (
    <ListWrapper
      hasNextPage={hasNextPage}
      isFetching={isFetching}
      isFetchingNextPage={isFetchingNextPage}
      fetchNextPage={fetchNextPage}
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {data.pages.map((d) =>
          d.data.map((p) => (
            <ProjectCard
              key={p.id}
              cardType="self"
              name={p.name}
              projectId={p.id}
            />
          ))
        )}
      </div>
    </ListWrapper>
  );
}

export function ListCollaborationProjects() {
  const {
    isPending,
    isError,
    data,
    error,
    hasNextPage,
    isFetching,
    fetchNextPage,
    isFetchingNextPage,
  } = useCollaborationProjectQuery();

  if (isPending) {
    return <ListProjectSkeleton />;
  }

  if (isError) {
    return <ErrorCard message={error.message} />;
  }

  if (data.pages[0].data.length === 0) {
    return <EmptyCard variant="projects-collaborations"></EmptyCard>;
  }

  return (
    <ListWrapper
      fetchNextPage={fetchNextPage}
      hasNextPage={hasNextPage}
      isFetching={isFetching}
      isFetchingNextPage={isFetchingNextPage}
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {data.pages.map((d) =>
          d.data.map((p) => (
            <ProjectCard
              key={p.id}
              cardType="collaboration"
              name={p.name}
              projectId={p.id}
              projectOwner={p.project_owner}
            />
          ))
        )}
      </div>
    </ListWrapper>
  );
}

export function SearchResult({ search }: { search?: string }) {
  const {
    isPending,
    isError,
    data,
    error,
    hasNextPage,
    isFetching,
    fetchNextPage,
    isFetchingNextPage,
  } = useProjectQuery(search);

  if (isPending) {
    return <ListProjectSkeleton></ListProjectSkeleton>;
  }

  if (isError) {
    return <ErrorCard message={error.message}></ErrorCard>;
  }

  if (data.pages[0].data.length === 0) {
    return <EmptyCard variant="search"></EmptyCard>;
  }

  return (
    <ListWrapper
      fetchNextPage={fetchNextPage}
      hasNextPage={hasNextPage}
      isFetching={isFetching}
      isFetchingNextPage={isFetchingNextPage}
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {data.pages.map((d) =>
          d.data.map((p) => (
            <ProjectCard
              key={p.id}
              cardType="self"
              name={p.name}
              projectId={p.id}
            ></ProjectCard>
          ))
        )}
      </div>
    </ListWrapper>
  );
}
