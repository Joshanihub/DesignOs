import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { rateLimit, getClientIp } from '@/lib/security';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const query = searchParams.get('q');
    const userId = request.headers.get('x-user-id'); // Assuming middleware sets this

    if (!query) {
      return NextResponse.json({ results: [] });
    }

    const clientIp = getClientIp(request);
    await rateLimit(`search:${clientIp}`, 'API_DEFAULT');

    // 1. Search User Projects
    const projects = userId ? await prisma.project.findMany({
      where: {
        userId,
        OR: [
          { name: { contains: query, mode: 'insensitive' } },
          { description: { contains: query, mode: 'insensitive' } },
        ],
      },
      take: 5,
      select: {
        id: true,
        name: true,
        slug: true,
        thumbnail: true,
        updatedAt: true,
      }
    }) : [];

    // 2. Search Gallery Designs
    const designs = await prisma.galleryDesign.findMany({
      where: {
        OR: [
          { title: { contains: query, mode: 'insensitive' } },
          { description: { contains: query, mode: 'insensitive' } },
        ],
      },
      take: 5,
      select: {
        id: true,
        title: true,
        thumbnail: true,
        likes: true,
        project: {
          select: { slug: true }
        }
      }
    });

    // 3. Search Components / Templates
    const components = await prisma.component.findMany({
      where: {
        OR: [
          { name: { contains: query, mode: 'insensitive' } },
          { description: { contains: query, mode: 'insensitive' } },
          { tags: { has: query } },
        ],
      },
      take: 5,
    });

    return NextResponse.json({
      results: {
        projects: projects.map((p: any) => ({ ...p, type: 'project' })),
        designs: designs.map((d: any) => ({ ...d, type: 'design' })),
        components: components.map((c: any) => ({ ...c, type: 'template' })),
      }
    });
  } catch (error) {
    console.error('Search API error:', error);
    return NextResponse.json({ error: 'Search failed' }, { status: 500 });
  }
}
