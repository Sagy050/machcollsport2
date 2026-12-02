import { createFileRoute } from "@tanstack/react-router";

// Serves the original report page as-is (see src/server/sportsday/html/report.html).
export const Route = createFileRoute("/report")({
  head: () => ({ meta: [
    { title: "Results & Awards | Machabeng Sports Day" },
    { name: "description", content: "Printable house standings, event results and athlete awards for Machabeng College Sports Day." },
    { property: "og:title", content: "Machabeng Sports Day Results & Awards" },
    { property: "og:description", content: "The complete printable Sports Day results and awards from Machabeng College." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  server: {
    handlers: {
      GET: async () => {
        const { page } = await import("@/server/sportsday/pages");
        return page("report");
      },
    },
  },
});
