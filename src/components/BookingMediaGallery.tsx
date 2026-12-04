import { useEffect, useState } from "react";
import { Image, Video } from "lucide-react";
import type { BookingAttachment } from "@/lib/booking-media";
import { loadBookingMedia } from "@/lib/booking-media";

type LoadedAttachment = {
  attachment: BookingAttachment;
  url: string;
};

export function BookingMediaGallery({ attachments }: { attachments?: BookingAttachment[] }) {
  const [loaded, setLoaded] = useState<LoadedAttachment[]>([]);

  useEffect(() => {
    let active = true;
    const urls: string[] = [];

    void Promise.all((attachments ?? []).map(async (attachment) => {
      try {
        const stored = await loadBookingMedia(attachment.id);
        if (!stored) return null;
        const url = URL.createObjectURL(stored.blob);
        urls.push(url);
        return { attachment, url };
      } catch {
        return null;
      }
    })).then((items) => {
      const available = items.filter((item): item is LoadedAttachment => item !== null);
      if (active) setLoaded(available);
      else urls.forEach((url) => URL.revokeObjectURL(url));
    });

    return () => {
      active = false;
      urls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [attachments]);

  if (!attachments?.length) return null;

  return (
    <div className="mt-3 grid grid-cols-3 gap-2">
      {loaded.map(({ attachment, url }) => (
        <a
          key={attachment.id}
          href={url}
          target="_blank"
          rel="noreferrer"
          aria-label={`Open ${attachment.kind}: ${attachment.name}`}
          className="relative aspect-square overflow-hidden rounded-lg border border-border bg-muted"
        >
          {attachment.kind === "image" ? (
            <img src={url} alt={attachment.name} className="h-full w-full object-cover" />
          ) : (
            <video src={url} className="h-full w-full object-cover" muted preload="metadata" />
          )}
          <span className="absolute bottom-1 left-1 flex items-center gap-1 rounded bg-background/90 px-1.5 py-0.5 text-[10px] font-medium">
            {attachment.kind === "image" ? <Image className="h-3 w-3" /> : <Video className="h-3 w-3" />}
            {attachment.kind === "video" ? "Video" : "Photo"}
          </span>
        </a>
      ))}
    </div>
  );
}