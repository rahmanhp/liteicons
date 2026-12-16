import { IconBrowser } from "@/components/icons/icon-browser";
import { en as copy } from "@/content/en";
import { ICONS } from "@/lib/icons";
import { pageSocial } from "@/lib/seo";

export const metadata = pageSocial(copy.browser.title(ICONS.length), copy.browser.lead, "/icons");

export default function IconsPage() {
  return <IconBrowser />;
}
