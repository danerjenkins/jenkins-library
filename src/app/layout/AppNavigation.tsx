import { useEffect, useRef, useState, type ComponentType } from "react";
import {
  BarChart3,
  BookMarked,
  BookCheck,
  BookOpen,
  BookOpenText,
  ChevronDown,
  CheckCheck,
  Clapperboard,
  Dices,
  Gamepad2,
  Heart,
  LogIn,
  MessageSquare,
  MoreHorizontal,
  Plus,
  Search,
  Settings,
  Sparkles,
  UserCircle,
} from "lucide-react";
import { Link, useLocation } from "react-router-dom";

type NavIcon = ComponentType<{
  className?: string;
  size?: number;
  "aria-hidden"?: boolean;
}>;

interface NavItem {
  to: string;
  label: string;
  Icon: NavIcon;
  editorOnly?: boolean;
}

const primaryNavItems: NavItem[] = [
  { to: "/view", label: "Library", Icon: BookOpen },
  { to: "/wishlist", label: "Wishlist", Icon: Heart },
  { to: "/search", label: "Search", Icon: Search },
];

const moreNavGroups: { title: string; items: NavItem[] }[] = [
  {
    title: "Shelves",
    items: [
      { to: "/board-games", label: "Board Games", Icon: Dices },
      { to: "/video-games", label: "Video Games", Icon: Gamepad2 },
      { to: "/movies", label: "Movies", Icon: Clapperboard },
      { to: "/reading-list", label: "TBR", Icon: BookMarked },
    ],
  },
  {
    title: "Browse",
    items: [
      { to: "/series", label: "Series", Icon: BookOpenText },
      { to: "/genres", label: "Genres", Icon: Sparkles },
      { to: "/quick-read", label: "Quick Read", Icon: CheckCheck },
      { to: "/stats", label: "Stats", Icon: BarChart3 },
    ],
  },
  {
    title: "You",
    items: [
      { to: "/profile", label: "Profile", Icon: UserCircle },
      { to: "/feedback", label: "Feedback", Icon: MessageSquare },
      { to: "/checkouts", label: "Checkouts", Icon: BookCheck, editorOnly: true },
      { to: "/admin", label: "Admin", Icon: Settings, editorOnly: true },
    ],
  },
];

function isMoreRoute(pathname: string) {
  return moreNavGroups.some(({ items }) => items.some(({ to }) => to === pathname));
}

function NavLink({
  item: { to, label, Icon },
  className,
  onClick,
}: {
  item: NavItem;
  className: string;
  onClick?: () => void;
}) {
  const location = useLocation();
  const isActive = location.pathname === to;

  return (
    <Link
      to={isActive ? `${to}${location.search}` : to}
      className={className}
      aria-current={isActive ? "page" : undefined}
      data-active={isActive ? "true" : undefined}
      onClick={onClick}
    >
      <Icon className="app-nav__icon" aria-hidden={true} size={18} />
      <span className="app-nav__label">{label}</span>
    </Link>
  );
}

function MoreMenu({
  variant,
  canEdit,
  shellClassName,
  buttonClassName,
}: {
  variant: "desktop" | "mobile";
  canEdit: boolean;
  shellClassName: string;
  buttonClassName: string;
}) {
  const location = useLocation();
  // Remember where the menu was opened, so any navigation closes it.
  const [openedAt, setOpenedAt] = useState<string | null>(null);
  const isOpen = openedAt === location.key;
  const shellRef = useRef<HTMLDivElement | null>(null);
  const panelId = `${variant}-more-navigation`;

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const handlePointerDown = (event: PointerEvent) => {
      if (event.target instanceof Node && !shellRef.current?.contains(event.target)) {
        setOpenedAt(null);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpenedAt(null);
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  return (
    <div className={shellClassName} ref={shellRef}>
      <button
        type="button"
        className={buttonClassName}
        aria-expanded={isOpen}
        aria-controls={panelId}
        data-active={isOpen || isMoreRoute(location.pathname) ? "true" : undefined}
        onClick={() => setOpenedAt(isOpen ? null : location.key)}
      >
        <MoreHorizontal aria-hidden="true" size={18} className="app-nav__icon" />
        <span className="app-nav__label">More</span>
        {variant === "desktop" ? (
          <ChevronDown aria-hidden="true" size={16} className="app-more__caret" />
        ) : null}
      </button>
      {isOpen ? (
        <nav
          id={panelId}
          className={`app-more-nav__panel app-more-nav__panel--${variant}`}
          aria-label="More pages"
        >
          {moreNavGroups.map(({ title, items }) => (
            <section key={title} aria-labelledby={`${panelId}-${title}`}>
              <h2 id={`${panelId}-${title}`} className="app-more-nav__title">
                {title}
              </h2>
              <div className="app-more-nav__links">
                {items
                  .filter(({ editorOnly }) => canEdit || !editorOnly)
                  .map((item) => (
                    <NavLink
                      key={item.to}
                      item={item}
                      className="app-more-nav__link"
                      onClick={() => setOpenedAt(null)}
                    />
                  ))}
              </div>
            </section>
          ))}
        </nav>
      ) : null}
    </div>
  );
}

export function AppNavigation({
  canEdit,
  userEmail,
}: {
  canEdit: boolean;
  userEmail: string | null;
}) {
  return (
    <div className="app-header__navs">
      <nav className="app-nav" aria-label="Primary navigation">
        {primaryNavItems.map((item) => (
          <NavLink key={item.to} item={item} className="app-nav__link" />
        ))}
        <MoreMenu
          variant="desktop"
          canEdit={canEdit}
          shellClassName="app-more-nav"
          buttonClassName="app-nav__link app-nav__link--more"
        />
        {userEmail ? (
          <Link to="/profile" className="app-nav__link app-nav__link--auth">
            <UserCircle className="app-nav__icon" aria-hidden={true} size={18} />
            <span className="app-nav__label">Profile</span>
          </Link>
        ) : (
          <Link to="/login" className="app-nav__link app-nav__link--auth">
            <LogIn className="app-nav__icon" aria-hidden={true} size={18} />
            <span className="app-nav__label">Sign In</span>
          </Link>
        )}
      </nav>
    </div>
  );
}

export function MobileAppNavigation({
  addBookPath,
  canEdit,
}: {
  addBookPath: string;
  canEdit: boolean;
}) {
  return (
    <nav className="mobile-bottom-nav" aria-label="Mobile navigation">
      {primaryNavItems.map((item) => (
        <NavLink key={item.to} item={item} className="mobile-bottom-nav__link" />
      ))}
      <MoreMenu
        variant="mobile"
        canEdit={canEdit}
        shellClassName="mobile-bottom-nav__more-shell"
        buttonClassName="mobile-bottom-nav__link mobile-bottom-nav__link--more"
      />
      {canEdit ? (
        <Link to={addBookPath} className="mobile-bottom-nav__add">
          <Plus className="app-nav__icon" aria-hidden="true" size={18} />
          <span className="app-nav__label">Add</span>
        </Link>
      ) : (
        <Link to="/login" className="mobile-bottom-nav__add">
          <LogIn className="app-nav__icon" aria-hidden="true" size={18} />
          <span className="app-nav__label">Sign In</span>
        </Link>
      )}
    </nav>
  );
}
