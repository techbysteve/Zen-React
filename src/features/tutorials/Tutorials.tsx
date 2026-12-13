import { useRef, useState } from "react";
import { RiCloseLine, RiExternalLinkLine, RiPlayFill, RiSearchLine } from "react-icons/ri";
import { ExternalLink } from "../../shared/ui/ExternalLink";
import { Button } from "../../shared/ui/button";
import { Dialog } from "../../shared/ui/dialog";
import { Input } from "../../shared/ui/input";
import { tutorials } from "./catalog";

type Tutorial = (typeof tutorials)[number];

export default function Tutorials() {
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<Tutorial>();
  const search = useRef<HTMLInputElement>(null);
  const term = query.trim().toLowerCase();
  const results = tutorials.filter(({ title }) => title.toLowerCase().includes(term));

  return (
    <section className="page-width py-12">
      <header className="flex flex-wrap items-center justify-between gap-6">
        <div>
          <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">Tutorials</h1>
          <p className="mt-3 text-ink/75">Watch a Yoga pose or Pilates exercise at your own pace.</p>
        </div>
        <div className="relative w-full sm:max-w-sm">
          <RiSearchLine aria-hidden size={20} className="absolute top-3 left-4 text-ink/60" />
          <Input
            ref={search}
            type="search"
            aria-label="Search tutorials by title"
            placeholder="Search tutorials by title"
            className="px-12 [&::-webkit-search-cancel-button]:hidden"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
          {query && (
            <Button
              variant="outline"
              className="absolute top-0 right-0 size-11 border-0 p-0"
              aria-label="Clear search"
              onClick={() => {
                setQuery("");
                search.current?.focus();
              }}
            >
              <RiCloseLine aria-hidden size={22} />
            </Button>
          )}
        </div>
      </header>

      <p role="status" className="mt-8 mb-4 text-sm font-bold text-ink/75">
        {results.length === 0
          ? "No tutorials found. Try a different title or clear your search."
          : `${results.length} ${results.length === 1 ? "video" : "videos"}`}
      </p>
      <ul className="grid grid-cols-2 gap-x-4 gap-y-7 md:grid-cols-3 lg:grid-cols-4 lg:gap-8">
        {results.map((tutorial) => (
          <li key={tutorial.videoId}>
            <button
              type="button"
              aria-haspopup="dialog"
              className="pressable group w-full cursor-pointer rounded-2xl text-left font-extrabold hover:text-rust sm:text-lg"
              onClick={() => setSelected(tutorial)}
            >
              <span className="relative mb-3 block aspect-[4/3] rounded-2xl bg-orange-50 sm:aspect-video">
                <img
                  src={tutorial.image}
                  alt=""
                  loading="lazy"
                  className="absolute size-full object-contain py-3 pr-8 pl-2 mix-blend-multiply sm:p-5"
                />
                <span className="absolute right-2 bottom-2 grid size-8 place-items-center rounded-full bg-ink text-white group-hover:bg-rust sm:right-3 sm:bottom-3 sm:size-10">
                  <RiPlayFill aria-hidden size={20} />
                </span>
              </span>
              {tutorial.title}
            </button>
          </li>
        ))}
      </ul>

      {selected && <VideoPlayer tutorial={selected} onClose={() => setSelected(undefined)} />}
    </section>
  );
}

function VideoPlayer({ tutorial, onClose }: { tutorial: Tutorial; onClose: () => void }) {
  return (
    <Dialog
      aria-labelledby="video-title"
      className="w-[min(94vw,60rem)] rounded-2xl p-4 backdrop:bg-ink/80"
      onClose={onClose}
    >
      <form method="dialog" className="mb-3 flex items-center justify-between gap-3">
        <h2 id="video-title" className="text-xl font-extrabold">
          {tutorial.title}
        </h2>
        <Button variant="outline">
          Close <RiCloseLine aria-hidden size={18} />
        </Button>
      </form>
      <iframe
        title={tutorial.title}
        className="aspect-video min-h-50 w-full rounded-lg bg-black"
        src={`https://www.youtube.com/embed/${tutorial.videoId}?controls=1&playsinline=1&rel=0`}
        allow="encrypted-media; picture-in-picture; fullscreen"
        allowFullScreen
      />
      <ExternalLink
        className="mt-3 inline-flex items-center gap-2 font-bold text-rust hover:underline"
        href={`https://youtu.be/${tutorial.videoId}`}
      >
        Watch on YouTube <RiExternalLinkLine aria-hidden />
      </ExternalLink>
    </Dialog>
  );
}
