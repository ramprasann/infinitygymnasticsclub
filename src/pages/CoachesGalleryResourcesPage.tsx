import React, { useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowLeft,
  Bookmark,
  ChevronLeft,
  ChevronRight,
  Search,
  X,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Badge, BottomSheet, Card } from '@/components/ui/primitives';
import { useApp } from '@/context/AppContext';
import { COACHES, FAQS, GALLERY_ITEMS, RESOURCE_ARTICLES } from '@/data/igcData';
import type { ResourceArticle } from '@/types';

export const CoachesPage: React.FC = () => {
  const navigate = useNavigate();
  return (
    <div className="space-y-3.5 px-3.5 py-3 animate-fade-in">
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="h-8 w-8 rounded-full bg-white border border-slate-200 flex items-center justify-center cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
        </button>
        <div>
          <h1 className="text-base font-extrabold text-slate-900">IGC Coaching Staff</h1>
          <p className="text-[11px] text-slate-500">Official coaches & qualifications</p>
        </div>
      </div>

      <div className="space-y-2.5">
        {COACHES.map((c) => (
          <Card key={c.id} className="p-3.5 flex items-start gap-3">
            {c.photo ? (
              <img
                src={c.photo}
                alt={c.name}
                loading="lazy"
                className="h-14 w-14 rounded-2xl object-cover shrink-0 bg-slate-100"
              />
            ) : (
              <div className="h-14 w-14 rounded-2xl bg-[#059669] text-white font-extrabold text-sm flex items-center justify-center shrink-0">
                {c.initials}
              </div>
            )}
            <div className="min-w-0 flex-1">
              <h2 className="text-sm font-extrabold text-slate-900">{c.name}</h2>
              <p className="text-xs font-semibold text-[#059669]">{c.role}</p>
              <p className="text-[11px] text-slate-500 mt-0.5">{c.qualifications}</p>
              <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">{c.bio}</p>
              <div className="mt-2 flex flex-wrap gap-1">
                {c.programs.map((p) => (
                  <Badge key={p} variant="slate">
                    {p}
                  </Badge>
                ))}
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
};

export const GalleryPage: React.FC = () => {
  const navigate = useNavigate();
  const [cat, setCat] = useState<string>('All');
  const [viewerIdx, setViewerIdx] = useState<number | null>(null);

  const items = useMemo(() => {
    if (cat === 'All') return GALLERY_ITEMS;
    return GALLERY_ITEMS.filter((g) => g.category === cat);
  }, [cat]);

  return (
    <div className="space-y-3.5 px-3.5 py-3 animate-fade-in">
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="h-8 w-8 rounded-full bg-white border border-slate-200 flex items-center justify-center cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
        </button>
        <div>
          <h1 className="text-base font-extrabold text-slate-900">Official IGC Gallery</h1>
          <p className="text-[11px] text-slate-500">Tap any photo for full-screen view</p>
        </div>
      </div>

      <div className="flex gap-1.5 overflow-x-auto no-scrollbar">
        {['All', 'Competitive Girls', 'Recreational', 'Preschool', 'Facilities', 'Showcase'].map(
          (c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCat(c)}
              className={`rounded-full px-3 py-1 text-[11px] font-bold border shrink-0 cursor-pointer ${
                cat === c
                  ? 'bg-[#059669] text-white border-[#059669]'
                  : 'bg-white text-slate-600 border-slate-200'
              }`}
            >
              {c}
            </button>
          ),
        )}
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        {items.map((item, idx) => (
          <Card key={item.id} onClick={() => setViewerIdx(idx)} className="overflow-hidden">
            <img
              src={item.image}
              alt={item.title}
              loading="lazy"
              className="h-32 w-full object-cover"
            />
            <div className="p-2">
              <p className="text-xs font-bold text-slate-900 line-clamp-1">{item.title}</p>
              <p className="text-[10px] text-slate-500">{item.category}</p>
            </div>
          </Card>
        ))}
      </div>

      {/* Full-Screen Lightbox Viewer inside Mobile Wrapper */}
      {viewerIdx !== null &&
        items[viewerIdx] &&
        createPortal(
          <div className="absolute inset-0 z-50 bg-black/95 flex flex-col justify-between p-4 text-white">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-300">
                {viewerIdx + 1} / {items.length}
              </span>
              <button
                type="button"
                onClick={() => setViewerIdx(null)}
                className="h-9 w-9 rounded-full bg-white/15 flex items-center justify-center cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="relative flex items-center justify-center my-auto">
              <button
                type="button"
                onClick={() => setViewerIdx((i) => ((i ?? 0) - 1 + items.length) % items.length)}
                className="absolute left-1 h-9 w-9 rounded-full bg-black/60 flex items-center justify-center cursor-pointer"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <img
                src={items[viewerIdx].image}
                alt={items[viewerIdx].title}
                className="max-h-[65vh] w-full object-contain rounded-xl"
              />
              <button
                type="button"
                onClick={() => setViewerIdx((i) => ((i ?? 0) + 1) % items.length)}
                className="absolute right-1 h-9 w-9 rounded-full bg-black/60 flex items-center justify-center cursor-pointer"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>
            <div className="text-center pb-4">
              <p className="text-sm font-extrabold">{items[viewerIdx].title}</p>
              <p className="text-xs text-slate-300 mt-0.5">{items[viewerIdx].caption}</p>
            </div>
          </div>,
          document.getElementById('mobile-portal-root') || document.body,
        )}
    </div>
  );
};

export const ResourcesPage: React.FC = () => {
  const navigate = useNavigate();
  const { savedArticleIds, toggleSavedArticle } = useApp();
  const [search, setSearch] = useState('');
  const [activeArticle, setActiveArticle] = useState<ResourceArticle | null>(null);

  const filtered = RESOURCE_ARTICLES.filter(
    (a) =>
      a.title.toLowerCase().includes(search.toLowerCase()) ||
      a.category.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <div className="space-y-3.5 px-3.5 py-3 animate-fade-in">
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="h-8 w-8 rounded-full bg-white border border-slate-200 flex items-center justify-center cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
        </button>
        <div>
          <h1 className="text-base font-extrabold text-slate-900">Parent Resources & FAQs</h1>
          <p className="text-[11px] text-slate-500">Safety, dress code, beginner & meet guides</p>
        </div>
      </div>

      <div className="flex items-center gap-2 rounded-2xl bg-white px-3 py-2 border border-slate-100 shadow-sm">
        <Search className="h-4 w-4 text-slate-400" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search parent guides..."
          className="w-full bg-transparent text-xs focus:outline-none"
        />
      </div>

      <div className="space-y-2.5">
        {filtered.map((art) => {
          const saved = savedArticleIds.includes(art.id);
          return (
            <Card key={art.id} className="p-3.5">
              <div className="flex items-start justify-between gap-2">
                <div onClick={() => setActiveArticle(art)} className="cursor-pointer flex-1">
                  <div className="flex items-center gap-1.5">
                    <Badge variant="purple">{art.category}</Badge>
                    <span className="text-[10px] text-slate-400">{art.readTime}</span>
                  </div>
                  <h3 className="text-xs font-extrabold text-slate-900 mt-1">{art.title}</h3>
                  <p className="text-[11px] text-slate-600 mt-0.5">{art.summary}</p>
                </div>
                <button
                  type="button"
                  onClick={() => toggleSavedArticle(art.id)}
                  className="p-1.5 cursor-pointer"
                  aria-label="Save article"
                >
                  <Bookmark
                    className={`h-4 w-4 ${saved ? 'fill-[#059669] text-[#059669]' : 'text-slate-400'}`}
                  />
                </button>
              </div>
            </Card>
          );
        })}
      </div>

      <div className="space-y-2 pt-2">
        <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
          Frequently Asked Questions
        </h2>
        {FAQS.map((f, i) => (
          <Card key={i} className="p-3.5">
            <p className="text-xs font-extrabold text-slate-900">{f.q}</p>
            <p className="text-xs text-slate-600 mt-1 leading-relaxed">{f.a}</p>
          </Card>
        ))}
      </div>

      <BottomSheet
        open={!!activeArticle}
        onClose={() => setActiveArticle(null)}
        title={activeArticle?.title || ''}
        subtitle={activeArticle?.category}
      >
        {activeArticle && (
          <p className="text-sm text-slate-700 leading-relaxed">{activeArticle.content}</p>
        )}
      </BottomSheet>
    </div>
  );
};
