import { createFileRoute } from "@tanstack/react-router";
import { MarketingPage, pageHead } from "@/components/MarketingPage";
import { getPage } from "@/lib/site-pages";

const page = getPage("bots");

export const Route = createFileRoute("/bots")({
  head: () => pageHead(page),
  component: () => <MarketingPage page={page} />,
});
