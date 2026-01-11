"use client";

import { SearchResult } from "./projects";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
import { CircleX, SearchIcon } from "lucide-react";
import { useEffect, useState } from "react";
import { TabsMenu } from "./server-component";

export default function HomeContent() {
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  useEffect(() => {
    const handler = setTimeout(() => setDebouncedSearch(search), 500);
    return () => clearTimeout(handler);
  }, [search]);

  return (
    <>
      <InputGroup className="">
        <InputGroupInput
          type="text"
          value={search}
          maxLength={20}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search project..."
        />
        <InputGroupAddon>
          <SearchIcon />
        </InputGroupAddon>
        {debouncedSearch && (
          <InputGroupAddon align={"inline-end"}>
            <CircleX className="cursor-pointer" onClick={() => setSearch("")} />
          </InputGroupAddon>
        )}
      </InputGroup>
      {debouncedSearch === "" ? (
        <TabsMenu />
      ) : (
        <SearchResult search={debouncedSearch} />
      )}
    </>
  );
}
