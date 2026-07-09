export interface GalleryImage {
  id: string;
  author: string;
  width: number;
  height: number;
  url: string;
  downloadUrl: string;
}

export interface ImagesPage {
  images: GalleryImage[];
  nextPage: number | null;
}
