import { createFileRoute } from "@tanstack/react-router";
import { MarketingPage, pageHead } from "@/components/MarketingPage";
import { getPage } from "@/lib/site-pages";

export const page = getPage("security");

export const Route = createFileRoute("/security")({
  head: () => pageHead(page),
  component: () => <MarketingPage page={page} />,
});
