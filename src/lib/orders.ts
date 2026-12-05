// Mock orders for the logged-in dashboard (Figma "User dashboard_orders"). The same eight orders and
// photos are shown on desktop, tablet and phone.

export type OrderStatus = "transit" | "progress" | "processing" | "upcoming" | "delivered" | "canceled";
export type DeliveryStatus = "transit" | "pickup" | "progress" | "scheduled" | "delivered" | "canceled";

export type Order = {
  id: string;
  name: string;
  image: string;
  /** Photo is shown smaller inside its tile (as in the Figma crop). */
  inset?: boolean;
  date: string;
  status: OrderStatus;
  delivery: DeliveryStatus;
  arrival: string | null;
  quantity: number;
  price: number;
  productId?: string;
};

export const orders: Order[] = [
  { id: "89746", name: "Danish court lounge", image: "order-danish", date: "25 March 2026", status: "transit", delivery: "transit", arrival: "07 April 2026", quantity: 1, price: 1300, productId: "danish-court-lounge" },
  { id: "45697", name: "Blush Haven Sofa", image: "order-blush", inset: true, date: "1 April 2026", status: "progress", delivery: "pickup", arrival: "11 April 2026", quantity: 1, price: 600 },
  { id: "45698", name: "Lumi Armchair", image: "order-lumi", inset: true, date: "2 April 2026", status: "processing", delivery: "progress", arrival: "12 April 2026", quantity: 1, price: 1200 },
  { id: "25696", name: "Wingback lounge", image: "order-wingback", date: "28 March 2026", status: "upcoming", delivery: "scheduled", arrival: "08 April 2026", quantity: 1, price: 1000 },
  { id: "587896", name: "Windsor Dining Chair", image: "order-windsor", date: "25 Jan 2026", status: "delivered", delivery: "delivered", arrival: "06 Feb 2026", quantity: 1, price: 450 },
  { id: "563678", name: "Linen Retreat Sofa", image: "order-linen", inset: true, date: "06 Feb 2026", status: "canceled", delivery: "canceled", arrival: null, quantity: 1, price: 800 },
  { id: "127563", name: "Soren Loveseat", image: "order-soren", inset: true, date: "31 Jan 2026", status: "delivered", delivery: "delivered", arrival: "10 Feb 2026", quantity: 1, price: 600 },
  { id: "657563", name: "Skyline Tufted Sofa", image: "order-skyline", inset: true, date: "31 Jan 2026", status: "delivered", delivery: "delivered", arrival: "10 Feb 2026", quantity: 1, price: 700 },
];

// Figma "Status Badge" variants: fill, border, text colour and icon.
export const statusStyles: Record<OrderStatus, { label: string; icon: string; iconH?: number; cls: string }> = {
  // Airy chips: a light fill, a stroke in the same hue at low strength, and a dot in the text colour.
  transit: { label: "In transit", icon: "dash-truck", cls: "border-[rgb(72_144_212/0.28)] bg-[rgb(218_233_244/0.45)] text-[#1f6fae]" },
  progress: { label: "In progress", icon: "dash-progress-warn", cls: "border-[rgb(198_140_109/0.32)] bg-[rgb(255_236_186/0.45)] text-[#935031]" },
  processing: { label: "Processing", icon: "dash-history-info", cls: "border-[rgb(72_144_212/0.28)] bg-[rgb(218_233_244/0.45)] text-[#1f6fae]" },
  upcoming: { label: "Upcoming", icon: "dash-progress-neutral", cls: "border-[rgb(166_162_158/0.4)] bg-[rgb(121_114_103/0.05)] text-text-secondary" },
  delivered: { label: "Delivered", icon: "dash-check-success", iconH: 15, cls: "border-[rgb(118_184_160/0.35)] bg-[rgb(185_228_198/0.3)] text-[#10654d]" },
  canceled: { label: "Canceled", icon: "dash-alert-error", cls: "border-[rgb(223_60_60/0.22)] bg-[rgb(255_234_234/0.55)] text-[#b42828]" },
};

// Delivery status: a small dot and coloured text.
export const deliveryStyles: Record<DeliveryStatus, { label: string; dot: string; text: string }> = {
  transit: { label: "In transit", dot: "#6bade7", text: "#298edc" },
  pickup: { label: "Awaiting pickup", dot: "#f7be42", text: "#935031" },
  progress: { label: "In progress", dot: "#6bade7", text: "#298edc" },
  scheduled: { label: "Scheduled", dot: "rgb(166 162 158 / 0.82)", text: "rgb(93 80 71 / 0.78)" },
  delivered: { label: "Delivered", dot: "#76b8a0", text: "#10654d" },
  canceled: { label: "Order canceled", dot: "#df3c3c", text: "#df3c3c" },
};

// Side menu (Figma "Sidemenu", persistent on desktop, a drawer on tablet and phone).
export type SideLink = { label: string; href: string };
export type SideSection = { label?: string; title: string; icon: string; iconW?: number; links?: SideLink[] };

export const sideMenu: SideSection[] = [
  { title: "Home", icon: "dash-home" },
  {
    label: "Account",
    title: "Personal & Security",
    icon: "dash-security",
    links: [
      { label: "Account details", href: "/account/details" },
      { label: "Manage emails", href: "/account/emails" },
      { label: "Social accounts", href: "/account/social" },
      { label: "Change password", href: "/account/password" },
    ],
  },
  {
    label: "Orders",
    title: "Shopping & History",
    icon: "dash-cart",
    iconW: 23,
    links: [
      { label: "Orders", href: "/account/orders" },
      { label: "Returns & claims", href: "/account/returns" },
      { label: "Track deliveries", href: "/account/tracking" },
      { label: "Address book", href: "/account/addresses" },
      { label: "Payment methods", href: "/account/payment" },
    ],
  },
  {
    label: "Community",
    title: "Engagement",
    icon: "dash-star",
    iconW: 25,
    links: [
      { label: "Reviews", href: "/account/reviews" },
      { label: "Wishlist", href: "/account/wishlist" },
    ],
  },
  {
    label: "Help",
    title: "Support",
    icon: "dash-faq",
    iconW: 25,
    links: [
      { label: "Help & FAQ", href: "/account/help" },
      { label: "Settings", href: "/account/settings" },
    ],
  },
];
