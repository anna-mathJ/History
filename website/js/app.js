/* =====================================================
   임진왜란 3대첩 전시관 — app.js
   ===================================================== */

/* ─── 전역 상태 ─── */
let currentBattleIndex = 0;
let currentSection = 'landing';
let presentationMode = false;
let quizAnswers = {};
let timelineActiveIndex = {};

/* ─── 초기화 ─── */
document.addEventListener('DOMContentLoaded', () => {
  renderApp();
  setupEventListeners();
  initScrollReveal();
});

/* ─── 앱 렌더링 ─── */
function renderApp() {
  const app = document.getElementById('app');
  app.innerHTML = `
    ${renderLanding()}
    ${renderProgressBar()}
    ${renderNavBar()}
    ${renderLobby()}
    ${renderBattlePages()}
    ${renderComparison()}
    ${renderQuiz()}
    ${renderFooter()}
    ${renderModal()}
    ${renderWeaponModal()}
  `;
}

/* ─── Landing Page ─── */
function renderLanding() {
  return `
  <section id="landing" class="landing-section" role="banner">
    <div class="landing-overlay"></div>
    <div class="landing-bg" style="background-image: url('images/hansando.jpg')"></div>
    <div class="landing-content fade-in-up">
      <div class="landing-badge">임진왜란 온라인 전시관</div>
      <h1 class="landing-title">임진왜란 3대첩</h1>
      <div class="landing-subtitle-row">
        <span class="battle-name-chip">한산도</span>
        <span class="dot-sep">·</span>
        <span class="battle-name-chip">진주</span>
        <span class="dot-sep">·</span>
        <span class="battle-name-chip">행주</span>
      </div>
      <p class="landing-desc">1592–1593, 전쟁의 흐름을 바꾼 세 번의 승리</p>
      <button id="enterBtn" class="enter-btn" onclick="enterExhibition()" aria-label="전시관 입장">
        <span>전시관 입장</span>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
      </button>
      <div class="scroll-hint" aria-hidden="true">
        <div class="scroll-line"></div>
        <span>아래로 스크롤</span>
      </div>
    </div>
    <div class="landing-bottom-bar">
      <span>1592년 · 임진왜란 3대 대첩 · 역사교육 디지털 전시관</span>
    </div>
  </section>`;
}

/* ─── 진행률 바 ─── */
function renderProgressBar() {
  return `
  <div id="progressBar" class="progress-bar-wrap" style="display:none" role="navigation" aria-label="전시 진행률">
    <div class="progress-inner">
      <span class="progress-label">임진왜란 3대첩</span>
      <div class="progress-dots">
        ${BATTLES.map((b, i) => `
          <button class="progress-dot ${i===0?'active':''}" 
            id="pdot-${i}" 
            onclick="goToBattle(${i})"
            aria-label="${b.title} 전시관으로 이동"
            title="${b.title}">
            <span class="pdot-label">${b.title}</span>
          </button>
        `).join('<div class="progress-line"></div>')}
      </div>
      <div class="progress-actions">
        <button class="nav-btn-sm" onclick="goToPrev()" aria-label="이전 전시관">◀ 이전</button>
        <button class="nav-btn-sm" onclick="goToNext()" aria-label="다음 전시관">다음 ▶</button>
        <button class="lecture-mode-btn" onclick="togglePresentationMode()" id="lectureModeBtn" aria-label="강의 모드 전환">
          🎓 강의 모드
        </button>
      </div>
    </div>
  </div>`;
}

/* ─── 내비게이션 ─── */
function renderNavBar() {
  return `
  <nav id="mainNav" class="main-nav" style="display:none" role="navigation" aria-label="주 메뉴">
    <div class="nav-inner">
      <button class="nav-logo" onclick="backToLobby()" aria-label="로비로 돌아가기">
        <span class="nav-logo-icon">⚔</span>
        <span>임진왜란 3대첩</span>
      </button>
      <div class="nav-menu">
        <button onclick="scrollToSection('lobby')" class="nav-item">전시관 로비</button>
        <button onclick="scrollToSection('battle-hansando')" class="nav-item">한산도대첩</button>
        <button onclick="scrollToSection('battle-jinju')" class="nav-item">진주대첩</button>
        <button onclick="scrollToSection('battle-haengju')" class="nav-item">행주대첩</button>
        <button onclick="scrollToSection('comparison')" class="nav-item">전투 비교</button>
        <button onclick="scrollToSection('quiz')" class="nav-item">퀴즈</button>
      </div>
    </div>
  </nav>`;
}

/* ─── 로비 ─── */
function renderLobby() {
  return `
  <section id="lobby" class="lobby-section" style="display:none">
    <div class="section-header reveal">
      <div class="section-eyebrow">온라인 전시관</div>
      <h2 class="section-title">임진왜란 3대첩 전시관</h2>
      <p class="section-desc">아래 세 전시관 중 하나를 선택하여 탐색하세요.</p>
    </div>
    <div class="lobby-cards">
      ${BATTLES.map((b, i) => `
        <article class="lobby-card reveal" onclick="goToBattle(${i})" tabindex="0" 
          role="button" aria-label="${b.title} 전시관 입장"
          onkeydown="if(event.key==='Enter'||event.key===' ')goToBattle(${i})">
          <div class="lobby-card-img-wrap">
            <img src="${b.image.src}" alt="${b.image.alt}" class="lobby-card-img" loading="lazy">
            <div class="lobby-card-img-overlay"></div>
            <div class="lobby-card-type">${b.type}</div>
          </div>
          <div class="lobby-card-body">
            <div class="lobby-card-year">${b.year}</div>
            <h3 class="lobby-card-title">${b.title}</h3>
            <p class="lobby-card-sub">${b.subtitle}</p>
            <div class="lobby-card-meta">
              <span>📍 ${b.location}</span>
              <span>⚔ ${b.commanders[0].name}</span>
            </div>
            <div class="lobby-card-enter">
              <span>전시관 입장</span>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
            </div>
          </div>
        </article>
      `).join('')}
    </div>
  </section>`;
}

/* ─── 전투 페이지들 ─── */
function renderBattlePages() {
  return BATTLES.map((b, i) => renderBattlePage(b, i)).join('');
}

function renderBattlePage(b, i) {
  return `
  <section id="battle-${b.id}" class="battle-section" style="display:none" data-battle="${i}">
    
    <!-- Hero -->
    <div class="battle-hero" style="background-image: url('${b.image.src}')">
      <div class="battle-hero-overlay"></div>
      <div class="battle-hero-content reveal">
        <div class="battle-hero-badge">${b.type}</div>
        <h2 class="battle-hero-title">${b.title}</h2>
        <p class="battle-hero-subtitle">${b.subtitle}</p>
        <div class="battle-hero-meta">
          <span class="meta-chip">📅 ${b.year}년 ${b.month}</span>
          <span class="meta-chip">📍 ${b.location}</span>
          <span class="meta-chip">⚔ ${b.commanders.filter(c=>c.side==='조선').map(c=>c.name).join('·')}</span>
        </div>
        ${b.image.note ? `<div class="image-note-banner">⚠️ ${b.image.note}</div>` : ''}
      </div>
    </div>

    <!-- 핵심 정보 카드 -->
    <div class="info-cards-wrap">
      <div class="info-cards reveal">
        <div class="info-card">
          <div class="info-card-icon">📅</div>
          <div class="info-card-label">WHEN</div>
          <div class="info-card-value">${b.year}년 ${b.month}</div>
        </div>
        <div class="info-card">
          <div class="info-card-icon">📍</div>
          <div class="info-card-label">WHERE</div>
          <div class="info-card-value">${b.location}</div>
        </div>
        <div class="info-card">
          <div class="info-card-icon">⚔</div>
          <div class="info-card-label">WHO</div>
          <div class="info-card-value">${b.commanders.filter(c=>c.side==='조선').map(c=>c.name).join(', ')}</div>
        </div>
        <div class="info-card">
          <div class="info-card-icon">🛡</div>
          <div class="info-card-label">TYPE</div>
          <div class="info-card-value">${b.type}</div>
        </div>
        <div class="info-card">
          <div class="info-card-icon">🏆</div>
          <div class="info-card-label">RESULT</div>
          <div class="info-card-value result-value">${b.result.split('—')[0].trim()}</div>
        </div>
      </div>
    </div>

    <!-- 전투 배경 -->
    <div class="content-block reveal">
      <div class="content-block-inner">
        <div class="block-eyebrow">Historical Background</div>
        <h3 class="block-title">전투의 배경</h3>
        <p class="block-body">${b.background}</p>
      </div>
    </div>

    <!-- 이미지 전시 -->
    <div class="gallery-section reveal">
      <div class="gallery-header">
        <div class="block-eyebrow">Exhibition Gallery</div>
        <h3 class="block-title">전시 이미지</h3>
      </div>
      <div class="gallery-single">
        <div class="gallery-item" onclick="openImageModal(${i})" tabindex="0" 
          role="button" aria-label="${b.image.alt} 상세 보기"
          onkeydown="if(event.key==='Enter')openImageModal(${i})">
          <img src="${b.image.src}" alt="${b.image.alt}" class="gallery-img" loading="lazy">
          <div class="gallery-item-overlay">
            <div class="gallery-item-info">
              <div class="gallery-item-title">${b.image.caption}</div>
              <div class="gallery-item-btn">상세 보기 ↗</div>
            </div>
          </div>
          ${b.image.is_ai_generated ? '<div class="ai-badge">AI 재현 이미지</div>' : ''}
        </div>
        <div class="gallery-caption-block">
          <h4>${b.image.caption}</h4>
          <p>${b.image.description}</p>
          <p class="gallery-context">${b.image.historical_context}</p>
        </div>
      </div>
    </div>

    <!-- 타임라인 -->
    <div class="timeline-section reveal">
      <div class="timeline-header">
        <div class="block-eyebrow">Battle Timeline</div>
        <h3 class="block-title">전투 타임라인</h3>
      </div>
      <div class="timeline-track">
        ${b.timeline.map((t, ti) => `
          <div class="timeline-item" id="tl-${b.id}-${ti}">
            <div class="tl-dot" onclick="toggleTimeline('${b.id}', ${ti})" 
              tabindex="0" role="button" aria-expanded="false"
              aria-label="${t.event} 상세 보기"
              onkeydown="if(event.key==='Enter')toggleTimeline('${b.id}',${ti})">
              <div class="tl-dot-inner"></div>
            </div>
            <div class="tl-content">
              <div class="tl-date">${t.date}</div>
              <div class="tl-event" onclick="toggleTimeline('${b.id}', ${ti})">${t.event}</div>
              <div class="tl-desc" id="tl-desc-${b.id}-${ti}">${t.desc}</div>
            </div>
          </div>
        `).join('')}
      </div>
    </div>

    <!-- 전략 시각화 -->
    ${renderStrategySection(b, i)}

    <!-- 주요 인물 -->
    <div class="commanders-section reveal">
      <div class="block-eyebrow">Key Figures</div>
      <h3 class="block-title">주요 인물</h3>
      <div class="commanders-grid">
        ${b.commanders.map(c => `
          <div class="commander-card">
            <div class="commander-avatar">${c.name[0]}</div>
            <div class="commander-name">${c.name}</div>
            <div class="commander-role">${c.role}</div>
            <div class="commander-side side-${c.side === '조선' ? 'joseon' : 'japan'}">${c.side}</div>
          </div>
        `).join('')}
      </div>
    </div>

    <!-- 무기와 전술 -->
    <div class="weapons-section reveal">
      <div class="block-eyebrow">Weapons & Tactics</div>
      <h3 class="block-title">무기와 전술</h3>
      <div class="weapons-grid">
        ${b.weapons.map((w, wi) => `
          <button class="weapon-card" onclick="openWeaponModal(${i}, ${wi})"
            aria-label="${w.name} 상세 정보">
            <div class="weapon-icon">${getWeaponIcon(w.name)}</div>
            <div class="weapon-name">${w.name}</div>
            <div class="weapon-purpose">${w.purpose}</div>
          </button>
        `).join('')}
      </div>
    </div>

    <!-- 역사적 의미 -->
    <div class="significance-section reveal">
      <div class="significance-inner">
        <div class="block-eyebrow">Historical Significance</div>
        <h3 class="block-title">역사적 의미</h3>
        <blockquote class="significance-quote">${b.significance}</blockquote>
        <div class="result-detail">
          <strong>전투 결과:</strong> ${b.result}
        </div>
      </div>
    </div>

    <!-- 출처 -->
    <div class="sources-section reveal">
      <div class="block-eyebrow">Sources</div>
      <h3 class="block-title">자료 및 참고문헌</h3>
      <p class="sources-text">본 전시의 내용은 제공된 역사 설명 자료(${['1.txt','2.txt','3.txt'][i]})를 바탕으로 구성되었습니다. 자료에 명시되지 않은 내용은 추측하여 추가하지 않았습니다.</p>
    </div>

  </section>`;
}

/* ─── 전략 시각화 ─── */
function renderStrategySection(b, i) {
  if (b.id === 'hansando') {
    return `
    <div class="strategy-section reveal">
      <div class="block-eyebrow">Battle Strategy</div>
      <h3 class="block-title">전술 시각화 — ${b.strategy.name}</h3>
      <p class="block-body">${b.strategy.description}</p>
      <div class="strategy-viz" id="strategyViz-${b.id}">
        <div class="strategy-stage" id="stage-${b.id}">
          <svg viewBox="0 0 600 360" class="strategy-svg" id="strategySvg-${b.id}" aria-label="학익진 전술 시각화">
            <!-- 바다 배경 -->
            <rect width="600" height="360" fill="#0a1628" rx="12"/>
            <text x="300" y="30" text-anchor="middle" fill="#8aa4c8" font-size="13" font-family="Noto Sans KR">학익진 (鶴翼陣) 전술 시각화</text>
            <!-- 일본 함대 (상단) -->
            <g id="japan-fleet-${b.id}">
              ${[150,220,300,380,450].map((x,idx) => `
                <g class="ship japan-ship" transform="translate(${x},60)">
                  <rect x="-18" y="-8" width="36" height="16" rx="4" fill="#c0392b" opacity="0.9"/>
                  <polygon points="0,-8 5,-18 -5,-18" fill="#e74c3c"/>
                  <text x="0" y="5" text-anchor="middle" fill="white" font-size="9">倭</text>
                </g>
              `).join('')}
            </g>
            <!-- 조선 함대 — 학익진 (하단 반원) -->
            <g id="joseon-fleet-${b.id}">
              ${[
                {x:80, y:250, label:'거북'}, {x:150, y:290, label:'판옥'}, {x:230, y:310, label:'판옥'},
                {x:300, y:315, label:'기함'}, {x:370, y:310, label:'판옥'}, {x:450, y:290, label:'판옥'}, {x:520, y:250, label:'판옥'}
              ].map((s,idx) => `
                <g class="ship joseon-ship" transform="translate(${s.x},${s.y})">
                  <rect x="-18" y="-8" width="36" height="16" rx="4" fill="#1a6b3a" opacity="0.95"/>
                  <polygon points="0,-8 5,-18 -5,-18" fill="#27ae60"/>
                  <text x="0" y="5" text-anchor="middle" fill="white" font-size="8">${s.label}</text>
                </g>
              `).join('')}
              <!-- 반원 포위선 표시 -->
              <path id="wing-path-${b.id}" d="M80,250 Q150,320 300,330 Q450,320 520,250" 
                fill="none" stroke="#27ae60" stroke-width="2" stroke-dasharray="8,4" opacity="0.6"/>
            </g>
            <!-- 화살표 (포격 방향) -->
            <g id="arrows-${b.id}" opacity="0">
              ${[
                {x1:80,y1:240,x2:170,y2:60},{x1:520,y1:240,x2:430,y2:60},
                {x1:230,y1:295,x2:240,y2:80},{x1:370,y1:295,x2:360,y2:80}
              ].map((a,idx) => `
                <line x1="${a.x1}" y1="${a.y1}" x2="${a.x2}" y2="${a.y2}" 
                  stroke="#f39c12" stroke-width="2" stroke-dasharray="6,3">
                  <animate attributeName="stroke-dashoffset" from="100" to="0" dur="1.5s" repeatCount="indefinite"/>
                </line>
              `).join('')}
            </g>
            <!-- 범례 -->
            <g transform="translate(20,330)">
              <rect x="0" y="0" width="14" height="10" rx="2" fill="#c0392b"/>
              <text x="18" y="9" fill="#8aa4c8" font-size="11">일본 수군</text>
              <rect x="90" y="0" width="14" height="10" rx="2" fill="#1a6b3a"/>
              <text x="108" y="9" fill="#8aa4c8" font-size="11">조선 수군</text>
              <line x1="185" y1="5" x2="205" y2="5" stroke="#f39c12" stroke-width="2" stroke-dasharray="4,2"/>
              <text x="210" y="9" fill="#8aa4c8" font-size="11">포격 방향</text>
            </g>
          </svg>
        </div>
        <div class="strategy-steps">
          <div class="strategy-step-label">전투 진행 단계</div>
          ${b.strategy.steps.map((s, si) => `
            <div class="strategy-step" id="sstep-${b.id}-${si}">
              <div class="step-num">${String(si+1).padStart(2,'0')}</div>
              <div class="step-text">
                <strong>${s.phase}</strong>
                <span>${s.desc}</span>
              </div>
            </div>
          `).join('')}
          <button class="strategy-play-btn" onclick="playStrategyAnimation('${b.id}')" id="strategyPlayBtn-${b.id}">
            ▶ 전투 진행 보기
          </button>
        </div>
      </div>
    </div>`;
  }

  // 진주/행주 — 성곽 방어 시각화
  return `
  <div class="strategy-section reveal">
    <div class="block-eyebrow">Battle Strategy</div>
    <h3 class="block-title">전술 시각화 — ${b.strategy.name}</h3>
    <p class="block-body">${b.strategy.description}</p>
    <div class="strategy-viz" id="strategyViz-${b.id}">
      <div class="strategy-stage">
        <svg viewBox="0 0 600 320" class="strategy-svg" aria-label="${b.title} 전술 시각화">
          <rect width="600" height="320" fill="#0a1628" rx="12"/>
          <text x="300" y="30" text-anchor="middle" fill="#8aa4c8" font-size="13" font-family="Noto Sans KR">${b.strategy.name} 방어 전술 시각화</text>
          <!-- 성벽 -->
          ${b.id === 'haengju' ? `
            <rect x="150" y="80" width="300" height="100" rx="4" fill="#2c1810" stroke="#8b6914" stroke-width="3"/>
            <text x="300" y="135" text-anchor="middle" fill="#d4af37" font-size="15" font-family="Noto Sans KR">행주산성</text>
            <line x1="100" y1="180" x2="500" y2="180" stroke="#8b6914" stroke-width="4"/>
            <!-- 화차 -->
            <rect x="165" y="160" width="30" height="18" rx="3" fill="#d97706"/><text x="180" y="173" text-anchor="middle" fill="white" font-size="9">화차</text>
            <rect x="285" y="160" width="30" height="18" rx="3" fill="#d97706"/><text x="300" y="173" text-anchor="middle" fill="white" font-size="9">화차</text>
            <rect x="405" y="160" width="30" height="18" rx="3" fill="#d97706"/><text x="420" y="173" text-anchor="middle" fill="white" font-size="9">총통</text>
            <!-- 일본군 -->
            <text x="300" y="270" text-anchor="middle" fill="#c0392b" font-size="13">↑ 일본군 3만 — 7차례 돌격</text>
            ${[120,180,240,300,360,420,480].map((x,idx) => `
              <circle cx="${x}" cy="${250 + (idx%2)*15}" r="8" fill="#c0392b" opacity="0.8"/>
            `).join('')}
          ` : `
            <rect x="150" y="80" width="300" height="100" rx="4" fill="#2c1810" stroke="#8b6914" stroke-width="3"/>
            <text x="300" y="135" text-anchor="middle" fill="#d4af37" font-size="15" font-family="Noto Sans KR">진주성</text>
            <line x1="100" y1="180" x2="500" y2="180" stroke="#8b6914" stroke-width="4"/>
            <rect x="165" y="160" width="40" height="18" rx="3" fill="#16783a"/><text x="185" y="173" text-anchor="middle" fill="white" font-size="9">진천뢰</text>
            <rect x="280" y="160" width="40" height="18" rx="3" fill="#16783a"/><text x="300" y="173" text-anchor="middle" fill="white" font-size="9">현자총통</text>
            <rect x="395" y="160" width="30" height="18" rx="3" fill="#16783a"/><text x="410" y="173" text-anchor="middle" fill="white" font-size="9">활</text>
            <text x="300" y="270" text-anchor="middle" fill="#c0392b" font-size="13">↑ 일본군 대군 — 파상 공격</text>
            ${[120,180,240,300,360,420,480].map((x,idx) => `
              <circle cx="${x}" cy="${250 + (idx%2)*15}" r="8" fill="#c0392b" opacity="0.8"/>
            `).join('')}
          `}
          <!-- 범례 -->
          <g transform="translate(20,300)">
            <rect x="0" y="0" width="14" height="10" rx="2" fill="#2c1810" stroke="#8b6914"/>
            <text x="18" y="9" fill="#8aa4c8" font-size="11">성벽</text>
            <circle cx="70" cy="5" r="6" fill="#c0392b"/>
            <text x="80" y="9" fill="#8aa4c8" font-size="11">일본군</text>
          </g>
        </svg>
      </div>
      <div class="strategy-steps">
        <div class="strategy-step-label">전투 진행 단계</div>
        ${b.strategy.steps.map((s, si) => `
          <div class="strategy-step" id="sstep-${b.id}-${si}">
            <div class="step-num">${String(si+1).padStart(2,'0')}</div>
            <div class="step-text">
              <strong>${s.phase}</strong>
              <span>${s.desc}</span>
            </div>
          </div>
        `).join('')}
      </div>
    </div>
  </div>`;
}

/* ─── 비교 섹션 ─── */
function renderComparison() {
  return `
  <section id="comparison" class="comparison-section" style="display:none">
    <div class="section-header reveal">
      <div class="section-eyebrow">Comparative Analysis</div>
      <h2 class="section-title">세 전투는 무엇이 달랐을까?</h2>
      <p class="section-desc">한산도·진주·행주대첩의 핵심 차이를 비교합니다.</p>
    </div>
    <div class="comparison-table-wrap reveal">
      <table class="comparison-table" role="table" aria-label="임진왜란 3대첩 비교표">
        <thead>
          <tr>
            <th scope="col">항목</th>
            <th scope="col" class="col-hansando">⚓ 한산도대첩</th>
            <th scope="col" class="col-jinju">🏯 진주대첩</th>
            <th scope="col" class="col-haengju">🏔 행주대첩</th>
          </tr>
        </thead>
        <tbody>
          ${COMPARISON_DATA.rows.map(r => `
            <tr>
              <th scope="row">${r.label}</th>
              <td class="col-hansando">${r.hansando}</td>
              <td class="col-jinju">${r.jinju}</td>
              <td class="col-haengju">${r.haengju}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    </div>
    <div class="comparison-cards reveal">
      ${BATTLES.map((b, i) => `
        <div class="comp-card">
          <div class="comp-card-img-wrap">
            <img src="${b.image.src}" alt="${b.image.alt}" loading="lazy">
          </div>
          <div class="comp-card-body">
            <div class="comp-card-year">${b.year}</div>
            <div class="comp-card-title">${b.title}</div>
            <div class="comp-card-type">${b.type}</div>
            <div class="comp-card-sig">${b.significance.split('.')[0]}</div>
          </div>
        </div>
      `).join('')}
    </div>
  </section>`;
}

/* ─── 퀴즈 섹션 ─── */
function renderQuiz() {
  return `
  <section id="quiz" class="quiz-section" style="display:none">
    <div class="section-header reveal">
      <div class="section-eyebrow">Interactive Quiz</div>
      <h2 class="section-title">전시관 학습 확인 퀴즈</h2>
      <p class="section-desc">임진왜란 3대첩에 대한 이해를 확인해 보세요.</p>
    </div>
    <div class="quiz-container reveal">
      <div class="quiz-score-bar">
        <span id="quizScoreText">0 / ${QUIZ.length} 문항 완료</span>
        <div class="quiz-score-track"><div class="quiz-score-fill" id="quizScoreFill" style="width:0%"></div></div>
      </div>
      ${QUIZ.map((q, qi) => `
        <div class="quiz-card" id="quiz-${qi}">
          <div class="quiz-num">Q${q.id}</div>
          <div class="quiz-question">${q.question}</div>
          <div class="quiz-options">
            ${q.options.map((opt, oi) => `
              <button class="quiz-option" id="qopt-${qi}-${oi}" 
                onclick="answerQuiz(${qi}, ${oi})"
                aria-label="선택지 ${oi+1}: ${opt}">
                <span class="opt-num">${['①','②','③','④'][oi]}</span>
                <span class="opt-text">${opt}</span>
              </button>
            `).join('')}
          </div>
          <div class="quiz-feedback" id="qfeedback-${qi}" style="display:none">
            <div class="feedback-result" id="qresult-${qi}"></div>
            <div class="feedback-explanation">${q.explanation}</div>
          </div>
        </div>
      `).join('')}
      <div class="quiz-final" id="quizFinal" style="display:none">
        <div class="final-score" id="finalScore"></div>
        <button class="retry-btn" onclick="resetQuiz()">다시 풀기</button>
      </div>
    </div>
  </section>`;
}

/* ─── 푸터 ─── */
function renderFooter() {
  return `
  <footer class="site-footer" style="display:none" id="siteFooter">
    <div class="footer-inner">
      <div class="footer-notice">
        <p>⚠️ 본 전시의 일부 이미지는 역사적 장면의 시각적 이해를 돕기 위해 제작된 AI 기반 재현 이미지입니다. 이미지는 당시의 모습을 그대로 촬영한 사료가 아니며, 역사적 사료 및 설명을 바탕으로 한 시각적 재구성입니다.</p>
        <p>⚠️ 또한 전시 이미지 중 일부는 전투와 성격이 다른 장면일 수 있으며, 사용자 배정 방식에 따라 배치되었습니다. 역사적 내용은 제공된 설명 자료를 기준으로 작성되었습니다.</p>
      </div>
      <div class="footer-bottom">
        <span>임진왜란 3대첩 디지털 전시관</span>
        <span>대학교 역사교육 온라인 전시관</span>
        <span>1592–1593</span>
      </div>
    </div>
  </footer>`;
}

/* ─── 이미지 모달 ─── */
function renderModal() {
  return `
  <div id="imageModal" class="modal" role="dialog" aria-modal="true" aria-label="이미지 상세 보기" style="display:none">
    <div class="modal-backdrop" onclick="closeModal()"></div>
    <div class="modal-content image-modal-content">
      <button class="modal-close" onclick="closeModal()" aria-label="닫기">✕</button>
      <div class="modal-img-wrap">
        <img id="modalImg" src="" alt="" class="modal-img">
      </div>
      <div class="modal-body">
        <h3 id="modalTitle" class="modal-title"></h3>
        <p id="modalDesc" class="modal-desc"></p>
        <p id="modalContext" class="modal-context"></p>
        <div id="modalAiNotice" class="modal-ai-notice" style="display:none">
          AI 기반 역사 재현 이미지
        </div>
        <div id="modalNote" class="modal-note" style="display:none"></div>
      </div>
    </div>
  </div>`;
}

/* ─── 무기 모달 ─── */
function renderWeaponModal() {
  return `
  <div id="weaponModal" class="modal" role="dialog" aria-modal="true" aria-label="무기 상세 정보" style="display:none">
    <div class="modal-backdrop" onclick="closeWeaponModal()"></div>
    <div class="modal-content weapon-modal-content">
      <button class="modal-close" onclick="closeWeaponModal()" aria-label="닫기">✕</button>
      <div class="weapon-modal-icon" id="wModalIcon"></div>
      <h3 id="wModalName" class="wmodal-title"></h3>
      <div class="wmodal-row"><strong>사용 목적:</strong> <span id="wModalPurpose"></span></div>
      <div class="wmodal-row"><strong>이 전투에서의 역할:</strong> <span id="wModalRole"></span></div>
    </div>
  </div>`;
}

/* ─── 이벤트 리스너 ─── */
function setupEventListeners() {
  // ESC 키
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (document.getElementById('imageModal').style.display !== 'none') closeModal();
      if (document.getElementById('weaponModal').style.display !== 'none') closeWeaponModal();
      if (presentationMode) togglePresentationMode();
    }
    if (presentationMode) {
      if (e.key === 'ArrowRight') goToNext();
      if (e.key === 'ArrowLeft') goToPrev();
    }
  });

  // 스크롤 감지
  window.addEventListener('scroll', onScroll, { passive: true });
}

function onScroll() {
  // 스크롤 리빌 처리 (IntersectionObserver 가 initScrollReveal에서 처리)
}

/* ─── IntersectionObserver 스크롤 리빌 ─── */
function initScrollReveal() {
  if (!('IntersectionObserver' in window)) return;
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('revealed');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -60px 0px' });

  function observeAll() {
    document.querySelectorAll('.reveal').forEach(el => {
      if (!el.classList.contains('revealed')) observer.observe(el);
    });
  }
  observeAll();
  // 동적 요소도 감지
  new MutationObserver(observeAll).observe(document.getElementById('app'), { childList: true, subtree: true });
}

/* ─── 화면 전환 ─── */
function enterExhibition() {
  document.getElementById('landing').style.display = 'none';
  document.getElementById('progressBar').style.display = 'flex';
  document.getElementById('mainNav').style.display = 'flex';
  document.getElementById('lobby').style.display = 'block';
  document.getElementById('siteFooter').style.display = 'block';
  window.scrollTo({ top: 0, behavior: 'smooth' });
  currentSection = 'lobby';
  initScrollReveal();
}

function backToLobby() {
  hideAllBattles();
  document.getElementById('comparison').style.display = 'none';
  document.getElementById('quiz').style.display = 'none';
  document.getElementById('lobby').style.display = 'block';
  window.scrollTo({ top: 0, behavior: 'smooth' });
  currentSection = 'lobby';
}

function goToBattle(index) {
  currentBattleIndex = index;
  hideAllBattles();
  document.getElementById('lobby').style.display = 'none';
  document.getElementById('comparison').style.display = 'none';
  document.getElementById('quiz').style.display = 'none';
  const battleId = BATTLES[index].id;
  document.getElementById(`battle-${battleId}`).style.display = 'block';
  updateProgressDots(index);
  window.scrollTo({ top: 0, behavior: 'smooth' });
  currentSection = 'battle';
  setTimeout(initScrollReveal, 100);
}

function hideAllBattles() {
  BATTLES.forEach(b => {
    const el = document.getElementById(`battle-${b.id}`);
    if (el) el.style.display = 'none';
  });
}

function goToNext() {
  if (currentSection === 'lobby') { goToBattle(0); return; }
  if (currentSection === 'battle') {
    if (currentBattleIndex < BATTLES.length - 1) { goToBattle(currentBattleIndex + 1); }
    else { showComparison(); }
    return;
  }
  if (currentSection === 'comparison') { showQuiz(); return; }
}

function goToPrev() {
  if (currentSection === 'battle') {
    if (currentBattleIndex > 0) { goToBattle(currentBattleIndex - 1); }
    else { backToLobby(); }
    return;
  }
  if (currentSection === 'comparison') { goToBattle(BATTLES.length - 1); return; }
  if (currentSection === 'quiz') { showComparison(); return; }
}

function showComparison() {
  hideAllBattles();
  document.getElementById('lobby').style.display = 'none';
  document.getElementById('quiz').style.display = 'none';
  document.getElementById('comparison').style.display = 'block';
  window.scrollTo({ top: 0, behavior: 'smooth' });
  currentSection = 'comparison';
  setTimeout(initScrollReveal, 100);
}

function showQuiz() {
  hideAllBattles();
  document.getElementById('lobby').style.display = 'none';
  document.getElementById('comparison').style.display = 'none';
  document.getElementById('quiz').style.display = 'block';
  window.scrollTo({ top: 0, behavior: 'smooth' });
  currentSection = 'quiz';
  setTimeout(initScrollReveal, 100);
}

function scrollToSection(id) {
  const el = document.getElementById(id);
  if (!el) return;
  if (id === 'lobby') { backToLobby(); return; }
  if (id === 'comparison') { showComparison(); return; }
  if (id === 'quiz') { showQuiz(); return; }
  if (id.startsWith('battle-')) {
    const idx = BATTLES.findIndex(b => `battle-${b.id}` === id);
    if (idx !== -1) goToBattle(idx);
    return;
  }
  el.scrollIntoView({ behavior: 'smooth' });
}

function updateProgressDots(index) {
  document.querySelectorAll('.progress-dot').forEach((dot, i) => {
    dot.classList.toggle('active', i === index);
    dot.setAttribute('aria-current', i === index ? 'page' : 'false');
  });
}

/* ─── 강의 모드 ─── */
function togglePresentationMode() {
  presentationMode = !presentationMode;
  document.body.classList.toggle('presentation-mode', presentationMode);
  const btn = document.getElementById('lectureModeBtn');
  if (btn) btn.textContent = presentationMode ? '✕ 강의 모드 종료' : '🎓 강의 모드';
  if (presentationMode) {
    document.documentElement.requestFullscreen?.();
  } else {
    document.exitFullscreen?.();
  }
}

/* ─── 타임라인 ─── */
function toggleTimeline(battleId, index) {
  const desc = document.getElementById(`tl-desc-${battleId}-${index}`);
  const dot = document.querySelector(`#tl-${battleId}-${index} .tl-dot`);
  const isOpen = desc.classList.contains('open');
  desc.classList.toggle('open', !isOpen);
  dot?.classList.toggle('active', !isOpen);
  dot?.setAttribute('aria-expanded', String(!isOpen));
}

/* ─── 학익진 애니메이션 ─── */
let strategyAnimating = false;
function playStrategyAnimation(battleId) {
  if (strategyAnimating) return;
  strategyAnimating = true;
  const btn = document.getElementById(`strategyPlayBtn-${battleId}`);
  if (btn) { btn.textContent = '⏳ 진행 중...'; btn.disabled = true; }

  const steps = document.querySelectorAll(`[id^="sstep-${battleId}-"]`);
  const arrows = document.getElementById(`arrows-${battleId}`);

  steps.forEach(s => s.classList.remove('active-step'));

  let si = 0;
  const interval = setInterval(() => {
    if (si > 0) steps[si-1]?.classList.remove('active-step');
    if (si < steps.length) {
      steps[si]?.classList.add('active-step');
      // 4단계에서 포격 화살 표시
      if (si === 3 && arrows) arrows.style.opacity = '1';
      si++;
    } else {
      clearInterval(interval);
      strategyAnimating = false;
      if (btn) { btn.textContent = '▶ 다시 보기'; btn.disabled = false; }
    }
  }, 1200);
}

/* ─── 모달 ─── */
function openImageModal(battleIndex) {
  const b = BATTLES[battleIndex];
  const img = b.image;
  document.getElementById('modalImg').src = img.src;
  document.getElementById('modalImg').alt = img.alt;
  document.getElementById('modalTitle').textContent = img.caption;
  document.getElementById('modalDesc').textContent = img.description;
  document.getElementById('modalContext').textContent = img.historical_context;
  const aiNotice = document.getElementById('modalAiNotice');
  aiNotice.style.display = img.is_ai_generated ? 'block' : 'none';
  const noteEl = document.getElementById('modalNote');
  if (img.note) { noteEl.textContent = img.note; noteEl.style.display = 'block'; }
  else { noteEl.style.display = 'none'; }
  document.getElementById('imageModal').style.display = 'flex';
  document.body.style.overflow = 'hidden';
}

function closeModal() {
  document.getElementById('imageModal').style.display = 'none';
  document.body.style.overflow = '';
}

function openWeaponModal(battleIndex, weaponIndex) {
  const w = BATTLES[battleIndex].weapons[weaponIndex];
  document.getElementById('wModalIcon').textContent = getWeaponIcon(w.name);
  document.getElementById('wModalName').textContent = w.name;
  document.getElementById('wModalPurpose').textContent = w.purpose;
  document.getElementById('wModalRole').textContent = w.role;
  document.getElementById('weaponModal').style.display = 'flex';
  document.body.style.overflow = 'hidden';
}

function closeWeaponModal() {
  document.getElementById('weaponModal').style.display = 'none';
  document.body.style.overflow = '';
}

/* ─── 퀴즈 로직 ─── */
function answerQuiz(qi, oi) {
  if (quizAnswers[qi] !== undefined) return; // 이미 답변
  quizAnswers[qi] = oi;
  const q = QUIZ[qi];
  const correct = oi === q.answer;
  const opts = document.querySelectorAll(`#quiz-${qi} .quiz-option`);
  opts.forEach((opt, idx) => {
    opt.disabled = true;
    if (idx === q.answer) opt.classList.add('correct');
    else if (idx === oi && !correct) opt.classList.add('wrong');
  });
  const feedback = document.getElementById(`qfeedback-${qi}`);
  const result = document.getElementById(`qresult-${qi}`);
  result.textContent = correct ? '✅ 정답입니다!' : '❌ 다시 생각해 보세요.';
  result.className = `feedback-result ${correct ? 'correct' : 'wrong'}`;
  feedback.style.display = 'block';
  updateQuizScore();
}

function updateQuizScore() {
  const completed = Object.keys(quizAnswers).length;
  const correct = Object.entries(quizAnswers).filter(([qi, oi]) => QUIZ[qi].answer === oi).length;
  document.getElementById('quizScoreText').textContent = `${completed} / ${QUIZ.length} 문항 완료 (정답: ${correct})`;
  document.getElementById('quizScoreFill').style.width = `${(completed / QUIZ.length) * 100}%`;
  if (completed === QUIZ.length) {
    const final = document.getElementById('quizFinal');
    document.getElementById('finalScore').textContent = `🎓 최종 점수: ${correct} / ${QUIZ.length}점 — ${correct >= 4 ? '훌륭합니다!' : correct >= 3 ? '잘 하셨습니다!' : '다시 학습해 보세요.'}`;
    final.style.display = 'block';
    final.scrollIntoView({ behavior: 'smooth' });
  }
}

function resetQuiz() {
  quizAnswers = {};
  document.getElementById('quizScoreText').textContent = `0 / ${QUIZ.length} 문항 완료`;
  document.getElementById('quizScoreFill').style.width = '0%';
  document.getElementById('quizFinal').style.display = 'none';
  QUIZ.forEach((q, qi) => {
    const opts = document.querySelectorAll(`#quiz-${qi} .quiz-option`);
    opts.forEach(opt => { opt.disabled = false; opt.className = 'quiz-option'; });
    document.getElementById(`qfeedback-${qi}`).style.display = 'none';
  });
}

/* ─── 유틸 ─── */
function getWeaponIcon(name) {
  const icons = {
    '지자총통': '💥', '현자총통': '💥', '판옥선': '⛵', '거북선': '🐢',
    '활': '🏹', '조총': '🔫', '진천뢰': '💣', '활·화살': '🏹',
    '화차': '🔥', '총통': '💥'
  };
  return icons[name] || '⚔';
}
