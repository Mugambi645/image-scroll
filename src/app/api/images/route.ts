import { NextRequest, NextResponse } from "next/server";
import type { GalleryImage } from "@/types/image";

const PICSUM_LIST_URL = "https://picsum.photos/v2/list";
const DEFAULT_LIMIT = 24;

interface PicsumListItem {
  id: string;
  author: string;
  width: number;
  height: number;
  url: string;
  download_url: string;
}

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const page = Math.max(1, Number(searchParams.get("page")) || 1);
  const limit = Math.min(50, Math.max(1, Number(searchParams.get("limit")) || DEFAULT_LIMIT));

  const upstream = await fetch(
    `${PICSUM_LIST_URL}?page=${page}&limit=${limit}`,
    // Picsum's list is static per page, safe to cache briefly at the edge.
    { next: { revalidate: 3600 } }
  );

  if (!upstream.ok) {
    return NextResponse.json(
      { message: "Failed to fetch images" },
      { status: upstream.status }
    );
  }

  const data: PicsumListItem[] = await upstream.json();

  const images: GalleryImage[] = data.map((item) => ({
    id: item.id,
    author: item.author,
    width: item.width,
    height: item.height,
    url: item.url,
    downloadUrl: item.download_url,
  }));

  const nextPage = images.length === limit ? page + 1 : null;

  return NextResponse.json({ images, nextPage });
}
