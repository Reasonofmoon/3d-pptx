"use client";

import { ChangeEvent, DragEvent, useCallback, useEffect, useRef, useState } from "react";
import { chapters } from "./content";
import { WorldScene } from "./WorldScene";

type ImageMap = Record<string, string[]>;
const STORAGE_KEY = "visual-thinking-custom-images-v1";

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
  const [customImages, setCustomImages] = useState<ImageMap>({});
  const [selectedImages, setSelectedImages] = useState<Record<string, number>>({});
  const [urlValue, setUrlValue] = useState("");
  const [notice, setNotice] = useState("");
  const sectionsRef = useRef<(HTMLElement | null)[]>([]);

  useEffect(() => setCustomImages(readLocalImages()), []);

  const persist = useCallback((next: ImageMap) => {
    setCustomImages(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      setNotice("이 브라우저에 저장했습니다");
    } catch {
      setNotice("이미지가 너무 커서 저장하지 못했습니다");
    }
    window.setTimeout(() => setNotice(""), 1800);
  }, []);

  const navigate = useCallback((next: number) => {
    const clamped = Math.max(0, Math.min(chapters.length, next));
    sectionsRef.current[clamped]?.scrollIntoView({ behavior: "smooth", block: "start" });
    setActive(clamped);
    setMenuOpen(false);
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((entry) => entry.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible) setActive(Number((visible.target as HTMLElement).dataset.index ?? 0));
      },
      { threshold: [0.45, 0.7] },
    );
    sectionsRef.current.forEach((section) => section && observer.observe(section));
    return () => observer.disconnect();
  }, []);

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
      if (event.key === "End") navigate(chapters.length);
      if (event.key.toLowerCase() === "m") setMenuOpen((value) => !value);
      if (event.key.toLowerCase() === "e") setEditorOpen((value) => !value);
      if (event.key.toLowerCase() === "f") document.documentElement.requestFullscreen?.();
      if (event.key === "Escape") {
        setMenuOpen(false);
        setEditorOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [active, navigate]);

  const currentChapter = chapters[Math.max(0, active - 1)] ?? chapters[0];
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
      <WorldScene active={active} />
      <div className="world-vignette" />

      <header className="topbar">
        <button className="brand" onClick={() => navigate(0)} aria-label="첫 화면으로 이동">
          <span className="brand-mark">VT</span>
          <span><strong>시각적 사고</strong><small>3D WEB PRESENTATION</small></span>
        </button>
        <div className="top-actions">
          <span className="position-label">{String(active + 1).padStart(2, "0")} / 07</span>
          <button className="quiet-button" onClick={() => setEditorOpen(true)}>이미지 추가</button>
          <button className="icon-button" onClick={() => document.documentElement.requestFullscreen?.()} aria-label="전체 화면">↗</button>
          <button className="icon-button" onClick={() => setMenuOpen(true)} aria-label="목차 열기">☰</button>
        </div>
      </header>

      <nav className="rail" aria-label="프레젠테이션 목차">
        {["INTRO", ...chapters.map((chapter) => chapter.number)].map((label, index) => (
          <button key={label} className={active === index ? "active" : ""} onClick={() => navigate(index)} aria-label={`${index + 1}번 장면`}>
            <span>{label}</span>
          </button>
        ))}
      </nav>

      <section ref={(node) => { sectionsRef.current[0] = node; }} data-index="0" className="stage hero-stage">
        <div className="hero-copy">
          <p className="eyebrow"><span />SCROLL-DRIVEN 3D NARRATIVE</p>
          <h1>시각적<br /><em>사고</em></h1>
          <p className="hero-lead">관계·근거·설계를 하나의 세계를 통과하며 이해합니다.</p>
          <div className="hero-actions">
            <button className="primary-button" onClick={() => navigate(1)}>여정 시작 <span>↓</span></button>
            <button className="text-button" onClick={() => setMenuOpen(true)}>전체 경로 보기</button>
          </div>
          <div className="key-guide"><kbd>←</kbd><kbd>→</kbd><span>이동</span><kbd>F</kbd><span>전체 화면</span><kbd>E</kbd><span>편집</span></div>
        </div>
        <div className="world-caption">
          <span>LIVE WORLD</span>
          <strong>6개의 사고 구역</strong>
          <small>스크롤과 함께 카메라가 이동합니다</small>
        </div>
      </section>

      {chapters.map((chapter, chapterIndex) => {
        const images = [...chapter.slides, ...(customImages[chapter.id] ?? [])];
        const selected = Math.min(selectedImages[chapter.id] ?? 0, Math.max(0, images.length - 1));
        return (
          <section
            key={chapter.id}
            ref={(node) => { sectionsRef.current[chapterIndex + 1] = node; }}
            data-index={chapterIndex + 1}
            id={chapter.id}
            className="stage chapter-stage"
            style={{ "--chapter-accent": chapter.accent } as React.CSSProperties}
          >
            <article className="chapter-copy">
              <p className="chapter-label">WORLD {chapter.number} <span>·</span> {chapter.label}</p>
              <h2>{chapter.title}</h2>
              <p className="chapter-thesis">{chapter.thesis}</p>
              <div className="route-card"><span>ROUTE</span><strong>{chapter.route}</strong></div>
              <dl className="chapter-meta"><div><dt>관찰 지표</dt><dd>{chapter.metric}</dd></div><div><dt>자료</dt><dd>{images.length}개 장면</dd></div></dl>
            </article>
            <div className="visual-panel">
              <div className="visual-frame">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={images[selected]} alt={`${chapter.title} 자료 ${selected + 1}`} />
                <span className="frame-index">{String(selected + 1).padStart(2, "0")} / {String(images.length).padStart(2, "0")}</span>
                <button className="add-over-image" onClick={() => setEditorOpen(true)}>＋ 이미지</button>
              </div>
              <div className="thumbnail-strip">
                {images.map((src, imageIndex) => (
                  <button key={`${src.slice(0, 36)}-${imageIndex}`} className={selected === imageIndex ? "selected" : ""} onClick={() => setSelectedImages((value) => ({ ...value, [chapter.id]: imageIndex }))}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={src} alt="" />
                    <span>{String(imageIndex + 1).padStart(2, "0")}</span>
                  </button>
                ))}
              </div>
            </div>
          </section>
        );
      })}

      <div className="bottom-controls">
        <button onClick={() => navigate(active - 1)} disabled={active === 0} aria-label="이전 장면">←</button>
        <div><span style={{ width: `${((active + 1) / 7) * 100}%` }} /></div>
        <button onClick={() => navigate(active + 1)} disabled={active === chapters.length} aria-label="다음 장면">→</button>
      </div>

      {menuOpen && (
        <div className="overlay" onClick={() => setMenuOpen(false)}>
          <aside className="menu-panel" onClick={(event) => event.stopPropagation()}>
            <div className="panel-heading"><div><span>NAVIGATION</span><h3>전체 여정</h3></div><button onClick={() => setMenuOpen(false)}>×</button></div>
            <button className={active === 0 ? "current" : ""} onClick={() => navigate(0)}><span>00</span><strong>오프닝</strong><small>세계 전체 조망</small></button>
            {chapters.map((chapter, index) => (
              <button key={chapter.id} className={active === index + 1 ? "current" : ""} onClick={() => navigate(index + 1)}>
                <span>{chapter.number}</span><strong>{chapter.title}</strong><small>{chapter.route}</small>
              </button>
            ))}
          </aside>
        </div>
      )}

      {editorOpen && (
        <div className="overlay editor-overlay" onClick={() => setEditorOpen(false)}>
          <aside className="editor-panel" onClick={(event) => event.stopPropagation()}>
            <div className="panel-heading"><div><span>QUICK EDIT</span><h3>이미지 추가</h3></div><button onClick={() => setEditorOpen(false)}>×</button></div>
            <div className="editor-context"><span>현재 챕터</span><strong>{currentChapter.number}. {currentChapter.title}</strong><small>추가한 이미지는 이 브라우저에 저장됩니다.</small></div>
            <label className="drop-zone" onDragOver={(event) => event.preventDefault()} onDrop={onDrop}>
              <input type="file" accept="image/*" multiple onChange={(event: ChangeEvent<HTMLInputElement>) => event.target.files && addImages(event.target.files)} />
              <strong>이미지를 놓거나 선택하세요</strong><span>PNG, JPG, WEBP · 여러 장 가능</span>
            </label>
            <div className="url-entry"><input value={urlValue} onChange={(event) => setUrlValue(event.target.value)} placeholder="https://... 이미지 주소" /><button onClick={addUrl}>추가</button></div>
            <div className="custom-list">
              <div className="list-title"><span>추가한 이미지</span><small>{customImages[currentChapter.id]?.length ?? 0}개</small></div>
              {(customImages[currentChapter.id] ?? []).map((src, index) => (
                <div className="custom-item" key={`${src.slice(0, 40)}-${index}`}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}<img src={src} alt="사용자 추가 자료" /><span>사용자 이미지 {index + 1}</span><button onClick={() => removeCustomImage(index)}>삭제</button>
                </div>
              ))}
              {!(customImages[currentChapter.id]?.length) && <p className="empty-state">아직 추가한 이미지가 없습니다.</p>}
            </div>
            <button className="done-button" onClick={() => setEditorOpen(false)}>발표로 돌아가기</button>
          </aside>
        </div>
      )}
      {notice && <div className="notice">{notice}</div>}
    </main>
  );
}
