/**
 * 판매업체 관리 뷰 컴포넌트 (⑤ 판매업체 관리 화면)
 *
 * 레이아웃:
 *   ┌─────────────────────────────┬──────────────────────────┐
 *   │  업체 목록 테이블             │  선택한 업체 상세 패널    │
 *   └─────────────────────────────┴──────────────────────────┘
 *
 * 기능:
 *   - 업체명으로 검색
 *   - 업체 목록 페이지네이션
 *   - 행 클릭 시 우측 상세 패널 표시
 */

import { LitElement, html, css } from 'https://cdn.jsdelivr.net/gh/lit/dist@3/core/lit-core.min.js';

class VendorView extends LitElement {

  static styles = css`
    :host { display: block; height: 100vh; }
    .layout { display: flex; height: 100%; gap: 0; }

    /* 좌측: 업체 목록 */
    .list-area {
      flex: 1;
      overflow-y: auto;
      padding: 28px 24px;
    }

    .page-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 20px;
    }

    h1 { font-size: 22px; font-weight: 700; }

    .header-actions {
      display: flex;
      gap: 10px;
      align-items: center;
    }

    .search-input {
      height: 38px;
      border: 1px solid var(--border-color, #dadce0);
      border-radius: 8px;
      padding: 0 14px;
      font-size: 13px;
      font-family: inherit;
      width: 220px;
    }

    .add-btn {
      height: 38px;
      padding: 0 18px;
      background: var(--primary-color, #1a73e8);
      color: white;
      border: none;
      border-radius: 8px;
      cursor: pointer;
      font-size: 13px;
      font-family: inherit;
    }

    .panel {
      background: white;
      border: 1px solid var(--border-color, #dadce0);
      border-radius: 12px;
      overflow: hidden;
    }

    table {
      width: 100%;
      border-collapse: collapse;
      font-size: 14px;
    }

    thead th {
      padding: 12px 16px;
      text-align: left;
      background: #f8f9fa;
      color: #5f6368;
      font-weight: 600;
      font-size: 12px;
    }

    tbody tr {
      border-bottom: 1px solid #f0f0f0;
      cursor: pointer;
      transition: background-color 0.15s;
    }
    tbody tr:last-child { border-bottom: none; }
    tbody tr:hover { background: #f0f4f9; }
    tbody tr.selected { background: #e8f0fe; }
    tbody td { padding: 12px 16px; }

    .detail-btn {
      font-size: 12px;
      color: var(--primary-color, #1a73e8);
      border: 1px solid var(--primary-color, #1a73e8);
      background: none;
      border-radius: 4px;
      padding: 2px 8px;
      cursor: pointer;
      font-family: inherit;
    }

    .pagination {
      display: flex;
      justify-content: center;
      gap: 8px;
      padding: 16px;
      border-top: 1px solid #f0f0f0;
    }

    .page-btn {
      width: 32px;
      height: 32px;
      border: 1px solid var(--border-color, #dadce0);
      border-radius: 6px;
      background: white;
      cursor: pointer;
      font-size: 13px;
    }
    .page-btn.active  { background: var(--primary-color, #1a73e8); color: white; border-color: transparent; }

    /* 우측: 업체 상세 패널 */
    .detail-panel {
      width: 360px;
      border-left: 1px solid var(--border-color, #dadce0);
      background: white;
      overflow-y: auto;
      padding: 24px 20px;
      flex-shrink: 0;
    }

    .detail-title { font-size: 16px; font-weight: 700; margin-bottom: 16px; }

    .detail-row {
      display: flex;
      padding: 9px 0;
      border-bottom: 1px solid #f0f0f0;
      font-size: 13px;
    }
    .detail-row:last-child { border-bottom: none; }
    .detail-key   { color: #5f6368; min-width: 90px; flex-shrink: 0; }
    .detail-value { font-weight: 500; }

    .map-placeholder {
      margin-top: 16px;
      height: 150px;
      background: #f0f4f9;
      border-radius: 10px;
      display: flex;
      align-items: center;
      justify-content: center;
      color: #9aa0a6;
      font-size: 13px;
      border: 1px dashed #dadce0;
    }

    .categories {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      margin-top: 8px;
    }

    .category-tag {
      padding: 2px 10px;
      background: #e8f0fe;
      color: #1a73e8;
      border-radius: 10px;
      font-size: 12px;
    }

    .no-selection {
      display: flex;
      align-items: center;
      justify-content: center;
      height: 200px;
      color: #9aa0a6;
      font-size: 14px;
      flex-direction: column;
      gap: 10px;
    }
  `;

  static properties = {
    vendors:       { type: Array },
    totalPages:    { type: Number },
    currentPage:   { type: Number },
    searchKeyword: { type: String },
    selectedVendor:{ type: Object },
    loading:       { type: Boolean }
  };

  constructor() {
    super();
    this.vendors        = [];
    this.totalPages     = 0;
    this.currentPage    = 0;
    this.searchKeyword  = '';
    this.selectedVendor = null;
    this.loading        = false;
  }

  connectedCallback() {
    super.connectedCallback();
    this._loadVendors(0);
  }

  async _loadVendors(page = 0) {
    this.loading     = true;
    this.currentPage = page;
    try {
      const params = new URLSearchParams({ page, size: 8 });
      if (this.searchKeyword) params.set('keyword', this.searchKeyword);

      const res  = await fetch(`/api/vendors?${params.toString()}`);
      const data = await res.json();
      this.vendors    = data.content;
      this.totalPages = data.totalPages;
    } finally {
      this.loading = false;
    }
  }

  /** 업체 행 클릭 → 상세 패널 표시 */
  async _selectVendor(vendorId) {
    try {
      const res = await fetch(`/api/vendors/${vendorId}`);
      this.selectedVendor = await res.json();
    } catch (e) {
      console.error('업체 상세 로딩 실패:', e);
    }
  }

  render() {
    return html`
      <div class="layout">

        <!-- 좌측: 업체 목록 -->
        <div class="list-area">
          <div class="page-header">
            <h1>🏢 판매업체 관리</h1>
            <div class="header-actions">
              <input
                class="search-input"
                type="text"
                placeholder="🔍 업체명 검색..."
                .value=${this.searchKeyword}
                @input=${e => this.searchKeyword = e.target.value}
                @keydown=${e => e.key === 'Enter' && this._loadVendors(0)}
              />
              <button class="add-btn">+ 업체등록</button>
            </div>
          </div>

          <div class="panel">
            <table>
              <thead>
                <tr>
                  <th>업체명</th>
                  <th>대표자</th>
                  <th>위치</th>
                  <th>연락처</th>
                  <th>취급물품</th>
                  <th>상세</th>
                </tr>
              </thead>
              <tbody>
                ${this.vendors.map(v => html`
                  <tr
                    class="${this.selectedVendor?.id === v.id ? 'selected' : ''}"
                    @click=${() => this._selectVendor(v.id)}
                  >
                    <td><strong>${v.companyName}</strong></td>
                    <td>${v.representative}</td>
                    <td>${v.location?.split(' ').slice(0, 2).join(' ') || '-'}</td>
                    <td>${v.phone}</td>
                    <td style="font-size:12px;color:#5f6368">
                      ${v.productCategories?.split(',').slice(0, 3).join(', ') || '-'}
                    </td>
                    <td>
                      <button class="detail-btn" @click=${(e) => {
                        e.stopPropagation();
                        this._selectVendor(v.id);
                      }}>보기</button>
                    </td>
                  </tr>
                `)}
              </tbody>
            </table>

            ${this.totalPages > 1 ? html`
              <div class="pagination">
                <button class="page-btn"
                        @click=${() => this._loadVendors(this.currentPage - 1)}
                        ?disabled=${this.currentPage === 0}>‹</button>
                ${Array.from({length: Math.min(this.totalPages, 5)}, (_, i) => html`
                  <button
                    class="page-btn ${this.currentPage === i ? 'active' : ''}"
                    @click=${() => this._loadVendors(i)}
                  >${i + 1}</button>
                `)}
                <button class="page-btn"
                        @click=${() => this._loadVendors(this.currentPage + 1)}
                        ?disabled=${this.currentPage >= this.totalPages - 1}>›</button>
              </div>
            ` : ''}
          </div>
        </div>

        <!-- 우측: 업체 상세 패널 -->
        <div class="detail-panel">
          ${this.selectedVendor ? html`
            <div class="detail-title">${this.selectedVendor.companyName}</div>

            <div class="detail-row">
              <span class="detail-key">대표자</span>
              <span class="detail-value">${this.selectedVendor.representative}</span>
            </div>
            <div class="detail-row">
              <span class="detail-key">사업자번호</span>
              <span class="detail-value" style="font-family:monospace">${this.selectedVendor.businessNo}</span>
            </div>
            <div class="detail-row">
              <span class="detail-key">설립일</span>
              <span class="detail-value">${this.selectedVendor.establishedDate}</span>
            </div>
            <div class="detail-row">
              <span class="detail-key">위치</span>
              <span class="detail-value">${this.selectedVendor.location}</span>
            </div>
            <div class="detail-row">
              <span class="detail-key">연락처</span>
              <span class="detail-value">${this.selectedVendor.phone}</span>
            </div>

            <!-- 지도 플레이스홀더 (실제 서비스에서는 Kakao/Google 지도 API 연동) -->
            <div class="map-placeholder">
              🗺️ 지도 (Kakao/Google Maps API 연동 위치)
            </div>

            <!-- 취급 물품 카테고리 태그 -->
            <div style="margin-top:16px">
              <div style="font-size:13px;font-weight:600;margin-bottom:8px">취급 물품 카테고리</div>
              <div class="categories">
                ${(this.selectedVendor.productCategories || '').split(',').filter(c => c.trim()).map(cat => html`
                  <span class="category-tag">${cat.trim()}</span>
                `)}
              </div>
            </div>

          ` : html`
            <div class="no-selection">
              <div style="font-size:40px">🏢</div>
              <div>업체를 선택하면<br>상세 정보가 표시됩니다.</div>
            </div>
          `}
        </div>
      </div>
    `;
  }
}

customElements.define('vendor-view', VendorView);