import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import {
  checkOutBook,
  deleteCurrentUserReview,
  getCatalogItemById,
  returnBook,
  updateBook,
  upsertCurrentUserReview,
} from "../../../data/bookRepo";
import { LoadingState } from "../../../ui/components/LoadingState";
import type { Book } from "../lib/bookTypes";
import { CATALOG_MEDIA, formatPlayers, type CatalogMediaType } from "../lib/catalogMedia";
import { BookDetailContent, type MetadataSummaryItem } from "../sections/BookDetailSections";
import { useLibrary } from "../../libraries/useLibrary";

export function CatalogDetailPage({ mediaType }: { mediaType: CatalogMediaType }) {
  const media = CATALOG_MEDIA[mediaType];
  const { id } = useParams<{ id: string }>();
  const location = useLocation();
  const navigate = useNavigate();
  const { activeMember, canEdit, members } = useLibrary();
  const [item, setItem] = useState<Book | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [savingOwnership, setSavingOwnership] = useState(false);
  const [ownershipError, setOwnershipError] = useState<string | null>(null);
  const [savingReview, setSavingReview] = useState(false);
  const [reviewError, setReviewError] = useState<string | null>(null);
  const [savingCheckout, setSavingCheckout] = useState(false);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) {
      navigate(media.shelfPath);
      return;
    }

    let ignore = false;

    const loadItem = async () => {
      try {
        setLoading(true);
        setErrorMessage(null);
        const itemData = await getCatalogItemById(mediaType, id);
        if (!itemData) {
          navigate(media.shelfPath);
          return;
        }

        if (!ignore) {
          setItem(itemData);
        }
      } catch (error) {
        console.error("Failed to load catalog item:", error);
        setErrorMessage(
          `${media.title} details could not load. Return to ${media.pluralLabel} and try again.`,
        );
      } finally {
        setLoading(false);
      }
    };

    void loadItem();

    return () => {
      ignore = true;
    };
  }, [id, media, mediaType, navigate]);

  const dateFormatter = useMemo(
    () =>
      new Intl.DateTimeFormat(undefined, {
        year: "numeric",
        month: "short",
        day: "numeric",
      }),
    [],
  );

  const isWishlistItem =
    (item?.ownershipStatus ?? "owned") === "wishlist";

  const metadataSummary = useMemo<MetadataSummaryItem[]>(() => {
    if (!item) {
      return [];
    }

    const items: MetadataSummaryItem[] = [];

    if (item.platform) {
      items.push({ label: "Platform", value: item.platform });
    }

    if (item.publisher) {
      items.push({ label: media.publisherLabel, value: item.publisher });
    }

    if (item.publishedYear) {
      items.push({ label: "Released", value: String(item.publishedYear) });
    }

    const players = formatPlayers(item);
    if (players) {
      items.push({ label: "Players", value: players });
    }

    if (item.playTimeMinutes) {
      items.push({
        label: media.timeLabel,
        value: `${item.playTimeMinutes} min`,
      });
    }

    if (item.contentRating) {
      items.push({ label: "Rated", value: item.contentRating });
    }

    if (item.minAge !== null && item.minAge !== undefined) {
      items.push({ label: "Ages", value: `${item.minAge}+` });
    }

    if (item.complexity !== null && item.complexity !== undefined) {
      items.push({ label: "Complexity", value: `${item.complexity}/5` });
    }

    if (item.category ?? item.genre) {
      items.push({
        label: media.categoryLabel,
        value: item.category ?? item.genre ?? "",
      });
    }

    return items;
  }, [item, media]);

  const handleBackNavigation = () => {
    const historyState = window.history.state as { idx?: number } | null;
    if (typeof historyState?.idx === "number" && historyState.idx > 0) {
      navigate(-1);
      return;
    }

    if (
      typeof location.state === "object" &&
      location.state !== null &&
      "from" in location.state &&
      typeof location.state.from === "string"
    ) {
      navigate(location.state.from);
      return;
    }

    navigate(media.shelfPath);
  };

  const handleOwnershipChange = async (
    nextOwnershipStatus: "owned" | "wishlist",
  ) => {
    if (!item || !canEdit) return;

    const previousItem = item;
    const nextItem = { ...item, ownershipStatus: nextOwnershipStatus };

    setItem(nextItem);
    setSavingOwnership(true);
    setOwnershipError(null);

    try {
      const updatedItem = await updateBook(item.id, {
        ownershipStatus: nextOwnershipStatus,
      });
      setItem(updatedItem);
    } catch (error) {
      console.error("Failed to update catalog item ownership:", error);
      setItem(previousItem);
      setOwnershipError("Ownership could not be saved. Try again.");
    } finally {
      setSavingOwnership(false);
    }
  };

  const handleReviewSave = async (rating: number, review: string) => {
    if (!item || !activeMember) return;

    setSavingReview(true);
    setReviewError(null);

    try {
      await upsertCurrentUserReview(item.id, rating, review);
      const updatedItem = await getCatalogItemById(mediaType, item.id);
      setItem(updatedItem ?? item);
    } catch (error) {
      console.error("Failed to save catalog item review:", error);
      setReviewError("Review could not be saved. Try again.");
    } finally {
      setSavingReview(false);
    }
  };

  const handleReviewDelete = async () => {
    if (!item || !activeMember) return;

    setSavingReview(true);
    setReviewError(null);

    try {
      await deleteCurrentUserReview(item.id);
      const updatedItem = await getCatalogItemById(mediaType, item.id);
      setItem(updatedItem ?? item);
    } catch (error) {
      console.error("Failed to delete catalog item review:", error);
      setReviewError("Review could not be deleted. Try again.");
    } finally {
      setSavingReview(false);
    }
  };

  const handleCheckoutSave = async ({
    borrowerMemberId,
    borrowerName,
  }: {
    borrowerMemberId: string | null;
    borrowerName: string;
  }) => {
    if (!item || !canEdit) return;

    setSavingCheckout(true);
    setCheckoutError(null);

    try {
      await checkOutBook({
        bookId: item.id,
        borrowerMemberId,
        borrowerName,
      });
      const updatedItem = await getCatalogItemById(mediaType, item.id);
      setItem(updatedItem ?? item);
    } catch (error) {
      console.error("Failed to check out catalog item:", error);
      setCheckoutError("Checkout could not be saved. Try again.");
    } finally {
      setSavingCheckout(false);
    }
  };

  const handleReturnBook = async () => {
    if (!item?.activeCheckout || !canEdit) return;

    setSavingCheckout(true);
    setCheckoutError(null);

    try {
      await returnBook(item.activeCheckout.id);
      const updatedItem = await getCatalogItemById(mediaType, item.id);
      setItem(updatedItem ?? { ...item, activeCheckout: null });
    } catch (error) {
      console.error("Failed to return catalog item:", error);
      setCheckoutError("Return could not be saved. Try again.");
    } finally {
      setSavingCheckout(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto flex min-h-[50vh] max-w-5xl items-center justify-center px-4">
        <LoadingState
          title={`Loading ${media.title} Details`}
          description="Fetching the record, image, and game controls."
          variant="detail"
          className="w-full"
        />
      </div>
    );
  }

  if (errorMessage || !item) {
    return (
      <div className="space-y-4">
        <button
          type="button"
          onClick={handleBackNavigation}
          className="inline-flex items-center gap-2 text-sm font-medium text-stone-600 transition-colors hover:text-stone-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-300"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back
        </button>
        <div
          className="ds-panel-surface border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
          role="alert"
        >
          {errorMessage ??
            `${media.title} not found. Return to ${media.pluralLabel} and choose another.`}
        </div>
      </div>
    );
  }

  return (
    <BookDetailContent
      key={[
        item.id,
        item.currentUserReview?.updatedAt ?? "no-review",
        item.activeCheckout?.id ?? "no-checkout",
      ].join(":")}
      book={item}
      canEdit={canEdit}
      isWishlistBook={isWishlistItem}
      backLabel={`Back to ${media.pluralTitle}`}
      metadataSummary={metadataSummary}
      queuedReaders={{}}
      members={members}
      activeMember={activeMember}
      savingReadStatus={false}
      readStatusError={null}
      savingOwnership={savingOwnership}
      ownershipError={ownershipError}
      savingReview={savingReview}
      reviewError={reviewError}
      savingCheckout={savingCheckout}
      checkoutError={checkoutError}
      dateFormatter={dateFormatter}
      onBack={handleBackNavigation}
      onReadStatusChange={() => undefined}
      onOwnershipChange={handleOwnershipChange}
      onAddToReadingList={() => undefined}
      onReviewSave={handleReviewSave}
      onReviewDelete={handleReviewDelete}
      onCheckoutSave={handleCheckoutSave}
      onReturnBook={handleReturnBook}
    />
  );
}
