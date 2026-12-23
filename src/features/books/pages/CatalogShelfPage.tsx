import { useDeferredValue, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Plus } from "lucide-react";
import { Button } from "../../../ui/components/Button";
import { PageLayout } from "../../../ui/components/PageLayout";
import { Select } from "../../../ui/components/Select";
import { LoadingState } from "../../../ui/components/LoadingState";
import type { Book } from "../lib/bookTypes";
import { BookCard, BookGrid, BookShelfState } from "../components/cards/BookCard";
import { FilterDrawer } from "../components/browse/FilterDrawer";
import { LibraryHero } from "../components/heroes/LibraryHero";
import { LIBRARY_HERO_QUOTES } from "../lib/libraryHeroQuotes";
import {
  actionLinkClasses,
  filterFieldGridClasses,
  ownershipSegmentOptions,
} from "../components/browse/shelfBrowseControlStyles";
import {
  SegmentedControl,
  ShelfDensitySelector,
  ShelfDisplayToggle,
  ShelfSearchField,
} from "../components/browse/ShelfBrowseControls";
import { useCatalogShelfItems } from "../hooks/useShelfBooks";
import {
  getSortedStrings,
  useViewBooksPageState,
  type SortOption,
} from "../hooks/useViewBooksPageState";
import {
  groupBooksByGenre,
  matchesBookSearchQuery,
} from "../hooks/discoveryBrowseShared";
import { CARD_SIZE_OPTIONS } from "../lib/shelfViewPreferences";
import {
  CATALOG_MEDIA,
  formatPlayers,
  type CatalogMediaConfig,
  type CatalogMediaType,
} from "../lib/catalogMedia";
import { useLibrary } from "../../libraries/useLibrary";

function getSortOptions(media: CatalogMediaConfig) {
  return [
    { value: "genre-author", label: `${media.categoryLabel} then Title` },
    { value: "title", label: "Title (A-Z)" },
    { value: "author", label: `${media.creatorLabel} (A-Z)` },
    { value: "updated", label: "Recently Updated" },
  ];
}

function sortVisibleItems(items: Book[], sortBy: SortOption) {
  return [...items].sort((a, b) => {
    switch (sortBy) {
      case "genre-author": {
        const categoryCompare = (a.category ?? a.genre ?? "").localeCompare(
          b.category ?? b.genre ?? "",
          undefined,
          { sensitivity: "base" },
        );
        if (categoryCompare !== 0) return categoryCompare;
        return a.title.localeCompare(b.title, undefined, { sensitivity: "base" });
      }
      case "author":
        return a.author.localeCompare(b.author, undefined, {
          sensitivity: "base",
        });
      case "updated":
        return b.updatedAt - a.updatedAt;
      case "title":
      case "series":
      default:
        return a.title.localeCompare(b.title, undefined, {
          sensitivity: "base",
        });
    }
  });
}

function getItemDetailMeta(item: Book) {
  const players = formatPlayers(item);
  const playerText = players
    ? `${players} ${players === "1" ? "player" : "players"}`
    : null;
  const timeText = item.playTimeMinutes
    ? `${item.playTimeMinutes} min`
    : null;
  return [item.platform, item.publishedYear, playerText, timeText].filter(Boolean).join(" - ") || null;
}

export function CatalogShelfPage({ mediaType }: { mediaType: CatalogMediaType }) {
  const media = CATALOG_MEDIA[mediaType];
  const returnToShelf = encodeURIComponent(media.shelfPath);
  const [searchParams, setSearchParams] = useSearchParams();
  const { canEdit } = useLibrary();
  const [isFilterDrawerOpen, setIsFilterDrawerOpen] = useState(false);
  const { books: items, loading, error } = useCatalogShelfItems(mediaType);
  const { state, updateState, clearFilters, hasActiveFilters } =
    useViewBooksPageState(searchParams, setSearchParams);
  const deferredSearchQuery = useDeferredValue(state.searchQuery);

  const visibleItems = useMemo(() => {
    if (state.ownershipFilter === "all") {
      return items;
    }

    return items.filter(
      (item) =>
        (item.ownershipStatus ?? "owned") === state.ownershipFilter,
    );
  }, [items, state.ownershipFilter]);

  const availableCategories = useMemo(
    () =>
      getSortedStrings(
        visibleItems.map((item) => item.category ?? item.genre),
      ),
    [visibleItems],
  );

  const filteredItems = useMemo(() => {
    const query = deferredSearchQuery.trim().toLowerCase();
    const visible = visibleItems.filter((item) => {
      if (query && !matchesBookSearchQuery(item, query)) {
        return false;
      }

      if (
        state.filterGenre !== "ALL" &&
        (item.category ?? item.genre) !== state.filterGenre
      ) {
        return false;
      }

      return true;
    });

    return sortVisibleItems(visible, state.sortBy);
  }, [deferredSearchQuery, state.filterGenre, state.sortBy, visibleItems]);

  const ownedCount = useMemo(
    () =>
      items.filter(
        (item) => (item.ownershipStatus ?? "owned") === "owned",
      ).length,
    [items],
  );
  const wishlistCount = useMemo(
    () =>
      items.filter(
        (item) => (item.ownershipStatus ?? "owned") === "wishlist",
      ).length,
    [items],
  );
  const showCategoryShelf =
    state.showGenreShelf && state.sortBy === "genre-author";
  const categoryShelfGroups = useMemo(
    () => (showCategoryShelf ? groupBooksByGenre(filteredItems) : []),
    [filteredItems, showCategoryShelf],
  );

  return (
    <div className="min-h-screen overflow-x-clip bg-transparent">
      <LibraryHero
        title={media.pluralTitle}
        quotes={LIBRARY_HERO_QUOTES}
        totalCount={items.length}
        ownedCount={ownedCount}
        wishlistCount={wishlistCount}
        activeOwnershipFilter={state.ownershipFilter}
        onOwnershipFilterSelect={(ownershipFilter) => updateState({ ownershipFilter })}
        totalLabel={media.trackedLabel}
      >
        <FilterDrawer
          title={`${media.title} Filters`}
          isOpen={isFilterDrawerOpen}
          onOpen={() => setIsFilterDrawerOpen(true)}
          onClose={() => setIsFilterDrawerOpen(false)}
          triggerLabel="Filter Shelf"
          actions={
            <>
              {canEdit ? (
                <Link
                  to={`${media.itemPath}/new?ownership=${state.ownershipFilter === "wishlist" ? "wishlist" : "owned"}&returnTo=${returnToShelf}`}
                  className={actionLinkClasses}
                >
                  <span className="inline-flex items-center gap-2">
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    Add {media.title}
                  </span>
                </Link>
              ) : null}
              <ShelfDensitySelector
                options={CARD_SIZE_OPTIONS}
                value={state.cardSize}
                onChange={(cardSize) => updateState({ cardSize })}
              />
              <ShelfDisplayToggle
                id="catalog-show-category-tags"
                label={`Show ${media.categoryLabel} Tags`}
                checked={state.showGenreTags}
                onChange={(showGenreTags) => updateState({ showGenreTags })}
              />
              <ShelfDisplayToggle
                id="catalog-show-category-shelf"
                label={`Show ${media.categoryLabel} Shelf`}
                checked={state.showGenreShelf}
                onChange={(showGenreShelf) => updateState({ showGenreShelf })}
              />
              <ShelfDisplayToggle
                id="catalog-show-ratings"
                label="Show Ratings"
                checked={state.showRatings}
                onChange={(showRatings) => updateState({ showRatings })}
              />
              {hasActiveFilters ? (
                <Button
                  type="button"
                  variant="secondary"
                  onClick={clearFilters}
                  className="min-h-11 px-3 text-xs"
                >
                  Clear Filters
                </Button>
              ) : null}
            </>
          }
        >
          <div className={filterFieldGridClasses}>
            <ShelfSearchField
              id="catalog-search"
              name="search"
              label="Search"
              value={state.searchQuery}
              onChange={(searchQuery) => updateState({ searchQuery })}
              className="sm:col-span-2 lg:col-span-2"
            />

            <SegmentedControl
              label="Shelf"
              options={ownershipSegmentOptions}
              value={state.ownershipFilter}
              onChange={(ownershipFilter) => updateState({ ownershipFilter })}
            />

            <Select
              id="filter-category"
              label={media.categoryLabel}
              value={state.filterGenre}
              onChange={(event) =>
                updateState({ filterGenre: event.target.value })
              }
              options={[
                { value: "ALL", label: `All ${media.pluralCategoryLabel}` },
                ...availableCategories.map((category) => ({
                  value: category,
                  label: category,
                })),
              ]}
            />

            <Select
              id="sort-by"
              label="Sort"
              value={state.sortBy}
              onChange={(event) =>
                updateState({ sortBy: event.target.value as SortOption })
              }
              options={getSortOptions(media)}
            />
          </div>
        </FilterDrawer>
      </LibraryHero>

      <PageLayout>
        <section className="space-y-6">
          {loading ? (
            <LoadingState
              title={`Loading ${media.pluralTitle}`}
              description={media.loadingDescription}
              variant="shelf"
              cardCount={8}
            />
          ) : error ? (
            <BookShelfState
              title={`${media.pluralTitle} Could Not Load`}
              description={`The catalog request failed: ${error}`}
            />
          ) : visibleItems.length === 0 ? (
            <BookShelfState
              title={
                state.ownershipFilter === "wishlist"
                  ? `No Wishlist ${media.pluralTitle} Yet`
                  : `No ${media.pluralTitle} Yet`
              }
              description={
                state.ownershipFilter === "wishlist"
                  ? media.emptyWishlistDescription
                  : `Start building your ${media.label} shelf by adding the first one.`
              }
              action={canEdit ? (
                <Link
                  to={`${media.itemPath}/new?ownership=${state.ownershipFilter === "wishlist" ? "wishlist" : "owned"}&returnTo=${returnToShelf}`}
                  className={actionLinkClasses}
                >
                  Add {media.title}
                </Link>
              ) : undefined}
            />
          ) : filteredItems.length === 0 ? (
            <BookShelfState
              title="No Matches Found"
              description="Adjust your search or clear filters to see the full shelf."
              action={
                <Button
                  variant="secondary"
                  onClick={clearFilters}
                  className="text-xs"
                >
                  Clear Filters
                </Button>
              }
            />
          ) : showCategoryShelf ? (
            <div className="space-y-6">
              {categoryShelfGroups.map((group) => (
                <section key={group.genre} className="ds-genre-shelf">
                  <div className="ds-genre-shelf__divider">
                    <h2 className="ds-genre-shelf__label">{group.genre}</h2>
                    <div className="ds-genre-shelf__line" aria-hidden="true" />
                  </div>
                  <BookGrid cardSize={state.cardSize}>
                    {group.books.map((item) => (
                      <BookCard
                        key={item.id}
                        book={item}
                        variant="view"
                        cardSize={state.cardSize}
                        clickable={true}
                        showGenreTag={state.showGenreTags}
                        showRatingPill={state.showRatings}
                        detailMeta={getItemDetailMeta(item)}
                      />
                    ))}
                  </BookGrid>
                </section>
              ))}
            </div>
          ) : (
            <BookGrid cardSize={state.cardSize}>
              {filteredItems.map((item) => (
                <BookCard
                  key={item.id}
                  book={item}
                  variant="view"
                  cardSize={state.cardSize}
                  clickable={true}
                  showGenreTag={state.showGenreTags}
                  showRatingPill={state.showRatings}
                  detailMeta={getItemDetailMeta(item)}
                />
              ))}
            </BookGrid>
          )}
        </section>
      </PageLayout>
    </div>
  );
}
