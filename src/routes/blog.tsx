import { createFileRoute } from "@tanstack/react-router";
import { MarketingPage, pageHead } from "@/components/MarketingPage";
import { getPage } from "@/lib/site-pages";

export const page = getPage("blog");

export const Route = createFileRoute("/blog")({
  head: () => pageHead(page),
  component: () => <MarketingPage page={page} />,
});
