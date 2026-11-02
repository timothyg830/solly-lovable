import { createFileRoute } from "@tanstack/react-router";
import { MarketingPage, pageHead } from "@/components/MarketingPage";
import { getPage } from "@/lib/site-pages";

export const page = getPage("privacy");

export const Route = createFileRoute("/privacy")({
  head: () => pageHead(page),
  component: () => <MarketingPage page={page} />,
});
