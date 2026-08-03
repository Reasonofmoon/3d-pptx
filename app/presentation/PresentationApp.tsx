"use client";

import { ChangeEvent, DragEvent, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { chapterStartSlides, chapters, deckSlides, type DeckSlide } from "./content";
import { WorldScene } from "./WorldScene";

type ImageMap = Record<string, string[]>;
type RuntimeSlide = DeckSlide & { custom?: boolean; customIndex?: number };
const STORAGE_KEY = "visual-thinking-custom-images-v1";
const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

function readLocalImages(): ImageMap {
  if (typeof window === "undefined") return {};
  try {
    return JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "{}");
  } catch {
    return {};
  }
}

export function PresentationApp() {
  const [active, setActive] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const [editorOpen, setEditorOpen] = useState(false);
  const [focusImage, setFocusImage] = useState<string | null>(null);
  const [customImages, setCustomImages] = useState<ImageMap>({});
  const [urlValue, setUrlValue] = useState("");
  const [notice, setNotice] = useState("");
  const sectionsRef = useRef<(HTMLElement | null)[]>([]);

  useEffect(() => {
    const restore = window.setTimeout(() => setCustomImages(readLocalImages()), 0);
    return () => window.clearTimeout(restore);
  }, []);

  const slides = useMemo<RuntimeSlide[]>(() => {
    return chapters.flatMap((chapter, chapterIndex) => {
      const base = deckSlides.filter((slide) => slide.chapterIndex === chapterIndex);
      const additions = (customImages[chapter.id] ?? []).map((image, customIndex) => ({
        id: `${chapter.id}-custom-${customIndex}`,
        number: deckSlides.length + customIndex + 1,
        title: `${chapter.label} · 사용자 추가 장표 ${customIndex + 1}`,
        image,
        chapterIndex,
        kind: "content" as const,
        custom: true,
        customIndex,
      }));
      return [...base, ...additions];
    });
  }, [customImages]);

  const currentSlide = slides[Math.min(active, slides.length - 1)] ?? deckSlides[0];
  const currentChapter = chapters[currentSlide.chapterIndex] ?? chapters[0];
  const total = slides.length;

  const persist = useCallback((next: ImageMap) => {
    setCustomImages(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      setNotice("이 브라우저에 장표를 저장했습니다");
    } catch {
      setNotice("이미지가 너무 커서 저장하지 못했습니다");
    }
    window.setTimeout(() => setNotice(""), 1800);
  }, []);

  const navigate = useCallback((next: number) => {
    const clamped = Math.max(0, Math.min(total - 1, next));
    sectionsRef.current[clamped]?.scrollIntoView({ behavior: "smooth", block: "start" });
    setActive(clamped);
    setMenuOpen(false);
  }, [total]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible) setActive(Number((visible.target as HTMLElement).dataset.index ?? 0));
      },
      { threshold: [0.42, 0.68] },
    );
    sectionsRef.current.slice(0, total).forEach((section) => section && observer.observe(section));
    return () => observer.disconnect();
  }, [total]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.target as HTMLElement)?.matches("input, textarea, button")) return;
      if (["ArrowDown", "ArrowRight", "PageDown", " "].includes(event.key)) {
        event.preventDefault();
        navigate(active + 1);
      }
      if (["ArrowUp", "ArrowLeft", "PageUp"].includes(event.key)) {
        event.preventDefault();
        navigate(active - 1);
      }
      if (event.key === "Home") navigate(0);
      if (event.key === "End") navigate(total - 1);
      if (event.key.toLowerCase() === "m") setMenuOpen((value) => !value);
      if (event.key.toLowerCase() === "e") setEditorOpen((value) => !value);
      if (event.key.toLowerCase() === "f") document.documentElement.requestFullscreen?.();
      if (event.key === "Enter") setFocusImage(currentSlide.image);
      if (event.key === "Escape") {
        setMenuOpen(false);
        setEditorOpen(false);
        setFocusImage(null);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [active, currentSlide.image, navigate, total]);

  const chapterDestinations = useMemo(() => {
    return chapters.map((_, chapterIndex) => slides.findIndex((slide) => slide.chapterIndex === chapterIndex));
  }, [slides]);

  const addImages = useCallback(
    (files: FileList | File[]) => {
      const imageFiles = Array.from(files).filter((file) => file.type.startsWith("image/"));
      if (!imageFiles.length) return;
      Promise.all(
        imageFiles.map(
          (file) =>
            new Promise<string>((resolve, reject) => {
              const reader = new FileReader();
              reader.onload = () => resolve(String(reader.result));
              reader.onerror = reject;
              reader.readAsDataURL(file);
            }),
        ),
      ).then((urls) => {
        persist({
          ...customImages,
          [currentChapter.id]: [...(customImages[currentChapter.id] ?? []), ...urls],
        });
      });
    },
    [currentChapter.id, customImages, persist],
  );

  const onDrop = (event: DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    addImages(event.dataTransfer.files);
  };

  const addUrl = () => {
    const value = urlValue.trim();
    if (!/^https?:\/\//i.test(value)) {
      setNotice("http 또는 https 이미지 주소를 입력하세요");
      return;
    }
    persist({
      ...customImages,
      [currentChapter.id]: [...(customImages[currentChapter.id] ?? []), value],
    });
    setUrlValue("");
  };

  const removeCustomImage = (index: number) => {
    const next = [...(customImages[currentChapter.id] ?? [])];
    next.splice(index, 1);
    persist({ ...customImages, [currentChapter.id]: next });
  };

  return (
    <main className="presentation-shell">
      <WorldScene active={active} total={total} chapterIndex={currentSlide.chapterIndex} />
      <div className="world-vignette deck-vignette" />

      <header className="topbar">
        <button className="brand" onClick={() => navigate(0)} aria-label="첫 장표로 이동">
          <span className="brand-mark">VT</span>
          <span><strong>시각적 사고</strong><small>CONTINUOUS 3D DECK</small></span>
        </button>
        <div className="top-actions">
          <span className="position-label">{String(active + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}</span>
          <a className="quiet-button blog-link" href={`${BASE_PATH}/blog/`}>제작기</a>
          <button className="quiet-button" onClick={() => setEditorOpen(true)}>장표 추가</button>
          <button className="icon-button" onClick={() => setFocusImage(currentSlide.image)} aria-label="현재 장표 확대">⌗</button>
          <button className="icon-button" onClick={() => document.documentElement.requestFullscreen?.()} aria-label="전체 화면">↗</button>
          <button className="icon-button" onClick={() => setMenuOpen(true)} aria-label="목차 열기">☰</button>
        </div>
      </header>

      <nav className="rail chapter-rail" aria-label="챕터 목차">
        {chapters.map((chapter, index) => (
          <button
            key={chapter.id}
            className={currentSlide.chapterIndex === index ? "active" : ""}
            onClick={() => navigate(chapterDestinations[index] >= 0 ? chapterDestinations[index] : chapterStartSlides[index])}
            aria-label={`${chapter.label} 챕터로 이동`}
          >
            <span>{chapter.number}</span>
          </button>
        ))}
      </nav>

      {slides.map((slide, index) => {
        const chapter = chapters[slide.chapterIndex];
        return (
          <section
            key={slide.id}
            ref={(node) => { sectionsRef.current[index] = node; }}
            data-index={index}
            id={slide.id}
            className={`stage deck-slide-stage ${index % 2 ? "deck-align-right" : "deck-align-left"}`}
            style={{ "--chapter-accent": chapter.accent } as React.CSSProperties}
            aria-label={`${index + 1}번째 장표: ${slide.title}`}
          >
            <div className="deck-stage-meta">
              <p>WORLD {chapter.number} <span>·</span> {chapter.label}</p>
              <h2>{slide.title}</h2>
              <small>{slide.sourceTitle ? `원본 주제 · ${slide.sourceTitle}` : chapter.route}</small>
            </div>
            {slide.custom ? (
              <button className="deck-card deck-card-image" onClick={() => setFocusImage(slide.image)} aria-label={`${slide.title} 크게 보기`}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={slide.image} alt={slide.title} />
                <span className="deck-card-index">{String(index + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}</span>
                <span className="deck-card-zoom">클릭하여 확대</span>
              </button>
            ) : (
              <article className="deck-card feynman-card">
                <div className="feynman-lead">
                  <span>먼저, 한 문장으로</span>
                  <h3>{slide.title}</h3>
                  <p>{slide.simple}</p>
                </div>
                <div className="feynman-grid">
                  <div>
                    <span className="feynman-icon" aria-hidden="true">≈</span>
                    <small>이렇게 비유해 보세요</small>
                    <p>{slide.analogy}</p>
                  </div>
                  <div>
                    <span className="feynman-icon" aria-hidden="true">→</span>
                    <small>생활 속에서는</small>
                    <p>{slide.example}</p>
                  </div>
                </div>
                <div className="feynman-check">
                  <div><span>내가 설명해보기</span><strong>{slide.check}</strong></div>
                  <button onClick={() => setFocusImage(slide.image)} aria-label={`${slide.sourceTitle ?? slide.title} 원본 장표 보기`}>원본 장표 보기 <span>↗</span></button>
                </div>
                <span className="deck-card-index">{String(index + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}</span>
              </article>
            )}
            <div className="world-presence">
              <span>LIVE 3D PATH</span>
              <strong>{chapter.metric}</strong>
              <small>{Math.round(((index + 1) / total) * 100)}% travelled</small>
            </div>
          </section>
        );
      })}

      <div className="bottom-controls deck-controls">
        <button onClick={() => navigate(active - 1)} disabled={active === 0} aria-label="이전 장표">←</button>
        <div><span style={{ width: `${((active + 1) / total) * 100}%` }} /></div>
        <button onClick={() => navigate(active + 1)} disabled={active === total - 1} aria-label="다음 장표">→</button>
      </div>

      {menuOpen && (
        <div className="overlay" onClick={() => setMenuOpen(false)}>
          <aside className="menu-panel deck-menu-panel" onClick={(event) => event.stopPropagation()}>
            <div className="panel-heading"><div><span>NAVIGATION</span><h3>{total}개 장표</h3></div><button onClick={() => setMenuOpen(false)}>×</button></div>
            {chapters.map((chapter, chapterIndex) => (
              <div className="menu-chapter" key={chapter.id}>
                <h4><span>{chapter.number}</span>{chapter.label}</h4>
                {slides.map((slide, slideIndex) => slide.chapterIndex === chapterIndex && (
                  <button key={slide.id} className={active === slideIndex ? "current" : ""} onClick={() => navigate(slideIndex)}>
                    <span>{String(slideIndex + 1).padStart(2, "0")}</span><strong>{slide.title}</strong>
                  </button>
                ))}
              </div>
            ))}
          </aside>
        </div>
      )}

      {editorOpen && (
        <div className="overlay editor-overlay" onClick={() => setEditorOpen(false)}>
          <aside className="editor-panel" onClick={(event) => event.stopPropagation()}>
            <div className="panel-heading"><div><span>QUICK EDIT</span><h3>장표 이미지 추가</h3></div><button onClick={() => setEditorOpen(false)}>×</button></div>
            <div className="editor-context"><span>현재 챕터</span><strong>{currentChapter.number}. {currentChapter.title}</strong><small>추가한 장표는 이 브라우저에만 저장됩니다.</small></div>
            <label className="drop-zone" onDragOver={(event) => event.preventDefault()} onDrop={onDrop}>
              <input type="file" accept="image/*" multiple onChange={(event: ChangeEvent<HTMLInputElement>) => event.target.files && addImages(event.target.files)} />
              <strong>장표 이미지를 놓거나 선택하세요</strong><span>PNG, JPG, WEBP · 여러 장 가능</span>
            </label>
            <div className="url-entry"><input value={urlValue} onChange={(event) => setUrlValue(event.target.value)} placeholder="https://... 이미지 주소" /><button onClick={addUrl}>추가</button></div>
              <div className="custom-list">
              <div className="list-title"><span>현재 챕터의 추가 장표</span><small>{customImages[currentChapter.id]?.length ?? 0}개</small></div>
              {(customImages[currentChapter.id] ?? []).map((src, index) => (
                <div className="custom-item" key={`${src.slice(0, 40)}-${index}`}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={src} alt="사용자 추가 장표" /><span>사용자 장표 {index + 1}</span><button onClick={() => removeCustomImage(index)}>삭제</button>
                </div>
              ))}
              {!(customImages[currentChapter.id]?.length) && <p className="empty-state">아직 추가한 장표가 없습니다.</p>}
            </div>
            <button className="done-button" onClick={() => setEditorOpen(false)}>발표로 돌아가기</button>
          </aside>
        </div>
      )}

      {focusImage && (
        <div className="image-focus" role="dialog" aria-modal="true" aria-label="장표 확대 보기" onClick={() => setFocusImage(null)}>
          <button onClick={() => setFocusImage(null)} aria-label="확대 보기 닫기">×</button>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={focusImage} alt="확대된 발표 장표" onClick={(event) => event.stopPropagation()} />
        </div>
      )}
      {notice && <div className="notice">{notice}</div>}
    </main>
  );
}
