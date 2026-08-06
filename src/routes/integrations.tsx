import { createFileRoute } from "@tanstack/react-router";
import { MarketingPage, pageHead } from "@/components/MarketingPage";
import { getPage } from "@/lib/site-pages";

const page = getPage("integrations");

export const Route = createFileRoute("/integrations")({
  head: () => pageHead(page),
  component: () => <MarketingPage page={page} />,
});
