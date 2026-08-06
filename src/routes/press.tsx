import { createFileRoute } from "@tanstack/react-router";
import { MarketingPage, pageHead } from "@/components/MarketingPage";
import { getPage } from "@/lib/site-pages";

const page = getPage("press");

export const Route = createFileRoute("/press")({
  head: () => pageHead(page),
  component: () => <MarketingPage page={page} />,
});
