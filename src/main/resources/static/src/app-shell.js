/**
 * 앱 쉘 (App Shell) - 최상위 컴포넌트
 *
 * 역할:
 *   - 전체 레이아웃 구성 (사이드바 + 콘텐츠 영역)
 *   - SPA(Single Page Application) 라우팅 관리
 *     → 페이지 전환 시 URL이 바뀌지 않고 JS가 컴포넌트를 교체
 *   - 자식 컴포넌트들(nav-menu, 각 view)을 가져와 조립
 *
 * 컴포넌트 트리 구조:
 *   <app-shell>
 *     ├── <nav-menu>              ← 좌측 사이드바
 *     └── <main-content>
 *           ├── <dashboard-view>  ← 현재 페이지에 따라 하나만 표시
 *           ├── <search-view>
 *           ├── <product-detail-view>
 *           ├── <collection-view>
 *           └── <vendor-view>
 */

import { LitElement, html, css } from 'https://cdn.jsdelivr.net/gh/lit/dist@3/core/lit-core.min.js';

// 컴포넌트 import: 각 파일이 실행되면서 customElements.define()이 호출되어 태그가 등록됨
import './components/nav-menu.js';
import './views/dashboard-view.js';
import './views/search-view.js';
import './views/product-detail-view.js';
import './views/collection-view.js';
import './views/vendor-view.js';

class AppShell extends LitElement {

  static styles = css`
    :host {
      display: block;
      height: 100vh;
    }

    .layout {
      display: flex;         /* Flexbox: 자식 요소를 가로로 배치 */
      height: 100vh;
      overflow: hidden;
    }

    /* 메인 콘텐츠 영역: 사이드바를 제외한 나머지 공간 */
    .main-content {
      flex: 1;               /* 남은 공간을 모두 차지 */
      overflow-y: auto;      /* 내용이 넘치면 세로 스크롤 */
      background: var(--bg-color, #f8f9fa);
    }
  `;

  static properties = {
    /**
     * 현재 활성 페이지 이름
     * 이 값이 변경될 때마다 render()가 자동 실행되어 화면이 갱신됨
     */
    currentPage: { type: String },

    /**
     * 물품 상세 페이지에서 표시할 물품 ID
     * search-view에서 물품 클릭 시 이 값이 설정됨
     */
    selectedProductId: { type: Number }
  };

  constructor() {
    super();
    this.currentPage = 'dashboard';   // 초기 화면: 대시보드
    this.selectedProductId = null;
  }

  /**
   * connectedCallback: 컴포넌트가 DOM에 추가될 때 자동 호출 (생명주기 메서드)
   *
   * 생명주기 순서:
   *   constructor() → connectedCallback() → render() → updated()
   *
   * 이벤트 리스너 등록:
   *   자식 컴포넌트(chat-bot)에서 발생한 'navigate-product' 이벤트를 여기서 처리
   */
  connectedCallback() {
    super.connectedCallback();  // 부모 클래스의 connectedCallback 먼저 실행

    // Shadow DOM 경계를 넘어온 이벤트를 캐치 (composed: true 이벤트)
    this.addEventListener('navigate-product', (e) => {
      this.selectedProductId = e.detail.productId;
      this.currentPage = 'product-detail';
    });
  }

  /**
   * 페이지 전환 처리
   *
   * nav-menu 컴포넌트에서 발생한 'page-change' 이벤트의 핸들러
   * e.detail.page: 이동할 페이지 이름
   */
  _onPageChange(e) {
    this.currentPage = e.detail.page;
    this.selectedProductId = null;  // 페이지 전환 시 선택된 물품 초기화
  }

  /**
   * 현재 페이지에 맞는 View 컴포넌트를 반환
   *
   * SPA 라우팅 구현: URL 변경 없이 JS로 컴포넌트를 교체
   * switch 대신 객체 맵(Map)을 사용해 간결하게 구현
   */
  _renderCurrentPage() {
    switch (this.currentPage) {
      case 'dashboard':
        return html`<dashboard-view></dashboard-view>`;

      case 'search':
        // @product-select 이벤트: 검색 결과에서 물품 클릭 시 상세 페이지로 이동
        return html`
          <search-view
            @product-select=${(e) => {
              this.selectedProductId = e.detail.productId;
              this.currentPage = 'product-detail';
            }}
          ></search-view>
        `;

      case 'products':
        return html`
          <search-view
            @product-select=${(e) => {
              this.selectedProductId = e.detail.productId;
              this.currentPage = 'product-detail';
            }}
          ></search-view>
        `;

      case 'product-detail':
        // .productId=${...}: LitElement 속성 바인딩 (. 접두사 = JavaScript 속성으로 전달)
        return html`
          <product-detail-view
            .productId=${this.selectedProductId}
            @back=${() => this.currentPage = 'search'}
          ></product-detail-view>
        `;

      case 'collection':
        return html`<collection-view></collection-view>`;

      case 'vendors':
        return html`<vendor-view></vendor-view>`;

      default:
        return html`<dashboard-view></dashboard-view>`;
    }
  }

  render() {
    return html`
      <div class="layout">
        <!--
          nav-menu: 사이드바 컴포넌트
          .activePage: JavaScript 속성 바인딩 (현재 페이지 전달)
          @page-change: 이벤트 리스너 (메뉴 클릭 이벤트를 받아 _onPageChange 실행)
        -->
        <nav-menu
          .activePage=${this.currentPage}
          @page-change=${this._onPageChange}
        ></nav-menu>

        <!-- 현재 페이지에 맞는 View 컴포넌트 표시 -->
        <div class="main-content">
          ${this._renderCurrentPage()}
        </div>
      </div>
    `;
  }
}

customElements.define('app-shell', AppShell);