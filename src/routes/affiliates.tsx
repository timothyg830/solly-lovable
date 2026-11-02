import { createFileRoute } from "@tanstack/react-router";
import { MarketingPage, pageHead } from "@/components/MarketingPage";
import { getPage } from "@/lib/site-pages";

export const page = getPage("affiliates");

export const Route = createFileRoute("/affiliates")({
  head: () => pageHead(page),
  component: () => <MarketingPage page={page} />,
});
