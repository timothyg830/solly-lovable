import { createFileRoute } from "@tanstack/react-router";
import { MarketingPage, pageHead } from "@/components/MarketingPage";
import { getPage } from "@/lib/site-pages";

const page = getPage("status");

export const Route = createFileRoute("/status")({
  head: () => pageHead(page),
  component: () => <MarketingPage page={page} />,
});
