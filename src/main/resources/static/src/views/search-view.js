/**
 * AI 검색 + 챗봇 통합 뷰 컴포넌트 (② 핵심 화면)
 *
 * 레이아웃:
 *   ┌──────────────────────────────┬────────────────┐
 *   │  검색바 + 필터 + 결과 목록     │  AI 챗봇 패널  │
 *   └──────────────────────────────┴────────────────┘
 *
 * 주요 기능:
 *   1. 키워드 검색 (물품명, 제조사, 부품번호)
 *   2. 필터 (제조사, 용량, 패키지, 가격)
 *   3. 검색 결과 목록 (카드 형태)
 *   4. 페이지네이션
 *   5. 우측 AI 챗봇 패널
 *   6. 물품 클릭 시 상세 페이지 이동
 */

import { LitElement, html, css } from 'https://cdn.jsdelivr.net/gh/lit/dist@3/core/lit-core.min.js';
import '../components/chat-bot.js';

class SearchView extends LitElement {

  static styles = css`
    :host { display: block; height: 100vh; }

    .layout {
      display: flex;
      height: 100%;
    }

    /* 좌측 검색 영역 */
    .search-area {
      flex: 1;
      overflow-y: auto;
      padding: 28px 24px;
    }

    .search-bar {
      display: flex;
      gap: 12px;
      margin-bottom: 20px;
      align-items: center;
    }

    .search-input {
      flex: 1;
      height: 44px;
      border: 1px solid var(--border-color, #dadce0);
      border-radius: 22px;
      padding: 0 20px;
      font-size: 15px;
      outline: none;
      transition: border-color 0.2s, box-shadow 0.2s;
      font-family: inherit;
    }

    .search-input:focus {
      border-color: var(--primary-color, #1a73e8);
      box-shadow: 0 0 0 3px rgba(26,115,232,0.1);
    }

    .search-btn {
      height: 44px;
      padding: 0 24px;
      background: var(--primary-color, #1a73e8);
      color: white;
      border: none;
      border-radius: 22px;
      cursor: pointer;
      font-size: 14px;
      font-weight: 600;
      font-family: inherit;
      transition: background-color 0.2s;
    }
    .search-btn:hover { background: #1558b0; }

    /* 필터 영역 */
    .filter-panel {
      background: white;
      border: 1px solid var(--border-color, #dadce0);
      border-radius: 10px;
      padding: 16px 20px;
      margin-bottom: 20px;
      display: flex;
      gap: 24px;
      flex-wrap: wrap;
      align-items: center;
    }

    .filter-group {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 13px;
    }

    .filter-label { color: #5f6368; font-weight: 500; }

    .filter-select {
      border: 1px solid #dadce0;
      border-radius: 6px;
      padding: 4px 10px;
      font-size: 13px;
      font-family: inherit;
      cursor: pointer;
    }

    .result-summary {
      font-size: 13px;
      color: #5f6368;
      margin-bottom: 16px;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .excel-btn {
      font-size: 13px;
      color: var(--primary-color, #1a73e8);
      background: none;
      border: 1px solid var(--primary-color, #1a73e8);
      border-radius: 6px;
      padding: 4px 12px;
      cursor: pointer;
      font-family: inherit;
    }

    /* 검색 결과 카드 목록 */
    .result-list { display: flex; flex-direction: column; gap: 10px; }

    .result-card {
      background: white;
      border: 1px solid var(--border-color, #dadce0);
      border-radius: 10px;
      padding: 16px 20px;
      cursor: pointer;
      transition: box-shadow 0.2s, border-color 0.2s;
    }

    .result-card:hover {
      box-shadow: 0 2px 8px rgba(0,0,0,0.1);
      border-color: #aaa;
    }

    .card-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 8px;
    }

    .product-name { font-weight: 600; font-size: 15px; }
    .part-number  { color: #9aa0a6; font-size: 12px; }

    .price-badge {
      font-size: 16px;
      font-weight: 700;
      color: #d93025;
    }

    .card-specs {
      display: flex;
      gap: 16px;
      font-size: 13px;
      color: #5f6368;
      flex-wrap: wrap;
    }

    .spec-item { display: flex; gap: 4px; }
    .spec-label { color: #9aa0a6; }

    .card-footer {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-top: 12px;
      padding-top: 12px;
      border-top: 1px solid #f0f0f0;
    }

    .vendor-info { font-size: 13px; color: #5f6368; }

    .detail-btn {
      font-size: 13px;
      color: var(--primary-color, #1a73e8);
      background: none;
      border: none;
      cursor: pointer;
      font-family: inherit;
      padding: 4px 0;
      text-decoration: underline;
    }

    /* 페이지네이션 */
    .pagination {
      display: flex;
      justify-content: center;
      gap: 8px;
      margin-top: 24px;
      align-items: center;
    }

    .page-btn {
      width: 34px;
      height: 34px;
      border: 1px solid var(--border-color, #dadce0);
      border-radius: 6px;
      background: white;
      cursor: pointer;
      font-size: 13px;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: background-color 0.15s;
    }
    .page-btn:hover   { background: #f0f4f9; }
    .page-btn.active  { background: var(--primary-color, #1a73e8); color: white; border-color: transparent; }

    .loading-msg {
      text-align: center;
      color: #9aa0a6;
      padding: 60px;
      font-size: 14px;
    }

    .no-result {
      text-align: center;
      padding: 60px 20px;
      color: #9aa0a6;
    }
  `;

  static properties = {
    searchKeyword:  { type: String },
    filterManufacturer: { type: String },
    filterCapacity: { type: String },
    filterPackage:  { type: String },
    products:       { type: Array },
    totalCount:     { type: Number },
    totalPages:     { type: Number },
    currentPage:    { type: Number },
    loading:        { type: Boolean }
  };

  constructor() {
    super();
    this.searchKeyword = '';
    this.filterManufacturer = '';
    this.filterCapacity = '';
    this.filterPackage = '';
    this.products = [];
    this.totalCount = 0;
    this.totalPages = 0;
    this.currentPage = 0;
    this.loading = false;
  }

  connectedCallback() {
    super.connectedCallback();
    this._search();  // 페이지 진입 시 전체 목록 로딩
  }

  /** 검색 실행 (페이지 번호 포함) */
  async _search(page = 0) {
    this.loading = true;
    this.currentPage = page;

    try {
      // URL 파라미터 구성 (URLSearchParams: 파라미터 인코딩 자동 처리)
      const params = new URLSearchParams();
      if (this.searchKeyword) params.set('keyword', this.searchKeyword);
      if (this.filterManufacturer) params.set('manufacturer', this.filterManufacturer);
      if (this.filterCapacity) params.set('capacity', this.filterCapacity);
      if (this.filterPackage) params.set('packageType', this.filterPackage);
      params.set('page', page);
      params.set('size', 10);

      const response = await fetch(`/api/products?${params.toString()}`);
      const data = await response.json();

      // Spring Data의 Page 객체에서 데이터 추출
      this.products   = data.content;        // 현재 페이지 물품 목록
      this.totalCount = data.totalElements;  // 전체 검색 결과 수
      this.totalPages = data.totalPages;     // 전체 페이지 수

    } catch (e) {
      console.error('물품 검색 실패:', e);
    } finally {
      this.loading = false;
    }
  }

  /** Enter 키로 검색 */
  _onKeyDown(e) {
    if (e.key === 'Enter') this._search(0);
  }

  /** 물품 카드 클릭 → 상세 페이지로 이동 */
  _selectProduct(productId) {
    // 부모(app-shell)에게 이벤트 전달
    this.dispatchEvent(new CustomEvent('product-select', {
      detail: { productId },
      bubbles: true,
      composed: true
    }));
  }

  /** 단가를 원화 형식으로 포맷 */
  _fmtPrice(price) {
    if (!price) return '-';
    return '₩' + Number(price).toLocaleString('ko-KR');
  }

  render() {
    return html`
      <div class="layout">
        <!-- 좌측: 검색 및 결과 -->
        <div class="search-area">
          <!-- 검색바 -->
          <div class="search-bar">
            <input
              class="search-input"
              type="text"
              placeholder="물품명, 제조사, 부품번호 등으로 검색..."
              .value=${this.searchKeyword}
              @input=${e => this.searchKeyword = e.target.value}
              @keydown=${this._onKeyDown}
            />
            <button class="search-btn" @click=${() => this._search(0)}>
              🔍 검색
            </button>
          </div>

          <!-- 필터 패널 -->
          <div class="filter-panel">
            <div class="filter-group">
              <span class="filter-label">제조사</span>
              <select class="filter-select"
                      @change=${e => { this.filterManufacturer = e.target.value; this._search(0); }}>
                <option value="">전체</option>
                <option value="삼성전기">삼성전기</option>
                <option value="무라타">무라타</option>
                <option value="TDK">TDK</option>
                <option value="Yageo">Yageo</option>
                <option value="Vishay">Vishay</option>
                <option value="STMicroelectronics">STMicroelectronics</option>
              </select>
            </div>
            <div class="filter-group">
              <span class="filter-label">용량</span>
              <select class="filter-select"
                      @change=${e => { this.filterCapacity = e.target.value; this._search(0); }}>
                <option value="">전체</option>
                <option value="1uF">1uF</option>
                <option value="10uF">10uF</option>
                <option value="100nF">100nF</option>
                <option value="10kΩ">10kΩ</option>
                <option value="1kΩ">1kΩ</option>
                <option value="1uH">1uH</option>
              </select>
            </div>
            <div class="filter-group">
              <span class="filter-label">패키지</span>
              <select class="filter-select"
                      @change=${e => { this.filterPackage = e.target.value; this._search(0); }}>
                <option value="">전체</option>
                <option value="0402">0402</option>
                <option value="0603">0603</option>
                <option value="0805">0805</option>
              </select>
            </div>
          </div>

          <!-- 검색 결과 요약 -->
          <div class="result-summary">
            <span>검색결과: 총 <strong>${this.totalCount.toLocaleString()}</strong>건</span>
            <button class="excel-btn">📊 엑셀저장</button>
          </div>

          <!-- 로딩 중 -->
          ${this.loading ? html`
            <div class="loading-msg">🔍 검색 중...</div>
          ` : ''}

          <!-- 검색 결과 목록 -->
          ${!this.loading ? html`
            <div class="result-list">
              ${this.products.length === 0 ? html`
                <div class="no-result">
                  <div style="font-size:40px;margin-bottom:12px">🔍</div>
                  <div>검색 결과가 없습니다.</div>
                  <div style="font-size:13px;margin-top:8px">다른 키워드로 검색해보세요.</div>
                </div>
              ` : ''}

              ${this.products.map(product => html`
                <div class="result-card" @click=${() => this._selectProduct(product.id)}>
                  <div class="card-header">
                    <div>
                      <div class="product-name">
                        ${product.manufacturer} ${product.productName}
                        ${product.capacity ? `(${product.capacity})` : ''}
                        ${product.packageType ? `${product.packageType}` : ''}
                      </div>
                      <div class="part-number">${product.partNumber || ''}</div>
                    </div>
                    <!-- 최저가 표시 -->
                    <div class="price-badge">
                      ${this._fmtPrice(product.minUnitPrice)}
                    </div>
                  </div>

                  <!-- 스펙 표시 -->
                  <div class="card-specs">
                    ${product.voltage ? html`
                      <div class="spec-item">
                        <span class="spec-label">전압</span>
                        <span>${product.voltage}</span>
                      </div>
                    ` : ''}
                    ${product.temperatureChar ? html`
                      <div class="spec-item">
                        <span class="spec-label">온도특성</span>
                        <span>${product.temperatureChar}</span>
                      </div>
                    ` : ''}
                    ${product.tolerance ? html`
                      <div class="spec-item">
                        <span class="spec-label">허용오차</span>
                        <span>${product.tolerance}</span>
                      </div>
                    ` : ''}
                  </div>

                  <div class="card-footer">
                    <div class="vendor-info">
                      ${product.cheapestVendorName
                        ? `최저가: ${product.cheapestVendorName}`
                        : '업체 정보 없음'}
                    </div>
                    <button class="detail-btn" @click=${(e) => {
                      e.stopPropagation();  // 카드 클릭 이벤트 전파 차단
                      this._selectProduct(product.id);
                    }}>상세보기 →</button>
                  </div>
                </div>
              `)}
            </div>

            <!-- 페이지네이션 -->
            ${this.totalPages > 1 ? html`
              <div class="pagination">
                <!-- 이전 버튼 -->
                <button class="page-btn"
                        @click=${() => this._search(this.currentPage - 1)}
                        ?disabled=${this.currentPage === 0}>
                  ‹
                </button>

                <!-- 페이지 번호 버튼 (최대 5개 표시) -->
                ${Array.from({length: Math.min(this.totalPages, 5)}, (_, i) => html`
                  <button
                    class="page-btn ${this.currentPage === i ? 'active' : ''}"
                    @click=${() => this._search(i)}
                  >${i + 1}</button>
                `)}

                <!-- 다음 버튼 -->
                <button class="page-btn"
                        @click=${() => this._search(this.currentPage + 1)}
                        ?disabled=${this.currentPage >= this.totalPages - 1}>
                  ›
                </button>
              </div>
            ` : ''}
          ` : ''}
        </div>

        <!-- 우측: AI 챗봇 패널 -->
        <chat-bot></chat-bot>
      </div>
    `;
  }
}

customElements.define('search-view', SearchView);