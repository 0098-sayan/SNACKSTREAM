import { memo } from "react";
import { Link } from "react-router-dom";
import { formatCount, formatPrice } from "../lib/format";
import { Icon } from "./ui";

export const FoodCard = memo(function FoodCard({ item, children, showPartner = false }) {
  return (
    <div className="group relative aspect-[9/14] overflow-hidden rounded-2xl border border-line bg-surface-2">
      <Link to={`/watch/${item._id}`} className="absolute inset-0" aria-label={`Watch ${item.name}`}>
        <video
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          src={`${item.video}#t=0.5`}
          muted
          playsInline
          preload="metadata"
          onMouseEnter={(e) => e.currentTarget.play().catch(() => {})}
          onMouseLeave={(e) => {
            e.currentTarget.pause();
          }}
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-transparent" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 p-3">
          <p className="line-clamp-2 text-sm font-semibold leading-snug">{item.name}</p>
          {showPartner && item.foodPartner?.name && (
            <p className="mt-0.5 truncate text-xs text-white/60">{item.foodPartner.name}</p>
          )}
          <div className="mt-1.5 flex items-center gap-3 text-xs text-white/80">
            <span className="flex items-center gap-1">
              <Icon name="heart" size={13} filled /> {formatCount(item.likeCount)}
            </span>
            {item.viewCount > 0 && (
              <span className="flex items-center gap-1">
                <Icon name="eye" size={13} /> {formatCount(item.viewCount)}
              </span>
            )}
            {item.price !== undefined && item.price !== null && (
              <span className="ml-auto font-semibold text-white">{formatPrice(item.price)}</span>
            )}
          </div>
        </div>
      </Link>
      {children}
    </div>
  );
});

export function FoodGridSkeleton({ count = 6 }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="skeleton aspect-[9/14] rounded-2xl" />
      ))}
    </div>
  );
}

export default function FoodGrid({ items, renderActions, showPartner }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
      {items.map((item) => (
        <FoodCard key={item._id} item={item} showPartner={showPartner}>
          {renderActions?.(item)}
        </FoodCard>
      ))}
    </div>
  );
}
