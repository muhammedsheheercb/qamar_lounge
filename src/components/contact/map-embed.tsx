import { ADDRESS_LINE, MAPS } from "@/lib/routes";
import { cn } from "@/lib/utils";

/** Google Maps embed, toned down to sit inside the dark theme. */
export function MapEmbed({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "hairline relative overflow-hidden rounded-2xl bg-card",
        className,
      )}
    >
      <iframe
        title={`Map showing Qamar Lounge, ${ADDRESS_LINE}`}
        src={MAPS.embed}
        className="absolute inset-0 h-full w-full border-0 [filter:saturate(0.75)_sepia(0.12)]"
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        allowFullScreen
      />
    </div>
  );
}
