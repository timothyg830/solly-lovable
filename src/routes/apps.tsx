import { createFileRoute } from "@tanstack/react-router";
import { MarketingPage, pageHead } from "@/components/MarketingPage";
import { getPage } from "@/lib/site-pages";

export const page = getPage("apps");

export const Route = createFileRoute("/apps")({
  head: () => pageHead(page),
  component: () => <MarketingPage page={page} />,
});
