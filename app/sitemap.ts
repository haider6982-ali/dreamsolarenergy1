import { MetadataRoute } from "next";
import { fetchProducts, fetchCategories } from "@/lib/data/products";
import { fetchProjects } from "@/lib/data/projects";
import { fetchBlogs } from "@/lib/data/blogs";

const BASE_URL = "https://www.dreamsolarenergy.co";

/**
 * Dynamic sitemap — Next.js reads this file and serves /sitemap.xml.
 * Automatically maps all static pages, product categories, products, real projects, and blog articles.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const lastModified = new Date();

  /** Static routes */
  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: BASE_URL,
      lastModified,
      changeFrequency: "weekly",
      priority: 1.0,
    },
    {
      url: `${BASE_URL}/about`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${BASE_URL}/services`,
      lastModified,
      changeFrequency: "weekly",
      priority: 0.95,
    },
    {
      url: `${BASE_URL}/products`,
      lastModified,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${BASE_URL}/projects`,
      lastModified,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${BASE_URL}/blog`,
      lastModified,
      changeFrequency: "weekly",
      priority: 0.85,
    },
    {
      url: `${BASE_URL}/calculator`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${BASE_URL}/contact`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.7,
    },
  ];

  const [categories, products, projects, blogs] = await Promise.all([
    fetchCategories(),
    fetchProducts(),
    fetchProjects(),
    fetchBlogs(),
  ]);

  /** Dynamic Category Routes */
  const categoryRoutes: MetadataRoute.Sitemap = categories.map((cat) => ({
    url: `${BASE_URL}/products/category/${cat.slug}`,
    lastModified,
    changeFrequency: "weekly",
    priority: 0.85,
  }));

  /** Dynamic Product Detail Routes */
  const productRoutes: MetadataRoute.Sitemap = products.map((prod) => ({
    url: `${BASE_URL}/products/${prod.slug}`,
    lastModified,
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  /** Dynamic Real Project Routes */
  const projectRoutes: MetadataRoute.Sitemap = projects.map((proj) => ({
    url: `${BASE_URL}/projects/${proj.slug}`,
    lastModified,
    changeFrequency: "monthly",
    priority: 0.85,
  }));

  /** Dynamic Blog Article Routes */
  const blogRoutes: MetadataRoute.Sitemap = blogs.map((art) => ({
    url: `${BASE_URL}/blog/${art.slug}`,
    lastModified,
    changeFrequency: "monthly",
    priority: 0.8,
  }));

  return [
    ...staticRoutes,
    ...categoryRoutes,
    ...productRoutes,
    ...projectRoutes,
    ...blogRoutes,
  ];
}
