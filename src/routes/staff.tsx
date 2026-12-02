import { createFileRoute } from "@tanstack/react-router";

// Serves the original staff page as-is (see src/server/sportsday/html/staff.html).
export const Route = createFileRoute("/staff")({
  head: () => ({ meta: [
    { title: "Staff Workspace | Machabeng Sports Day" },
    { name: "description", content: "Manage athletes, events, officials and results for Machabeng College Sports Day." },
    { property: "og:title", content: "Machabeng Sports Day Staff Workspace" },
    { property: "og:description", content: "The staff workspace for preparing and recording Machabeng College Sports Day." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  server: {
    handlers: {
      GET: async () => {
        const { page } = await import("@/server/sportsday/pages");
        return page("staff");
      },
    },
  },
});
