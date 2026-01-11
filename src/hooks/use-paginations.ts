import { useCallback, useState } from "react";

export function usePagination(initialTotalPages: number, jumpSize: number = 3) {
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(initialTotalPages);

  const onPreviousPage = useCallback(
    () => setCurrentPage((page) => page - 1),
    []
  );

  const onLeftEllipsis = useCallback(
    () => setCurrentPage((prev) => Math.max(1, prev - jumpSize)),
    [jumpSize]
  );

  const onRightEllipsis = useCallback(
    () => setCurrentPage((prev) => Math.min(totalPages, prev + jumpSize)),
    [jumpSize, totalPages]
  );

  const onPageChange = useCallback((p: number) => {
    setCurrentPage(p);
  }, []);

  const onNextPage = useCallback(() => setCurrentPage((page) => page + 1), []);

  return {
    currentPage,
    setCurrentPage,
    setTotalPages,
    onPreviousPage,
    onLeftEllipsis,
    onRightEllipsis,
    onPageChange,
    onNextPage,
  };
}
