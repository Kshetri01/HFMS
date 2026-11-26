import { useState, useRef, useEffect } from 'react';
import {
  HelpCircle,
  X,
  Send,
  RotateCcw,
  ShieldCheck,
} from 'lucide-react';
import { Hostel, Language, UserRole } from '../types/hfms';
import { ThreeColorTheme } from '../themes';
import {
  Coordinates,
  calculateDistanceKm,
  formatDistanceLabel,
} from '../utils/location';

export interface MapsSourceItem {
  title: string;
  uri: string;
  placeId?: string;
  snippets?: string[];
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  isFallback?: boolean;
}

interface ChatbotDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  theme: ThreeColorTheme;
  role: UserRole;
  hostels: Hostel[];
  userCoords: Coordinates | null;
  selectedArea: string;
  lang: Language;
}

interface PredefinedQuestion {
  id: string;
  label: string;
  keywords: string[];
  answer: () => string;
}

function renderFormattedText(text: string) {
  const lines = text.split('\n');
  return (
    <div className="space-y-1.5 text-xs sm:text-[13px] leading-relaxed">
      {lines.map((line, idx) => {
        const trimmed = line.trim();
        if (!trimmed) return <div key={idx} className="h-1" />;

        const parts = trimmed.split(/(\*\*[^*]+\*\*)/g).map((part, pIdx) => {
          if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
            return (
              <strong key={pIdx} className="font-semibold">
                {part.slice(2, -2)}
              </strong>
            );
          }
          return <span key={pIdx}>{part}</span>;
        });

        if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
          return (
            <div key={idx} className="flex gap-1.5 pl-1">
              <span>•</span>
              <span className="flex-1">{parts}</span>
            </div>
          );
        }

        return <p key={idx}>{parts}</p>;
      })}
    </div>
  );
}

export function ChatbotDrawer({
  isOpen,
  onClose,
  theme,
  hostels,
  userCoords,
  lang,
}: ChatbotDrawerProps) {
  const verifiedHostels = hostels.filter((h) => h.verified);

  const predefinedQuestions: PredefinedQuestion[] = [
    {
      id: 'budget',
      label: 'Which verified hostels fit under NPR 12,000/month?',
      keywords: ['budget', '12000', '12,000', 'cheap', 'price', 'npr', 'affordable', 'under'],
      answer: () => {
        const matching = verifiedHostels.filter((h) => h.minPriceNpr <= 12000);
        if (matching.length === 0) {
          return 'No verified hostels currently start at or below NPR 12,000/month. Use the Filters bar to raise your monthly NPR budget.';
        }
        const list = matching
          .map(
            (h) =>
              `- **${h.name}** (${h.area}, ${h.forWhom}): from **NPR ${h.minPriceNpr.toLocaleString()}/month**`
          )
          .join('\n');
        return `Here are the Admin-verified hostels starting at **NPR 12,000/month or less**:\n${list}\n\nOpen **View Details** on any card to check specific room seater rates.`;
      },
    },
    {
      id: 'rooms',
      label: 'Which hostels have 1-seater or 2-seater rooms available?',
      keywords: ['1-seater', '2-seater', 'seater', 'single', 'double', 'room', 'bed', 'available'],
      answer: () => {
        const list = verifiedHostels
          .map((h) => {
            const matchingRooms = h.rooms.filter(
              (r) => (r.seater === 1 || r.seater === 2) && r.availableBeds > 0
            );
            if (matchingRooms.length === 0) return null;
            const summary = matchingRooms
              .map(
                (r) =>
                  `${r.seater}-seater (NPR ${r.monthlyPriceNpr.toLocaleString()}/mo, ${r.availableBeds} left)`
              )
              .join(', ');
            return `- **${h.name}** (${h.area}): ${summary}`;
          })
          .filter(Boolean)
          .join('\n');
        return list
          ? `Hostels with open **1-seater or 2-seater** beds right now:\n${list}`
          : 'No 1-seater or 2-seater beds are currently open. Check 3-seater or 4-seater options using the Filters panel.';
      },
    },
    {
      id: 'meals',
      label: 'Are meals included in the monthly NPR fee?',
      keywords: ['meal', 'food', 'menu', 'breakfast', 'lunch', 'dinner', 'snacks', 'included'],
      answer: () =>
        'Yes! All verified student hostels listed on NepStay include **4 daily meals** (Breakfast, Lunch, Afternoon Snacks, and Dinner) in their monthly NPR rate.\n\nTo inspect the exact 7-day menu for any hostel, click **View Details → Weekly Food Menu**. Note that special dietary adjustments should be confirmed directly with the hostel owner via **Book or Inquire**.',
    },
    {
      id: 'gps',
      label: 'How does GPS distance & Map View work?',
      keywords: ['gps', 'location', 'distance', 'map', 'near', 'far', 'kirtipur', 'balkhu', 'kalanki', 'patan'],
      answer: () => {
        if (userCoords) {
          const sorted = [...verifiedHostels]
            .map((h) => ({
              h,
              dist: calculateDistanceKm(userCoords, { lat: h.lat, lng: h.lng }),
            }))
            .sort((a, b) => a.dist - b.dist)
            .slice(0, 3)
            .map(
              ({ h, dist }) =>
                `- **${h.name}** (${h.area}): **${formatDistanceLabel(dist, lang)}**`
            )
            .join('\n');
          return `Your opt-in GPS is currently **active**. Closest verified hostels to you:\n${sorted}\n\nSwitch to **Map View** in the area toolbar to view clickable pins and popups on Google Maps.`;
        }
        return 'NepStay respects your privacy—GPS is **off by default**, so cards only display area names (like Kirtipur, Balkhu, Kalanki, Sanepa, or Patan).\n\nClick **Use GPS** in the location toolbar if you want to calculate distances from your current position, or switch to **Map View** to inspect pins on Google Maps.';
      },
    },
    {
      id: 'booking',
      label: 'How do I book a room or contact a hostel owner?',
      keywords: ['book', 'booking', 'inquire', 'contact', 'owner', 'visit', 'reserve', 'pay'],
      answer: () =>
        'You can contact an owner directly in 3 steps:\n- Open **View Details** on your preferred hostel.\n- Choose your **Room Type** (1–4 seater) and **Move-in Date** in the **Book or Inquire** form.\n- Write your question (e.g., visit timing or dietary needs) and click **Send Booking Request**.\n\nYou can track Pending / Accepted requests anytime from your **Dashboard**. Optional eSewa / Khalti deposits happen only after owner confirmation.',
    },
    {
      id: 'verification',
      label: 'How do Admin verification & complaint reports work?',
      keywords: ['verify', 'verified', 'admin', 'report', 'complaint', 'safe', 'trust', 'fake'],
      answer: () =>
        'Every hostel shown in student search is **Admin-verified** (owners submit business/ward registration, PAN/citizenship, and lease proof before going live).\n\nIf you ever spot inaccurate pricing, hygiene issues, or a suspicious listing, open the hostel → **View Details** → click **Report Listing** at the bottom right to notify the Admin moderation team directly.',
    },
  ];

  const initialGreeting: ChatMessage = {
    id: 'welcome',
    role: 'model',
    text:
      lang === 'en'
        ? 'Namaste! Choose one of the **predefined student questions** below for an instant answer from verified NepStay data.'
        : 'नमस्ते! तल दिइएका पूर्वनिर्धारित विद्यार्थी प्रश्नहरू मध्ये एक छान्नुहोस्।',
  };

  const [messages, setMessages] = useState<ChatMessage[]>([initialGreeting]);
  const [input, setInput] = useState('');

  const threadEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (isOpen) {
      threadEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen]);

  if (!isOpen) return null;

  const findMatchingPredefined = (query: string): PredefinedQuestion | null => {
    const normalized = query.toLowerCase().trim();
    if (!normalized) return null;

    // Exact label match first
    const exact = predefinedQuestions.find(
      (q) => q.label.toLowerCase() === normalized
    );
    if (exact) return exact;

    // Score by keyword overlap (require >= 1 strong keyword hit)
    let best: PredefinedQuestion | null = null;
    let bestScore = 0;
    for (const q of predefinedQuestions) {
      const score = q.keywords.reduce(
        (acc, kw) => (normalized.includes(kw) ? acc + 1 : acc),
        0
      );
      if (score > bestScore) {
        bestScore = score;
        best = q;
      }
    }
    return bestScore > 0 ? best : null;
  };

  const handleAsk = (questionText: string, predefined?: PredefinedQuestion) => {
    const trimmed = questionText.trim();
    if (!trimmed) return;

    const userMsg: ChatMessage = {
      id: `u_${Date.now()}`,
      role: 'user',
      text: trimmed,
    };

    const matched = predefined ?? findMatchingPredefined(trimmed);

    const botMsg: ChatMessage = matched
      ? {
          id: `m_${Date.now() + 1}`,
          role: 'model',
          text: matched.answer(),
        }
      : {
          id: `m_${Date.now() + 1}`,
          role: 'model',
          isFallback: true,
          text:
            "I only answer the predefined student questions listed below so responses stay instant and accurate.\n\nIf your question isn't covered here, here is what you can do instead:\n- **Ask a Hostel Owner directly:** Open any hostel card → **View Details** → use the **Book or Inquire** form to ask about visit times, room rules, or custom food requests.\n- **Check Nearby Places:** Open **View Details → Nearby (Google Maps)** or switch to **Map View** to inspect nearby campuses and transit.\n- **Contact Student Support / Admin:** Use **Report Listing** inside any hostel modal for listing/safety issues, or reach the Student Support Desk at **support@nepstaysample.org**.",
        };

    setMessages((prev) => [...prev, userMsg, botMsg]);
    setInput('');
  };

  const handleReset = () => {
    setMessages([initialGreeting]);
    setInput('');
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/40 flex justify-end"
      onClick={onClose}
    >
      <aside
        className="w-full max-w-md h-full flex flex-col shadow-2xl border-l"
        style={{
          backgroundColor: theme.cardBg,
          borderColor: theme.border,
          color: theme.textPrimary,
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div
          className="px-4 py-3.5 border-b flex items-center justify-between gap-2 shrink-0"
          style={{
            backgroundColor: theme.navBg,
            color: theme.navText,
            borderColor: theme.navBorder,
          }}
        >
          <div className="flex items-center gap-2 min-w-0">
            <HelpCircle
              className="w-5 h-5 shrink-0"
              style={{ color: theme.accentBg }}
            />
            <div className="min-w-0">
              <h2 className="font-bold text-sm truncate">
                Ask Hostel Helper
              </h2>
              <p
                className="text-[11px] truncate"
                style={{ color: theme.navMuted }}
              >
                Predefined Student Q&amp;A · Instant Local Answers
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={handleReset}
              title="Reset conversation"
              className="p-1.5 rounded-lg border cursor-pointer"
              style={{
                borderColor: theme.navBorder,
                color: theme.navText,
              }}
            >
              <RotateCcw className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onClose}
              title="Close helper"
              className="p-1.5 rounded-lg border cursor-pointer"
              style={{
                borderColor: theme.navBorder,
                color: theme.navText,
              }}
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Privacy Strip */}
        <div
          className="px-4 py-2 border-b flex items-center gap-1.5 text-[11px] shrink-0"
          style={{
            backgroundColor: theme.softBg,
            borderColor: theme.border,
            color: theme.textSecondary,
          }}
        >
          <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
          <span>
            Answers use verified NepStay listings locally · No personal data
            stored
          </span>
        </div>

        {/* Scrollable Conversation Thread */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {messages.map((msg) => {
            const isUser = msg.role === 'user';
            return (
              <div
                key={msg.id}
                className={`flex flex-col ${
                  isUser ? 'items-end' : 'items-start'
                }`}
              >
                <div
                  className="max-w-[90%] rounded-xl px-3.5 py-2.5 border"
                  style={
                    isUser
                      ? {
                          backgroundColor: theme.accentBg,
                          borderColor: theme.accentBg,
                          color: theme.accentText,
                        }
                      : msg.isFallback
                      ? {
                          backgroundColor: theme.softBg,
                          borderColor: theme.border,
                          color: theme.textPrimary,
                        }
                      : {
                          backgroundColor: theme.pageBg,
                          borderColor: theme.border,
                          color: theme.textPrimary,
                        }
                  }
                >
                  {renderFormattedText(msg.text)}
                </div>
              </div>
            );
          })}
          <div ref={threadEndRef} />
        </div>

        {/* Always-accessible Predefined Student Questions */}
        <div
          className="px-4 py-3 border-t space-y-2 shrink-0 max-h-44 overflow-y-auto"
          style={{
            backgroundColor: theme.pageBg,
            borderColor: theme.border,
          }}
        >
          <p
            className="text-[11px] font-semibold"
            style={{ color: theme.textSecondary }}
          >
            Predefined Student Questions:
          </p>
          <div className="flex flex-wrap gap-1.5">
            {predefinedQuestions.map((q) => (
              <button
                key={q.id}
                type="button"
                onClick={() => handleAsk(q.label, q)}
                className="text-left text-[11px] px-2.5 py-1.5 rounded-lg border cursor-pointer hover:opacity-90 transition-colors"
                style={{
                  backgroundColor: theme.cardBg,
                  borderColor: theme.border,
                  color: theme.textPrimary,
                }}
              >
                {q.label}
              </button>
            ))}
          </div>
        </div>

        {/* Composer */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleAsk(input);
          }}
          className="p-3 border-t flex items-center gap-2 shrink-0"
          style={{
            backgroundColor: theme.cardBg,
            borderColor: theme.border,
          }}
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Pick a question above or type a topic..."
            className="flex-1 text-xs sm:text-sm border rounded-lg px-3 py-2 focus:outline-none"
            style={{
              backgroundColor: theme.pageBg,
              borderColor: theme.border,
              color: theme.textPrimary,
            }}
          />
          <button
            type="submit"
            disabled={!input.trim()}
            className="px-3.5 py-2 rounded-lg text-xs font-semibold inline-flex items-center gap-1 cursor-pointer disabled:opacity-50"
            style={{
              backgroundColor: theme.accentBg,
              color: theme.accentText,
            }}
          >
            <Send className="w-3.5 h-3.5" />
            <span>Ask</span>
          </button>
        </form>
      </aside>
    </div>
  );
}
