import { createFileRoute } from "@tanstack/react-router";
import { MarketingPage, pageHead } from "@/components/MarketingPage";
import { getPage } from "@/lib/site-pages";

export const page = getPage("fundraising");

export const Route = createFileRoute("/fundraising")({
  head: () => pageHead(page),
  component: () => <MarketingPage page={page} />,
});
