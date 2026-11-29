import { memo, useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { foodApi } from "../lib/api";
import { formatCount, formatPrice, partnerOf } from "../lib/format";
import { useToast } from "../contexts/ToastContext";
import { Avatar, Icon, Spinner } from "./ui";
import CommentsSheet from "./CommentsSheet";

const MUTE_KEY = "snackstream:muted";
const viewed = new Set(); // views counted once per session per video

function readMuted() {
  try {
    return localStorage.getItem(MUTE_KEY) !== "false";
  } catch {
    return true;
  }
}

function ActionButton({ icon, label, count, active, activeClass, onClick, filled }) {
  return (
    <div className="flex flex-col items-center gap-1">
      <button
        onClick={onClick}
        aria-label={label}
        aria-pressed={active}
        className={`flex h-12 w-12 items-center justify-center rounded-full backdrop-blur-md transition-colors ${
          active ? activeClass : "bg-black/30 text-white hover:bg-black/50"
        }`}
      >
        <Icon name={icon} size={24} filled={filled ?? active} key={String(active)} className={active ? "pop" : ""} />
      </button>
      {count !== undefined && (
        <span className="text-xs font-semibold text-white drop-shadow">{formatCount(count)}</span>
      )}
    </div>
  );
}

const ReelItem = memo(function ReelItem({ item, index, muted, onToggleMute, onActive, onLike, onSave, onComment }) {
  const sectionRef = useRef(null);
  const videoRef = useRef(null);
  const progressRef = useRef(null);
  const tapTimer = useRef(null);
  const [paused, setPaused] = useState(false);
  const [buffering, setBuffering] = useState(true);
  const [failed, setFailed] = useState(false);
  const [hearts, setHearts] = useState([]);
  const [expanded, setExpanded] = useState(false);
  const toast = useToast();
  const partner = partnerOf(item);

  useEffect(() => {
    const el = sectionRef.current;
    const video = videoRef.current;
    if (!el || !video) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && entry.intersectionRatio >= 0.6) {
          onActive(index);
          video.play().then(() => setPaused(false)).catch(() => setPaused(true));
          if (!viewed.has(item._id)) {
            viewed.add(item._id);
            foodApi.view(item._id).catch(() => {});
          }
        } else {
          video.pause();
        }
      },
      { threshold: [0, 0.6, 1] }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [index, item._id, onActive]);

  useEffect(() => () => clearTimeout(tapTimer.current), []);

  const togglePlay = () => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) {
      v.play().then(() => setPaused(false)).catch(() => {});
    } else {
      v.pause();
      setPaused(true);
    }
  };

  const handleTap = (e) => {
    if (tapTimer.current) {
      // double tap → like
      clearTimeout(tapTimer.current);
      tapTimer.current = null;
      const rect = e.currentTarget.getBoundingClientRect();
      const heart = { id: Date.now(), x: e.clientX - rect.left, y: e.clientY - rect.top };
      setHearts((h) => [...h, heart]);
      setTimeout(() => setHearts((h) => h.filter((x) => x.id !== heart.id)), 900);
      if (!item.isLiked) onLike(item);
      return;
    }
    tapTimer.current = setTimeout(() => {
      tapTimer.current = null;
      togglePlay();
    }, 250);
  };

  const share = async () => {
    const url = `${window.location.origin}/watch/${item._id}`;
    const data = { title: item.name, text: `${item.name} on SnackStream`, url };
    try {
      if (navigator.share) {
        await navigator.share(data);
      } else {
        await navigator.clipboard.writeText(url);
        toast.success("Link copied to clipboard");
      }
    } catch (err) {
      if (err?.name !== "AbortError") toast.error("Couldn't share this video");
    }
  };

  const onTimeUpdate = () => {
    const v = videoRef.current;
    if (v?.duration && progressRef.current) {
      progressRef.current.style.transform = `scaleX(${v.currentTime / v.duration})`;
    }
  };

  return (
    <section
      ref={sectionRef}
      className="relative flex h-screen-safe w-full snap-start snap-always items-center justify-center md:pt-16 md:pb-4"
      aria-label={item.name}
    >
      <div className="relative h-full w-full overflow-hidden bg-black md:aspect-[9/16] md:w-auto md:rounded-3xl md:border md:border-line">
        <video
          ref={videoRef}
          className="h-full w-full object-cover"
          src={item.video}
          muted={muted}
          playsInline
          loop
          preload={index < 2 ? "auto" : "metadata"}
          onWaiting={() => setBuffering(true)}
          onPlaying={() => setBuffering(false)}
          onCanPlay={() => setBuffering(false)}
          onTimeUpdate={onTimeUpdate}
          onError={() => {
            setFailed(true);
            setBuffering(false);
          }}
        />

        {/* tap layer */}
        <div className="absolute inset-0" onClick={handleTap} aria-hidden="true" />

        {hearts.map((h) => (
          <Icon
            key={h.id}
            name="heart"
            filled
            size={96}
            className="heart-pop pointer-events-none absolute text-secondary drop-shadow-2xl"
            style={{ left: h.x, top: h.y }}
          />
        ))}

        {failed ? (
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-2 text-white/70">
            <Icon name="alert" size={36} />
            <span className="text-sm">Video unavailable</span>
          </div>
        ) : buffering ? (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <Spinner size={36} />
          </div>
        ) : paused ? (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <span className="fade-in flex h-20 w-20 items-center justify-center rounded-full bg-black/40 backdrop-blur-sm">
              <Icon name="play" size={36} filled strokeWidth={0} className="ml-1 text-white" />
            </span>
          </div>
        ) : null}

        {/* gradients */}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-black/50 to-transparent" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />

        {/* mute toggle */}
        <button
          onClick={onToggleMute}
          className="absolute right-3 top-[4.5rem] flex h-10 w-10 items-center justify-center rounded-full bg-black/35 text-white backdrop-blur-md hover:bg-black/55 md:top-4"
          aria-label={muted ? "Unmute" : "Mute"}
        >
          <Icon name={muted ? "mute" : "volume"} size={20} />
        </button>

        {/* info */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end gap-3 p-4 pb-24 md:pb-6">
          <div className="pointer-events-auto min-w-0 flex-1 space-y-2.5">
            {partner?._id && (
              <Link to={`/food-partner/${partner._id}`} className="inline-flex max-w-full items-center gap-2.5">
                <Avatar name={partner.name || "Store"} size={36} className="ring-2 ring-white/80" />
                <span className="truncate font-semibold drop-shadow">{partner.name || "Visit store"}</span>
                <span className="shrink-0 rounded-full border border-white/40 px-2.5 py-0.5 text-xs font-semibold backdrop-blur-sm">
                  Visit store
                </span>
              </Link>
            )}
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-lg font-bold leading-tight drop-shadow">{item.name}</h2>
              {item.price !== undefined && item.price !== null && (
                <span className="rounded-full bg-primary px-2.5 py-0.5 text-xs font-bold">{formatPrice(item.price)}</span>
              )}
              {item.category && (
                <Link
                  to={`/explore?category=${encodeURIComponent(item.category)}`}
                  className="rounded-full bg-white/15 px-2.5 py-0.5 text-xs font-semibold backdrop-blur-sm hover:bg-white/25"
                >
                  #{item.category}
                </Link>
              )}
            </div>
            {item.description && (
              <button
                onClick={() => setExpanded((v) => !v)}
                className={`block text-left text-sm leading-relaxed text-white/90 drop-shadow ${expanded ? "" : "line-clamp-2"}`}
                aria-expanded={expanded}
              >
                {item.description}
              </button>
            )}
          </div>

          <div className="pointer-events-auto flex shrink-0 flex-col items-center gap-4">
            <ActionButton
              icon="heart"
              label={item.isLiked ? "Unlike" : "Like"}
              count={item.likeCount}
              active={item.isLiked}
              activeClass="bg-secondary text-white"
              onClick={() => onLike(item)}
            />
            <ActionButton
              icon="comment"
              label="Comments"
              count={item.commentCount}
              filled={false}
              onClick={() => onComment(item)}
            />
            <ActionButton
              icon="bookmark"
              label={item.isSaved ? "Remove from saved" : "Save"}
              count={item.savesCount}
              active={item.isSaved}
              activeClass="bg-accent text-white"
              onClick={() => onSave(item)}
            />
            <ActionButton icon="share" label="Share" filled={false} onClick={share} />
          </div>
        </div>

        {/* progress */}
        <div className="pointer-events-none absolute inset-x-0 bottom-[4.5rem] h-0.5 bg-white/15 md:bottom-0">
          <div ref={progressRef} className="h-full origin-left scale-x-0 bg-white/90" />
        </div>
      </div>
    </section>
  );
});

export default function ReelFeed({
  items = [],
  onLike,
  onSave,
  onCommentCountChange,
  onRequireLogin,
  onLoadMore,
  hasMore = false,
  loadingMore = false,
  empty = null,
}) {
  const [muted, setMuted] = useState(readMuted);
  const [commentsFor, setCommentsFor] = useState(null);
  const itemsLen = items.length;

  const toggleMute = useCallback(() => {
    setMuted((m) => {
      try {
        localStorage.setItem(MUTE_KEY, String(!m));
      } catch {
        /* storage unavailable */
      }
      return !m;
    });
  }, []);

  const onActive = useCallback(
    (index) => {
      if (hasMore && index >= itemsLen - 3) onLoadMore?.();
    },
    [hasMore, itemsLen, onLoadMore]
  );

  const openComments = useCallback((item) => setCommentsFor(item._id), []);
  const commentsItem = commentsFor ? items.find((i) => i._id === commentsFor) : null;

  if (items.length === 0) return empty;

  return (
    <>
      <div className="h-screen-safe snap-y snap-mandatory overflow-y-scroll overscroll-contain scrollbar-none" role="feed" aria-busy={loadingMore}>
        {items.map((item, index) => (
          <ReelItem
            key={item._id}
            item={item}
            index={index}
            muted={muted}
            onToggleMute={toggleMute}
            onActive={onActive}
            onLike={onLike}
            onSave={onSave}
            onComment={openComments}
          />
        ))}
        {(loadingMore || hasMore) && (
          <div className="flex h-24 items-center justify-center pb-20 md:pb-0">
            <Spinner size={24} />
          </div>
        )}
        {!hasMore && items.length > 1 && (
          <div className="flex h-40 snap-end flex-col items-center justify-center gap-1 pb-20 text-center md:pb-0">
            <Icon name="check" size={22} className="text-accent" />
            <p className="text-sm font-semibold">You're all caught up</p>
            <p className="text-xs text-muted">Check back later for fresh bites.</p>
          </div>
        )}
      </div>

      <CommentsSheet
        food={commentsItem}
        onClose={() => setCommentsFor(null)}
        onCountChange={onCommentCountChange}
        onRequireLogin={() => {
          setCommentsFor(null);
          onRequireLogin?.("comment");
        }}
      />
    </>
  );
}
