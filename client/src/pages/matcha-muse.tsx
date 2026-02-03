import { useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  Camera,
  ChevronRight,
  Image as ImageIcon,
  Link2,
  Loader2,
  Search,
  Sparkles,
  Unlink,
  Wand2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { ScrollArea } from "@/components/ui/scroll-area";
import { toast } from "@/hooks/use-toast";

type Mode = "search" | "vibe";

type Product = {
  id: string;
  name: string;
  brand: string;
  price: string;
  match: number;
  tags: string[];
  color: "matcha" | "cream" | "ink" | "berry";
  image: { bg: string; accent: string; label: string };
};

type Vibe = {
  title: string;
  descriptor: string;
  palette: Array<{ name: string; hsl: string }>;
  keyPieces: string[];
  doMore: string[];
  avoid: string[];
};

function clamp(n: number, min: number, max: number) {
  return Math.min(max, Math.max(min, n));
}

function hashToSeed(input: string) {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

function seededRand(seed: number) {
  // deterministic 0..1
  const x = Math.sin(seed) * 10000;
  return x - Math.floor(x);
}

function makeProducts(seed: number, vibeBias: number): Product[] {
  const catalog: Array<Omit<Product, "id" | "match">> = [
    {
      name: "Milk-tea oversized cardigan",
      brand: "Leafline",
      price: "$68",
      tags: ["layering", "soft knit", "neutral"],
      color: "cream",
      image: {
        bg: "linear-gradient(135deg, hsl(45 43% 97%), hsl(45 36% 92%))",
        accent: "radial-gradient(240px 160px at 80% 20%, hsl(146 42% 34% / 0.14), transparent 60%)",
        label: "cardigan",
      },
    },
    {
      name: "Matcha linen wide-leg trouser",
      brand: "Kitsune Studio",
      price: "$92",
      tags: ["linen", "tailored", "breathable"],
      color: "matcha",
      image: {
        bg: "linear-gradient(135deg, hsl(138 44% 90%), hsl(45 43% 96%))",
        accent: "radial-gradient(240px 160px at 20% 30%, hsl(146 42% 34% / 0.22), transparent 58%)",
        label: "trousers",
      },
    },
    {
      name: "Ink ribbed tank",
      brand: "Common Thread",
      price: "$28",
      tags: ["base layer", "minimal", "stretch"],
      color: "ink",
      image: {
        bg: "linear-gradient(135deg, hsl(155 18% 14%), hsl(155 22% 18%))",
        accent: "radial-gradient(240px 160px at 70% 30%, hsl(45 43% 96% / 0.18), transparent 60%)",
        label: "tank",
      },
    },
    {
      name: "Washed sage chore jacket",
      brand: "Field Notes",
      price: "$118",
      tags: ["utility", "overshirt", "spring"],
      color: "matcha",
      image: {
        bg: "linear-gradient(135deg, hsl(146 32% 44%), hsl(138 44% 90%))",
        accent: "radial-gradient(240px 160px at 20% 20%, hsl(45 43% 96% / 0.22), transparent 58%)",
        label: "jacket",
      },
    },
    {
      name: "Cream pleated midi skirt",
      brand: "Atelier M",
      price: "$74",
      tags: ["pleats", "drape", "polished"],
      color: "cream",
      image: {
        bg: "linear-gradient(135deg, hsl(45 43% 97%), hsl(45 30% 92%))",
        accent: "radial-gradient(240px 160px at 30% 30%, hsl(146 42% 34% / 0.16), transparent 60%)",
        label: "skirt",
      },
    },
    {
      name: "Pistachio mesh flats",
      brand: "Lune",
      price: "$56",
      tags: ["comfort", "everyday", "ballet"],
      color: "matcha",
      image: {
        bg: "linear-gradient(135deg, hsl(138 44% 90%), hsl(45 43% 97%))",
        accent: "radial-gradient(240px 160px at 70% 25%, hsl(146 42% 34% / 0.18), transparent 60%)",
        label: "flats",
      },
    },
    {
      name: "Espresso leather sling bag",
      brand: "Noir Atelier",
      price: "$140",
      tags: ["structured", "daily", "leather"],
      color: "ink",
      image: {
        bg: "linear-gradient(135deg, hsl(155 22% 14%), hsl(155 12% 24%))",
        accent: "radial-gradient(240px 160px at 30% 30%, hsl(138 44% 90% / 0.16), transparent 62%)",
        label: "bag",
      },
    },
    {
      name: "Berry micro-scarf",
      brand: "Silkroom",
      price: "$32",
      tags: ["accent", "silk", "tiny"],
      color: "berry",
      image: {
        bg: "linear-gradient(135deg, hsl(350 60% 82% / 0.85), hsl(45 43% 97%))",
        accent: "radial-gradient(240px 160px at 25% 25%, hsl(146 42% 34% / 0.16), transparent 62%)",
        label: "scarf",
      },
    },
    {
      name: "Cream chunky sneakers",
      brand: "Mono Run",
      price: "$110",
      tags: ["casual", "clean", "comfort"],
      color: "cream",
      image: {
        bg: "linear-gradient(135deg, hsl(45 43% 97%), hsl(45 36% 92%))",
        accent: "radial-gradient(240px 160px at 70% 25%, hsl(155 22% 14% / 0.08), transparent 62%)",
        label: "sneakers",
      },
    },
    {
      name: "Sage cropped trench",
      brand: "Mori Weather",
      price: "$168",
      tags: ["outerwear", "light", "classic"],
      color: "matcha",
      image: {
        bg: "linear-gradient(135deg, hsl(146 30% 40%), hsl(45 43% 96%))",
        accent: "radial-gradient(240px 160px at 20% 20%, hsl(138 44% 90% / 0.18), transparent 60%)",
        label: "trench",
      },
    },
    {
      name: "Ink straight-leg denim",
      brand: "Civic",
      price: "$88",
      tags: ["denim", "clean", "everyday"],
      color: "ink",
      image: {
        bg: "linear-gradient(135deg, hsl(155 22% 14%), hsl(155 22% 20%))",
        accent: "radial-gradient(240px 160px at 75% 25%, hsl(45 43% 96% / 0.16), transparent 62%)",
        label: "denim",
      },
    },
    {
      name: "Cream button-up (crisp poplin)",
      brand: "Soft Standard",
      price: "$64",
      tags: ["shirt", "crisp", "capsule"],
      color: "cream",
      image: {
        bg: "linear-gradient(135deg, hsl(45 43% 97%), hsl(45 30% 92%))",
        accent: "radial-gradient(240px 160px at 25% 25%, hsl(146 42% 34% / 0.12), transparent 62%)",
        label: "button-up",
      },
    },
  ];

  const boosted = catalog
    .map((p, idx) => {
      const r = seededRand(seed + idx * 13);
      const base = 62 + Math.round(r * 28);
      const match = clamp(base + Math.round(vibeBias * 10), 55, 99);
      return {
        id: `p-${idx}`,
        ...p,
        match,
      } as Product;
    })
    .sort((a, b) => b.match - a.match);

  return boosted;
}

function makeVibe(seed: number): Vibe {
  const vibes: Vibe[] = [
    {
      title: "Matcha Minimal",
      descriptor: "soft structure, clean silhouettes, quiet color",
      palette: [
        { name: "matcha", hsl: "146 42% 34%" },
        { name: "cream", hsl: "45 43% 96%" },
        { name: "tea ink", hsl: "155 22% 14%" },
        { name: "pistachio", hsl: "138 44% 90%" },
      ],
      keyPieces: [
        "linen trousers",
        "ribbed tanks",
        "chore jackets",
        "ballet flats",
        "structured sling bag",
      ],
      doMore: [
        "tone-on-tone layers",
        "matte textures (linen, cotton, knit)",
        "simple jewelry",
      ],
      avoid: ["busy prints", "high-shine synthetics", "over-accessorizing"],
    },
    {
      title: "Cozy Clean-Girl",
      descriptor: "cloud knits, neat basics, latte neutrals",
      palette: [
        { name: "oat", hsl: "45 36% 92%" },
        { name: "sage", hsl: "146 30% 40%" },
        { name: "ink", hsl: "155 22% 14%" },
        { name: "olive", hsl: "140 25% 55%" },
      ],
      keyPieces: [
        "oversized cardigans",
        "white button-ups",
        "straight denim",
        "clean sneakers",
      ],
      doMore: ["soft volume", "monochrome sets", "tiny scarf accents"],
      avoid: ["neon", "hard contrast", "too many statement pieces"],
    },
    {
      title: "Modern Quiet Luxury",
      descriptor: "polished staples, restrained details, good fabric",
      palette: [
        { name: "ivory", hsl: "45 43% 97%" },
        { name: "espresso", hsl: "155 22% 12%" },
        { name: "moss", hsl: "146 35% 30%" },
        { name: "stone", hsl: "155 10% 55%" },
      ],
      keyPieces: [
        "pleated skirt",
        "cropped trench",
        "structured bag",
        "minimal flats",
      ],
      doMore: ["tailoring", "clean lines", "subtle texture mixing"],
      avoid: ["logo-heavy pieces", "over-distressing", "cheap-looking shine"],
    },
  ];

  const pick = vibes[seed % vibes.length];
  return pick;
}

function Pill({ label }: { label: string }) {
  return (
    <span
      className="inline-flex items-center rounded-full border bg-card/60 px-2.5 py-1 text-xs text-foreground/80 shadow-[0_1px_0_0_hsl(var(--border)/0.6)]"
      data-testid={`badge-${label.replace(/\s+/g, "-").toLowerCase()}`}
    >
      {label}
    </span>
  );
}

function ProductCard({ product }: { product: Product }) {
  const tint =
    product.color === "matcha"
      ? "from-[hsl(var(--primary)/0.12)] to-transparent"
      : product.color === "cream"
        ? "from-[hsl(45_35%_92%/0.8)] to-transparent"
        : product.color === "berry"
          ? "from-[hsl(350_60%_82%/0.45)] to-transparent"
          : "from-[hsl(155_22%_14%/0.10)] to-transparent";

  return (
    <Card
      className="group relative overflow-hidden rounded-2xl border bg-card/70 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
      data-testid={`card-product-${product.id}`}
    >
      <div className={`absolute inset-0 bg-gradient-to-br ${tint}`} />

      <div className="relative grid grid-cols-[92px_1fr] gap-4 p-4">
        <div
          className="relative overflow-hidden rounded-2xl border bg-card/50"
          data-testid={`img-product-${product.id}`}
          aria-hidden="true"
        >
          <div
            className="absolute inset-0"
            style={{ background: product.image.bg }}
          />
          <div
            className="absolute inset-0"
            style={{ backgroundImage: product.image.accent }}
          />
          <div className="absolute inset-0 grid place-items-center">
            <div className="rounded-full border bg-card/70 px-2.5 py-1 text-[10px] text-foreground/80">
              {product.image.label}
            </div>
          </div>
          <div className="absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-[hsl(var(--card)/0.9)] to-transparent" />
        </div>

        <div className="min-w-0">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div
                className="truncate font-medium text-foreground"
                data-testid={`text-product-name-${product.id}`}
              >
                {product.name}
              </div>
              <div
                className="mt-0.5 text-sm text-muted-foreground"
                data-testid={`text-product-brand-${product.id}`}
              >
                {product.brand}
              </div>
            </div>
            <div className="flex flex-col items-end gap-2">
              <Badge
                variant="secondary"
                className="rounded-full bg-secondary/70"
                data-testid={`text-product-match-${product.id}`}
              >
                {product.match}% match
              </Badge>
              <div
                className="text-sm font-medium text-foreground"
                data-testid={`text-product-price-${product.id}`}
              >
                {product.price}
              </div>
            </div>
          </div>

          <div className="mt-3 flex flex-wrap gap-2">
            {product.tags.map((t) => (
              <Pill key={t} label={t} />
            ))}
          </div>

          <div className="mt-4 flex items-center justify-between">
            <Button
              variant="secondary"
              className="rounded-xl bg-secondary/70 hover:bg-secondary"
              data-testid={`button-save-${product.id}`}
              onClick={() =>
                toast({
                  title: "Saved",
                  description: `${product.name} added to your shortlist.`,
                })
              }
            >
              Save
            </Button>
            <Button
              className="rounded-xl"
              data-testid={`button-view-${product.id}`}
              onClick={() =>
                toast({
                  title: "Mock link",
                  description:
                    "In a real app, this would open the retailer/product page.",
                })
              }
            >
              View
              <ChevronRight className="ml-2 h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>
    </Card>
  );
}

function VibePanel({ vibe }: { vibe: Vibe }) {
  return (
    <Card
      className="relative overflow-hidden rounded-3xl border bg-card/70 p-5 shadow-sm"
      data-testid="card-vibe"
    >
      <div className="absolute -left-24 -top-24 h-56 w-56 rounded-full bg-[hsl(var(--accent)/0.65)] blur-2xl" />
      <div className="absolute -right-24 -bottom-24 h-56 w-56 rounded-full bg-[hsl(var(--primary)/0.16)] blur-2xl" />

      <div className="relative">
        <div className="flex items-start justify-between gap-4">
          <div>
            <div
              className="font-serif text-2xl tracking-tight"
              data-testid="text-vibe-title"
            >
              {vibe.title}
            </div>
            <div
              className="mt-1 text-sm text-muted-foreground"
              data-testid="text-vibe-descriptor"
            >
              {vibe.descriptor}
            </div>
          </div>
          <Badge
            className="rounded-full bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))]"
            data-testid="badge-vibe"
          >
            Your vibe
          </Badge>
        </div>

        <Separator className="my-4" />

        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <div
              className="text-sm font-medium"
              data-testid="text-vibe-palette-title"
            >
              Palette
            </div>
            <div className="mt-2 flex flex-wrap gap-2">
              {vibe.palette.map((p) => (
                <div
                  key={p.name}
                  className="flex items-center gap-2 rounded-full border bg-card/60 px-2.5 py-1.5 text-xs"
                  data-testid={`pill-palette-${p.name}`}
                >
                  <span
                    className="h-3 w-3 rounded-full border"
                    style={{ background: `hsl(${p.hsl})` }}
                  />
                  <span className="text-foreground/80">{p.name}</span>
                </div>
              ))}
            </div>
          </div>

          <div>
            <div
              className="text-sm font-medium"
              data-testid="text-vibe-keypieces-title"
            >
              Key pieces
            </div>
            <div className="mt-2 flex flex-wrap gap-2">
              {vibe.keyPieces.map((k) => (
                <Pill key={k} label={k} />
              ))}
            </div>
          </div>

          <div>
            <div
              className="text-sm font-medium"
              data-testid="text-vibe-domore-title"
            >
              Do more of
            </div>
            <ul className="mt-2 space-y-2 text-sm text-foreground/85">
              {vibe.doMore.map((x) => (
                <li
                  key={x}
                  className="flex gap-2"
                  data-testid={`text-vibe-domore-${x.replace(/\s+/g, "-").toLowerCase()}`}
                >
                  <span className="mt-[0.45rem] h-1.5 w-1.5 rounded-full bg-[hsl(var(--primary))]" />
                  <span>{x}</span>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <div
              className="text-sm font-medium"
              data-testid="text-vibe-avoid-title"
            >
              Avoid
            </div>
            <ul className="mt-2 space-y-2 text-sm text-foreground/85">
              {vibe.avoid.map((x) => (
                <li
                  key={x}
                  className="flex gap-2"
                  data-testid={`text-vibe-avoid-${x.replace(/\s+/g, "-").toLowerCase()}`}
                >
                  <span className="mt-[0.45rem] h-1.5 w-1.5 rounded-full bg-[hsl(7_80%_53%)]" />
                  <span>{x}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </Card>
  );
}

export default function MatchaMusePage() {
  const [mode, setMode] = useState<Mode>("search");
  const [tab, setTab] = useState<"link" | "image">("link");

  const [pinterestLink, setPinterestLink] = useState("");
  const [pinterestHandle, setPinterestHandle] = useState("");
  const [isConnected, setIsConnected] = useState(false);

  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);

  const [isLoading, setIsLoading] = useState(false);
  const [resultsSeed, setResultsSeed] = useState(42);
  const [visibleCount, setVisibleCount] = useState(6);

  const seed = useMemo(() => {
    if (mode === "vibe" && isConnected) return hashToSeed(pinterestHandle || "vibe");
    if (tab === "link" && pinterestLink.trim()) return hashToSeed(pinterestLink.trim());
    if (tab === "image" && imagePreview) return hashToSeed(imagePreview.slice(0, 64));
    return resultsSeed;
  }, [imagePreview, isConnected, mode, pinterestHandle, pinterestLink, resultsSeed, tab]);

  const vibe = useMemo(() => makeVibe(seed), [seed]);
  const products = useMemo(() => {
    // In this prototype, recommendations always come from your vibe.
    // If you're connected, we tune the seed to your handle. Otherwise we fall back to a default vibe seed.
    const vibeSeed = isConnected ? hashToSeed(pinterestHandle || "vibe") : 42;
    return makeProducts(vibeSeed, 1);
  }, [isConnected, pinterestHandle]);

  const visibleProducts = useMemo(() => products.slice(0, visibleCount), [products, visibleCount]);

  async function runSearch() {
    setIsLoading(true);
    try {
      await new Promise((r) => setTimeout(r, 900));
      setResultsSeed((s) => s + 1);
      toast({
        title: "Results ready",
        description:
          mode === "vibe" && isConnected
            ? "We matched products to your pinned style (mock analysis)."
            : "We found similar pieces (mock search).",
      });
    } finally {
      setIsLoading(false);
    }
  }

  function connectPinterest() {
    const handle = pinterestHandle.trim().replace(/^@/, "");
    if (!handle) {
      toast({
        title: "Add your handle",
        description: "Type a Pinterest handle to connect.",
      });
      return;
    }
    setIsLoading(true);
    setTimeout(() => {
      setIsConnected(true);
      setMode("vibe");
      setPinterestHandle(handle);
      setIsLoading(false);
      toast({
        title: "Connected",
        description: `Personal Vibe mode is now tuned to @${handle}.`,
      });
    }, 900);
  }

  function disconnectPinterest() {
    setIsConnected(false);
    toast({
      title: "Disconnected",
      description: "Personal Vibe mode is off (mock).",
    });
  }

  function onPickFile(file?: File | null) {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast({
        title: "Unsupported file",
        description: "Please upload an image file.",
      });
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setImagePreview(String(reader.result || ""));
      toast({
        title: "Image loaded",
        description: "Now you can search similar looks (mock).",
      });
    };
    reader.readAsDataURL(file);
  }

  return (
    <div className="min-h-dvh matcha-grid">
      <header className="mx-auto max-w-6xl px-5 pt-7">
        <div
          className="grain glass subtle-ring flex items-center justify-between rounded-3xl px-4 py-3 md:px-5"
          data-testid="header"
        >
          <div className="flex items-center gap-3">
            <div
              className="grid h-10 w-10 place-items-center rounded-2xl border bg-[hsl(var(--accent)/0.55)]"
              data-testid="img-logo"
              aria-hidden="true"
            >
              <Sparkles className="h-5 w-5 text-[hsl(var(--primary))]" />
            </div>
            <div className="leading-tight">
              <div
                className="font-serif text-lg tracking-tight"
                data-testid="text-app-title"
              >
                MatchaMuse
              </div>
              <div
                className="text-xs text-muted-foreground"
                data-testid="text-app-subtitle"
              >
                Pinterest-powered style search + personal vibe.
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="hidden items-center gap-2 rounded-full border bg-card/60 px-3 py-2 text-xs md:flex">
              <span
                className="text-muted-foreground"
                data-testid="text-mode-label"
              >
                Personal Vibe
              </span>
              <Switch
                checked={mode === "vibe"}
                onCheckedChange={(v) => setMode(v ? "vibe" : "search")}
                disabled={!isConnected && mode !== "search"}
                data-testid="switch-vibe"
              />
            </div>

            {isConnected ? (
              <Button
                variant="secondary"
                className="rounded-2xl bg-secondary/70 hover:bg-secondary"
                data-testid="button-disconnect"
                onClick={disconnectPinterest}
              >
                <Unlink className="mr-2 h-4 w-4" />
                Disconnect
              </Button>
            ) : (
              <Button
                className="rounded-2xl"
                data-testid="button-connect"
                onClick={connectPinterest}
                disabled={isLoading}
              >
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Connecting
                  </>
                ) : (
                  <>
                    <Wand2 className="mr-2 h-4 w-4" />
                    Connect
                  </>
                )}
              </Button>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-5 pb-10 pt-7">
        <div className="grid gap-6 lg:grid-cols-[420px_1fr]">
          <div className="grid gap-4 self-start">
            <motion.section
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease: "easeOut" }}
              className="grain glass subtle-ring rounded-3xl p-5 md:p-6"
              data-testid="section-input"
            >
              <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
                <div>
                  <h1
                    className="font-serif text-3xl tracking-tight md:text-4xl"
                    data-testid="text-hero-title"
                  >
                    Find the fit.
                  </h1>
                  <p
                    className="mt-2 max-w-xl text-sm text-muted-foreground"
                    data-testid="text-hero-subtitle"
                  >
                    Search by Pinterest link or image. Connect your handle for
                    Personal Vibe recommendations.
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <Badge
                    variant="secondary"
                    className="rounded-full bg-secondary/70"
                    data-testid="badge-scope"
                  >
                    Prototype
                  </Badge>
                  <Badge
                    className="rounded-full bg-[hsl(var(--accent))] text-foreground"
                    data-testid="badge-style"
                  >
                    Matcha Latte
                  </Badge>
                </div>
              </div>

              <Separator className="my-5" />

              <div className="grid gap-4">
                <div className="flex flex-col gap-2">
                  <div
                    className="text-sm font-medium"
                    data-testid="text-connect-title"
                  >
                    Connect Pinterest for Personal Vibe
                  </div>
                  <div className="flex flex-col gap-2 sm:flex-row">
                    <div className="relative flex-1">
                      <Input
                        value={pinterestHandle}
                        onChange={(e) => setPinterestHandle(e.target.value)}
                        placeholder="@yourhandle"
                        className="h-11 rounded-2xl bg-card/60 pl-10"
                        data-testid="input-handle"
                      />
                      <Camera className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    </div>
                    <Button
                      className="h-11 rounded-2xl"
                      data-testid="button-connect-handle"
                      onClick={connectPinterest}
                      disabled={isLoading}
                    >
                      {isConnected ? "Re-tune" : "Analyze my pins"}
                    </Button>
                  </div>
                  <div
                    className="text-xs text-muted-foreground"
                    data-testid="text-connect-note"
                  >
                    Note: this prototype uses mock analysis (no real Pinterest data
                    yet).
                  </div>
                </div>

                <Separator className="my-1" />

                <div className="flex items-center justify-between gap-3">
                  <div>
                    <div
                      className="text-sm font-medium"
                      data-testid="text-search-title"
                    >
                      Search by link or picture
                    </div>
                    <div
                      className="text-xs text-muted-foreground"
                      data-testid="text-search-note"
                    >
                      Great for outfit screenshots, pins, or moodboards.
                    </div>
                  </div>

                  <div className="flex items-center gap-2 rounded-full border bg-card/60 px-3 py-2">
                    <span
                      className="text-xs text-muted-foreground"
                      data-testid="text-mode"
                    >
                      Mode
                    </span>
                    <button
                      className={`rounded-full px-2 py-1 text-xs transition ${
                        mode === "search"
                          ? "bg-[hsl(var(--accent))] text-foreground"
                          : "text-muted-foreground hover:bg-[hsl(var(--accent)/0.6)]"
                      }`}
                      data-testid="button-mode-search"
                      onClick={() => setMode("search")}
                    >
                      Search
                    </button>
                    <button
                      className={`rounded-full px-2 py-1 text-xs transition ${
                        mode === "vibe"
                          ? "bg-[hsl(var(--accent))] text-foreground"
                          : "text-muted-foreground hover:bg-[hsl(var(--accent)/0.6)]"
                      }`}
                      data-testid="button-mode-vibe"
                      onClick={() => {
                        if (!isConnected) {
                          toast({
                            title: "Connect first",
                            description:
                              "Add your Pinterest handle to unlock Personal Vibe mode.",
                          });
                          return;
                        }
                        setMode("vibe");
                      }}
                    >
                      Personal vibe
                    </button>
                  </div>
                </div>

                <Tabs
                  value={tab}
                  onValueChange={(v) => setTab(v as any)}
                  className="w-full"
                  data-testid="tabs-input"
                >
                  <TabsList
                    className="grid w-full grid-cols-2 rounded-2xl bg-secondary/60"
                    data-testid="tabslist-input"
                  >
                    <TabsTrigger
                      value="link"
                      className="rounded-2xl"
                      data-testid="tab-link"
                    >
                      <Link2 className="mr-2 h-4 w-4" />
                      Pinterest link
                    </TabsTrigger>
                    <TabsTrigger
                      value="image"
                      className="rounded-2xl"
                      data-testid="tab-image"
                    >
                      <ImageIcon className="mr-2 h-4 w-4" />
                      Upload image
                    </TabsTrigger>
                  </TabsList>

                  <TabsContent value="link" className="mt-4" data-testid="panel-link">
                    <div className="grid gap-3">
                      <Input
                        value={pinterestLink}
                        onChange={(e) => setPinterestLink(e.target.value)}
                        placeholder="Paste a Pinterest pin / board / idea pin link"
                        className="h-12 rounded-2xl bg-card/60"
                        data-testid="input-link"
                      />
                      <Button
                        className="h-12 rounded-2xl"
                        data-testid="button-search-link"
                        onClick={() => {
                          if (!pinterestLink.trim()) {
                            toast({
                              title: "Add a link",
                              description: "Paste a Pinterest link to search.",
                            });
                            return;
                          }
                          runSearch();
                        }}
                        disabled={isLoading}
                      >
                        {isLoading ? (
                          <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            Searching
                          </>
                        ) : (
                          <>
                            <Search className="mr-2 h-4 w-4" />
                            Search similar pieces
                          </>
                        )}
                      </Button>
                    </div>
                  </TabsContent>

                  <TabsContent
                    value="image"
                    className="mt-4"
                    data-testid="panel-image"
                  >
                    <div className="grid gap-3">
                      <input
                        ref={fileRef}
                        type="file"
                        accept="image/*"
                        className="hidden"
                        data-testid="input-image"
                        onChange={(e) => onPickFile(e.target.files?.[0])}
                      />

                      <div className="grid gap-3 sm:grid-cols-[1fr_auto]">
                        <Button
                          variant="secondary"
                          className="h-12 rounded-2xl bg-secondary/70 hover:bg-secondary"
                          data-testid="button-upload"
                          onClick={() => fileRef.current?.click()}
                        >
                          <ImageIcon className="mr-2 h-4 w-4" />
                          Choose image
                        </Button>

                        <Button
                          className="h-12 rounded-2xl"
                          data-testid="button-search-image"
                          onClick={() => {
                            if (!imagePreview) {
                              toast({
                                title: "Upload an image",
                                description:
                                  "Choose a screenshot/photo to search similar items.",
                              });
                              return;
                            }
                            runSearch();
                          }}
                          disabled={isLoading}
                        >
                          {isLoading ? (
                            <>
                              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                              Searching
                            </>
                          ) : (
                            <>
                              <Search className="mr-2 h-4 w-4" />
                              Search from image
                            </>
                          )}
                        </Button>
                      </div>

                      <div
                        className="overflow-hidden rounded-3xl border bg-card/60"
                        data-testid="card-image-preview"
                      >
                        {imagePreview ? (
                          <img
                            src={imagePreview}
                            alt="Uploaded"
                            className="h-52 w-full object-cover"
                            data-testid="img-uploaded"
                          />
                        ) : (
                          <div className="grid h-52 place-items-center">
                            <div className="flex flex-col items-center gap-2 text-center">
                              <div className="grid h-11 w-11 place-items-center rounded-2xl border bg-[hsl(var(--accent)/0.55)]">
                                <Camera className="h-5 w-5 text-[hsl(var(--primary))]" />
                              </div>
                              <div
                                className="text-sm font-medium"
                                data-testid="text-upload-title"
                              >
                                Drop a screenshot of an outfit
                              </div>
                              <div
                                className="text-xs text-muted-foreground"
                                data-testid="text-upload-subtitle"
                              >
                                We’ll pull out the “vibe” and suggest matching pieces.
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </TabsContent>
                </Tabs>
              </div>
            </motion.section>

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease: "easeOut", delay: 0.05 }}
            >
              <VibePanel vibe={vibe} />
            </motion.div>
          </div>

          <motion.aside
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: "easeOut", delay: 0.1 }}
            className="flex flex-col gap-4"
            data-testid="aside"
          >
            <div className="grid gap-4">
              <div className="flex items-center justify-between px-1">
                <h3 className="font-serif text-xl tracking-tight" data-testid="text-recommendations-title">
                  Recommended pieces
                </h3>
                <Badge variant="outline" className="rounded-full border-[hsl(var(--primary)/0.3)] text-xs">
                  {vibe.title}
                </Badge>
              </div>

              <div className="grid gap-4">
                {visibleProducts.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>

              {visibleCount < products.length && (
                <Button
                  variant="ghost"
                  className="mt-2 w-full rounded-2xl border border-dashed hover:bg-accent/50"
                  onClick={() => setVisibleCount((prev) => prev + 4)}
                  data-testid="button-load-more"
                >
                  Load more pieces
                </Button>
              )}
            </div>
          </motion.aside>
        </div>

        <footer className="mt-8 pb-8">
          <div
            className="mx-auto max-w-6xl rounded-3xl border bg-card/60 px-5 py-4 text-xs text-muted-foreground"
            data-testid="footer"
          >
            <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
              <div data-testid="text-footer-left">
                MatchaMuse is a UI prototype — no real Pinterest data is fetched.
              </div>
              <button
                className="hover-elevate rounded-full border bg-card/60 px-3 py-2 text-xs text-foreground/80"
                data-testid="button-toggle-dark"
                onClick={() => {
                  document.documentElement.classList.toggle("dark");
                }}
              >
                Toggle dark
              </button>
            </div>
          </div>
        </footer>
      </main>
    </div>
  );
}
