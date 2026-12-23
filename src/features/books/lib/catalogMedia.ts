import type { Book, MediaType } from "./bookTypes";

/** Everything on the shelves that isn't a book. */
export type CatalogMediaType = Exclude<MediaType, "book">;

export type CatalogField =
  | "players"
  | "minAge"
  | "complexity"
  | "publishedYear"
  | "platform"
  | "contentRating";

export interface CatalogMediaConfig {
  mediaType: CatalogMediaType;
  /** The list page. */
  shelfPath: string;
  /** Prefix for detail and editor pages: `/movie/:id`, `/movie/new`. */
  itemPath: string;
  title: string;
  pluralTitle: string;
  label: string;
  pluralLabel: string;
  trackedLabel: string;
  creatorLabel: string;
  creatorPlaceholder: string;
  categoryLabel: string;
  pluralCategoryLabel: string;
  categoryPlaceholder: string;
  publisherLabel: string;
  publisherPlaceholder: string;
  timeLabel: string;
  timePlaceholder: string;
  contentRatingPlaceholder: string;
  loadingDescription: string;
  emptyWishlistDescription: string;
  /** Optional details this kind of item has, on top of the shared ones. */
  fields: readonly CatalogField[];
}

export const CATALOG_MEDIA: Record<CatalogMediaType, CatalogMediaConfig> = {
  board_game: {
    mediaType: "board_game",
    shelfPath: "/board-games",
    itemPath: "/board-game",
    title: "Board Game",
    pluralTitle: "Board Games",
    label: "board game",
    pluralLabel: "board games",
    trackedLabel: "Games Tracked",
    creatorLabel: "Designer",
    creatorPlaceholder: "Klaus Teuber...",
    categoryLabel: "Category",
    pluralCategoryLabel: "Categories",
    categoryPlaceholder: "Strategy...",
    publisherLabel: "Publisher",
    publisherPlaceholder: "Catan Studio...",
    timeLabel: "Play Time",
    timePlaceholder: "60",
    contentRatingPlaceholder: "",
    loadingDescription: "Pulling in game boxes, filters, and ratings for the shelf.",
    emptyWishlistDescription:
      "Add the first wishlist game to track what should join game night next.",
    fields: ["players", "minAge", "complexity"],
  },
  movie: {
    mediaType: "movie",
    shelfPath: "/movies",
    itemPath: "/movie",
    title: "Movie",
    pluralTitle: "Movies",
    label: "movie",
    pluralLabel: "movies",
    trackedLabel: "Movies Tracked",
    creatorLabel: "Director",
    creatorPlaceholder: "Hayao Miyazaki...",
    categoryLabel: "Genre",
    pluralCategoryLabel: "Genres",
    categoryPlaceholder: "Animation...",
    publisherLabel: "Studio",
    publisherPlaceholder: "Studio Ghibli...",
    timeLabel: "Runtime",
    timePlaceholder: "125",
    contentRatingPlaceholder: "PG...",
    loadingDescription: "Pulling in posters, filters, and ratings for the shelf.",
    emptyWishlistDescription:
      "Add the first wishlist movie to track what should join movie night next.",
    fields: ["publishedYear", "contentRating"],
  },
  video_game: {
    mediaType: "video_game",
    shelfPath: "/video-games",
    itemPath: "/video-game",
    title: "Video Game",
    pluralTitle: "Video Games",
    label: "video game",
    pluralLabel: "video games",
    trackedLabel: "Games Tracked",
    creatorLabel: "Developer",
    creatorPlaceholder: "Nintendo EPD...",
    categoryLabel: "Genre",
    pluralCategoryLabel: "Genres",
    categoryPlaceholder: "Adventure...",
    publisherLabel: "Publisher",
    publisherPlaceholder: "Nintendo...",
    timeLabel: "Play Time",
    timePlaceholder: "600",
    contentRatingPlaceholder: "E10+...",
    loadingDescription: "Pulling in game covers, filters, and ratings for the shelf.",
    emptyWishlistDescription: "Add the first wishlist game to track what to play next.",
    fields: ["platform", "players", "publishedYear", "contentRating"],
  },
};

export const CATALOG_MEDIA_LIST = Object.values(CATALOG_MEDIA);

/** The catalog settings for an item, or null for a book. */
export function getCatalogMedia(mediaType: MediaType | undefined): CatalogMediaConfig | null {
  return mediaType && mediaType !== "book" ? CATALOG_MEDIA[mediaType] : null;
}

/** The catalog a page belongs to, or null for book and general pages. */
export function findCatalogMediaByPath(pathname: string): CatalogMediaConfig | null {
  return (
    CATALOG_MEDIA_LIST.find(
      ({ shelfPath, itemPath }) =>
        pathname === shelfPath || pathname.startsWith(`${itemPath}/`),
    ) ?? null
  );
}

export function getItemDetailPath(item: Pick<Book, "id" | "mediaType">): string {
  return `${getCatalogMedia(item.mediaType)?.itemPath ?? "/book"}/${item.id}`;
}

export function formatPlayers(item: Pick<Book, "minPlayers" | "maxPlayers">): string | null {
  if (!item.minPlayers || !item.maxPlayers) return null;
  return item.minPlayers === item.maxPlayers
    ? String(item.minPlayers)
    : `${item.minPlayers}-${item.maxPlayers}`;
}
