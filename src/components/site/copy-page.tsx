"use client";

import { CopyStrokeIcon } from "@liteds/icons-react";
import { Button } from "@liteds/react/button";
import { useToast } from "@/components/toast";
import { en as copy } from "@/content/en";

/** "Copy page" under a docs page's lead: the page as Markdown, ready to paste into notes or an AI chat. */
export function CopyPage({ markdown }: { markdown: string }) {
  const toast = useToast();
  return (
    <Button
      variant="secondary"
      size="sm"
      onClick={() =>
        navigator.clipboard.writeText(markdown).then(
          () => toast.show(copy.docs.copyPage.done),
          () => toast.show(copy.detail.clipboardFailed, "danger"),
        )
      }
    >
      <CopyStrokeIcon aria-hidden="true" />
      {copy.docs.copyPage.label}
    </Button>
  );
}
