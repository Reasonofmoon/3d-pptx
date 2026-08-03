import type { Metadata } from "next";
import styles from "./blog.module.css";

const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export const metadata: Metadata = {
  title: "PPTX를 연속 3D 웹 프레젠테이션으로 만드는 법",
  description: "26장 PowerPoint를 읽기 쉬운 DOM 장표와 연속 WebGL 세계로 바꾸고, 그 과정을 /3d-pptx 스킬로 만든 기록",
  openGraph: {
    title: "PPTX가 하나의 3D 세계가 되기까지",
    description: "PowerPoint를 읽기 쉬운 DOM 장표와 연속 WebGL 세계로 바꾸고 /3d-pptx 스킬로 만든 제작기",
    type: "article",
    images: [{ url: `${basePath}/og.png`, width: 1536, height: 1024 }],
  },
};

const steps = [
  ["01", "원본을 해부한다", "슬라이드 수·비율·이미지·인용을 확인하고 모든 장을 렌더링한다. 원본 PPTX는 손대지 않는다."],
  ["02", "장면과 세계를 분리한다", "26개 장표는 26개 장면으로 유지하고, 내용의 큰 전환만 6개 세계로 묶는다."],
  ["03", "두 레이어로 설계한다", "WebGL은 공간과 움직임을 맡고, 제목·설명·근거는 선명한 HTML이 맡는다."],
  ["04", "하나의 길을 만든다", "각 세계를 곡선으로 연결하고 장표 인덱스를 경로의 진행률로 바꿔 카메라를 계속 움직인다."],
  ["05", "쉽게 다시 설명한다", "파인만 방식으로 한 문장, 비유, 생활 예시, 되묻기 질문을 만들고 원본 장표를 연결한다."],
  ["06", "발표 도구로 완성한다", "스크롤·키보드·목차·전체 화면·이미지 추가를 하나의 활성 장표 상태로 연결한다."],
  ["07", "정적으로 검증하고 배포한다", "basePath와 모든 자산 경로를 검사한 뒤 GitHub Actions로 Pages에 배포하고 실제 화면을 확인한다."],
];

const lessons = [
  { before: "장표 이미지를 화면에 그대로 넣기", after: "원본은 증거로 남기고 설명은 선택 가능한 DOM 텍스트로 만들기" },
  { before: "26장을 6개 챕터 화면으로 압축하기", after: "26개 장면을 유지하고 6개 세계는 탐색 구조로만 사용하기" },
  { before: "챕터가 바뀔 때 카메라 순간 이동", after: "모든 장표를 곡선의 진행률에 매핑해 연속 이동시키기" },
  { before: "예쁘지만 어려운 전문 용어", after: "비유와 예시로 설명하되 근거·한계·원본 링크는 보존하기" },
];

export default function BlogPage() {
  return (
    <main className={styles.page}>
      <div className={styles.grid} aria-hidden="true" />
      <header className={styles.topbar}>
        <a href={`${basePath}/`} className={styles.back}>← 3D 발표로 돌아가기</a>
        <span>/3d-pptx · BUILD LOG 001</span>
      </header>

      <article>
        <section className={styles.hero}>
          <div className={styles.heroIndex}>01—07</div>
          <p className={styles.kicker}>POWERPOINT → CONTINUOUS WEBGL STORY</p>
          <h1>PPTX가<br /><em>하나의 세계</em>가<br />되기까지</h1>
          <p className={styles.lead}>
            26장의 PowerPoint를 단순히 웹에 붙이지 않았다. 장표는 읽기 쉬운 설명으로 다시 쓰고,
            그 사이를 실제 3D 카메라가 끊김 없이 여행하도록 만들었다. 그리고 이 전체 과정을
            한 줄 명령으로 다시 실행할 수 있는 <code>/3d-pptx</code> 스킬로 묶었다.
          </p>
          <div className={styles.heroMeta}>
            <span><b>26</b> slide scenes</span>
            <span><b>6</b> spatial worlds</span>
            <span><b>1</b> continuous route</span>
          </div>
        </section>

        <section className={styles.problem}>
          <div className={styles.sectionLabel}>THE PROBLEM</div>
          <div>
            <h2>PPT는 페이지이고,<br />웹은 공간이다.</h2>
            <p>
              PPTX를 이미지로 내보내 세로로 나열하는 일은 쉽다. 하지만 그것은 웹 프레젠테이션이 아니라
              긴 스크린샷 모음이다. 반대로 3D 효과에만 집중하면 내용이 배경 속으로 숨어버린다.
              이 프로젝트의 핵심 질문은 단순했다. <strong>“장표의 근거는 보존하면서, 이해의 흐름을 공간으로 만들 수 있을까?”</strong>
            </p>
          </div>
        </section>

        <section className={styles.pipeline}>
          <div className={styles.sectionHeading}>
            <span>THE PIPELINE</span>
            <h2>일곱 단계 제작 과정</h2>
          </div>
          <ol>
            {steps.map(([number, title, body]) => (
              <li key={number}>
                <span>{number}</span>
                <div><h3>{title}</h3><p>{body}</p></div>
              </li>
            ))}
          </ol>
        </section>

        <section className={styles.architecture}>
          <div className={styles.sectionHeading}>
            <span>ARCHITECTURE</span>
            <h2>두 레이어, 하나의 상태</h2>
          </div>
          <div className={styles.layerStack}>
            <div className={styles.layerText}>
              <span>Z·03</span>
              <strong>HTML CONTENT</strong>
              <p>선택 가능한 제목, 파인만 설명, 근거, 목차, 발표 컨트롤</p>
            </div>
            <div className={styles.layerGlass}>
              <span>Z·01</span>
              <strong>CONTRAST LAYER</strong>
              <p>텍스트를 읽게 하는 비네트와 투명도</p>
            </div>
            <div className={styles.layerWorld}>
              <span>Z·00</span>
              <strong>WEBGL WORLD</strong>
              <p>6개 스테이션, 경로, 조명, 카메라, 진행 비콘</p>
            </div>
          </div>
          <p className={styles.architectureNote}>
            중요한 정보는 캔버스 안에 넣지 않는다. WebGL이 실패해도 발표 내용은 남고,
            3D 세계는 그 내용을 연결하는 기억의 장소가 된다.
          </p>
        </section>

        <section className={styles.codeSection}>
          <div className={styles.sectionHeading}>
            <span>THE MOTION</span>
            <h2>카메라가 끊기지 않는 이유</h2>
          </div>
          <div className={styles.codeLayout}>
            <div>
              <p>
                챕터 번호로 카메라를 옮기면 같은 챕터 안에서는 화면이 멈춘다. 대신 현재 장표 번호를
                0에서 1 사이의 진행률로 바꾸고, 하나의 Catmull–Rom 곡선 위 위치와 접선을 구한다.
                카메라는 그 지점을 향해 매 프레임 부드럽게 감쇠 이동한다.
              </p>
              <div className={styles.formula}>
                <span>slide index</span><b>÷</b><span>total − 1</span><b>=</b><em>route progress</em>
              </div>
            </div>
            <pre><code>{`const progress = active / Math.max(total - 1, 1)
const position = curve.getPointAt(progress)
const tangent = curve.getTangentAt(progress)
const lookAt = position.clone().add(
  tangent.multiplyScalar(2.4)
)

const speed = 1 - Math.exp(-delta * 2.2)
camera.position.lerp(position, speed)`}</code></pre>
          </div>
        </section>

        <section className={styles.feynman}>
          <div className={styles.feynmanTitle}>
            <span>FEYNMAN MODE</span>
            <h2>어려운 장표를<br />쉽게, 그러나 얕지 않게</h2>
          </div>
          <div className={styles.feynmanCards}>
            <div><span>01</span><h3>한 문장</h3><p>이 장표가 결국 말하는 것을 일상 언어로 쓴다.</p></div>
            <div><span>02</span><h3>비유</h3><p>같은 원인과 제약을 가진 익숙한 상황에 연결한다.</p></div>
            <div><span>03</span><h3>생활 예시</h3><p>실제로 관찰할 수 있는 행동이나 결정을 보여준다.</p></div>
            <div><span>04</span><h3>되묻기</h3><p>학습자가 자기 말로 다시 설명하게 질문한다.</p></div>
          </div>
          <blockquote>
            “쉽게 설명한다”는 내용을 지우는 일이 아니다. 전문 용어를 번역하되,
            조건과 불확실성과 출처로 돌아가는 길을 남기는 일이다.
          </blockquote>
        </section>

        <section className={styles.lessons}>
          <div className={styles.sectionHeading}>
            <span>WHAT CHANGED</span>
            <h2>실패가 규칙이 되었다</h2>
          </div>
          <div className={styles.lessonTable}>
            {lessons.map((lesson, index) => (
              <div key={lesson.before}>
                <span>{String(index + 1).padStart(2, "0")}</span>
                <p className={styles.before}>{lesson.before}</p>
                <b>→</b>
                <p>{lesson.after}</p>
              </div>
            ))}
          </div>
        </section>

        <section className={styles.skill}>
          <div>
            <span>REUSABLE SKILL</span>
            <h2>다음 PPTX에서는<br />한 줄로 시작한다.</h2>
            <p>
              스킬은 원본 감사, 공간 설계, DOM/WebGL 분리, 연속 카메라, 파인만 설명,
              정적 검증과 GitHub Pages 배포까지 같은 품질 기준으로 반복한다.
            </p>
          </div>
          <div className={styles.commands}>
            <code>/3d-pptx /absolute/path/deck.pptx</code>
            <code>/3d-pptx deck.pptx → github.com/owner/repo</code>
            <code>/3d-pptx 이 자료를 파인만 방식으로 쉽게 설명해줘</code>
          </div>
        </section>

        <footer className={styles.footer}>
          <p>페이지를 슬라이드로 옮기는 것이 아니라, <strong>논리를 공간으로 번역한다.</strong></p>
          <div>
            <a href={`${basePath}/`}>3D 프레젠테이션 보기 →</a>
            <a href="https://github.com/Reasonofmoon/3d-pptx">GitHub 저장소 →</a>
          </div>
        </footer>
      </article>
    </main>
  );
}
