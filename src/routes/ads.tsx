import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/ads")({
  head: () => ({ meta: [
    { title: "Student Club Ads | Machabeng College" },
    { name: "description", content: "Browse student club sales and offers from the Machabeng College community." },
    { property: "og:title", content: "Machabeng College Student Club Ads" },
    { property: "og:description", content: "Student club sales and offers from the Machabeng College community." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  server: {
    handlers: {
      GET: async () => {
        const { page } = await import("@/server/sportsday/pages");
        return page("ads");
      },
    },
  },
});
