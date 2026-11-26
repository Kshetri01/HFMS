import { Building2, Scale, Globe, LogIn, LogOut, User, Sun, Moon } from 'lucide-react';
import { Language, UserRole } from '../types/hfms';
import { ThreeColorTheme } from '../themes';

interface NavbarProps {
  theme: ThreeColorTheme;
  isDark: boolean;
  onToggleDark: () => void;
  role: UserRole;
  isAuthenticated: boolean;
  userName: string;
  onOpenAuth: () => void;
  onLogout: () => void;
  activeView: 'landing' | 'dashboard' | 'auth';
  onViewChange: (view: 'landing' | 'dashboard' | 'auth') => void;
  compareCount: number;
  onOpenCompare: () => void;
  lang: Language;
  onToggleLang: () => void;
}

export function Navbar({
  theme,
  isDark,
  onToggleDark,
  role,
  isAuthenticated,
  userName,
  onOpenAuth,
  onLogout,
  activeView,
  onViewChange,
  compareCount,
  onOpenCompare,
  lang,
  onToggleLang,
}: NavbarProps) {
  const roleLabel =
    role === 'user' ? 'Student' : role === 'owner' ? 'Owner' : 'Admin';

  const portalLinkLabel =
    role === 'owner'
      ? 'Owner Portal'
      : role === 'admin'
      ? 'Admin Console'
      : lang === 'en'
      ? 'Browse Hostels'
      : 'होस्टेलहरू';

  return (
    <header
      className="sticky top-0 z-30 border-b"
      style={{
        backgroundColor: theme.navBg,
        color: theme.navText,
        borderColor: theme.navBorder,
      }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4 sm:gap-8">
        {/* Zone 1: Clean Single-Line Wordmark */}
        <button
          type="button"
          onClick={() => onViewChange('landing')}
          className="inline-flex items-center gap-2 text-left cursor-pointer whitespace-nowrap shrink-0"
        >
          <Building2 className="w-5 h-5" style={{ color: theme.accentBg }} />
          <span
            className="font-bold text-lg tracking-tight"
            style={{ color: theme.navText }}
          >
            NepStay
          </span>
        </button>

        {/* Zone 2: Clean Typographic Navigation Links */}
        <nav className="flex items-center gap-5 sm:gap-7">
          <button
            type="button"
            onClick={() => onViewChange('landing')}
            className="py-5 text-sm font-medium border-b-2 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            style={
              activeView === 'landing'
                ? {
                    borderColor: theme.accentBg,
                    color: theme.navText,
                    fontWeight: 600,
                  }
                : {
                    borderColor: 'transparent',
                    color: theme.navMuted,
                  }
            }
          >
            {isAuthenticated
              ? portalLinkLabel
              : lang === 'en'
              ? 'Browse Hostels'
              : 'होस्टेलहरू'}
          </button>

        </nav>

        {/* Zone 3: Right Controls */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          {(!isAuthenticated || role === 'user') && compareCount > 0 && (
            <button
              type="button"
              onClick={onOpenCompare}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0"
              style={{
                backgroundColor: theme.accentSoftBg,
                color: theme.accentSoftText,
                borderColor: theme.border,
              }}
            >
              <Scale className="w-3.5 h-3.5" />
              <span className="tabular-nums">
                {lang === 'en' ? 'Compare' : 'तुलना'} ({compareCount})
              </span>
            </button>
          )}

          <button
            type="button"
            onClick={onToggleDark}
            title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            aria-label={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            className="p-1.5 rounded-lg border cursor-pointer shrink-0 transition-colors"
            style={{
              borderColor: theme.navBorder,
              color: theme.textSecondary,
              backgroundColor: 'transparent',
            }}
          >
            {isDark ? (
              <Sun className="w-4 h-4" />
            ) : (
              <Moon className="w-4 h-4" />
            )}
          </button>

          <button
            type="button"
            onClick={onToggleLang}
            title="Switch Language (English / Nepali)"
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-xs font-medium cursor-pointer whitespace-nowrap shrink-0"
            style={{
              borderColor: theme.navBorder,
              color: theme.textSecondary,
            }}
          >
            <Globe className="w-3.5 h-3.5" />
            <span>{lang === 'en' ? 'EN / ने' : 'ने / EN'}</span>
          </button>

          {isAuthenticated ? (
            <div className="flex items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => onViewChange('dashboard')}
                title="Open Dashboard"
                aria-label={`Open ${roleLabel} dashboard for ${userName}`}
                className="inline-flex items-center gap-1.5 px-2 py-1.5 rounded-lg text-xs whitespace-nowrap cursor-pointer transition-colors hover:bg-black/5"
                style={{
                  color: theme.textSecondary,
                  backgroundColor:
                    activeView === 'dashboard' ? theme.softBg : 'transparent',
                }}
              >
                <User className="w-3.5 h-3.5" />
                <span
                  className="hidden md:inline font-medium"
                  style={{ color: theme.navText }}
                >
                  {userName}
                </span>
                <span className="hidden md:inline">· {roleLabel}</span>
              </button>
              <button
                type="button"
                onClick={onLogout}
                title="Sign Out"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0"
                style={{
                  borderColor: theme.navBorder,
                  color: theme.navText,
                  backgroundColor: theme.softBg,
                }}
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign Out</span>
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={onOpenAuth}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0"
              style={{
                backgroundColor: theme.accentBg,
                color: theme.accentText,
              }}
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>Sign In</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
