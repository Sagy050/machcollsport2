import { createFileRoute } from "@tanstack/react-router";

// Serves the original index page as-is (see src/server/sportsday/html/index.html).
export const Route = createFileRoute("/")({
  head: () => ({ meta: [
    { title: "Machabeng College | Sports Day Results" },
    { name: "description", content: "House standings, event results and athlete awards from Machabeng College Sports Day." },
    { property: "og:title", content: "Machabeng College Sports Day Results" },
    { property: "og:description", content: "House standings, event results and athlete awards from Machabeng College." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  server: {
    handlers: {
      GET: async () => {
        const { page } = await import("@/server/sportsday/pages");
        return page("index");
      },
    },
  },
});
