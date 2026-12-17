import { MetadataRoute } from 'next';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = 'https://realsocial.example.com';
  
  // In a real app, fetch dynamic routes from Prisma DB
  // e.g., const projects = await prisma.project.findMany();
  const mockProjects = ['skyline-heights-pune', 'eco-spaces-wakad'];
  
  const projectUrls = mockProjects.map((slug) => ({
    url: `${baseUrl}/projects/${slug}`,
    lastModified: new Date(),
    changeFrequency: 'daily' as const,
    priority: 0.8,
  }));

  return [
    {
      url: baseUrl,
      lastModified: new Date(),
      changeFrequency: 'hourly',
      priority: 1,
    },
    ...projectUrls
  ];
}
