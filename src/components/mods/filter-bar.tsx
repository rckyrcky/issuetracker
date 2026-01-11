import { SlidersHorizontal, Check, CircleX } from "lucide-react";
import { Button } from "../ui/button";
import { ItemMedia, ItemContent, ItemTitle, Item } from "../ui/item";
import { Popover, PopoverContent, PopoverTrigger } from "../ui/popover";
import { Dispatch, SetStateAction } from "react";
import { capitalize } from "@/lib/utils/clientUtils";

export type FilterConfig = {
  title: string;
  query: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  options: any[];
  filterBadgeLabel: string;
};

type Filter = Record<string, string | undefined> | undefined;

export default function FilterBar({
  triggerTitle = "Filter",
  temporaryFilter,
  setTemporaryFilter,
  filter,
  setFilter,
  isFilterPopoverOpen,
  setIsFilterPopoverOpen,
  setCurrentPage,
  filters,
}: {
  triggerTitle?: string;
  temporaryFilter: Filter;
  setTemporaryFilter: Dispatch<SetStateAction<Filter>>;
  filter: Filter;
  setFilter: Dispatch<SetStateAction<Filter>>;
  isFilterPopoverOpen: boolean;
  setIsFilterPopoverOpen: (value: boolean) => void;
  setCurrentPage: (value: number) => void;
  filters: FilterConfig[];
}) {
  return (
    <div className="flex flex-wrap gap-4 items-center">
      <Popover
        open={isFilterPopoverOpen}
        onOpenChange={(open) => {
          setIsFilterPopoverOpen(open);
          if (open) {
            setTemporaryFilter(filter);
          }
        }}
      >
        <PopoverTrigger asChild>
          <Button variant="outline" size="sm" type="button">
            <SlidersHorizontal /> {triggerTitle}
          </Button>
        </PopoverTrigger>

        <PopoverContent className="">
          <div className="flex justify-between gap-4 mb-5">
            {filters.map((f) => (
              <div key={f.query} className="w-full">
                <p className="font-medium mb-2 text-sm">{f.title}</p>
                {f.options.map((e, i) => (
                  <FilterButton
                    key={i}
                    isSelected={temporaryFilter?.[f.query] === e}
                    onFilter={() =>
                      setTemporaryFilter((filter) => ({
                        ...filter,
                        [f.query]: e,
                      }))
                    }
                    filterTitle={e}
                  ></FilterButton>
                ))}
              </div>
            ))}
          </div>
          <Button
            onClick={() => {
              setFilter(temporaryFilter);
              setCurrentPage(1);
              setIsFilterPopoverOpen(false);
            }}
            className="text-sm w-full"
            type="button"
            variant={"default"}
            size="sm"
          >
            Apply filter
          </Button>
        </PopoverContent>
      </Popover>

      <div className="flex flex-wrap gap-3">
        {filters.map(
          (e) =>
            filter &&
            filter[e.query] && (
              <FilterBadge
                key={e.query}
                label={`${capitalize(e.filterBadgeLabel)}: ${filter[e.query]}`}
                onRemoveFilter={() => {
                  setFilter((filter) => ({ ...filter, [e.query]: undefined }));
                  setCurrentPage(1);
                }}
              ></FilterBadge>
            )
        )}
      </div>
    </div>
  );
}

function FilterBadge({
  label,
  onRemoveFilter,
}: {
  label: string;
  onRemoveFilter: () => void;
}) {
  return (
    <div
      className="bg-gray-100 flex items-center gap-1.5 px-3 py-1.5 rounded-full font-medium text-xs cursor-pointer"
      onClick={onRemoveFilter}
    >
      <span className="">{label}</span>
      <CircleX size={18} />
    </div>
  );
}

function FilterButton({
  filterTitle,
  onFilter,
  isSelected,
}: {
  filterTitle: string;
  onFilter: () => void;
  isSelected: boolean;
}) {
  return (
    <Item
      variant={isSelected ? `outline` : "default"}
      size="sm"
      className="p-2"
      asChild
    >
      <div className="hover:bg-gray-100 cursor-pointer" onClick={onFilter}>
        {isSelected && (
          <ItemMedia>
            <Check className="size-4" />
          </ItemMedia>
        )}
        <ItemContent>
          <ItemTitle className="font-normal text-sm">{filterTitle}</ItemTitle>
        </ItemContent>
      </div>
    </Item>
  );
}
