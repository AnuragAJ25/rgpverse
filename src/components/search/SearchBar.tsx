'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Search, X, ArrowRight, Loader2, BookOpen } from 'lucide-react';
import { trackEvent } from '@/lib/analytics/ga4';

interface SearchSuggestion {
  id: string;
  subject_code: string;
  name: string;
  slug: string;
  branch_code: string;
  semester_number: number;
}

interface SearchBarProps {
  initialQuery?: string;
  placeholder?: string;
  size?: 'md' | 'lg';
}

export function SearchBar({
  initialQuery = '',
  placeholder = 'Search subject, subject code, branch or question paper...',
  size = 'lg',
}: SearchBarProps) {
  const router = useRouter();
  const [query, setQuery] = useState(initialQuery);
  const [suggestions, setSuggestions] = useState<SearchSuggestion[]>([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      return;
    }

    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(
          `/api/search?q=${encodeURIComponent(trimmed)}&mode=suggest`
        );
        if (res.ok) {
          const data = await res.json();
          setSuggestions(data.suggestions ?? []);
          setOpen(true);
        }
      } catch {
        // Ignore transient network errors during typing
      } finally {
        setLoading(false);
      }
    }, 260);

    return () => clearTimeout(timer);
  }, [query]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    setOpen(false);
    if (trimmed) {
      trackEvent('search', {
        search_term: trimmed,
      });
      router.push(`/search?q=${encodeURIComponent(trimmed)}`);
    } else {
      router.push('/search');
    }
  };

  return (
    <div ref={containerRef} className="relative w-full">
      <form onSubmit={handleSubmit} className="relative flex items-center gap-2">
        <div className="relative flex-1">
          <Search
            className="w-5 h-5 text-[#525252] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            strokeWidth={2.2}
          />
          <input
            type="text"
            value={query}
            onChange={(e) => {
              const nextVal = e.target.value;
              setQuery(nextVal);
              if (nextVal.trim().length < 2) {
                setSuggestions([]);
                setOpen(false);
              }
            }}
            onFocus={() => suggestions.length > 0 && setOpen(true)}
            placeholder={placeholder}
            aria-label="Search question papers and subjects"
            className={`nb-input pl-11 pr-10 ${
              size === 'lg' ? 'py-3.5 text-base' : 'py-2.5 text-sm'
            }`}
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setSuggestions([]);
                setOpen(false);
              }}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded hover:bg-[#F7F6F2]"
            >
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <X className="w-4 h-4" />
              )}
            </button>
          )}
        </div>
        <button
          type="submit"
          className={`nb-btn bg-[#FFD43B] shrink-0 ${
            size === 'lg' ? 'px-5 py-3.5 text-base' : 'px-4 py-2.5 text-sm'
          }`}
        >
          <span>Search</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </form>

      {open && suggestions.length > 0 && (
        <div className="absolute left-0 right-0 mt-2 z-50 bg-white border-2 border-[#171717] rounded-md shadow-[4px_4px_0px_0px_#171717] overflow-hidden">
          <div className="px-3 py-1.5 bg-[#F7F6F2] border-b-2 border-[#171717] text-xs font-heading font-bold uppercase tracking-wider text-[#525252]">
            Matching Subjects
          </div>
          <ul className="divide-y-2 divide-[#171717]">
            {suggestions.map((item) => (
              <li key={item.id}>
                <Link
                  href={`/subjects/${item.slug}`}
                  onClick={() => {
                    trackEvent('search_suggestion_click', {
                      subject_code: item.subject_code,
                      subject_name: item.name,
                    });
                    setOpen(false);
                  }}
                  className="flex items-center justify-between gap-3 px-4 py-3 hover:bg-[#B8E0F5]/40 transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <BookOpen className="w-4 h-4 shrink-0 text-[#171717]" />
                    <div className="min-w-0">
                      <p className="font-heading font-bold text-sm truncate">
                        {item.name}
                      </p>
                      <p className="text-xs text-[#525252]">
                        {item.subject_code} · {item.branch_code} · Sem{' '}
                        {item.semester_number}
                      </p>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 shrink-0" />
                </Link>
              </li>
            ))}
          </ul>
          <button
            type="button"
            onClick={handleSubmit}
            className="w-full px-4 py-2.5 text-xs font-heading font-bold bg-[#FFD43B]/60 hover:bg-[#FFD43B] border-t-2 border-[#171717] text-left flex items-center justify-between"
          >
            <span>See all results for &ldquo;{query.trim()}&rdquo;</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}
