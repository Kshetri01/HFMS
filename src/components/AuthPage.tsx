import { useState } from 'react';
import {
  GraduationCap,
  Building2,
  ShieldCheck,
  Eye,
  EyeOff,
  ArrowLeft,
  Sun,
  Moon,
} from 'lucide-react';
import { SampleUser, UserRole } from '../types/hfms';
import { ThreeColorTheme } from '../themes';

interface AuthPageProps {
  theme: ThreeColorTheme;
  isDark: boolean;
  onToggleDark: () => void;
  currentRole: UserRole;
  sampleUsers: SampleUser[];
  authNotice?: string | null;
  onLoginSuccess: (user: SampleUser) => void;
  onSignupSuccess: (newUser: Omit<SampleUser, 'id'>) => void;
  onBackToApp: () => void;
}

const ROLE_PLACEHOLDERS: Record<
  UserRole,
  {
    label: string;
    username: string;
    password: string;
    fullName: string;
    signupUsername: string;
  }
> = {
  user: {
    label: 'Student',
    username: 'student_aarav',
    password: 'student123',
    fullName: 'Nisha Sharma',
    signupUsername: 'student_nisha',
  },
  owner: {
    label: 'Hostel Owner',
    username: 'owner_ramhari',
    password: 'owner123',
    fullName: 'Bishnu Thapa',
    signupUsername: 'owner_bishnu',
  },
  admin: {
    label: 'Admin',
    username: 'admin_sita',
    password: 'admin123',
    fullName: 'Kiran Maharjan',
    signupUsername: 'admin_kiran',
  },
};

export function AuthPage({
  theme,
  isDark,
  onToggleDark,
  currentRole,
  sampleUsers,
  authNotice,
  onLoginSuccess,
  onSignupSuccess,
  onBackToApp,
}: AuthPageProps) {
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [selectedRole, setSelectedRole] = useState<UserRole>(currentRole);

  // Login fields
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Sign-up fields
  const [fullName, setFullName] = useState('');
  const [signupUsername, setSignupUsername] = useState('');
  const [signupPassword, setSignupPassword] = useState('');
  const [contact, setContact] = useState('');

  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const rolePlaceholder = ROLE_PLACEHOLDERS[selectedRole];

  const handleRoleChange = (role: UserRole) => {
    setSelectedRole(role);
    setErrorMsg(null);
  };

  const handleFillSample = (account: SampleUser) => {
    setMode('login');
    setSelectedRole(account.role);
    setUsername(account.username);
    setPassword(account.password);
    setErrorMsg(null);
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const typedUser = username.trim();
    const typedPass = password.trim();

    if (!typedUser || !typedPass) {
      setErrorMsg(
        `Enter the sample username (${rolePlaceholder.username}) and password (${rolePlaceholder.password}), or click a sample account on the left.`
      );
      return;
    }

    const matched = sampleUsers.find(
      (u) =>
        u.username.toLowerCase() === typedUser.toLowerCase() &&
        u.password === typedPass
    );

    if (!matched) {
      setErrorMsg(
        'Username or password did not match any sample account. Select a sample account on the left or create one with Create account.'
      );
      return;
    }

    onLoginSuccess(matched);
  };

  const handleSignupSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const cleanName = fullName.trim() || rolePlaceholder.fullName;
    const cleanUser = signupUsername.trim() || rolePlaceholder.signupUsername;
    const cleanPass = signupPassword.trim() || rolePlaceholder.password;

    const duplicate = sampleUsers.some(
      (u) => u.username.toLowerCase() === cleanUser.toLowerCase()
    );
    if (duplicate) {
      setErrorMsg(
        `Username "${cleanUser}" already exists. Try another username or sign in with it.`
      );
      return;
    }

    onSignupSuccess({
      role: selectedRole,
      fullName: cleanName,
      username: cleanUser,
      password: cleanPass,
      contact: contact.trim() || undefined,
    });
  };

  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center px-4 py-10"
      style={{ backgroundColor: theme.pageBg, color: theme.textPrimary }}
    >
      <div className="w-full max-w-[880px] space-y-4">
        {/* Standalone Google-style Sign-In Card */}
        <div
          className="rounded-2xl border p-7 sm:p-10 shadow-sm"
          style={{
            backgroundColor: theme.cardBg,
            borderColor: theme.border,
          }}
        >
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-10">
            {/* Left Side: Brand, Heading & Sample Accounts */}
            <div className="md:col-span-5 flex flex-col justify-between gap-6">
              <div className="space-y-4">
                <div className="inline-flex items-center gap-2">
                  <Building2
                    className="w-7 h-7"
                    style={{ color: theme.accentBg }}
                  />
                  <span
                    className="font-bold text-xl tracking-tight"
                    style={{ color: theme.textPrimary }}
                  >
                    NepStay
                  </span>
                </div>

                <div className="space-y-1.5">
                  <h1
                    className="text-2xl sm:text-3xl font-bold tracking-tight"
                    style={{ color: theme.textPrimary }}
                  >
                    {mode === 'login' ? 'Sign in' : 'Create account'}
                  </h1>
                  <p
                    className="text-sm leading-relaxed"
                    style={{ color: theme.textSecondary }}
                  >
                    {mode === 'login'
                      ? 'Continue to your Student, Hostel Owner, or Admin account.'
                      : 'Register a sample Student, Hostel Owner, or Admin account.'}
                  </p>
                </div>

                {authNotice && (
                  <div
                    className="p-3 rounded-lg border text-xs leading-relaxed"
                    style={{
                      backgroundColor: theme.accentSoftBg,
                      borderColor: theme.border,
                      color: theme.accentSoftText,
                    }}
                  >
                    {authNotice}
                  </div>
                )}
              </div>

              {/* Sample Accounts Reference (Quick Fill) */}
              <div
                className="pt-4 border-t space-y-2"
                style={{ borderColor: theme.border }}
              >
                <p
                  className="text-xs font-semibold"
                  style={{ color: theme.textSecondary }}
                >
                  Sample Accounts (click to fill)
                </p>
                <div className="space-y-1.5">
                  {sampleUsers.map((account) => {
                    const roleName =
                      account.role === 'user'
                        ? 'Student'
                        : account.role === 'owner'
                        ? 'Owner'
                        : 'Admin';
                    const isSelectedInForm =
                      username.toLowerCase() === account.username.toLowerCase();
                    return (
                      <button
                        key={account.id}
                        type="button"
                        onClick={() => handleFillSample(account)}
                        className="w-full text-left px-3 py-2 rounded-lg border transition-colors cursor-pointer flex items-center justify-between gap-2"
                        style={{
                          backgroundColor: isSelectedInForm
                            ? theme.accentSoftBg
                            : theme.pageBg,
                          borderColor: isSelectedInForm
                            ? theme.accentBg
                            : theme.border,
                        }}
                      >
                        <div className="min-w-0">
                          <p
                            className="text-xs font-semibold truncate"
                            style={{ color: theme.textPrimary }}
                          >
                            {account.fullName} ·{' '}
                            <span style={{ color: theme.accentSoftText }}>
                              {roleName}
                            </span>
                          </p>
                          <p
                            className="text-[11px] font-mono tabular-nums truncate"
                            style={{ color: theme.textSecondary }}
                          >
                            {account.username} / {account.password}
                          </p>
                        </div>
                        <span
                          className="text-[11px] font-semibold shrink-0"
                          style={{ color: theme.accentSoftText }}
                        >
                          Use
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Right Side: Role Tabs + Form Fields + Actions */}
            <div className="md:col-span-7 flex flex-col justify-center space-y-5">
              {/* Role Selector */}
              <div className="space-y-1.5">
                <label
                  className="block text-xs font-semibold"
                  style={{ color: theme.textSecondary }}
                >
                  Account Role
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {(
                    [
                      { id: 'user', label: 'Student', Icon: GraduationCap },
                      { id: 'owner', label: 'Hostel Owner', Icon: Building2 },
                      { id: 'admin', label: 'Admin', Icon: ShieldCheck },
                    ] as const
                  ).map(({ id, label, Icon }) => {
                    const active = selectedRole === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => handleRoleChange(id)}
                        className="px-3 py-2.5 rounded-lg border flex items-center justify-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap"
                        style={
                          active
                            ? {
                                backgroundColor: theme.accentSoftBg,
                                borderColor: theme.accentBg,
                                color: theme.accentSoftText,
                              }
                            : {
                                backgroundColor: theme.pageBg,
                                borderColor: theme.border,
                                color: theme.textPrimary,
                              }
                        }
                      >
                        <Icon className="w-4 h-4 shrink-0" />
                        <span className="text-xs font-semibold">{label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {errorMsg && (
                <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-700 leading-relaxed">
                  {errorMsg}
                </div>
              )}

              {mode === 'login' ? (
                <form onSubmit={handleLoginSubmit} className="space-y-4">
                  <div>
                    <label
                      htmlFor="login-username"
                      className="block text-xs font-semibold mb-1.5"
                      style={{ color: theme.textPrimary }}
                    >
                      Username
                    </label>
                    <input
                      id="login-username"
                      type="text"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder={`Sample: ${rolePlaceholder.username}`}
                      className="w-full text-sm border rounded-lg px-3.5 py-3 focus:outline-none focus:ring-2"
                      style={{
                        backgroundColor: theme.cardBg,
                        borderColor: theme.border,
                        color: theme.textPrimary,
                      }}
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="login-password"
                      className="block text-xs font-semibold mb-1.5"
                      style={{ color: theme.textPrimary }}
                    >
                      Password
                    </label>
                    <div className="relative">
                      <input
                        id="login-password"
                        type={showPassword ? 'text' : 'password'}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder={`Sample: ${rolePlaceholder.password}`}
                        className="w-full text-sm border rounded-lg pl-3.5 pr-10 py-3 focus:outline-none focus:ring-2"
                        style={{
                          backgroundColor: theme.cardBg,
                          borderColor: theme.border,
                          color: theme.textPrimary,
                        }}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((s) => !s)}
                        aria-label={
                          showPassword ? 'Hide password' : 'Show password'
                        }
                        className="absolute right-3 top-1/2 -translate-y-1/2 p-1 cursor-pointer"
                        style={{ color: theme.textSecondary }}
                      >
                        {showPassword ? (
                          <EyeOff className="w-4 h-4" />
                        ) : (
                          <Eye className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                    <p
                      className="text-xs mt-1.5"
                      style={{ color: theme.textSecondary }}
                    >
                      {rolePlaceholder.label} placeholder:{' '}
                      <span className="font-mono font-semibold">
                        {rolePlaceholder.username}
                      </span>{' '}
                      /{' '}
                      <span className="font-mono font-semibold">
                        {rolePlaceholder.password}
                      </span>
                    </p>
                  </div>

                  <div className="pt-3 flex items-center justify-between gap-4">
                    <button
                      type="button"
                      onClick={() => {
                        setMode('signup');
                        setErrorMsg(null);
                      }}
                      className="text-sm font-semibold cursor-pointer hover:underline whitespace-nowrap"
                      style={{ color: theme.accentSoftText }}
                    >
                      Create account
                    </button>

                    <button
                      type="submit"
                      className="px-6 py-2.5 rounded-lg text-sm font-semibold cursor-pointer transition-opacity hover:opacity-90 whitespace-nowrap"
                      style={{
                        backgroundColor: theme.accentBg,
                        color: theme.accentText,
                      }}
                    >
                      Sign in
                    </button>
                  </div>
                </form>
              ) : (
                <form onSubmit={handleSignupSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label
                        htmlFor="signup-fullname"
                        className="block text-xs font-semibold mb-1.5"
                        style={{ color: theme.textPrimary }}
                      >
                        Full Name
                      </label>
                      <input
                        id="signup-fullname"
                        type="text"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder={`e.g. ${rolePlaceholder.fullName}`}
                        className="w-full text-sm border rounded-lg px-3.5 py-2.5 focus:outline-none focus:ring-2"
                        style={{
                          backgroundColor: theme.cardBg,
                          borderColor: theme.border,
                          color: theme.textPrimary,
                        }}
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="signup-username"
                        className="block text-xs font-semibold mb-1.5"
                        style={{ color: theme.textPrimary }}
                      >
                        Username
                      </label>
                      <input
                        id="signup-username"
                        type="text"
                        value={signupUsername}
                        onChange={(e) => setSignupUsername(e.target.value)}
                        placeholder={`e.g. ${rolePlaceholder.signupUsername}`}
                        className="w-full text-sm border rounded-lg px-3.5 py-2.5 focus:outline-none focus:ring-2"
                        style={{
                          backgroundColor: theme.cardBg,
                          borderColor: theme.border,
                          color: theme.textPrimary,
                        }}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label
                        htmlFor="signup-contact"
                        className="block text-xs font-semibold mb-1.5"
                        style={{ color: theme.textPrimary }}
                      >
                        Phone or Email (Optional)
                      </label>
                      <input
                        id="signup-contact"
                        type="text"
                        value={contact}
                        onChange={(e) => setContact(e.target.value)}
                        placeholder="98XXXXXXXX or name@example.com"
                        className="w-full text-sm border rounded-lg px-3.5 py-2.5 focus:outline-none focus:ring-2"
                        style={{
                          backgroundColor: theme.cardBg,
                          borderColor: theme.border,
                          color: theme.textPrimary,
                        }}
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="signup-password"
                        className="block text-xs font-semibold mb-1.5"
                        style={{ color: theme.textPrimary }}
                      >
                        Sample Password
                      </label>
                      <input
                        id="signup-password"
                        type="text"
                        value={signupPassword}
                        onChange={(e) => setSignupPassword(e.target.value)}
                        placeholder={`e.g. ${rolePlaceholder.password}`}
                        className="w-full text-sm border rounded-lg px-3.5 py-2.5 focus:outline-none focus:ring-2"
                        style={{
                          backgroundColor: theme.cardBg,
                          borderColor: theme.border,
                          color: theme.textPrimary,
                        }}
                      />
                    </div>
                  </div>

                  <div className="pt-3 flex items-center justify-between gap-4">
                    <button
                      type="button"
                      onClick={() => {
                        setMode('login');
                        setErrorMsg(null);
                      }}
                      className="text-sm font-semibold cursor-pointer hover:underline whitespace-nowrap"
                      style={{ color: theme.accentSoftText }}
                    >
                      Sign in instead
                    </button>

                    <button
                      type="submit"
                      className="px-6 py-2.5 rounded-lg text-sm font-semibold cursor-pointer transition-opacity hover:opacity-90 whitespace-nowrap"
                      style={{
                        backgroundColor: theme.accentBg,
                        color: theme.accentText,
                      }}
                    >
                      Sign up as {rolePlaceholder.label}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>

        {/* Standalone Footer Bar (apart from website nav) */}
        <div
          className="px-2 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs"
          style={{ color: theme.textSecondary }}
        >
          <button
            type="button"
            onClick={onBackToApp}
            className="inline-flex items-center gap-1.5 font-medium cursor-pointer hover:underline"
            style={{ color: theme.textPrimary }}
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Browse Hostels</span>
          </button>

          <div className="flex items-center gap-3">
            <span>
              Sample login page for testing Student, Hostel Owner, and Admin
              roles
            </span>
            <button
              type="button"
              onClick={onToggleDark}
              aria-label={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              className="p-1.5 rounded-lg border cursor-pointer shrink-0"
              style={{
                borderColor: theme.border,
                color: theme.textSecondary,
                backgroundColor: theme.cardBg,
              }}
            >
              {isDark ? (
                <Sun className="w-3.5 h-3.5" />
              ) : (
                <Moon className="w-3.5 h-3.5" />
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
