import { createFileRoute } from "@tanstack/react-router";
import { MarketingPage, pageHead } from "@/components/MarketingPage";
import { getPage } from "@/lib/site-pages";

const page = getPage("terms");

export const Route = createFileRoute("/terms")({
  head: () => pageHead(page),
  component: () => <MarketingPage page={page} />,
});
