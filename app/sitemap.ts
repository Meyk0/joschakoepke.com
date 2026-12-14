import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: "https://joschakoepke.com",
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 1,
    },
    {
      url: "https://www.joschakoepke.com/conversational-ads",
      changeFrequency: "monthly",
      priority: 0.8,
    },
  ];
}
