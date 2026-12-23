import { useCallback, useEffect, useState } from "react";
import { getAllBooks, getCatalogItems, getWishlistBooks } from "../../../data/bookRepo";
import type { Book } from "../lib/bookTypes";
import type { CatalogMediaType } from "../lib/catalogMedia";

function mergeBooks(ownedBooks: Book[], wishlistBooks: Book[]) {
  const bookMap = new Map<string, Book>();

  for (const book of [...ownedBooks, ...wishlistBooks]) {
    bookMap.set(book.id, book);
  }

  return Array.from(bookMap.values());
}

export function useMergedShelfBooks() {
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);

  const loadBooks = useCallback(async () => {
    try {
      setLoading(true);
      const [ownedBooks, wishlistBooks] = await Promise.all([getAllBooks(), getWishlistBooks()]);
      setBooks(mergeBooks(ownedBooks, wishlistBooks));
    } catch (error) {
      console.error("Failed to load books:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadBooks();
  }, [loadBooks]);

  return { books, setBooks, loading, reloadBooks: loadBooks };
}

export function useWishlistShelfBooks() {
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);

  const loadBooks = useCallback(async () => {
    try {
      setLoading(true);
      const wishlistBooks = await getWishlistBooks();
      setBooks(
        wishlistBooks.filter((book) => (book.ownershipStatus ?? "owned") === "wishlist"),
      );
    } catch (error) {
      console.error("Failed to load wishlist books:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadBooks();
  }, [loadBooks]);

  return { books, setBooks, loading, reloadBooks: loadBooks };
}

export function useCatalogShelfItems(mediaType: CatalogMediaType) {
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadBooks = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      setBooks(await getCatalogItems(mediaType));
    } catch (error) {
      console.error("Failed to load catalog items:", error);
      setError(error instanceof Error ? error.message : "Unable to load this shelf.");
    } finally {
      setLoading(false);
    }
  }, [mediaType]);

  useEffect(() => {
    void loadBooks();
  }, [loadBooks]);

  return { books, setBooks, loading, error, reloadBooks: loadBooks };
}
