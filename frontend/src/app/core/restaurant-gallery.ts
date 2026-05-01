const galleryCatalog: Record<string, string[]> = {
  'aurora grill': [
    '/restaurants/aurora-grill/aKyLx2GX.jfif',
    '/restaurants/aurora-grill/HUTWT2EB.jpg',
    '/restaurants/aurora-grill/JiczM8zZ.jfif',
    '/restaurants/aurora-grill/N3ByCFCT.jpg',
    '/restaurants/aurora-grill/R5lKFDb3.jfif',
    '/restaurants/aurora-grill/sDE719SP.jfif',
    '/restaurants/aurora-grill/z0Z9BUvZ.jfif'
  ],
  'volga terrace': [
    '/restaurants/volga-terrace/3FbYpAMv.jfif',
    '/restaurants/volga-terrace/HflxbUNz.jfif',
    '/restaurants/volga-terrace/J91jUlTR.jfif',
    '/restaurants/volga-terrace/OalGXzV9.jfif'
  ]
};

export function getRestaurantGallery(restaurantName: string): string[] {
  return galleryCatalog[restaurantName.trim().toLowerCase()] ?? [];
}
