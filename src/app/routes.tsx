import { Navigate } from "react-router-dom";
import type { RouteObject } from "react-router-dom";
import { ViewBooksPage } from "../features/books/pages/ViewBooksPage";
import { AdminBooksPage } from "../features/books/pages/AdminBooksPage";
import { StatsPage } from "../features/books/pages/StatsPage";
import { BookDetailPage } from "../features/books/pages/BookDetailPage";
import { BookEditorPage } from "../features/books/pages/BookEditorPage";
import { CatalogDetailPage } from "../features/books/pages/CatalogDetailPage";
import { CatalogEditorPage } from "../features/books/pages/CatalogEditorPage";
import { CatalogShelfPage } from "../features/books/pages/CatalogShelfPage";
import { CATALOG_MEDIA_LIST } from "../features/books/lib/catalogMedia";
import { WishlistPage } from "../features/books/pages/WishlistPage";
import { SeriesPage } from "../features/books/pages/SeriesPage";
import { GenresPage } from "../features/books/pages/GenresPage";
import { SearchPage } from "../features/books/pages/SearchPage";
import { ReadingListPage } from "../features/books/pages/ReadingListPage";
import { QuickReadPage } from "../features/books/pages/QuickReadPage";
import { CheckedOutBooksPage } from "../features/books/pages/CheckedOutBooksPage";
import { RouteErrorBoundary } from "./RouteErrorBoundary";
import { ProtectedEditorRoute } from "./auth/ProtectedEditorRoute";
import { LoginPage } from "../features/auth/LoginPage";
import { FeedbackAdminGate } from "../features/feedback/components/FeedbackAdminGate";
import { BugDetailPage } from "../features/feedback/pages/BugDetailPage";
import { BugInboxPage } from "../features/feedback/pages/BugInboxPage";
import { FeedbackPage } from "../features/feedback/pages/FeedbackPage";
import { ProfilePage } from "../features/profile/ProfilePage";

// The key gives each media type its own page state when moving between shelves.
const catalogRoutes: RouteObject[] = CATALOG_MEDIA_LIST.flatMap(
  ({ mediaType, shelfPath, itemPath }) => [
    {
      path: shelfPath,
      element: <CatalogShelfPage key={mediaType} mediaType={mediaType} />,
      errorElement: <RouteErrorBoundary />,
    },
    {
      path: `${itemPath}/:id`,
      element: <CatalogDetailPage key={mediaType} mediaType={mediaType} />,
      errorElement: <RouteErrorBoundary />,
    },
    ...[`${itemPath}/new`, `${itemPath}/:id/edit`].map((path) => ({
      path,
      element: (
        <ProtectedEditorRoute>
          <CatalogEditorPage key={mediaType} mediaType={mediaType} />
        </ProtectedEditorRoute>
      ),
      errorElement: <RouteErrorBoundary />,
    })),
  ],
);

export const routes: RouteObject[] = [
  ...catalogRoutes,
  {
    path: "/",
    element: <Navigate to="/view" replace />,
    errorElement: <RouteErrorBoundary />,
  },
  {
    path: "/view",
    element: <ViewBooksPage />,
    errorElement: <RouteErrorBoundary />,
  },
  {
    path: "/wishlist",
    element: <WishlistPage />,
    errorElement: <RouteErrorBoundary />,
  },
  {
    path: "/book/:id",
    element: <BookDetailPage />,
    errorElement: <RouteErrorBoundary />,
  },
  {
    path: "/login",
    element: <LoginPage />,
    errorElement: <RouteErrorBoundary />,
  },
  {
    path: "/profile",
    element: <ProfilePage />,
    errorElement: <RouteErrorBoundary />,
  },
  {
    path: "/book/:id/edit",
    element: (
      <ProtectedEditorRoute>
        <BookEditorPage />
      </ProtectedEditorRoute>
    ),
    errorElement: <RouteErrorBoundary />,
  },
  {
    path: "/book/new",
    element: (
      <ProtectedEditorRoute>
        <BookEditorPage />
      </ProtectedEditorRoute>
    ),
    errorElement: <RouteErrorBoundary />,
  },
  {
    path: "/admin",
    element: (
      <ProtectedEditorRoute>
        <AdminBooksPage />
      </ProtectedEditorRoute>
    ),
    errorElement: <RouteErrorBoundary />,
  },
  {
    path: "/admin/bugs",
    element: (
      <FeedbackAdminGate>
        <BugInboxPage />
      </FeedbackAdminGate>
    ),
    errorElement: <RouteErrorBoundary />,
  },
  {
    path: "/admin/bugs/:id",
    element: (
      <FeedbackAdminGate>
        <BugDetailPage />
      </FeedbackAdminGate>
    ),
    errorElement: <RouteErrorBoundary />,
  },
  {
    path: "/feedback",
    element: <FeedbackPage />,
    errorElement: <RouteErrorBoundary />,
  },
  {
    path: "/stats",
    element: <StatsPage />,
    errorElement: <RouteErrorBoundary />,
  },
  {
    path: "/series",
    element: <SeriesPage />,
    errorElement: <RouteErrorBoundary />,
  },
  {
    path: "/genres",
    element: <GenresPage />,
    errorElement: <RouteErrorBoundary />,
  },
  {
    path: "/search",
    element: <SearchPage />,
    errorElement: <RouteErrorBoundary />,
  },
  {
    path: "/reading-list",
    element: (
      <ProtectedEditorRoute>
        <ReadingListPage />
      </ProtectedEditorRoute>
    ),
    errorElement: <RouteErrorBoundary />,
  },
  {
    path: "/checkouts",
    element: (
      <ProtectedEditorRoute>
        <CheckedOutBooksPage />
      </ProtectedEditorRoute>
    ),
    errorElement: <RouteErrorBoundary />,
  },
  {
    path: "/quick-read",
    element: <QuickReadPage />,
    errorElement: <RouteErrorBoundary />,
  },
];
