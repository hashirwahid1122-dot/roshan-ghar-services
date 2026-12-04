import { createFileRoute, useNavigate, useParams } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { Shell } from "@/components/Shell";
import { TopBar } from "@/components/TopBar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { categories, getCategory, getProvider, providersByCategory } from "@/lib/data";
import { actions, approvedWorkersByCategory, findWorkerProvider, useStore } from "@/lib/store";
import { saveBookingMedia, type BookingAttachment } from "@/lib/booking-media";
import { getBookingPriceBreakdown, PLATFORM_FEE, VISIT_INSPECTION_FEE } from "@/lib/booking-pricing";
import { toast } from "sonner";
import { Banknote, CheckCircle2, CreditCard, ImagePlus, MapPin as MapPinIcon, Wallet, X } from "lucide-react";
import { AddressPicker } from "@/components/AddressPicker";

export const Route = createFileRoute("/book/$providerId")({
  component: BookPage,
  head: () => ({
    meta: [
      { title: "Book a Home Service | KaamConnect" },
      { name: "description", content: "Choose a service, describe the issue, and confirm your KaamConnect booking." },
      { property: "og:title", content: "Book a Home Service | KaamConnect" },
      { property: "og:description", content: "Review the visit fee and platform fee before confirming a home service booking." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
});

const slots = ["ASAP", "Today 5 PM", "Today 7 PM", "Tomorrow 10 AM", "Tomorrow 2 PM", "Sat 11 AM"];
const payments = [
  { id: "cash", label: "Cash on completion", icon: Banknote },
  { id: "easypaisa", label: "Easypaisa", icon: Wallet },
  { id: "jazzcash", label: "JazzCash", icon: Wallet },
  { id: "card", label: "Debit / Credit Card", icon: CreditCard },
] as const;

type PendingUpload = { file: File; previewUrl: string };
const MAX_MEDIA_FILES = 5;
const MAX_FILE_SIZE = 25 * 1024 * 1024;
const MAX_TOTAL_MEDIA_SIZE = 50 * 1024 * 1024;

function BookPage() {
  const { providerId } = useParams({ from: "/book/$providerId" });
  const workers = useStore((s) => s.workers);
  const user = useStore((s) => s.user);
  const initialProvider = getProvider(providerId) ?? findWorkerProvider(workers, providerId);
  const [selectedProviderId, setSelectedProviderId] = useState(providerId);
  const selectedProvider = selectedProviderId === providerId
    ? initialProvider
    : getProvider(selectedProviderId) ?? findWorkerProvider(workers, selectedProviderId);
  const [selectedCategoryId, setSelectedCategoryId] = useState(initialProvider?.categoryId ?? "");
  const navigate = useNavigate();
  const [slot, setSlot] = useState(slots[0] ?? "ASAP");
  const initialAddr = user?.addresses[0];
  const [picked, setPicked] = useState<{ address: string; lat?: number; lng?: number }>({
    address: initialAddr?.line ?? "",
    lat: initialAddr?.lat,
    lng: initialAddr?.lng,
  });
  const [savedId, setSavedId] = useState<string | null>(initialAddr?.id ?? null);
  const [issueDescription, setIssueDescription] = useState("");
  const [pay, setPay] = useState<typeof payments[number]["id"]>("cash");
  const [promo, setPromo] = useState("");
  const [media, setMedia] = useState<PendingUpload[]>([]);
  const mediaRef = useRef<PendingUpload[]>([]);
  const mediaInputRef = useRef<HTMLInputElement>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    mediaRef.current = media;
  }, [media]);

  useEffect(() => () => {
    mediaRef.current.forEach((item) => URL.revokeObjectURL(item.previewUrl));
  }, []);

  if (!selectedProvider) return <Shell><TopBar title="Not found" /></Shell>;
  const p = selectedProvider;
  const cat = getCategory(p.categoryId);
  if (!cat) return <Shell><TopBar title="Not found" /></Shell>;

  const promoDiscount = promo.trim().toUpperCase() === "FIRST200" ? 200 : 0;
  const price = getBookingPriceBreakdown(promoDiscount);

  const changeCategory = (categoryId: string) => {
    setSelectedCategoryId(categoryId);
    const nextProvider = approvedWorkersByCategory(workers, categoryId)[0] ?? providersByCategory(categoryId)[0];
    if (nextProvider) setSelectedProviderId(nextProvider.id);
  };

  const addMedia = (event: React.ChangeEvent<HTMLInputElement>) => {
    const input = event.currentTarget;
    const files = Array.from(input.files ?? []);
    input.value = "";
    if (files.length === 0) return;

    if (media.length + files.length > MAX_MEDIA_FILES) {
      toast.error(`Choose up to ${MAX_MEDIA_FILES} files`);
      return;
    }
    if (files.some((file) => !file.type.startsWith("image/") && !file.type.startsWith("video/"))) {
      toast.error("Choose image or video files only");
      return;
    }
    if (files.some((file) => file.size > MAX_FILE_SIZE)) {
      toast.error("Each file must be 25 MB or smaller");
      return;
    }
    const currentSize = media.reduce((total, item) => total + item.file.size, 0);
    const selectedSize = files.reduce((total, file) => total + file.size, 0);
    if (currentSize + selectedSize > MAX_TOTAL_MEDIA_SIZE) {
      toast.error("Keep all attachments under 50 MB");
      return;
    }

    setMedia((current) => [
      ...current,
      ...files.map((file) => ({ file, previewUrl: URL.createObjectURL(file) })),
    ]);
  };

  const removeMedia = (previewUrl: string) => {
    URL.revokeObjectURL(previewUrl);
    setMedia((current) => current.filter((item) => item.previewUrl !== previewUrl));
  };

  const confirm = async () => {
    if (!user) { toast.error("Please login first"); navigate({ to: "/login" }); return; }
    if (picked.address.trim().length < 6) return toast.error("Set a valid address");

    setSaving(true);
    try {
      const attachments: BookingAttachment[] = await saveBookingMedia(media.map((item) => item.file));
      const cleanDescription = issueDescription.trim();
      const order = actions.createOrder({
        providerId: p.id,
        categoryId: p.categoryId,
        scheduledAt: slot,
        address: picked.address,
        lat: picked.lat,
        lng: picked.lng,
        payment: pay,
        total: price.total,
        ...(cleanDescription ? { issueDescription: cleanDescription } : {}),
        attachments,
        workerId: p.id.startsWith("W-") ? p.id : undefined,
      });
      mediaRef.current.forEach((item) => URL.revokeObjectURL(item.previewUrl));
      setMedia([]);
      toast.success(p.id.startsWith("W-") ? "Request sent — awaiting worker confirmation" : "Booking confirmed!");
      navigate({ to: "/track/$orderId", params: { orderId: order.id } });
    } catch {
      toast.error("Could not save your attachments. Remove a file and try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Shell hideNav>
      <TopBar title="Book service" back={`/provider/${p.id}`} />
      <div className="px-4 pb-36 pt-4">
        <Section title="Service category">
          <Select value={selectedCategoryId} onValueChange={changeCategory}>
            <SelectTrigger aria-label="Service category" className="h-11 bg-card">
              <SelectValue placeholder="Choose a service category" />
            </SelectTrigger>
            <SelectContent>
              {categories.map((category) => (
                <SelectItem key={category.id} value={category.id}>{category.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Section>

        <div className="mt-4 flex items-center gap-3 rounded-xl border border-border bg-card p-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-lg" style={{ background: `${cat.color}1a` }}>
            <cat.icon className="h-5 w-5" style={{ color: cat.color }} />
          </span>
          <div className="min-w-0">
            <p className="text-sm font-semibold">{cat.name}</p>
            <p className="truncate text-xs text-muted-foreground">{p.name} · Repair price agreed after inspection</p>
          </div>
        </div>

        <Section title="When?">
          <div className="flex flex-wrap gap-2">
            {slots.map((timeSlot) => (
              <Button
                key={timeSlot}
                type="button"
                size="sm"
                variant={slot === timeSlot ? "default" : "outline"}
                onClick={() => setSlot(timeSlot)}
              >
                {timeSlot}
              </Button>
            ))}
          </div>
        </Section>

        <Section title="Address">
          {user && user.addresses.length > 0 && (
            <div className="mb-3 flex flex-wrap gap-2">
              {user.addresses.map((address) => (
                <Button
                  key={address.id}
                  type="button"
                  size="sm"
                  variant={savedId === address.id ? "secondary" : "outline"}
                  onClick={() => { setSavedId(address.id); setPicked({ address: address.line, lat: address.lat, lng: address.lng }); }}
                >
                  <MapPinIcon className="h-3 w-3" /> {address.label}
                </Button>
              ))}
              <Button type="button" size="sm" variant={savedId === null ? "secondary" : "outline"} onClick={() => setSavedId(null)}>
                + New
              </Button>
            </div>
          )}
          {savedId === null && <AddressPicker value={picked} onChange={(value) => setPicked(value)} />}
        </Section>

        <Section title="Describe the issue">
          <Textarea
            value={issueDescription}
            onChange={(event) => setIssueDescription(event.target.value)}
            rows={3}
            maxLength={1000}
            placeholder="What needs attention?"
          />
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <Button type="button" variant="outline" onClick={() => mediaInputRef.current?.click()}>
              <ImagePlus className="mr-2 h-4 w-4" /> Add photo or video
            </Button>
            <span className="text-xs text-muted-foreground">Optional</span>
            <input
              ref={mediaInputRef}
              type="file"
              accept="image/*,video/*"
              multiple
              className="hidden"
              onChange={addMedia}
            />
          </div>
          {media.length > 0 && (
            <div className="mt-3 grid grid-cols-3 gap-2">
              {media.map((item) => (
                <div key={item.previewUrl} className="relative aspect-square overflow-hidden rounded-lg border border-border bg-muted">
                  {item.file.type.startsWith("video/") ? (
                    <video src={item.previewUrl} className="h-full w-full object-cover" controls />
                  ) : (
                    <img src={item.previewUrl} alt={item.file.name} className="h-full w-full object-cover" />
                  )}
                  <Button
                    type="button"
                    size="icon"
                    variant="secondary"
                    aria-label={`Remove ${item.file.name}`}
                    className="absolute right-1 top-1 h-7 w-7"
                    onClick={() => removeMedia(item.previewUrl)}
                  >
                    <X className="h-3.5 w-3.5" />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </Section>

        <Section title="Promo code">
          <div className="flex gap-2">
            <Input value={promo} onChange={(event) => setPromo(event.target.value.toUpperCase())} placeholder="FIRST200" />
            <Button variant="secondary" onClick={() => toast.success(promoDiscount ? `Applied: -Rs ${promoDiscount}` : "Try FIRST200")}>Apply</Button>
          </div>
        </Section>

        <Section title="Payment method">
          <div className="space-y-2">
            {payments.map((method) => (
              <button
                key={method.id}
                type="button"
                onClick={() => setPay(method.id)}
                className={`flex w-full items-center gap-3 rounded-lg border p-3 text-left text-sm transition ${pay === method.id ? "border-primary bg-primary/5" : "border-border bg-card"}`}
              >
                <method.icon className="h-4 w-4 text-primary" />
                <span className="flex-1 font-medium">{method.label}</span>
                {pay === method.id && <CheckCircle2 className="h-4 w-4 text-primary" />}
              </button>
            ))}
          </div>
        </Section>

        <div className="mt-5 rounded-lg border border-border bg-card p-4 text-sm">
          <Row label="Visit & inspection fee" value={`Rs ${VISIT_INSPECTION_FEE.toLocaleString()}`} />
          <Row label="Platform fee" value={`Rs ${PLATFORM_FEE.toLocaleString()}`} />
          {price.discount > 0 && <Row label={`Promo ${promo.trim().toUpperCase()}`} value={`- Rs ${price.discount.toLocaleString()}`} green />}
          <div className="my-2 border-t border-border" />
          <Row label="Total booking fee" value={`Rs ${price.total.toLocaleString()}`} bold />
          <p className="mt-2 text-xs text-muted-foreground">Repair charges are separate and agreed after inspection.</p>
        </div>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-40 mx-auto max-w-[480px] border-t border-border bg-background/95 p-3 backdrop-blur">
        <Button size="lg" className="w-full" onClick={confirm} disabled={saving}>
          {saving ? "Saving…" : `Confirm booking · Rs ${price.total.toLocaleString()}`}
        </Button>
      </div>
    </Shell>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mt-5">
      <p className="mb-2 text-xs font-semibold uppercase text-muted-foreground">{title}</p>
      {children}
    </div>
  );
}

function Row({ label, value, bold, green }: { label: string; value: string; bold?: boolean; green?: boolean }) {
  return (
    <div className="flex items-center justify-between py-0.5">
      <span className={bold ? "font-semibold" : "text-muted-foreground"}>{label}</span>
      <span className={`${bold ? "text-base font-bold" : ""} ${green ? "text-primary" : ""}`}>{value}</span>
    </div>
  );
}