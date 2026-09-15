import { useState, useRef } from "react";
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, BarChart, Bar,
} from "recharts";

// ─── DGA Platforms Code – Official Design Tokens ─────────────────────────────
const C = {
  green:       "#26634B",   // primary
  greenShade:  "#066058",
  greenTint:   "#27AA8C",   // accent
  greenPastel: "#ACDDC7",
  greenDark:   "#144D3F",
  navy:        "#160F3E",   // sidebar / header
  navyTint:    "#444061",
  yellow:      "#FFC107",   // focus ring / highlight
  gray:        "#323232",
  grayTint:    "#595959",
  grayPastel:  "#EAEAEA",
  bg:          "#F2F4F7",
  white:       "#ffffff",
  red:         "#AF0818",
};

// ─── Types ────────────────────────────────────────────────────────────────────
type Screen = "welcome" | "report-type" | "location" | "photo" | "review" | "thankyou" | "explore" | "explore-place" | "dashboard-home" | "userflow";
type ReportType = "إنارة" | "تشجير" | "نفايات" | "مرافق عامة" | "أخرى";
type ReportStatus = "جديد" | "تحت المعالجة" | "منجز";
type ServiceCategory = "الكل" | "صحة" | "تعليم" | "ترفيه" | "خدمات" | "تسوق" | "عبادة";
type HailNeighborhood = "أشبيليا" | "المصيف" | "صبابة";

interface Report {
  id: string; date: string; type: ReportType; description: string;
  address: string; lat: number; lng: number; hasPhoto: boolean;
  status: ReportStatus; neighborhood: string;
}

interface Place {
  id: string;
  name: string;
  category: Exclude<ServiceCategory, "الكل">;
  neighborhood: HailNeighborhood;
  description: string;
  address: string;
  lat: number;
  lng: number;
  hours: string;
  distanceKm: number;
  highlight: boolean;
  tags: string[];
}

// ─── Mock data ────────────────────────────────────────────────────────────────
const REGION_NAME = "حايل";
const HAIL_NEIGHBORHOODS: HailNeighborhood[] = ["أشبيليا", "المصيف", "صبابة"];

const MOCK_REPORTS: Report[] = [
  { id: "SGA-2024-0041", date: "2024-06-01", type: "إنارة",        description: "عمود إنارة متعطل عند تقاطع شارع الأمير سلطان",     address: "شارع الأمير سلطان، حي أشبيليا",                 lat: 27.5340, lng: 41.7120, hasPhoto: true,  status: "منجز",          neighborhood: "أشبيليا" },
  { id: "SGA-2024-0042", date: "2024-06-03", type: "نفايات",       description: "تراكم النفايات أمام المسجد منذ ثلاثة أيام",         address: "شارع بقعاء، أمام مسجد المصيف",                 lat: 27.5520, lng: 41.6980, hasPhoto: false, status: "تحت المعالجة", neighborhood: "المصيف" },
  { id: "SGA-2024-0043", date: "2024-06-05", type: "تشجير",        description: "شجرة مائلة تشكل خطرًا على المارة",                  address: "شارع الملك عبدالعزيز، حي صبابة",               lat: 27.5180, lng: 41.6750, hasPhoto: true,  status: "جديد",          neighborhood: "صبابة" },
  { id: "SGA-2024-0044", date: "2024-06-07", type: "مرافق عامة",  description: "كسر في رصيف المشاة أمام المدرسة",                   address: "شارع عبدالعزيز بن مساعد، مدرسة أشبيليا",       lat: 27.5365, lng: 41.7155, hasPhoto: true,  status: "تحت المعالجة", neighborhood: "أشبيليا" },
  { id: "SGA-2024-0045", date: "2024-06-09", type: "إنارة",        description: "لمبتان متعطلتان في حديقة الحي",                      address: "حديقة المصيف العامة، شارع الخزامى",            lat: 27.5495, lng: 41.7015, hasPhoto: false, status: "جديد",          neighborhood: "المصيف" },
  { id: "SGA-2024-0046", date: "2024-06-10", type: "أخرى",         description: "باب حديقة عامة مكسور منذ أسبوع",                    address: "حديقة صبابة، شارع الإسكان",                    lat: 27.5205, lng: 41.6780, hasPhoto: false, status: "جديد",          neighborhood: "صبابة" },
  { id: "SGA-2024-0047", date: "2024-06-11", type: "نفايات",       description: "حاوية قمامة ممتلئة بالقرب من السوق",                 address: "سوق المصيف، قرب طريق بقعاء",                   lat: 27.5510, lng: 41.6965, hasPhoto: true,  status: "منجز",          neighborhood: "المصيف" },
];

const MOCK_PLACES: Place[] = [
  // أشبيليا
  {
    id: "PL-01", name: "حديقة أشبيليا العامة", category: "ترفيه", neighborhood: "أشبيليا",
    description: "حديقة واسعة بممرات مشي، ألعاب أطفال، ومساحات خضراء للعائلات في حي أشبيليا.",
    address: "شارع الأمير سلطان، حي أشبيليا، حايل", lat: 27.5340, lng: 41.7120,
    hours: "٦ ص – ١٢ م", distanceKm: 0.4, highlight: true,
    tags: ["عائلات", "مشي", "ألعاب"],
  },
  {
    id: "PL-02", name: "مركز صحي أشبيليا", category: "صحة", neighborhood: "أشبيليا",
    description: "خدمات رعاية أولية، تطعيمات، ومواعيد عيادات تخصصية لسكان الحي.",
    address: "شارع عبدالعزيز بن مساعد، حي أشبيليا، حايل", lat: 27.5365, lng: 41.7155,
    hours: "٨ ص – ٨ م", distanceKm: 0.7, highlight: true,
    tags: ["عيادات", "تطعيمات"],
  },
  {
    id: "PL-03", name: "مدرسة أشبيليا الابتدائية", category: "تعليم", neighborhood: "أشبيليا",
    description: "مدرسة حكومية للمرحلة الابتدائية مع ملعب ومكتبة.",
    address: "شارع الملك خالد، حي أشبيليا، حايل", lat: 27.5325, lng: 41.7100,
    hours: "٧ ص – ٢ م", distanceKm: 0.9, highlight: false,
    tags: ["تعليم", "أطفال"],
  },
  {
    id: "PL-04", name: "مسجد أشبيليا", category: "عبادة", neighborhood: "أشبيليا",
    description: "جامع الحي مع مصلى للنساء ومواقف للسيارات.",
    address: "شارع الأمير نايف، حي أشبيليا، حايل", lat: 27.5355, lng: 41.7135,
    hours: "مفتوح على مدار الساعة", distanceKm: 0.5, highlight: false,
    tags: ["صلاة", "مواقف"],
  },
  // المصيف
  {
    id: "PL-05", name: "حديقة المصيف", category: "ترفيه", neighborhood: "المصيف",
    description: "مساحة ترفيهية مظللة وممرات مشي تخدم سكان شمال حايل.",
    address: "شارع الخزامى، حي المصيف، حايل", lat: 27.5495, lng: 41.7015,
    hours: "٥ ص – ١٢ م", distanceKm: 0.6, highlight: true,
    tags: ["عائلات", "مشي"],
  },
  {
    id: "PL-06", name: "سوق المصيف", category: "تسوق", neighborhood: "المصيف",
    description: "سوق يومي للمنتجات الطازجة والمؤن المنزلية قرب طريق بقعاء.",
    address: "طريق بقعاء، حي المصيف، حايل", lat: 27.5510, lng: 41.6965,
    hours: "٦ ص – ١١ م", distanceKm: 0.8, highlight: true,
    tags: ["خضار", "مؤن"],
  },
  {
    id: "PL-07", name: "مركز صحي المصيف", category: "صحة", neighborhood: "المصيف",
    description: "رعاية أولية وصيدلية داخل المركز لخدمة سكان الحي.",
    address: "شارع النيصية، حي المصيف، حايل", lat: 27.5520, lng: 41.6980,
    hours: "٨ ص – ٨ م", distanceKm: 1.0, highlight: false,
    tags: ["عيادات", "صيدلية"],
  },
  {
    id: "PL-08", name: "ملعب المصيف الرياضي", category: "ترفيه", neighborhood: "المصيف",
    description: "ملعب كرة قدم ومضمار جري مفتوح لسكان الحي.",
    address: "شارع أجا، حي المصيف، حايل", lat: 27.5480, lng: 41.7030,
    hours: "٥ ص – ١١ م", distanceKm: 1.2, highlight: false,
    tags: ["رياضة", "جري"],
  },
  // صبابة
  {
    id: "PL-09", name: "حديقة صبابة", category: "ترفيه", neighborhood: "صبابة",
    description: "حديقة حيّية هادئة مناسبة للعائلات والأطفال.",
    address: "شارع الإسكان، حي صبابة، حايل", lat: 27.5205, lng: 41.6780,
    hours: "٦ ص – ١٢ م", distanceKm: 0.5, highlight: true,
    tags: ["عائلات", "أطفال"],
  },
  {
    id: "PL-10", name: "بلدية حايل – خدمات صبابة", category: "خدمات", neighborhood: "صبابة",
    description: "خدمات بلدية، استقبال البلاغات، ومتابعة المعاملات للمواطنين.",
    address: "شارع الملك عبدالعزيز، حي صبابة، حايل", lat: 27.5180, lng: 41.6750,
    hours: "٧:٣٠ ص – ٢:٣٠ م", distanceKm: 0.7, highlight: true,
    tags: ["بلدية", "معاملات"],
  },
  {
    id: "PL-11", name: "مسجد صبابة", category: "عبادة", neighborhood: "صبابة",
    description: "جامع الحي مع مصلى للنساء ومواقف قريبة.",
    address: "شارع شراف، حي صبابة، حايل", lat: 27.5195, lng: 41.6765,
    hours: "مفتوح على مدار الساعة", distanceKm: 0.4, highlight: false,
    tags: ["صلاة", "مواقف"],
  },
  {
    id: "PL-12", name: "صيدلية صبابة", category: "صحة", neighborhood: "صبابة",
    description: "صيدلية بساعات ممتدة مع خدمة توصيل داخل الحي.",
    address: "شارع لبدة، حي صبابة، حايل", lat: 27.5215, lng: 41.6795,
    hours: "٨ ص – ١٢ م", distanceKm: 0.9, highlight: false,
    tags: ["أدوية", "توصيل"],
  },
];

const SERVICE_CATEGORIES: { key: ServiceCategory; label: string }[] = [
  { key: "الكل", label: "الكل" },
  { key: "صحة", label: "صحة" },
  { key: "تعليم", label: "تعليم" },
  { key: "ترفيه", label: "ترفيه" },
  { key: "خدمات", label: "خدمات" },
  { key: "تسوق", label: "تسوق" },
  { key: "عبادة", label: "عبادة" },
];

const openDirections = (place: Place) => {
  const url = `https://www.google.com/maps/dir/?api=1&destination=${place.lat},${place.lng}&travelmode=walking`;
  window.open(url, "_blank", "noopener,noreferrer");
};

const CHART_MONTHLY = [
  { month: "يناير", اقتراحات: 18 }, { month: "فبراير", اقتراحات: 24 },
  { month: "مارس",  اقتراحات: 31 }, { month: "أبريل",  اقتراحات: 27 },
  { month: "مايو",  اقتراحات: 39 }, { month: "يونيو",  اقتراحات: 47 },
];
const CHART_TYPES = [
  { name: "إنارة", عدد: 12 }, { name: "تشجير", عدد: 8 },
  { name: "نفايات", عدد: 19 }, { name: "مرافق عامة", عدد: 11 }, { name: "أخرى", عدد: 5 },
];
const CHART_NEIGHBORHOODS = [
  { name: "أشبيليا", عدد: 17 }, { name: "المصيف", عدد: 14 }, { name: "صبابة", عدد: 11 },
];

const STATUS_CFG: Record<ReportStatus, { bg: string; text: string; border: string }> = {
  "جديد":          { bg: "#FFF8E1", text: "#B7770D", border: "#FFC107" },
  "تحت المعالجة": { bg: "#E8F0FE", text: "#1A56DB", border: "#93C5FD" },
  "منجز":          { bg: "#ECFDF5", text: "#26634B", border: "#ACDDC7" },
};

// ─── Brand Logo ───────────────────────────────────────────────────────────────
const AinAlHayLogo = ({ size = 44, primary = C.green, accent = C.greenTint, bg = C.white }: {
  size?: number; primary?: string; accent?: string; bg?: string;
}) => (
  <svg width={size} height={size} viewBox="0 0 100 110" fill="none" xmlns="http://www.w3.org/2000/svg">
    {/* Shadow/base oval */}
    <ellipse cx="50" cy="100" rx="22" ry="7" fill={primary} opacity="0.25" />
    {/* Pin body (circle top) */}
    <circle cx="50" cy="42" r="34" fill={primary} />
    {/* Pin pointer triangle */}
    <path d="M28 62 L50 96 L72 62 Z" fill={primary} />
    {/* Eye white area inside pin */}
    <ellipse cx="50" cy="42" rx="26" ry="16" fill={bg} />
    {/* Eye shape – diamond/pointed ends */}
    <path d="M20 42 Q35 26 50 26 Q65 26 80 42 Q65 58 50 58 Q35 58 20 42 Z" fill={bg} />
    {/* Iris */}
    <circle cx="50" cy="42" r="13" fill={accent} />
    {/* Pupil */}
    <circle cx="50" cy="42" r="7.5" fill={primary} />
    {/* Highlight */}
    <circle cx="54" cy="38" r="3" fill={bg} opacity="0.8" />
    <circle cx="46" cy="44" r="1.5" fill={bg} opacity="0.4" />
    {/* Eye lid lines (upper & lower) */}
    <path d="M20 42 Q35 26 50 26 Q65 26 80 42" stroke={primary} strokeWidth="1.5" fill="none" opacity="0.3" />
    <path d="M20 42 Q35 58 50 58 Q65 58 80 42" stroke={primary} strokeWidth="1.5" fill="none" opacity="0.3" />
  </svg>
);

// ─── SVG Icons ────────────────────────────────────────────────────────────────
const IconLighting = ({ size = 40, color = C.green }) => (
  <svg width={size} height={size} viewBox="0 0 40 40" fill="none" stroke={color} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
    <path d="M20 5v2M20 33v2M5 20h2M33 20h2M9.4 9.4l1.4 1.4M29.2 29.2l1.4 1.4M9.4 30.6l1.4-1.4M29.2 10.8l1.4-1.4" />
    <circle cx="20" cy="20" r="7" /><path d="M17 27h6M18 30h4M19 33h2" />
  </svg>
);
const IconTree = ({ size = 40, color = C.green }) => (
  <svg width={size} height={size} viewBox="0 0 40 40" fill="none" stroke={color} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
    {/* ground line */}
    <line x1="10" y1="36" x2="30" y2="36" />
    {/* trunk */}
    <path d="M18 36 L18 28 M22 36 L22 28" />
    {/* canopy – round cloud shape */}
    <path d="M20 7 C12 7 8 13 9 18 C6 19 6 24 10 25 L30 25 C34 24 34 19 31 18 C32 13 28 7 20 7 Z" />
    {/* inner branches */}
    <line x1="20" y1="25" x2="20" y2="18" />
    <line x1="20" y1="21" x2="15" y2="17" />
    <line x1="20" y1="21" x2="25" y2="17" />
  </svg>
);
const IconTrash = ({ size = 40, color = C.green }) => (
  <svg width={size} height={size} viewBox="0 0 40 40" fill="none" stroke={color} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
    <path d="M8 12h24M16 12V9a1 1 0 011-1h6a1 1 0 011 1v3" />
    <path d="M10 12l2 22h16l2-22" /><path d="M16 18v10M20 18v10M24 18v10" />
  </svg>
);
const IconPublic = ({ size = 40, color = C.green }) => (
  <svg width={size} height={size} viewBox="0 0 40 40" fill="none" stroke={color} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
    <rect x="6" y="18" width="28" height="16" rx="1" /><path d="M14 18V14a6 6 0 0112 0v4" />
    <path d="M6 24h28" /><circle cx="14" cy="28" r="2" /><circle cx="26" cy="28" r="2" />
  </svg>
);
const IconOther = ({ size = 40, color = C.green }) => (
  <svg width={size} height={size} viewBox="0 0 40 40" fill="none" stroke={color} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="20" cy="20" r="14" /><path d="M20 15v6M20 25v2" />
  </svg>
);
const IconCamera = ({ color = C.greenTint }) => (
  <svg width="48" height="48" viewBox="0 0 48 48" fill="none" stroke={color} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
    <path d="M8 16h4l4-5h16l4 5h4a2 2 0 012 2v20a2 2 0 01-2 2H8a2 2 0 01-2-2V18a2 2 0 012-2z" />
    <circle cx="24" cy="28" r="7" /><circle cx="24" cy="28" r="4" />
  </svg>
);
const IconPin = ({ color = C.green }) => (
  <svg width="32" height="40" viewBox="0 0 32 40" fill="none">
    <path d="M16 2C9.4 2 4 7.4 4 14c0 9 12 26 12 26s12-17 12-26C28 7.4 22.6 2 16 2z" fill={color} />
    <circle cx="16" cy="14" r="5" fill="white" />
  </svg>
);

// ─── DGA National Header Bar ──────────────────────────────────────────────────
const GovHeader = () => (
  <div style={{ background: C.navy }} className="w-full px-4 py-2 flex items-center justify-between" dir="rtl">
    <div className="flex items-center gap-3">
      <AinAlHayLogo size={32} primary={C.yellow} accent={C.white} bg={C.navy} />
      <div>
        <p className="text-white text-xs font-semibold leading-tight" style={{ fontFamily: "'Noto Naskh Arabic', serif" }}>المملكة العربية السعودية</p>
        <p style={{ color: C.greenPastel, fontFamily: "'Noto Sans Arabic', sans-serif" }} className="text-[10px]">البوابة الوطنية الموحدة</p>
      </div>
    </div>
    <div className="flex items-center gap-2">
      <span style={{ color: C.grayPastel, fontFamily: "'Noto Sans Arabic', sans-serif" }} className="text-[10px]">gov.sa</span>
      <div style={{ background: C.greenTint }} className="w-1.5 h-1.5 rounded-full"/>
    </div>
  </div>
);

// ─── Shared header for citizen screens ───────────────────────────────────────
const CivicHeader = ({ title, onBack }: { title: string; onBack?: () => void }) => (
  <div className="bg-white border-b sticky top-0 z-10" style={{ borderColor: `${C.green}20` }}>
    <GovHeader />
    <div className="px-4 py-3 flex items-center gap-3" dir="rtl">
      {onBack && (
        <button onClick={onBack} className="w-9 h-9 flex items-center justify-center rounded-full transition-colors" style={{ background: `${C.green}10` }}>
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke={C.green} strokeWidth="2" strokeLinecap="round"><path d="M11 4l5 5-5 5M16 9H2" /></svg>
        </button>
      )}
      <span className="flex-1 text-right font-semibold text-base" style={{ color: C.navy, fontFamily: "'Noto Naskh Arabic', serif" }}>{title}</span>
      <div className="flex items-center gap-1.5">
        <AinAlHayLogo size={28} primary={C.green} accent={C.greenTint} bg={C.white} />
        <span className="text-xs font-bold" style={{ color: C.green, fontFamily: "'Noto Naskh Arabic', serif" }}>عين الحي</span>
      </div>
    </div>
  </div>
);

const StepDots = ({ current, total }: { current: number; total: number }) => (
  <div className="flex justify-center items-center gap-2 py-4">
    {Array.from({ length: total }).map((_, i) => (
      <div key={i} className="transition-all duration-300 rounded-full h-1.5"
        style={{ width: i === current ? 28 : 20, background: i < current ? C.green : i === current ? C.greenTint : C.grayPastel }} />
    ))}
  </div>
);

// ─── DGA Button ───────────────────────────────────────────────────────────────
const GovBtn = ({ children, onClick, variant = "primary", disabled = false, className = "" }: {
  children: React.ReactNode; onClick?: () => void;
  variant?: "primary" | "outline" | "ghost"; disabled?: boolean; className?: string;
}) => {
  const base = "w-full py-3.5 text-base font-semibold transition-all duration-200 active:scale-[0.98] flex items-center justify-center gap-2";
  const pill = "rounded-full"; // DGA pill buttons
  const styles: Record<string, React.CSSProperties> = {
    primary: { background: disabled ? C.grayPastel : C.green, color: disabled ? C.grayTint : C.white, border: "2px solid transparent" },
    outline: { background: C.white, color: C.green, border: `2px solid ${C.green}` },
    ghost:   { background: "transparent", color: C.grayTint, border: "none" },
  };
  return (
    <button onClick={onClick} disabled={disabled} className={`${base} ${pill} ${className}`} style={styles[variant]}>
      {children}
    </button>
  );
};

// ─── Screen 1: Welcome ────────────────────────────────────────────────────────
const WelcomeScreen = ({ onStart, onExplore, onDashboard }: {
  onStart: () => void; onExplore: () => void; onDashboard: () => void;
}) => (
  <div className="min-h-screen flex flex-col" style={{ background: C.bg, fontFamily: "'Noto Sans Arabic', sans-serif" }} dir="rtl">
    <GovHeader />

    {/* Hero */}
    <div className="pt-10 pb-8 px-6 flex flex-col items-center text-center" style={{ background: `linear-gradient(160deg, ${C.navy} 0%, ${C.green} 100%)` }}>
      <div className="w-20 h-20 bg-white rounded-2xl flex items-center justify-center shadow-xl mb-4">
        <AinAlHayLogo size={52} primary={C.green} accent={C.greenTint} bg={C.white} />
      </div>
      <h1 className="text-white text-2xl font-bold mb-1" style={{ fontFamily: "'Noto Naskh Arabic', serif" }}>عين الحي</h1>
      <p style={{ color: C.greenPastel }} className="text-sm mb-3">منصة أحياء منطقة حايل</p>
      <div className="flex items-center gap-2 px-3 py-1.5 rounded-full" style={{ background: "rgba(255,255,255,0.1)", border: `1px solid ${C.yellow}40` }}>
        <div className="w-2 h-2 rounded-full" style={{ background: C.yellow }}/>
        <span className="text-white text-xs" style={{ fontFamily: "'Noto Sans Arabic', sans-serif" }}>نظام التصميم الموحد – DGA Platforms Code</span>
      </div>
    </div>

    <div className="flex-1 px-5 py-7 max-w-sm mx-auto w-full space-y-3">
      <GovBtn onClick={onStart}>ابدأ الاقتراح</GovBtn>
      <p className="text-center text-xs -mt-1 mb-2" style={{ color: C.grayTint }}>لا يتطلب تسجيل دخول</p>

      <GovBtn onClick={onExplore} variant="outline">
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke={C.green} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="8" cy="8" r="6"/><path d="M8 4v4l2.5 1.5"/><path d="M3 11.5C4.2 13 6 14 8 14s3.8-1 5-2.5"/>
        </svg>
        استكشاف الحي
      </GovBtn>
      <p className="text-center text-xs -mt-1 mb-2" style={{ color: C.grayTint }}>خدمات وأبرز الأماكن مع الاتجاهات</p>

      <div className="pt-4" style={{ borderTop: `1px solid ${C.grayPastel}` }}>
        <GovBtn onClick={onDashboard} variant="outline">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke={C.green} strokeWidth="1.8" strokeLinecap="round">
            <rect x="1" y="1" width="6" height="6" rx="1"/><rect x="9" y="1" width="6" height="6" rx="1"/>
            <rect x="1" y="9" width="6" height="6" rx="1"/><rect x="9" y="9" width="6" height="6" rx="1"/>
          </svg>
          لوحة تحكم الموظف
        </GovBtn>
      </div>
    </div>
  </div>
);

// ─── Screen 2: Report Type ────────────────────────────────────────────────────
const REPORT_TYPES: { type: ReportType; Icon: React.FC<{ size?: number; color?: string }> }[] = [
  { type: "إنارة", Icon: IconLighting }, { type: "تشجير", Icon: IconTree },
  { type: "نفايات", Icon: IconTrash }, { type: "مرافق عامة", Icon: IconPublic },
];

const ReportTypeScreen = ({ onBack, onNext, selected, onSelect, otherText, onOtherText }: {
  onBack: () => void; onNext: () => void; selected: ReportType | null;
  onSelect: (t: ReportType) => void; otherText: string; onOtherText: (v: string) => void;
}) => (
  <div className="min-h-screen flex flex-col" style={{ background: C.bg, fontFamily: "'Noto Sans Arabic', sans-serif" }} dir="rtl">
    <CivicHeader title="اختر نوع الاقتراح" onBack={onBack} />
    <StepDots current={0} total={4} />
    <div className="flex-1 px-4 pb-8">
      <p className="text-sm text-center mb-4" style={{ color: C.grayTint }}>حدد تصنيف الاقتراح الذي تودّ تقديمه</p>
      <div className="grid grid-cols-2 gap-3 mb-3">
        {REPORT_TYPES.map(({ type, Icon }) => {
          const active = selected === type;
          return (
            <button key={type} onClick={() => onSelect(type)}
              className="bg-white rounded-2xl p-5 flex flex-col items-center gap-3 transition-all duration-200 active:scale-[0.97]"
              style={{ border: `2px solid ${active ? C.green : "transparent"}`, boxShadow: active ? `0 0 0 3px ${C.yellow}40` : "0 1px 4px rgba(0,0,0,0.07)" }}>
              <Icon size={44} color={active ? C.green : C.greenTint} />
              <span className="text-sm font-semibold" style={{ color: active ? C.green : C.gray }}>{type}</span>
              {active && <div className="w-5 h-5 rounded-full flex items-center justify-center" style={{ background: C.green }}>
                <svg width="10" height="10" viewBox="0 0 10 10" fill="none"><path d="M2 5l2.5 2.5 3.5-4" stroke="white" strokeWidth="1.5" strokeLinecap="round"/></svg>
              </div>}
            </button>
          );
        })}
      </div>

      {/* "أخرى" row */}
      <button onClick={() => onSelect("أخرى")}
        className="w-full bg-white rounded-2xl p-4 flex items-center gap-4 mb-3 transition-all"
        style={{ border: `2px solid ${selected === "أخرى" ? C.green : "transparent"}`, boxShadow: selected === "أخرى" ? `0 0 0 3px ${C.yellow}40` : "0 1px 4px rgba(0,0,0,0.07)" }}>
        <IconOther size={38} color={selected === "أخرى" ? C.green : C.greenTint} />
        <span className="flex-1 text-right text-sm font-semibold" style={{ color: selected === "أخرى" ? C.green : C.gray }}>أخرى</span>
        {selected === "أخرى" && <div className="w-5 h-5 rounded-full flex items-center justify-center" style={{ background: C.green }}>
          <svg width="10" height="10" viewBox="0 0 10 10" fill="none"><path d="M2 5l2.5 2.5 3.5-4" stroke="white" strokeWidth="1.5" strokeLinecap="round"/></svg>
        </div>}
      </button>

      {selected && (
        <div className="bg-white rounded-2xl p-4 mb-4" style={{ border: `1px solid ${C.green}25` }}>
          <label className="text-sm font-semibold block mb-2" style={{ color: C.gray }}>نوع الاقتراح</label>
          <textarea value={otherText} onChange={(e) => onOtherText(e.target.value.slice(0, 200))} rows={3}
            placeholder="اكتب نوع الاقتراح..."
            className="w-full rounded-xl p-3 text-sm resize-none outline-none transition-colors placeholder:opacity-40"
            style={{ background: C.bg, border: `1px solid ${C.green}25`, color: C.gray, fontFamily: "'Noto Sans Arabic', sans-serif" }} />
          <p className="text-left text-xs mt-1" style={{ color: C.grayTint }}>{otherText.length} / 200</p>
        </div>
      )}
      <GovBtn onClick={onNext} disabled={!selected || !otherText.trim()}>التالي</GovBtn>
    </div>
  </div>
);

// ─── Screen 3: Location ───────────────────────────────────────────────────────
const LocationScreen = ({ onBack, onNext, pinPos, onPinPos }: {
  onBack: () => void; onNext: () => void; pinPos: { x: number; y: number }; onPinPos: (p: { x: number; y: number }) => void;
}) => {
  const mapRef = useRef<HTMLDivElement>(null);
  return (
    <div className="min-h-screen flex flex-col" style={{ background: C.bg, fontFamily: "'Noto Sans Arabic', sans-serif" }} dir="rtl">
      <CivicHeader title="تحديد الموقع" onBack={onBack} />
      <StepDots current={1} total={4} />
      <div className="px-4 pb-2"><p className="text-sm text-center mb-3" style={{ color: C.grayTint }}>اضغط على الخريطة لتحديد موقع الاقتراح</p></div>

      <div ref={mapRef} onClick={(e) => { const r = mapRef.current?.getBoundingClientRect(); if (r) onPinPos({ x: e.clientX - r.left, y: e.clientY - r.top }); }}
        className="relative mx-4 rounded-2xl overflow-hidden cursor-crosshair shadow-md" style={{ height: 300, background: "#E8F2ED" }}>
        <svg width="100%" height="100%" viewBox="0 0 400 300" className="absolute inset-0">
          <rect width="400" height="300" fill="#E8F2ED"/>
          {[60,120,180,240,300].map(x => <line key={`v${x}`} x1={x} y1="0" x2={x} y2="300" stroke="white" strokeWidth="8"/>)}
          {[60,120,180,240].map(y => <line key={`h${y}`} x1="0" y1={y} x2="400" y2={y} stroke="white" strokeWidth="8"/>)}
          {[[10,10,40,40],[70,10,40,40],[130,10,40,40],[190,10,40,40],[250,10,40,40],[310,10,78,40],
            [10,70,40,40],[70,70,88,40],[168,70,58,40],[236,70,64,40],[310,70,78,40],
            [10,130,88,40],[108,130,108,40],[226,130,64,40],[310,130,78,40],
            [10,190,40,40],[70,190,88,40],[168,190,58,40],[236,190,64,40],[310,190,78,40],
            [10,250,40,40],[70,250,40,40],[130,250,40,40],[190,250,40,40],[250,250,40,40],[310,250,78,40],
          ].map(([x,y,w,h],i) => <rect key={i} x={x} y={y} width={w} height={h} rx="3" fill={i%5===0?"#C2DCCF":i%3===0?"#CCE5D9":"#D5EBDF"}/>)}
          <rect x="130" y="190" width="88" height="40" rx="3" fill="#A8D5BC"/>
          <text x="174" y="214" textAnchor="middle" fontSize="9" fill={C.green} fontFamily="Noto Sans Arabic">حديقة الحي</text>
          <text x="200" y="136" textAnchor="middle" fontSize="8" fill={C.grayTint} fontFamily="Noto Sans Arabic">حي أشبيليا – حايل</text>
        </svg>
        <div className="absolute pointer-events-none transition-all duration-150" style={{ left: pinPos.x - 16, top: pinPos.y - 40 }}>
          <IconPin color={C.green}/>
        </div>
        <div className="absolute bottom-2 left-2 bg-white/90 rounded-lg px-2 py-1 text-[10px]" style={{ color: C.gray }}>انقر لتغيير الموقع</div>
      </div>

      <div className="px-4 py-4 space-y-3">
        <div className="bg-white rounded-xl p-3 flex items-center gap-3 shadow-sm" style={{ border: `1px solid ${C.green}18` }}>
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke={C.greenTint} strokeWidth="1.8" strokeLinecap="round"><circle cx="9" cy="9" r="7"/><path d="M9 5v4l3 2"/></svg>
          <div>
            <p className="text-xs font-semibold" style={{ color: C.gray }}>الإحداثيات</p>
            <p className="text-xs font-mono" style={{ color: C.grayTint }}>27.5340° N, 41.7120° E</p>
          </div>
        </div>
        <GovBtn onClick={() => onPinPos({ x: 200, y: 150 })} variant="outline">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke={C.green} strokeWidth="1.8" strokeLinecap="round"><circle cx="8" cy="8" r="3"/><circle cx="8" cy="8" r="6"/></svg>
          تحديد موقعي الحالي
        </GovBtn>
        <GovBtn onClick={onNext}>التالي</GovBtn>
      </div>
    </div>
  );
};

// ─── Screen 4: Photo ──────────────────────────────────────────────────────────
const PhotoScreen = ({ onBack, onNext, photoName, onPhoto }: {
  onBack: () => void; onNext: () => void; photoName: string | null; onPhoto: (n: string | null) => void;
}) => {
  const fileRef = useRef<HTMLInputElement>(null);
  return (
    <div className="min-h-screen flex flex-col" style={{ background: C.bg, fontFamily: "'Noto Sans Arabic', sans-serif" }} dir="rtl">
      <CivicHeader title="إضافة صورة" onBack={onBack} />
      <StepDots current={2} total={4} />
      <div className="flex-1 px-4 pb-8 flex flex-col">
        <p className="text-sm text-center mb-5" style={{ color: C.grayTint }}>أضف صورة لتوضيح الاقتراح (اختياري)</p>
        <div onClick={() => fileRef.current?.click()}
          className="flex-1 max-h-60 rounded-2xl flex flex-col items-center justify-center gap-3 cursor-pointer transition-all"
          style={{ border: `2px dashed ${photoName ? C.green : C.greenTint}`, background: photoName ? `${C.green}08` : C.white }}>
          {photoName ? (
            <>
              <div className="w-14 h-14 rounded-2xl flex items-center justify-center" style={{ background: `${C.green}15` }}>
                <svg width="28" height="28" viewBox="0 0 28 28" fill="none" stroke={C.green} strokeWidth="1.7" strokeLinecap="round"><rect x="2" y="5" width="24" height="19" rx="2"/><circle cx="14" cy="14" r="4"/><path d="M9 5V3a2 2 0 012-2h6a2 2 0 012 2v2"/></svg>
              </div>
              <p className="text-sm font-semibold" style={{ color: C.green }}>{photoName}</p>
              <button onClick={(e) => { e.stopPropagation(); onPhoto(null); }} className="text-xs underline" style={{ color: C.red }}>إزالة الصورة</button>
            </>
          ) : (
            <>
              <IconCamera color={C.greenTint}/>
              <p className="text-sm font-semibold" style={{ color: C.gray }}>إضافة صورة (اختياري)</p>
              <p className="text-xs" style={{ color: C.grayTint }}>اضغط لاختيار صورة من الجهاز</p>
            </>
          )}
        </div>
        <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) onPhoto(f.name); }}/>
        <div className="mt-5 space-y-3">
          <GovBtn onClick={onNext}>التالي</GovBtn>
          <GovBtn onClick={onNext} variant="ghost">تخطي هذه الخطوة</GovBtn>
        </div>
      </div>
    </div>
  );
};

// ─── Screen 5: Review ────────────────────────────────────────────────────────
const ReviewScreen = ({ onBack, onSend, reportType, otherText, photoName }: {
  onBack: () => void; onSend: () => void; reportType: ReportType | null; otherText: string; photoName: string | null;
}) => (
  <div className="min-h-screen flex flex-col" style={{ background: C.bg, fontFamily: "'Noto Sans Arabic', sans-serif" }} dir="rtl">
    <CivicHeader title="مراجعة الاقتراح" onBack={onBack} />
    <StepDots current={3} total={4} />
    <div className="flex-1 px-4 pb-8">
      <p className="text-sm text-center mb-4" style={{ color: C.grayTint }}>راجع تفاصيل الاقتراح قبل الإرسال</p>
      <div className="bg-white rounded-2xl shadow-sm mb-5 overflow-hidden" style={{ border: `1px solid ${C.green}18` }}>
        {[
          { label: "نوع الاقتراح", value: reportType ?? "—" },
          { label: "الوصف", value: otherText || "—" },
          { label: "الموقع", value: "27.5340° N, 41.7120° E · حي أشبيليا، حايل" },
          { label: "الصورة", value: photoName ?? "لم تُرفق صورة" },
        ].map((row, i) => (
          <div key={row.label} className="flex items-start gap-3 px-4 py-3.5" style={{ borderBottom: i < 3 ? `1px solid ${C.grayPastel}` : "none" }}>
            <span className="text-sm w-24 flex-shrink-0 pt-0.5" style={{ color: C.grayTint }}>{row.label}</span>
            <span className="text-sm font-semibold flex-1 text-right" style={{ color: C.gray }}>{row.value}</span>
          </div>
        ))}
      </div>
      <div className="rounded-xl p-4 mb-5 flex gap-3" style={{ background: `${C.greenTint}12`, border: `1px solid ${C.greenTint}30` }}>
        <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke={C.green} strokeWidth="1.8" strokeLinecap="round" className="flex-shrink-0 mt-0.5"><circle cx="9" cy="9" r="7"/><path d="M9 9v4M9 6v1"/></svg>
        <p className="text-xs leading-relaxed" style={{ color: C.green }}>سيتم إرسال اقتراحك إلى الجهة البلدية المختصة وستتلقى رقمًا مرجعيًا للمتابعة.</p>
      </div>
      <GovBtn onClick={onSend}>إرسال الاقتراح</GovBtn>
    </div>
  </div>
);

// ─── Screen 6: Thank You ──────────────────────────────────────────────────────
const ThankyouScreen = ({ reportId }: { reportId: string }) => (
  <div className="min-h-screen flex flex-col items-center justify-center px-6 py-16 text-center bg-white" style={{ fontFamily: "'Noto Sans Arabic', sans-serif" }} dir="rtl">
    <div className="w-24 h-24 rounded-full flex items-center justify-center mb-6" style={{ background: `${C.green}12` }}>
      <svg width="56" height="56" viewBox="0 0 56 56" fill="none" stroke={C.green} strokeWidth="2" strokeLinecap="round">
        <circle cx="28" cy="28" r="24"/>
        <path d="M18 28l8 8 12-16"/>
      </svg>
    </div>
    <h1 className="text-2xl font-bold mb-2" style={{ color: C.navy, fontFamily: "'Noto Naskh Arabic', serif" }}>شكرًا لاقتراحك</h1>
    <p className="text-base mb-7" style={{ color: C.grayTint }}>تم استلام الاقتراح بنجاح</p>

    <div className="bg-white rounded-2xl p-6 w-full max-w-xs mb-5 shadow-sm" style={{ border: `1.5px solid ${C.green}25` }}>
      <p className="text-xs mb-2" style={{ color: C.grayTint }}>رقم الاقتراح المرجعي</p>
      <p className="text-2xl font-bold font-mono tracking-widest" style={{ color: C.green }}>{reportId}</p>
    </div>

    <div className="rounded-xl p-4 w-full max-w-xs text-right" style={{ background: `${C.greenTint}10`, border: `1px solid ${C.greenTint}25` }}>
      <div className="flex gap-2">
        <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke={C.green} strokeWidth="1.8" strokeLinecap="round" className="flex-shrink-0 mt-0.5"><circle cx="9" cy="9" r="7"/><path d="M9 8v4M9 6v1"/></svg>
        <p className="text-xs leading-relaxed" style={{ color: C.gray }}>سيتم التواصل معك من قِبل الجهة البلدية خلال <strong style={{ color: C.green }}>٢٤ ساعة</strong>.</p>
      </div>
    </div>

    <div className="mt-12 flex flex-col items-center gap-2 opacity-40">
      <AinAlHayLogo size={32} primary={C.navy} accent={C.greenTint} bg={C.white} />
      <p className="text-xs" style={{ color: C.grayTint }}>عين الحي — منصة اقتراحات الأحياء</p>
      <p className="text-[10px]" style={{ color: C.grayTint }}>مدعومة بنظام التصميم الموحد · DGA</p>
    </div>
  </div>
);

// ─── Explore: category icon ───────────────────────────────────────────────────
const CategoryIcon = ({ category, size = 22, color = C.green }: {
  category: Place["category"]; size?: number; color?: string;
}) => {
  const props = { width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: color, strokeWidth: 1.7, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  switch (category) {
    case "صحة":
      return <svg {...props}><path d="M12 3v18M3 12h18"/><rect x="4" y="4" width="16" height="16" rx="3"/></svg>;
    case "تعليم":
      return <svg {...props}><path d="M3 10l9-5 9 5-9 5-9-5z"/><path d="M7 12v5c0 1 2.5 3 5 3s5-2 5-3v-5"/><path d="M21 10v6"/></svg>;
    case "ترفيه":
      return <svg {...props}><path d="M12 3c-3 4-7 6.5-7 11a7 7 0 0014 0c0-4.5-4-7-7-11z"/><path d="M10 17h4"/></svg>;
    case "خدمات":
      return <svg {...props}><path d="M4 20V9l8-5 8 5v11"/><path d="M9 20v-6h6v6"/></svg>;
    case "تسوق":
      return <svg {...props}><path d="M4 7h16l-1.5 12H5.5L4 7z"/><path d="M8 7a4 4 0 018 0"/></svg>;
    case "عبادة":
      return <svg {...props}><path d="M12 3l7 4v5c0 4-3 7-7 9-4-2-7-5-7-9V7l7-4z"/><path d="M12 10v5M10 12h4"/></svg>;
    default:
      return <svg {...props}><circle cx="12" cy="12" r="8"/></svg>;
  }
};

// ─── Explore Neighborhood ─────────────────────────────────────────────────────
const ExploreScreen = ({ onBack, onOpenPlace }: {
  onBack: () => void; onOpenPlace: (place: Place) => void;
}) => {
  const [neighborhood, setNeighborhood] = useState<HailNeighborhood | "الكل">("الكل");
  const [category, setCategory] = useState<ServiceCategory>("الكل");
  const [query, setQuery] = useState("");

  const inScope = MOCK_PLACES.filter(p => neighborhood === "الكل" || p.neighborhood === neighborhood);
  const highlights = inScope.filter(p => p.highlight);
  const filtered = inScope.filter(p => {
    const byCat = category === "الكل" || p.category === category;
    const q = query.trim();
    const byQuery = !q || p.name.includes(q) || p.address.includes(q) || p.neighborhood.includes(q) || p.tags.some(t => t.includes(q));
    return byCat && byQuery;
  });

  const serviceCounts = SERVICE_CATEGORIES.filter(c => c.key !== "الكل").map(c => ({
    ...c,
    count: inScope.filter(p => p.category === c.key).length,
  }));

  return (
    <div className="min-h-screen flex flex-col" style={{ background: C.bg, fontFamily: "'Noto Sans Arabic', sans-serif" }} dir="rtl">
      <CivicHeader title="استكشاف الحي" onBack={onBack} />

      <div className="flex-1 px-4 pb-8 pt-4 space-y-5">
        {/* Region intro */}
        <div className="rounded-2xl p-4 text-white" style={{ background: `linear-gradient(145deg, ${C.navy} 0%, ${C.green} 100%)` }}>
          <p className="text-xs mb-1" style={{ color: C.greenPastel }}>منطقة {REGION_NAME}</p>
          <h2 className="text-xl font-bold mb-1" style={{ fontFamily: "'Noto Naskh Arabic', serif" }}>
            {neighborhood === "الكل" ? "أحياء حايل المحددة" : `حي ${neighborhood}`}
          </h2>
          <p className="text-xs leading-relaxed" style={{ color: `${C.white}cc` }}>
            استكشف خدمات وأبرز الأماكن في أشبيليا والمصيف وصبابة مع اتجاهات مباشرة للموقع.
          </p>
          <div className="flex gap-3 mt-3">
            <div className="rounded-xl px-3 py-2 flex-1" style={{ background: "rgba(255,255,255,0.12)" }}>
              <p className="text-[10px]" style={{ color: C.greenPastel }}>الأماكن</p>
              <p className="text-sm font-bold">{inScope.length}</p>
            </div>
            <div className="rounded-xl px-3 py-2 flex-1" style={{ background: "rgba(255,255,255,0.12)" }}>
              <p className="text-[10px]" style={{ color: C.greenPastel }}>أبرز المعالم</p>
              <p className="text-sm font-bold">{highlights.length}</p>
            </div>
            <div className="rounded-xl px-3 py-2 flex-1" style={{ background: "rgba(255,255,255,0.12)" }}>
              <p className="text-[10px]" style={{ color: C.greenPastel }}>الأحياء</p>
              <p className="text-sm font-bold">{HAIL_NEIGHBORHOODS.length}</p>
            </div>
          </div>
        </div>

        {/* Neighborhood picker */}
        <section>
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold text-sm" style={{ color: C.navy, fontFamily: "'Noto Naskh Arabic', serif" }}>اختر الحي</h3>
            <span className="text-xs" style={{ color: C.grayTint }}>منطقة {REGION_NAME}</span>
          </div>
          <div className="flex gap-2 overflow-x-auto pb-1">
            <button onClick={() => setNeighborhood("الكل")}
              className="flex-shrink-0 px-4 py-2 rounded-full text-xs font-semibold transition-all"
              style={{
                background: neighborhood === "الكل" ? C.green : C.white,
                color: neighborhood === "الكل" ? C.white : C.gray,
                border: `1.5px solid ${neighborhood === "الكل" ? C.green : C.grayPastel}`,
              }}>
              كل الأحياء
            </button>
            {HAIL_NEIGHBORHOODS.map(n => (
              <button key={n} onClick={() => setNeighborhood(n)}
                className="flex-shrink-0 px-4 py-2 rounded-full text-xs font-semibold transition-all"
                style={{
                  background: neighborhood === n ? C.green : C.white,
                  color: neighborhood === n ? C.white : C.gray,
                  border: `1.5px solid ${neighborhood === n ? C.green : C.grayPastel}`,
                }}>
                حي {n}
              </button>
            ))}
          </div>
        </section>

        {/* Search */}
        <div className="bg-white rounded-2xl px-3 py-2.5 flex items-center gap-2 shadow-sm" style={{ border: `1px solid ${C.green}18` }}>
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke={C.grayTint} strokeWidth="1.6" strokeLinecap="round">
            <circle cx="7" cy="7" r="5"/><path d="M14 14l-3-3"/>
          </svg>
          <input
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="ابحث عن خدمة أو مكان..."
            className="flex-1 bg-transparent text-sm outline-none placeholder:opacity-40"
            style={{ color: C.gray, fontFamily: "'Noto Sans Arabic', sans-serif" }}
          />
        </div>

        {/* Services */}
        <section>
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold text-sm" style={{ color: C.navy, fontFamily: "'Noto Naskh Arabic', serif" }}>خدمات الحي</h3>
            <span className="text-xs" style={{ color: C.grayTint }}>اختر التصنيف</span>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {serviceCounts.map(s => {
              const active = category === s.key;
              return (
                <button key={s.key} onClick={() => setCategory(active ? "الكل" : s.key)}
                  className="bg-white rounded-2xl p-3 flex flex-col items-center gap-1.5 transition-all active:scale-[0.97]"
                  style={{
                    border: `2px solid ${active ? C.green : "transparent"}`,
                    boxShadow: active ? `0 0 0 3px ${C.yellow}35` : "0 1px 4px rgba(0,0,0,0.06)",
                  }}>
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: `${active ? C.green : C.greenTint}14` }}>
                    <CategoryIcon category={s.key as Place["category"]} color={active ? C.green : C.greenTint} />
                  </div>
                  <span className="text-xs font-semibold" style={{ color: active ? C.green : C.gray }}>{s.label}</span>
                  <span className="text-[10px]" style={{ color: C.grayTint }}>{s.count} أماكن</span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Highlights */}
        {category === "الكل" && !query.trim() && highlights.length > 0 && (
          <section>
            <h3 className="font-semibold text-sm mb-3" style={{ color: C.navy, fontFamily: "'Noto Naskh Arabic', serif" }}>أبرز الأماكن</h3>
            <div className="flex gap-3 overflow-x-auto pb-1 -mx-1 px-1">
              {highlights.map(place => (
                <button key={place.id} onClick={() => onOpenPlace(place)}
                  className="bg-white rounded-2xl p-4 text-right flex-shrink-0 w-56 transition-all active:scale-[0.98] shadow-sm"
                  style={{ border: `1px solid ${C.green}18` }}>
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: `${C.green}12` }}>
                      <CategoryIcon category={place.category} color={C.green} />
                    </div>
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full" style={{ background: `${C.yellow}22`, color: "#B7770D" }}>مميز</span>
                  </div>
                  <p className="text-sm font-semibold mb-1" style={{ color: C.gray }}>{place.name}</p>
                  <p className="text-xs mb-2 line-clamp-2" style={{ color: C.grayTint }}>{place.description}</p>
                  <div className="flex items-center justify-between">
                    <span className="text-[11px]" style={{ color: C.green }}>{place.distanceKm} كم</span>
                    <span className="text-[11px]" style={{ color: C.grayTint }}>حي {place.neighborhood}</span>
                  </div>
                </button>
              ))}
            </div>
          </section>
        )}

        {/* Places list */}
        <section>
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold text-sm" style={{ color: C.navy, fontFamily: "'Noto Naskh Arabic', serif" }}>
              {category === "الكل" ? "جميع الأماكن" : `أماكن ${category}`}
            </h3>
            <span className="text-xs font-bold px-2 py-0.5 rounded-full" style={{ background: `${C.green}15`, color: C.green }}>{filtered.length}</span>
          </div>

          {filtered.length === 0 ? (
            <div className="bg-white rounded-2xl p-8 text-center" style={{ border: `1px solid ${C.green}12` }}>
              <p className="text-sm" style={{ color: C.grayTint }}>لا توجد أماكن مطابقة</p>
            </div>
          ) : (
            <div className="space-y-3">
              {filtered.map(place => (
                <div key={place.id} className="bg-white rounded-2xl p-4 shadow-sm" style={{ border: `1px solid ${C.green}12` }}>
                  <button onClick={() => onOpenPlace(place)} className="w-full text-right">
                    <div className="flex items-start gap-3">
                      <div className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: `${C.greenTint}15` }}>
                        <CategoryIcon category={place.category} color={C.green} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-0.5">
                          <p className="text-sm font-semibold truncate" style={{ color: C.gray }}>{place.name}</p>
                          {place.highlight && (
                            <span className="text-[9px] font-semibold px-1.5 py-0.5 rounded-full flex-shrink-0" style={{ background: `${C.yellow}22`, color: "#B7770D" }}>أبرز</span>
                          )}
                        </div>
                        <p className="text-xs truncate" style={{ color: C.grayTint }}>{place.address}</p>
                        <div className="flex items-center gap-3 mt-1.5">
                          <span className="text-[11px]" style={{ color: C.greenTint }}>حي {place.neighborhood}</span>
                          <span className="text-[11px]" style={{ color: C.green }}>{place.distanceKm} كم</span>
                          <span className="text-[11px]" style={{ color: C.grayTint }}>{place.hours}</span>
                        </div>
                      </div>
                    </div>
                  </button>
                  <div className="mt-3 pt-3 flex gap-2" style={{ borderTop: `1px solid ${C.grayPastel}` }}>
                    <button onClick={() => onOpenPlace(place)}
                      className="flex-1 text-xs font-semibold py-2.5 rounded-full transition-colors"
                      style={{ color: C.green, border: `1.5px solid ${C.green}`, background: C.white }}>
                      التفاصيل
                    </button>
                    <button onClick={() => openDirections(place)}
                      className="flex-1 text-xs font-semibold py-2.5 rounded-full text-white flex items-center justify-center gap-1.5 transition-colors"
                      style={{ background: C.green }}>
                      <svg width="13" height="13" viewBox="0 0 13 13" fill="none" stroke="white" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M2 6.5h8M7 3.5l3 3-3 3"/>
                      </svg>
                      الاتجاهات
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

// ─── Place Detail + Directions ────────────────────────────────────────────────
const PlaceDetailScreen = ({ place, onBack }: { place: Place; onBack: () => void }) => (
  <div className="min-h-screen flex flex-col" style={{ background: C.bg, fontFamily: "'Noto Sans Arabic', sans-serif" }} dir="rtl">
    <CivicHeader title="تفاصيل المكان" onBack={onBack} />

    <div className="flex-1 px-4 pb-8 pt-4 space-y-4">
      {/* Map preview */}
      <div className="relative rounded-2xl overflow-hidden shadow-md" style={{ height: 180, background: "#E8F2ED" }}>
        <svg width="100%" height="100%" viewBox="0 0 400 180" className="absolute inset-0">
          <rect width="400" height="180" fill="#E8F2ED"/>
          {[50,100,150,200,250,300,350].map(x => <line key={`v${x}`} x1={x} y1="0" x2={x} y2="180" stroke="white" strokeWidth="6"/>)}
          {[45,90,135].map(y => <line key={`h${y}`} x1="0" y1={y} x2="400" y2={y} stroke="white" strokeWidth="6"/>)}
          {[[20,20,50,30],[80,20,60,30],[150,20,70,30],[230,20,50,30],[290,20,80,30],
            [20,70,70,30],[100,70,50,30],[160,70,90,30],[260,70,50,30],[320,70,50,30],
            [20,120,50,30],[80,120,80,30],[170,120,50,30],[230,120,70,30],[310,120,60,30],
          ].map(([x,y,w,h],i) => <rect key={i} x={x} y={y} width={w} height={h} rx="3" fill={i%4===0?"#C2DCCF":"#D5EBDF"}/>)}
        </svg>
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-full pointer-events-none">
          <IconPin color={C.green}/>
        </div>
        <div className="absolute bottom-2 left-2 bg-white/90 rounded-lg px-2 py-1 text-[10px]" style={{ color: C.gray }}>
          {place.lat.toFixed(4)}° N, {place.lng.toFixed(4)}° E
        </div>
      </div>

      <div className="bg-white rounded-2xl p-5 shadow-sm space-y-4" style={{ border: `1px solid ${C.green}12` }}>
        <div className="flex items-start gap-3">
          <div className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: `${C.green}12` }}>
            <CategoryIcon category={place.category} size={24} color={C.green} />
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-lg font-bold" style={{ color: C.navy, fontFamily: "'Noto Naskh Arabic', serif" }}>{place.name}</h2>
              {place.highlight && (
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full" style={{ background: `${C.yellow}22`, color: "#B7770D" }}>أبرز الأماكن</span>
              )}
            </div>
            <p className="text-xs mt-1" style={{ color: C.greenTint }}>{place.category} · حي {place.neighborhood} · {REGION_NAME}</p>
          </div>
        </div>

        <p className="text-sm leading-relaxed" style={{ color: C.gray }}>{place.description}</p>

        <div className="space-y-3">
          {[
            { label: "العنوان", value: place.address },
            { label: "ساعات العمل", value: place.hours },
            { label: "المسافة التقريبية", value: `${place.distanceKm} كم سيرًا على الأقدام` },
            { label: "الإحداثيات", value: `${place.lat}, ${place.lng}` },
          ].map((row, i) => (
            <div key={row.label} className="flex items-start gap-3 py-2.5" style={{ borderTop: i === 0 ? `1px solid ${C.grayPastel}` : undefined, borderBottom: `1px solid ${C.grayPastel}` }}>
              <span className="text-xs w-28 flex-shrink-0 pt-0.5" style={{ color: C.grayTint }}>{row.label}</span>
              <span className="text-sm font-semibold flex-1" style={{ color: C.gray }}>{row.value}</span>
            </div>
          ))}
        </div>

        {place.tags.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {place.tags.map(tag => (
              <span key={tag} className="text-xs px-2.5 py-1 rounded-full" style={{ background: `${C.green}10`, color: C.green }}>{tag}</span>
            ))}
          </div>
        )}
      </div>

      <div className="rounded-xl p-4 flex gap-3" style={{ background: `${C.greenTint}12`, border: `1px solid ${C.greenTint}30` }}>
        <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke={C.green} strokeWidth="1.8" strokeLinecap="round" className="flex-shrink-0 mt-0.5">
          <circle cx="9" cy="9" r="7"/><path d="M9 9v4M9 6v1"/>
        </svg>
        <p className="text-xs leading-relaxed" style={{ color: C.green }}>
          اضغط «الاتجاهات» لفتح خرائط Google والانتقال إلى الموقع مباشرة من موقعك الحالي.
        </p>
      </div>

      <GovBtn onClick={() => openDirections(place)}>
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M2 8h10M9 4l4 4-4 4"/>
        </svg>
        الاتجاهات إلى الموقع
      </GovBtn>
    </div>
  </div>
);

// ─── Dashboard sidebar ────────────────────────────────────────────────────────
const DashSidebar = ({ active, onNav }: { active: Screen; onNav: (s: Screen) => void }) => {
  const links: { screen: Screen; label: string; icon: React.ReactNode }[] = [
    { screen: "dashboard-home", label: "لوحة المؤشرات",
      icon: <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><rect x="2" y="2" width="6" height="6" rx="1"/><rect x="10" y="2" width="6" height="6" rx="1"/><rect x="2" y="10" width="6" height="6" rx="1"/><rect x="10" y="10" width="6" height="6" rx="1"/></svg> },
    { screen: "userflow", label: "مخطط التدفق",
      icon: <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><circle cx="4" cy="4" r="2"/><circle cx="14" cy="4" r="2"/><circle cx="4" cy="14" r="2"/><circle cx="14" cy="14" r="2"/><path d="M6 4h6M4 6v6M14 6v6M6 14h6"/></svg> },
    { screen: "welcome", label: "واجهة المواطن",
      icon: <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><circle cx="9" cy="6" r="3"/><path d="M3 16c0-3.3 2.7-6 6-6s6 2.7 6 6"/></svg> },
  ];

  return (
    <aside className="hidden md:flex flex-col w-64 min-h-screen" style={{ background: C.navy, fontFamily: "'Noto Sans Arabic', sans-serif" }} dir="rtl">
      {/* Sidebar header */}
      <div className="p-5" style={{ borderBottom: `1px solid ${C.white}10` }}>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center shadow">
            <AinAlHayLogo size={30} primary={C.green} accent={C.greenTint} bg={C.white} />
          </div>
          <div>
            <p className="text-white font-bold text-sm" style={{ fontFamily: "'Noto Naskh Arabic', serif" }}>عين الحي</p>
            <p className="text-xs" style={{ color: C.greenPastel }}>لوحة التحكم</p>
          </div>
        </div>
      </div>

      {/* DGA badge */}
      <div className="mx-3 mt-3 px-3 py-2 rounded-lg flex items-center gap-2" style={{ background: `${C.yellow}15`, border: `1px solid ${C.yellow}30` }}>
        <div className="w-2 h-2 rounded-full" style={{ background: C.yellow }}/>
        <span className="text-xs font-medium" style={{ color: C.yellow }}>DGA Platforms Code</span>
      </div>

      <nav className="flex-1 p-3 mt-2 space-y-1">
        {links.map((l) => {
          const isActive = active === l.screen;
          return (
            <button key={l.screen} onClick={() => onNav(l.screen)}
              className="w-full flex items-center gap-3 px-3 py-3 rounded-xl text-right transition-all"
              style={{ background: isActive ? `${C.greenTint}25` : "transparent", color: isActive ? C.white : `${C.white}70`,
                borderRight: isActive ? `3px solid ${C.greenTint}` : "3px solid transparent" }}>
              {l.icon}
              <span className="text-sm font-medium">{l.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="p-4" style={{ borderTop: `1px solid ${C.white}10` }}>
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold" style={{ background: C.greenTint }}>م</div>
          <div>
            <p className="text-white text-xs font-semibold">منيره الفهيد</p>
            <p className="text-xs" style={{ color: `${C.white}50` }}>موظف الوكالة التحول الرقمي</p>
          </div>
        </div>
      </div>
    </aside>
  );
};

// ─── Dashboard topbar ─────────────────────────────────────────────────────────
const DashTopBar = ({ title, onNav }: { title: string; onNav: (s: Screen) => void }) => (
  <header className="bg-white px-6 py-4 flex items-center justify-between sticky top-0 z-10" style={{ borderBottom: `1px solid ${C.green}18`, fontFamily: "'Noto Sans Arabic', sans-serif" }} dir="rtl">
    <h2 className="font-bold text-lg" style={{ color: C.navy, fontFamily: "'Noto Naskh Arabic', serif" }}>{title}</h2>
    <div className="flex items-center gap-3">
      <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full" style={{ background: `${C.greenTint}15` }}>
        <div className="w-2 h-2 rounded-full" style={{ background: C.greenTint }}/>
        <span className="text-xs font-medium" style={{ color: C.green }}>مباشر</span>
      </div>
      <div className="flex items-center gap-1 px-2 py-1 rounded-lg" style={{ background: `${C.yellow}15` }}>
        <span className="text-[10px] font-bold" style={{ color: "#B7770D" }}>DGA</span>
      </div>
    </div>
  </header>
);

// ─── Excel export ─────────────────────────────────────────────────────────────
const exportToExcel = (reports: Report[]) => {
  const BOM = "﻿";
  const headers = ["رقم الاقتراح","التاريخ","النوع","العنوان","الحي","خط العرض","خط الطول","صورة","الحالة"];
  const rows = reports.map(r => [r.id,r.date,r.type,r.address,r.neighborhood,r.lat,r.lng,r.hasPhoto?"نعم":"لا",r.status]);
  const csv = [headers,...rows].map(row => row.map(c => `"${c}"`).join(",")).join("\n");
  const blob = new Blob([BOM+csv],{type:"text/csv;charset=utf-8;"});
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a"); a.href=url;
  a.download=`عين_الحي_${new Date().toISOString().slice(0,10)}.csv`; a.click();
  URL.revokeObjectURL(url);
};

// ─── Photo preview modal ──────────────────────────────────────────────────────
const PhotoModal = ({ reportId, onClose }: { reportId: string; onClose: () => void }) => (
  <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: "rgba(22,15,62,0.6)" }} onClick={onClose}>
    <div className="bg-white rounded-2xl overflow-hidden shadow-2xl w-full max-w-md" onClick={e => e.stopPropagation()} dir="rtl">
      <div className="flex items-center justify-between px-4 py-3" style={{ borderBottom: `1px solid ${C.grayPastel}` }}>
        <h3 className="font-semibold text-sm" style={{ color: C.gray }}>معاينة الصورة</h3>
        <div className="flex items-center gap-3">
          <span className="text-xs font-mono" style={{ color: C.green }}>{reportId}</span>
          <button onClick={onClose} className="w-7 h-7 flex items-center justify-center rounded-full transition-colors" style={{ background: C.bg }}>
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke={C.gray} strokeWidth="2" strokeLinecap="round"><path d="M2 2l8 8M10 2L2 10"/></svg>
          </button>
        </div>
      </div>
      <div className="h-60 flex flex-col items-center justify-center gap-3" style={{ background: `${C.green}08` }}>
        <div className="w-16 h-16 rounded-2xl flex items-center justify-center" style={{ background: `${C.green}12` }}>
          <IconCamera color={C.green}/>
        </div>
        <p className="text-sm font-semibold" style={{ color: C.green }}>صورة_الاقتراح_{reportId}.jpg</p>
        <p className="text-xs" style={{ color: C.grayTint }}>١.٢ ميغابايت · JPEG</p>
      </div>
      <div className="px-4 py-3 flex justify-end gap-2">
        <button onClick={onClose} className="text-sm px-4 py-2 rounded-full transition-colors" style={{ color: C.grayTint, border: `1px solid ${C.grayPastel}` }}>إغلاق</button>
        <button className="text-sm font-semibold px-4 py-2 rounded-full flex items-center gap-1.5 text-white transition-colors" style={{ background: C.green }}>
          <svg width="13" height="13" viewBox="0 0 13 13" fill="none" stroke="white" strokeWidth="1.8" strokeLinecap="round"><path d="M6.5 9V2M3 6l3.5 4 3.5-4M2 11h9"/></svg>
          تحميل
        </button>
      </div>
    </div>
  </div>
);

// ─── Dashboard Home ───────────────────────────────────────────────────────────
const DashboardHome = ({ onNav }: { onNav: (s: Screen) => void }) => {
  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState("الكل");
  const [rows, setRows] = useState<Report[]>(MOCK_REPORTS);
  const [previewId, setPreviewId] = useState<string | null>(null);

  const filtered = rows.filter(r => {
    const q = search.toLowerCase();
    const ms = !q || r.id.toLowerCase().includes(q) || r.neighborhood.includes(q) || r.address.includes(q) || r.type.includes(q);
    return ms && (filterType === "الكل" || r.type === filterType);
  });

  const changeStatus = (id: string, status: ReportStatus) =>
    setRows(prev => prev.map(r => r.id === id ? { ...r, status } : r));

  const kpis = [
    { label: "إجمالي الاقتراحات", value: "186", sub: "+12% هذا الشهر", color: C.green },
    { label: "اقتراحات جديدة",    value: "24",  sub: "هذا الأسبوع",    color: C.greenTint },
    { label: "تحت المعالجة",   value: "38",  sub: "٤ أيام متوسط",   color: C.navy },
    { label: "منجزة",           value: "124", sub: "66.7% من الكلي", color: C.greenShade },
  ];

  return (
    <>
    <div className="flex-1 overflow-auto" style={{ background: C.bg, fontFamily: "'Noto Sans Arabic', sans-serif" }} dir="rtl">
      <DashTopBar title="لوحة المؤشرات" onNav={onNav} />
      <div className="p-6 space-y-6">

        {/* KPIs */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {kpis.map(k => (
            <div key={k.label} className="bg-white rounded-2xl p-4 shadow-sm" style={{ border: `1px solid ${C.green}12` }}>
              <div className="w-10 h-10 rounded-xl flex items-center justify-center mb-3" style={{ background: `${k.color}14` }}>
                <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke={k.color} strokeWidth="1.8" strokeLinecap="round"><path d="M9 3v12M3 9h12"/></svg>
              </div>
              <p className="text-xs mb-1" style={{ color: C.grayTint }}>{k.label}</p>
              <p className="font-bold text-2xl" style={{ color: k.color, fontFamily: "'Noto Naskh Arabic', serif" }}>{k.value}</p>
              <p className="text-xs mt-1" style={{ color: C.grayTint }}>{k.sub}</p>
            </div>
          ))}
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="bg-white rounded-2xl p-5 shadow-sm" style={{ border: `1px solid ${C.green}12` }}>
            <h3 className="font-semibold text-sm mb-4" style={{ color: C.gray }}>الاقتراحات الشهرية</h3>
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={CHART_MONTHLY}>
                <CartesianGrid strokeDasharray="3 3" stroke={C.grayPastel} />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: C.grayTint, fontFamily: "Noto Sans Arabic" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: C.grayTint }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ fontFamily: "Noto Sans Arabic", borderRadius: 10, border: `1px solid ${C.green}20` }} />
                <Line type="monotone" dataKey="اقتراحات" stroke={C.green} strokeWidth={2.5} dot={{ fill: C.greenTint, r: 4 }} activeDot={{ r: 6, fill: C.yellow }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <div className="bg-white rounded-2xl p-5 shadow-sm" style={{ border: `1px solid ${C.green}12` }}>
            <h3 className="font-semibold text-sm mb-4" style={{ color: C.gray }}>الاقتراحات حسب النوع</h3>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={CHART_TYPES} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke={C.grayPastel} horizontal={false} />
                <XAxis type="number" tick={{ fontSize: 11, fill: C.grayTint }} axisLine={false} tickLine={false} />
                <YAxis type="category" dataKey="name" tick={{ fontSize: 11, fill: C.gray, fontFamily: "Noto Sans Arabic" }} axisLine={false} tickLine={false} width={72} />
                <Tooltip contentStyle={{ fontFamily: "Noto Sans Arabic", borderRadius: 10, border: `1px solid ${C.green}20` }} />
                <Bar dataKey="عدد" fill={C.greenTint} radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Top neighborhoods */}
        <div className="bg-white rounded-2xl p-5 shadow-sm" style={{ border: `1px solid ${C.green}12` }}>
          <h3 className="font-semibold text-sm mb-4" style={{ color: C.gray }}>أكثر الأحياء إرسالًا للاقتراحات</h3>
          <div className="space-y-3">
            {CHART_NEIGHBORHOODS.map((n, i) => (
              <div key={n.name} className="flex items-center gap-3">
                <span className="text-xs w-4 text-left" style={{ color: C.grayTint }}>{i + 1}</span>
                <span className="text-sm font-medium w-24" style={{ color: C.gray }}>{n.name}</span>
                <div className="flex-1 rounded-full h-2 overflow-hidden" style={{ background: C.grayPastel }}>
                  <div className="h-full rounded-full" style={{ width: `${(n.عدد / 17) * 100}%`, background: `linear-gradient(to left, ${C.greenTint}, ${C.green})` }} />
                </div>
                <span className="text-sm font-bold w-8 text-left" style={{ color: C.green }}>{n.عدد}</span>
              </div>
            ))}
          </div>
        </div>

        {/* ── Reports Table ── */}
        <div className="bg-white rounded-2xl shadow-sm overflow-hidden" style={{ border: `1px solid ${C.green}12` }}>
          <div className="px-5 py-4 flex flex-wrap items-center gap-3 justify-between" style={{ borderBottom: `1px solid ${C.grayPastel}` }}>
            <div className="flex items-center gap-2">
              <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke={C.green} strokeWidth="1.8" strokeLinecap="round">
                <rect x="2" y="2" width="14" height="14" rx="1"/><path d="M2 7h14M2 12h14M7 2v14"/>
              </svg>
              <h3 className="font-semibold text-sm" style={{ color: C.gray }}>سجل الاقتراحات</h3>
              <span className="text-xs font-bold px-2 py-0.5 rounded-full" style={{ background: `${C.green}15`, color: C.green }}>{filtered.length}</span>
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              <div className="flex items-center gap-2 rounded-full px-3 py-2" style={{ background: C.bg }}>
                <svg width="13" height="13" viewBox="0 0 13 13" fill="none" stroke={C.grayTint} strokeWidth="1.5" strokeLinecap="round"><circle cx="5.5" cy="5.5" r="4"/><path d="M11 11l-2.5-2.5"/></svg>
                <input value={search} onChange={e => setSearch(e.target.value)} placeholder="بحث..." className="bg-transparent text-sm outline-none placeholder:opacity-40 w-28" style={{ color: C.gray, fontFamily: "'Noto Sans Arabic', sans-serif" }} />
              </div>
              <select value={filterType} onChange={e => setFilterType(e.target.value)}
                className="text-sm rounded-full px-3 py-2 outline-none cursor-pointer" style={{ background: C.bg, color: C.gray, fontFamily: "'Noto Sans Arabic', sans-serif" }}>
                {["الكل","إنارة","تشجير","نفايات","مرافق عامة","أخرى"].map(t => <option key={t}>{t}</option>)}
              </select>
              <button onClick={() => exportToExcel(filtered)}
                className="flex items-center gap-2 text-sm font-semibold px-4 py-2 rounded-full transition-colors text-white"
                style={{ background: C.green }}>
                <svg width="15" height="15" viewBox="0 0 15 15" fill="none" stroke="white" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M3 2h6l3 3v8a1 1 0 01-1 1H3a1 1 0 01-1-1V3a1 1 0 011-1z"/><path d="M9 2v3h3"/><path d="M5 9l2 2 2-2M7 11V6"/>
                </svg>
                تصدير Excel
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-right min-w-[860px]" style={{ fontFamily: "'Noto Sans Arabic', sans-serif" }}>
              <thead>
                <tr style={{ background: C.bg, borderBottom: `1px solid ${C.grayPastel}` }}>
                  {["رقم الاقتراح","التاريخ","النوع","العنوان","الإحداثيات","الصورة","الحالة"].map(h => (
                    <th key={h} className="px-4 py-3 text-xs font-semibold whitespace-nowrap" style={{ color: C.grayTint }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr><td colSpan={7} className="px-4 py-10 text-center text-sm" style={{ color: C.grayTint }}>لا توجد نتائج مطابقة</td></tr>
                ) : filtered.map((r, i) => (
                  <tr key={r.id} className="transition-colors" style={{ background: i % 2 === 0 ? C.white : `${C.bg}`, borderBottom: `1px solid ${C.grayPastel}` }}>
                    <td className="px-4 py-3.5"><span className="text-sm font-mono font-semibold" style={{ color: C.green }}>{r.id}</span></td>
                    <td className="px-4 py-3.5 text-sm whitespace-nowrap" style={{ color: C.gray }}>{r.date}</td>
                    <td className="px-4 py-3.5 text-sm whitespace-nowrap" style={{ color: C.gray }}>{r.type}</td>
                    <td className="px-4 py-3.5">
                      <p className="text-sm max-w-[190px] truncate" style={{ color: C.gray }} title={r.address}>{r.address}</p>
                      <p className="text-xs mt-0.5" style={{ color: C.grayTint }}>{r.neighborhood}</p>
                    </td>
                    <td className="px-4 py-3.5"><span className="text-xs font-mono" style={{ color: C.grayTint }}>{r.lat}, {r.lng}</span></td>
                    <td className="px-4 py-3.5">
                      {r.hasPhoto ? (
                        <button onClick={() => setPreviewId(r.id)}
                          className="flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1.5 rounded-full transition-colors whitespace-nowrap"
                          style={{ color: C.green, border: `1.5px solid ${C.green}35`, background: `${C.green}08` }}>
                          <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke={C.green} strokeWidth="1.6" strokeLinecap="round"><circle cx="6" cy="6" r="4"/><circle cx="6" cy="6" r="1.5"/></svg>
                          معاينة
                        </button>
                      ) : <span className="text-xs" style={{ color: C.grayPastel }}>لا توجد</span>}
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="relative inline-block">
                        <select value={r.status} onChange={e => changeStatus(r.id, e.target.value as ReportStatus)}
                          className="appearance-none text-xs font-semibold px-3 py-1.5 pr-7 rounded-full cursor-pointer outline-none"
                          style={{ background: STATUS_CFG[r.status].bg, color: STATUS_CFG[r.status].text, border: `1.5px solid ${STATUS_CFG[r.status].border}` }}>
                          <option value="جديد">جديد</option>
                          <option value="تحت المعالجة">تحت المعالجة</option>
                          <option value="منجز">منجز</option>
                        </select>
                        <svg width="9" height="9" viewBox="0 0 9 9" fill="none" className="absolute left-2 top-1/2 -translate-y-1/2 pointer-events-none"
                          stroke={STATUS_CFG[r.status].text} strokeWidth="1.8" strokeLinecap="round"><path d="M1.5 3l3 3 3-3"/></svg>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="px-5 py-3 flex items-center justify-between" style={{ borderTop: `1px solid ${C.grayPastel}`, background: `${C.bg}80` }}>
            <span className="text-xs" style={{ color: C.grayTint }}>عرض {filtered.length} من {rows.length} اقتراح</span>
            <span className="text-xs" style={{ color: C.grayTint }}>آخر تحديث: اليوم ١١:٤٥ ص</span>
          </div>
        </div>
      </div>
    </div>
    {previewId && <PhotoModal reportId={previewId} onClose={() => setPreviewId(null)} />}
    </>
  );
};

// ─── User Flow ────────────────────────────────────────────────────────────────
const UserFlowScreen = ({ onNav }: { onNav: (s: Screen) => void }) => {
  const nodes = [
    { id: "qr",       label: "مسح QR",      sub: "دخول المواطن",    color: C.navy,      icon: "▦" },
    { id: "welcome",  label: "الترحيب",      sub: "عين الحي",        color: C.green,     icon: "🏠" },
    { id: "explore",  label: "استكشاف الحي", sub: "خدمات وأماكن",   color: C.greenTint, icon: "🧭", optional: true },
    { id: "type",     label: "نوع الاقتراح",   sub: "٥ تصنيفات",      color: C.green,     icon: "📋" },
    { id: "desc",     label: "الوصف",        sub: "اختياري",         color: C.greenTint, icon: "✏️", optional: true },
    { id: "location", label: "الموقع",       sub: "خريطة تفاعلية",  color: C.green,     icon: "📍" },
    { id: "photo",    label: "الصورة",       sub: "اختياري",         color: C.greenTint, icon: "📷", optional: true },
    { id: "send",     label: "إرسال",        sub: "مراجعة وإرسال",  color: C.green,     icon: "📤" },
    { id: "thanks",   label: "الشكر",        sub: "رقم مرجعي",      color: C.greenDark, icon: "✅" },
    { id: "dash",     label: "لوحة التحكم", sub: "الموظف البلدي",  color: C.navy,      icon: "📊" },
  ];

  return (
    <div className="flex-1 overflow-auto" style={{ background: C.bg, fontFamily: "'Noto Sans Arabic', sans-serif" }} dir="rtl">
      <DashTopBar title="مخطط تدفق المستخدم" onNav={onNav} />
      <div className="p-6">
        <div className="bg-white rounded-2xl shadow-sm p-6" style={{ border: `1px solid ${C.green}12` }}>
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-semibold text-base" style={{ color: C.gray }}>User Flow – عين الحي</h3>
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold" style={{ background: `${C.navy}10`, color: C.navy }}>
              DGA Platforms Code
            </div>
          </div>

          <div className="overflow-x-auto pb-4">
            <div className="flex items-center gap-0 min-w-max mx-auto w-fit">
              {nodes.map((node, i) => (
                <div key={node.id} className="flex items-center">
                  <div className="flex flex-col items-center w-24">
                    <div className="w-16 h-16 rounded-2xl flex items-center justify-center text-2xl shadow-sm mb-2"
                      style={node.optional
                        ? { background: C.white, border: `2px dashed ${C.greenTint}` }
                        : { background: node.color }}>
                      <span>{node.icon}</span>
                    </div>
                    <p className="text-xs font-semibold text-center leading-tight" style={{ color: C.gray }}>{node.label}</p>
                    <p className="text-[10px] text-center mt-0.5" style={{ color: C.grayTint }}>{node.sub}</p>
                    {node.optional && <span className="mt-1 text-[9px] px-1.5 py-0.5 rounded-full" style={{ color: C.greenTint, border: `1px solid ${C.greenTint}50` }}>اختياري</span>}
                  </div>
                  {i < nodes.length - 1 && (
                    <div className="flex items-center w-7 flex-shrink-0">
                      <div className="w-full h-0.5" style={{ background: `linear-gradient(to left, ${C.greenTint}, ${C.green})` }}/>
                      <svg width="7" height="7" viewBox="0 0 7 7" fill="none" className="-mr-0.5 flex-shrink-0">
                        <path d="M0 3.5h5M2.5 1l3 2.5-3 2.5" stroke={C.green} strokeWidth="1.4" strokeLinecap="round"/>
                      </svg>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="mt-5 pt-5 grid grid-cols-2 md:grid-cols-3 gap-3" style={{ borderTop: `1px solid ${C.grayPastel}` }}>
            {[
              { label: "نقطة البداية",    desc: "مسح QR Code" },
              { label: "خطوات إلزامية",  desc: "٦ خطوات أساسية" },
              { label: "خطوات اختيارية", desc: "الوصف والصورة" },
              { label: "نقطة النهاية",   desc: "رسالة الشكر" },
              { label: "لوحة التحكم",    desc: "استقبال الاقتراحات" },
              { label: "متوسط الوقت",    desc: "أقل من ٢ دقيقة" },
            ].map(item => (
              <div key={item.label} className="rounded-xl p-3" style={{ background: C.bg }}>
                <p className="text-xs font-semibold" style={{ color: C.gray }}>{item.label}</p>
                <p className="text-[11px] mt-0.5" style={{ color: C.grayTint }}>{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

// ─── App Root ─────────────────────────────────────────────────────────────────
export default function App() {
  const [screen, setScreen] = useState<Screen>("welcome");
  const [reportType, setReportType] = useState<ReportType | null>(null);
  const [otherText, setOtherText] = useState("");
  const [pinPos, setPinPos] = useState({ x: 200, y: 150 });
  const [photoName, setPhotoName] = useState<string | null>(null);
  const [reportId] = useState(() => `SGA-2024-${String(Math.floor(Math.random() * 900) + 48).padStart(4, "0")}`);
  const [selectedPlace, setSelectedPlace] = useState<Place | null>(null);

  const isDash = screen.startsWith("dashboard") || screen === "userflow";

  const openPlace = (place: Place) => {
    setSelectedPlace(place);
    setScreen("explore-place");
  };

  return (
    <div className="size-full" style={{ fontFamily: "'Noto Sans Arabic', sans-serif" }}>
      {isDash ? (
        <div className="flex h-full min-h-screen">
          <DashSidebar active={screen} onNav={setScreen} />
          {screen === "dashboard-home" && <DashboardHome onNav={setScreen} />}
          {screen === "userflow" && <UserFlowScreen onNav={setScreen} />}
        </div>
      ) : (
        <div className="max-w-sm mx-auto min-h-screen">
          {screen === "welcome"     && (
            <WelcomeScreen
              onStart={() => setScreen("report-type")}
              onExplore={() => setScreen("explore")}
              onDashboard={() => setScreen("dashboard-home")}
            />
          )}
          {screen === "explore" && (
            <ExploreScreen onBack={() => setScreen("welcome")} onOpenPlace={openPlace} />
          )}
          {screen === "explore-place" && selectedPlace && (
            <PlaceDetailScreen place={selectedPlace} onBack={() => setScreen("explore")} />
          )}
          {screen === "report-type" && <ReportTypeScreen onBack={() => setScreen("welcome")} onNext={() => setScreen("location")} selected={reportType} onSelect={setReportType} otherText={otherText} onOtherText={setOtherText} />}
          {screen === "location"    && <LocationScreen onBack={() => setScreen("report-type")} onNext={() => setScreen("photo")} pinPos={pinPos} onPinPos={setPinPos} />}
          {screen === "photo"       && <PhotoScreen onBack={() => setScreen("location")} onNext={() => setScreen("review")} photoName={photoName} onPhoto={setPhotoName} />}
          {screen === "review"      && <ReviewScreen onBack={() => setScreen("photo")} onSend={() => setScreen("thankyou")} reportType={reportType} otherText={otherText} photoName={photoName} />}
          {screen === "thankyou"    && <ThankyouScreen reportId={reportId} />}
        </div>
      )}
    </div>
  );
}
