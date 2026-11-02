import { createFileRoute } from "@tanstack/react-router";
import { MarketingPage, pageHead } from "@/components/MarketingPage";
import { getPage } from "@/lib/site-pages";

export const page = getPage("features");

export const Route = createFileRoute("/features")({
  head: () => pageHead(page),
  component: () => <MarketingPage page={page} />,
});
