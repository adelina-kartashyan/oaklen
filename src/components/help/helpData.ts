// Copy for the Help page (Figma "Oaklen_help" 1920 / 1200 / 390).

export const popular = [
  { label: "Track my order", href: "/account/tracking" },
  { label: "Returns", href: "#topics" },
  { label: "Assembly guide", href: "#topics" },
  { label: "Warranty", href: "#topics" },
];

export const trust = [
  { title: "4.8 / 5", stars: true, text: "Customer satisfaction · 14,200 reviews", icon: "help-trust-yellow", tile: "bg-[rgb(255_231_163/0.41)]" },
  { title: "Under 2 hrs", text: "Average support response time", icon: "help-trust-blue", tile: "bg-[rgb(211_242_254/0.7)]" },
  { title: "30-day returns", text: "Free collection · No questions asked", icon: "help-trust-green", tile: "bg-[rgb(159_224_110/0.23)]" },
];

// Desktop "Most visited topics" image cards, and the phone's list cards (different copy in the 390 frame).
export const topics = [
  {
    overline: "Returns",
    title: "How to return an item",
    text: "Returns, exchanges & refunds.",
    image: "/images/help-returns.webp",
    mobile: { icon: "help-m-return", text: "30-day window · Free collection", check: "No login required" },
  },
  {
    overline: "Delivery",
    mobileOverline: "Shipping",
    title: "Fast & Reliable Delivery",
    text: "Shipping, tracking & arrival.",
    image: "/images/help-delivery.webp",
    mobile: { icon: "help-m-truck", text: "Delivery timelines & options", check: "Standard 3–5 days" },
  },
  {
    overline: "Assembly",
    title: "Step-by-step assembly",
    text: "Video + PDF for every product",
    image: "/images/help-assembly.webp",
    video: true,
    mobile: { icon: "help-m-wrench", text: "Video guide + PDF for every product", check: "Watch video · 3–5 min" },
  },
  {
    overline: "Warranty",
    title: "Warranty & Protection",
    text: "Coverage, claims & support.",
    image: "/images/help-warranty.webp",
    mobile: { icon: "help-m-shield", text: "2-year cover · Make a claim", check: "Materials & craftsmanship" },
  },
];

export const aiChips = [
  "What's your return policy?",
  "How long does delivery take?",
  "Does warranty cover accidental damage?",
  "Can I change my delivery address?",
  "How do I clean my sofa fabric?",
];

// Short canned answers so the prototype's "Ask" responds to the suggested questions.
export const aiAnswers: [RegExp, string][] = [
  [/assembl|instruction/i, "Every product comes with a step-by-step video and a PDF guide, and most pieces take 15–40 minutes. You can also add professional assembly at checkout."],
  [/return|refund|exchange/i, "You have 30 days to return any item. We collect it for free, and refunds reach your card within 3–5 working days of collection."],
  [/deliver|ship|arriv|long/i, "Standard delivery takes 3–5 working days. Larger pieces come with white-glove delivery, and you’ll get a 2-hour window by text the day before."],
  [/warrant|damage|cover/i, "The 2-year warranty covers materials and craftsmanship. Accidental damage isn’t included, but our care team can arrange a repair at cost."],
  [/address|change/i, "Yes. You can change the delivery address within 24 hours of ordering, or any time before your order ships, by contacting support."],
  [/clean|fabric|stain|care/i, "Vacuum fabric weekly on a low setting and blot spills straight away with a damp cloth. Check the care label before using any cleaner."],
];

export type Qa = { q: string; a: string };

export const commonQuestions: Qa[] = [
  {
    q: "Can I change or cancel my order after placing it?",
    a: "Yes — orders can be amended or cancelled within 24 hours of placement by contacting support. After 24 hours, if your item hasn't shipped, we'll do our best to help. Once dispatched, our standard return process applies.",
  },
  { q: "How can I track my order?", a: "Enter your order number in Track your order above, or use the link in your shipping email. You’ll see each delivery milestone and your courier’s contact details." },
  { q: "How long do refunds take to process?", a: "Refunds are issued as soon as we collect the item, and usually reach your account within 3–5 working days." },
  { q: "Do you offer assembly services?", a: "Yes. Add assembly at checkout, or book it later from your account. Every product also has a step-by-step video and a PDF guide." },
  { q: "What does my 2-year warranty cover?", a: "Faults in materials and craftsmanship for two years from delivery, including frames, joints, mechanisms and stitching." },
];

export const careQuestions: Qa[] = [
  { q: "How do I clean upholstered fabric?", a: "Vacuum weekly with a soft brush, rotate cushions, and blot spills with a damp cloth. For stubborn marks, use a mild upholstery cleaner after testing a hidden spot." },
  { q: "How should I care for solid wood surfaces?", a: "Dust with a dry cloth, use coasters and mats, and keep pieces away from direct heat. Re-oil oiled finishes every 6–12 months." },
  { q: "Can I order replacement legs or hardware?", a: "Yes. Contact support with your order number and we’ll send matching legs, fixings or hardware." },
  { q: "How do I request fabric samples?", a: "Order up to 6 free samples from any product page. They arrive within 3–5 working days." },
];

// Phone "accordion-nested": categories that open onto their questions.
export const nestedGroups = [
  { title: "Orders & Returns", text: "30-day window · Free collection", icon: "help-m-orders", items: [commonQuestions[0], commonQuestions[2], commonQuestions[4]] },
  { title: "Delivery & Assembly", text: "Tracking · Assembly services", icon: "help-m-truck", items: [commonQuestions[1], commonQuestions[3]] },
  { title: "Care & Maintenance", text: "Fabric · Wood · Spare parts", icon: "help-m-care", items: careQuestions },
];

export type Topic = { icon: string; title: string; text: string; link: string };

export const categories: { title: string; cards: Topic[] }[] = [
  {
    title: "Care & maintenance",
    cards: [
      { icon: "help-wrench-hover", title: "Assembly instructions", text: "Step-by-step video walkthroughs and downloadable PDFs for every product.", link: "Learn more" },
      { icon: "help-checked-shield", title: "Warranty service", text: "What's covered, how to make a claim, and expected resolution timelines.", link: "Learn more" },
      { icon: "help-care", title: "Care & maintenance", text: "Decode care labels on every fabric, leather, and wood finish with cleaning tips.", link: "Learn more" },
    ],
  },
  {
    title: "Returns & shipping",
    cards: [
      { icon: "help-return", title: "Returns & refunds", text: "30-day window, free collection, and 3–5 day refund timeline.", link: "Start return" },
      { icon: "help-truck30", title: "Shipping options", text: "Delivery timelines, white-glove service, and international shipping info.", link: "Make a claim" },
      { icon: "help-order-tracking", title: "Order tracking", text: "Real-time tracking updates, delivery milestones, and courier contact.", link: "Track order" },
    ],
  },
  {
    title: "Account management",
    cards: [
      { icon: "help-credit-card", title: "Payment & billing", text: "Payment methods, invoices, instalment plans, and billing updates.", link: "Learn more" },
      { icon: "help-settings", title: "Settings", text: "Preferences, notifications, saved addresses, and privacy controls.", link: "Learn more" },
      { icon: "help-user30", title: "Manage account", text: "Update details, change password, or close your account.", link: "Learn more" },
    ],
  },
];

// Figma "Ai assited" dropdown: AI suggestions that match what the person is typing.
export const aiSuggestions: [RegExp, string[]][] = [
  [/ret|refund|exchang|damag|wrong|incorrect/i, ["How do I return an item?", "How long do I have to return an item?", "Can I exchange an item instead of returning it?", "How do I return a damaged or incorrect item?", "Where is my return or refund?"]],
  [/deliv|ship|track|arriv|address|courier|when/i, ["How long does delivery take?", "How do I track my order?", "Can I change my delivery address?", "Do you offer white-glove delivery?", "Can I choose a delivery date?"]],
  [/warr|guarant|claim|repair|broke|cover/i, ["What does my 2-year warranty cover?", "Does warranty cover accidental damage?", "How do I make a warranty claim?", "How long does a repair take?"]],
  [/clean|care|stain|fabric|wood|leather|wash/i, ["How do I clean my sofa fabric?", "How should I care for solid wood surfaces?", "How do I remove a stain from linen?", "Can I order replacement legs or hardware?"]],
  [/assem|build|instruct|tool|screw/i, ["Where can I find assembly instructions?", "Do you offer assembly services?", "How long does assembly take?"]],
];
export const aiDefaultSuggestions = ["How do I return an item?", "How long does delivery take?", "What does my 2-year warranty cover?", "How do I clean my sofa fabric?", "Do you offer assembly services?"];

export function suggestFor(q: string): string[] {
  const t = q.trim();
  if (!t) return aiDefaultSuggestions;
  const all = aiSuggestions.flatMap(([, list]) => list);
  const words = t.toLowerCase().split(/\s+/).filter((w) => w.length > 2);
  const byWords = words.length ? all.filter((s) => words.every((w) => s.toLowerCase().includes(w))) : [];
  const byTopic = aiSuggestions.filter(([re]) => re.test(t)).flatMap(([, list]) => list);
  const merged = [...new Set([...byWords, ...byTopic])];
  return (merged.length ? merged : aiDefaultSuggestions).slice(0, 5);
}
