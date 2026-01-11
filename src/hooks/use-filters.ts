import { useState } from "react";

export function useFilter<T = unknown>() {
  const [temporaryFilter, setTemporaryFilter] = useState<T>();
  const [filter, setFilter] = useState<T>();
  const [isFilterPopoverOpen, setIsFilterPopoverOpen] = useState(false);

  return {
    temporaryFilter,
    setTemporaryFilter,
    filter,
    setFilter,
    isFilterPopoverOpen,
    setIsFilterPopoverOpen,
  };
}
