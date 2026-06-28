/**
 * 사이드바 네비게이션 메뉴 컴포넌트
 *
 * ┌─────────────────────────────────────────────────────────────────────┐
 * │  Polymer(LitElement) 컴포넌트 기본 구조 설명                          │
 * │                                                                     │
 * │  1. import: CDN에서 LitElement 라이브러리 가져오기                    │
 * │  2. class 정의: LitElement를 상속하여 컴포넌트 생성                   │
 * │  3. static styles: 이 컴포넌트 전용 CSS (Shadow DOM으로 격리됨)       │
 * │  4. static properties: 컴포넌트의 반응형 속성(Reactive Properties)   │
 * │     → 속성 값이 변경되면 render()가 자동으로 다시 실행됨              │
 * │  5. render(): HTML 템플릿 반환 (화면에 표시될 내용)                   │
 * │  6. customElements.define(): 커스텀 태그 이름 등록                   │
 * └─────────────────────────────────────────────────────────────────────┘
 */

// LitElement: Web Components를 쉽게 만들어주는 기반 클래스
// html: HTML 템플릿 리터럴 태그 함수 (html`<div>...</div>`)
// css: CSS 템플릿 리터럴 태그 함수
// CDN에서 직접 가져오므로 npm install 불필요
import { LitElement, html, css } from 'https://cdn.jsdelivr.net/gh/lit/dist@3/core/lit-core.min.js';

class NavMenu extends LitElement {

  /**
   * CSS-in-JS: 컴포넌트 전용 스타일
   *
   * Shadow DOM이 이 스타일을 외부와 격리시킴
   * → 이 컴포넌트의 .nav-item 클래스가 다른 컴포넌트의 .nav-item과 충돌하지 않음
   * → 전통적인 CSS 파일과 달리 전역 오염 없음
   */
  static styles = css`
    :host {
      /* :host = 이 컴포넌트 자체(<nav-menu> 태그)에 적용되는 스타일 */
      display: flex;
      flex-direction: column;
      width: 220px;
      min-height: 100vh;
      background-color: var(--sidebar-color, #202124);
      color: white;
      padding: 0;
      flex-shrink: 0;  /* 창 크기가 줄어도 사이드바 너비는 유지 */
    }

    .logo-area {
      padding: 20px 16px;
      border-bottom: 1px solid rgba(255,255,255,0.1);
    }
    .logo-title {
      font-size: 13px;
      font-weight: 700;
      color: #8ab4f8;
      line-height: 1.4;
    }

    .nav-item {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 12px 20px;
      cursor: pointer;          /* 마우스 커서를 포인터 모양으로 */
      transition: background-color 0.15s;  /* 호버 시 배경색 부드럽게 전환 */
      font-size: 14px;
      color: #bdc1c6;
      border-left: 3px solid transparent;  /* 활성 메뉴 표시용 왼쪽 테두리 */
      user-select: none;        /* 클릭 시 텍스트 선택 방지 */
    }

    .nav-item:hover {
      background-color: rgba(255,255,255,0.08);
      color: white;
    }

    /* active: 현재 선택된 메뉴 항목 스타일 */
    .nav-item.active {
      background-color: rgba(138,180,248,0.12);
      color: #8ab4f8;
      border-left-color: #8ab4f8;
      font-weight: 600;
    }

    .nav-icon {
      font-size: 18px;
      width: 24px;
      text-align: center;
    }
  `;

  /**
   * 반응형 속성(Reactive Properties) 정의
   *
   * LitElement에서 속성이 변경되면 render()가 자동 호출됨 (Vue의 data, React의 state와 유사)
   * type: 속성 타입 (String, Number, Boolean, Array, Object)
   * reflect: true → JS 속성 변경이 HTML 어트리뷰트에도 반영됨
   */
  static properties = {
    /** 현재 활성화된 페이지 (부모 컴포넌트 app-shell에서 전달받음) */
    activePage: { type: String }
  };

  constructor() {
    super();  // 반드시 부모 생성자 호출 (LitElement 초기화)
    this.activePage = 'dashboard';  // 기본값: 대시보드
  }

  /**
   * 메뉴 클릭 이벤트 처리
   *
   * CustomEvent: 커스텀 이벤트를 생성하여 부모 컴포넌트에 전달
   * → app-shell.js에서 이 이벤트를 받아 현재 페이지를 변경함
   *
   * 이벤트 기반 통신: 자식 → 부모 방향의 데이터 흐름
   * (부모 → 자식은 속성(properties)으로 전달)
   */
  _navigate(page) {
    // 'page-change' 이벤트를 발생시켜 부모(app-shell)에게 알림
    this.dispatchEvent(new CustomEvent('page-change', {
      detail: { page },     // 전달할 데이터 (어떤 페이지로 이동할지)
      bubbles: true,        // 이벤트가 부모 요소로 전파됨
      composed: true        // Shadow DOM 경계를 넘어 전파됨 (Web Components에서 중요)
    }));
  }

  /**
   * render(): 화면에 표시할 HTML을 반환
   *
   * html`...`: 태그드 템플릿 리터럴 (LitElement가 DOM 업데이트를 효율적으로 처리)
   * ${}: 템플릿 안에서 JavaScript 표현식 사용
   *
   * @click=${}: 클릭 이벤트 핸들러 바인딩
   * .class 바인딩: 조건에 따라 CSS 클래스 동적 추가
   */
  render() {
    // 각 메뉴 항목 정의
    const menuItems = [
      { page: 'dashboard', icon: '📊', label: '대시보드' },
      { page: 'search',    icon: '🔍', label: 'AI 검색' },
      { page: 'products',  icon: '📦', label: '물품관리' },
      { page: 'vendors',   icon: '🏢', label: '업체관리' },
      { page: 'collection',icon: '📥', label: '데이터 수집관리' },
    ];

    return html`
      <div class="logo-area">
        <!-- 로고 및 서비스명 -->
        <div class="logo-title">🔧 반도체<br>구매물품관리시스템</div>
      </div>

      <!-- 메뉴 항목 목록 -->
      ${menuItems.map(item => html`
        <div
          class="nav-item ${this.activePage === item.page ? 'active' : ''}"
          @click=${() => this._navigate(item.page)}
        >
          <span class="nav-icon">${item.icon}</span>
          <span>${item.label}</span>
        </div>
      `)}
    `;
  }
}

// 브라우저에 '<nav-menu>' 커스텀 태그 등록
// → HTML에서 <nav-menu active-page="dashboard"></nav-menu> 처럼 사용 가능
customElements.define('nav-menu', NavMenu);