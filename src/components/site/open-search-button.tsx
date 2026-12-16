"use client";

import { MagnifyingIcon } from "@liteds/icons-react";
import { Button } from "@liteds/react/button";
import { openSearch } from "./site-search";

/** A button that opens the site search dialog (the 404 page). */
export function OpenSearchButton({ label }: { label: string }) {
  return (
    <Button variant="secondary" size="lg" onClick={openSearch}>
      <MagnifyingIcon aria-hidden="true" />
      {label}
    </Button>
  );
}
