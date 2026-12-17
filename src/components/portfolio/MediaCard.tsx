import type { MediaItem } from '@/lib/types';
import { cn } from '@/lib/utils';

function youtubeId(url: string): string | null {
  try {
    const u = new URL(url);
    if (u.hostname.includes('youtu.be')) return u.pathname.slice(1) || null;
    if (u.hostname.includes('youtube.com')) {
      if (u.pathname.startsWith('/shorts/')) return u.pathname.split('/')[2] ?? null;
      return u.searchParams.get('v');
    }
  } catch {
    return null;
  }
  return null;
}

function mediaUrl(item: MediaItem): string | null {
  if (item.source === 'upload' && item.filePath) {
    return `/api/media/file/${item.filePath.split('/').pop()}`;
  }
  return item.externalUrl;
}

interface Props {
  item: MediaItem;
  sectionIsAi: boolean;
}

export function MediaCard({ item, sectionIsAi }: Props) {
  const url = mediaUrl(item);
  const yt = item.kind === 'video' && item.externalUrl ? youtubeId(item.externalUrl) : null;
  const isAi = sectionIsAi || item.section === 'ai';

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-line bg-white shadow-card transition duration-300 hover:-translate-y-0.5 hover:shadow-lift">
      <div
        className={cn(
          'relative aspect-video w-full overflow-hidden bg-navy-900',
          item.kind === 'image' && 'aspect-[4/5] sm:aspect-video',
        )}
      >
        {item.kind === 'video' && yt ? (
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${yt}`}
            title={item.title}
            loading="lazy"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            className="absolute inset-0 h-full w-full border-0"
          />
        ) : item.kind === 'video' && url ? (
          <video
            src={url}
            controls
            preload="metadata"
            playsInline
            className="absolute inset-0 h-full w-full object-cover"
          />
        ) : url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={url}
            alt={item.title}
            loading="lazy"
            className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-xs text-slate-400">—</div>
        )}

        {/* chips */}
        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          {item.platform && (
            <span className="rounded-full bg-navy-900/80 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur">
              {item.platform}
            </span>
          )}
        </div>
        {isAi && (
          <span className="absolute right-3 top-3 rounded-full border border-white/30 bg-gradient-to-r from-violet-600 to-brand-500 px-2.5 py-1 text-[11px] font-bold text-white shadow-sm backdrop-blur">
            AI-generated
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-start justify-between gap-3">
          <h3 className="font-bold leading-snug text-navy-900">{item.title}</h3>
        </div>
        {item.description && (
          <p className="mt-1 line-clamp-3 text-sm leading-relaxed text-slate-500">
            {item.description}
          </p>
        )}
        {item.campaignCategory && (
          <span className="mt-3 self-start rounded-full bg-brand-50 px-2.5 py-1 text-[11px] font-semibold text-brand-700">
            {item.campaignCategory}
          </span>
        )}
      </div>
    </article>
  );
}
