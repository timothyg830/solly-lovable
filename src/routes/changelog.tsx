import { createFileRoute } from "@tanstack/react-router";
import { MarketingPage, pageHead } from "@/components/MarketingPage";
import { getPage } from "@/lib/site-pages";

const page = getPage("changelog");

export const Route = createFileRoute("/changelog")({
  head: () => pageHead(page),
  component: () => <MarketingPage page={page} />,
});
