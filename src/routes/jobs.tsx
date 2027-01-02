import { createFileRoute, redirect } from "@tanstack/react-router";

const jobsUrl = "https://teal-jar-431.notion.site/693e13d47caa432d849031704dd64aa2?v=835f8f0d80054a9fbf1846dffa53e387";

export const Route = createFileRoute("/jobs")({
  head: () => ({ meta: [
    { title: "Open jobs — DisMembership" },
    { name: "description", content: "Browse current DisMembership opportunities and application details on our Notion jobs board." },
    { property: "og:title", content: "Open jobs — DisMembership" },
    { property: "og:description", content: "Browse current DisMembership opportunities and application details on our Notion jobs board." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  beforeLoad: () => { throw redirect({ href: jobsUrl }); },
});
