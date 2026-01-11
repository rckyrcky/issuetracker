import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "../ui/pagination";

function getPagesPagination(
  totalPages: number,
  page: number
): { pages: (number | string)[]; jumpSize: number } {
  const maxVisible = 8;
  const jumpSize = 3;
  const pages: (number | string)[] = [];

  if (totalPages <= maxVisible) {
    return {
      pages: Array.from({ length: totalPages }, (_, i) => i + 1),
      jumpSize: 0,
    };
  }

  const sideCount = 2;
  let left = page - sideCount;
  let right = page + sideCount;

  if (left < 2) {
    left = 2;
    right = left + sideCount * 2;
  }
  if (right > totalPages - 1) {
    right = totalPages - 1;
    left = right - sideCount * 2;
    if (left < 2) left = 2;
  }

  pages.push(1);

  if (left > 2) {
    pages.push("ellipsis-left");
  }

  for (let i = left; i <= right; i++) {
    pages.push(i);
  }

  if (right < totalPages - 1) {
    pages.push("ellipsis-right");
  }

  pages.push(totalPages);

  while (pages.length > maxVisible) {
    if (typeof pages[2] === "number") {
      pages.splice(2, 1);
    } else {
      pages.splice(pages.length - 3, 1);
    }
  }

  return { pages, jumpSize };
}

export function PaginationBar({
  totalPages,
  hasMorePage,
  page,
  onPreviousPage,
  onLeftEllipsis,
  onRightEllipsis,
  onPageChange,
  onNextPage,
}: {
  totalPages: number;
  hasMorePage: boolean;
  page: number;
  onPreviousPage: () => void;
  onLeftEllipsis: () => void;
  onRightEllipsis: () => void;
  onPageChange: (page: number) => void;
  onNextPage: () => void;
}) {
  const pagesPagination = getPagesPagination(totalPages, page);

  return (
    <Pagination>
      <PaginationContent className="flex-wrap">
        <PaginationItem>
          <PaginationPrevious
            variant={"ghost"}
            disabled={page === 1}
            onClick={onPreviousPage}
          />
        </PaginationItem>

        {pagesPagination.pages.map((p) => (
          <PaginationItem key={p}>
            {typeof p === "string" ? (
              <PaginationEllipsis
                className="cursor-pointer hover:bg-accent rounded-md"
                onClick={() => {
                  if (p === "ellipsis-left") {
                    onLeftEllipsis();
                  } else if (p === "ellipsis-right") {
                    onRightEllipsis();
                  }
                }}
              ></PaginationEllipsis>
            ) : (
              <PaginationLink
                variant={"ghost"}
                isActive={page === p}
                onClick={() => onPageChange(p)}
              >
                {p}
              </PaginationLink>
            )}
          </PaginationItem>
        ))}
        <PaginationItem>
          <PaginationNext
            variant={"ghost"}
            disabled={!hasMorePage}
            onClick={onNextPage}
          />
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  );
}
