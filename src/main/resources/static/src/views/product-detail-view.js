/**
 * 물품 상세 뷰 컴포넌트 (③ 물품 상세 화면)
 *
 * 표시 항목:
 *   - 기본 정보 (제조사, 부품번호, 물품명)
 *   - 전기적 특성 (전압, 온도특성, 허용오차, ESR)
 *   - 판매업체 가격 비교 테이블
 *   - AI 유사물품 추천
 *
 * 데이터 흐름:
 *   1. productId 속성이 설정되면 API 호출
 *   2. GET /api/products/{id} → 상세 정보
 *   3. GET /api/products/{id}/similar → 유사 물품
 */

import { LitElement, html, css } from 'https://cdn.jsdelivr.net/gh/lit/dist@3/core/lit-core.min.js';

class ProductDetailView extends LitElement {

  static styles = css`
    :host { display: block; }

    .page { padding: 28px 32px; max-width: 900px; }

    .back-btn {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      color: var(--primary-color, #1a73e8);
      cursor: pointer;
      font-size: 14px;
      margin-bottom: 20px;
      background: none;
      border: none;
      font-family: inherit;
      padding: 0;
    }
    .back-btn:hover { text-decoration: underline; }

    .product-header {
      background: white;
      border: 1px solid var(--border-color, #dadce0);
      border-radius: 12px;
      padding: 24px 28px;
      margin-bottom: 16px;
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
    }

    .product-title { font-size: 20px; font-weight: 700; margin-bottom: 4px; }
    .part-number   { color: #9aa0a6; font-size: 14px; font-family: monospace; }

    .action-btns { display: flex; gap: 10px; }

    .btn {
      padding: 8px 18px;
      border-radius: 8px;
      font-size: 13px;
      cursor: pointer;
      font-family: inherit;
      border: 1px solid var(--border-color, #dadce0);
      background: white;
      transition: background-color 0.15s;
    }
    .btn:hover { background: #f0f4f9; }
    .btn-primary { background: var(--primary-color, #1a73e8); color: white; border-color: transparent; }
    .btn-primary:hover { background: #1558b0; }

    /* 두 컬럼 정보 패널 */
    .info-panels {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 16px;
      margin-bottom: 16px;
    }

    .info-panel {
      background: white;
      border: 1px solid var(--border-color, #dadce0);
      border-radius: 12px;
      padding: 20px 24px;
    }

    .panel-title {
      font-size: 15px;
      font-weight: 600;
      margin-bottom: 14px;
      color: #202124;
      border-bottom: 2px solid var(--primary-color, #1a73e8);
      padding-bottom: 8px;
      display: inline-block;
    }

    .info-row {
      display: flex;
      padding: 8px 0;
      border-bottom: 1px solid #f0f0f0;
      font-size: 14px;
      gap: 12px;
    }
    .info-row:last-child { border-bottom: none; }
    .info-key   { color: #5f6368; min-width: 90px; flex-shrink: 0; }
    .info-value { font-weight: 500; }

    /* 판매업체 가격 비교 테이블 */
    .price-table {
      background: white;
      border: 1px solid var(--border-color, #dadce0);
      border-radius: 12px;
      overflow: hidden;
      margin-bottom: 16px;
    }

    .price-table-title {
      padding: 16px 24px;
      font-size: 15px;
      font-weight: 600;
      border-bottom: 1px solid var(--border-color, #dadce0);
    }

    table {
      width: 100%;
      border-collapse: collapse;
      font-size: 14px;
    }

    thead th {
      padding: 10px 16px;
      text-align: left;
      background: #f8f9fa;
      color: #5f6368;
      font-weight: 600;
      font-size: 12px;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    tbody tr {
      border-bottom: 1px solid #f0f0f0;
      cursor: pointer;
      transition: background-color 0.15s;
    }
    tbody tr:last-child { border-bottom: none; }
    tbody tr:hover { background: #f8f9fa; }

    tbody td { padding: 12px 16px; }

    .price-cell   { font-weight: 700; color: #d93025; font-size: 15px; }
    .rank-1 td:first-child { border-left: 3px solid #34a853; }  /* 최저가 강조 */

    /* AI 유사물품 추천 */
    .similar-panel {
      background: linear-gradient(135deg, #e8f0fe 0%, #f0f4ff 100%);
      border: 1px solid #c5d3f0;
      border-radius: 12px;
      padding: 20px 24px;
    }

    .similar-list { display: flex; flex-direction: column; gap: 10px; }

    .similar-card {
      background: white;
      border-radius: 8px;
      padding: 12px 16px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      cursor: pointer;
      border: 1px solid #e0e8f0;
      transition: box-shadow 0.2s;
    }
    .similar-card:hover { box-shadow: 0 2px 8px rgba(0,0,0,0.1); }

    .similar-info { font-size: 14px; }
    .similar-name { font-weight: 600; margin-bottom: 2px; }
    .similar-spec { color: #5f6368; font-size: 12px; }

    .similar-price { font-weight: 700; color: #d93025; }

    .loading-msg { text-align: center; color: #9aa0a6; padding: 60px; }

    .stock-ok   { color: #34a853; }
    .stock-low  { color: #ea8600; }
    .stock-none { color: #d93025; }
  `;

  static properties = {
    /** 표시할 물품의 ID (부모 컴포넌트에서 전달) */
    productId: { type: Number },
    product:   { type: Object },
    similar:   { type: Array },
    loading:   { type: Boolean }
  };

  constructor() {
    super();
    this.product = null;
    this.similar = [];
    this.loading = true;
  }

  /**
   * updated(): 속성이 변경될 때마다 호출되는 생명주기 메서드
   *
   * changedProperties: 변경된 속성들의 Map
   * productId가 변경되면 새 물품 데이터를 로딩
   */
  updated(changedProperties) {
    if (changedProperties.has('productId') && this.productId) {
      this._loadProduct();
    }
  }

  async _loadProduct() {
    this.loading = true;
    try {
      // 상세 정보와 유사 물품을 병렬로 동시에 요청 (Promise.all)
      // → 순차 요청: 총 시간 = 요청1 + 요청2
      // → 병렬 요청: 총 시간 = max(요청1, 요청2)
      const [productRes, similarRes] = await Promise.all([
        fetch(`/api/products/${this.productId}`),
        fetch(`/api/products/${this.productId}/similar`)
      ]);

      this.product = await productRes.json();
      this.similar = await similarRes.json();
    } catch (e) {
      console.error('물품 상세 로딩 실패:', e);
    } finally {
      this.loading = false;
    }
  }

  _fmtPrice(price) {
    if (!price) return '-';
    return '₩' + Number(price).toLocaleString('ko-KR');
  }

  _stockClass(qty) {
    if (!qty || qty === 0) return 'stock-none';
    if (qty < 5000)        return 'stock-low';
    return 'stock-ok';
  }

  _fmtStock(qty) {
    if (!qty) return '품절';
    return Number(qty).toLocaleString('ko-KR') + '개';
  }

  render() {
    if (this.loading) {
      return html`<div class="loading-msg">📦 물품 정보를 불러오는 중...</div>`;
    }

    if (!this.product) {
      return html`<div class="loading-msg">물품 정보를 찾을 수 없습니다.</div>`;
    }

    return html`
      <div class="page">

        <!-- 뒤로가기 버튼 -->
        <button class="back-btn" @click=${() => this.dispatchEvent(new CustomEvent('back', { bubbles: true, composed: true }))}>
          ← 목록으로
        </button>

        <!-- 물품 헤더 -->
        <div class="product-header">
          <div>
            <div class="product-title">
              ${this.product.manufacturer} ${this.product.productName}
              ${this.product.capacity ? `${this.product.capacity}` : ''}
              ${this.product.packageType ? `${this.product.packageType}` : ''}
            </div>
            <div class="part-number">${this.product.partNumber || ''}</div>
          </div>
          <div class="action-btns">
            <button class="btn">💾 저장</button>
            <button class="btn">🔗 공유</button>
          </div>
        </div>

        <!-- 기본 정보 + 전기적 특성 (2열 그리드) -->
        <div class="info-panels">
          <!-- 기본 정보 패널 -->
          <div class="info-panel">
            <div class="panel-title">기본 정보</div>
            <div class="info-row">
              <span class="info-key">제조사</span>
              <span class="info-value">${this.product.manufacturer || '-'}</span>
            </div>
            <div class="info-row">
              <span class="info-key">물품명</span>
              <span class="info-value">${this.product.productName || '-'}</span>
            </div>
            <div class="info-row">
              <span class="info-key">패키지</span>
              <span class="info-value">${this.product.packageType || '-'}</span>
            </div>
            <div class="info-row">
              <span class="info-key">설명</span>
              <span class="info-value" style="font-size:13px">${this.product.description || '-'}</span>
            </div>
          </div>

          <!-- 전기적 특성 패널 -->
          <div class="info-panel">
            <div class="panel-title">전기적 특성</div>
            <div class="info-row">
              <span class="info-key">정전용량</span>
              <span class="info-value">${this.product.capacity || '-'}</span>
            </div>
            <div class="info-row">
              <span class="info-key">정격전압</span>
              <span class="info-value">${this.product.voltage || '-'}</span>
            </div>
            <div class="info-row">
              <span class="info-key">온도특성</span>
              <span class="info-value">${this.product.temperatureChar || '-'}</span>
            </div>
            <div class="info-row">
              <span class="info-key">허용오차</span>
              <span class="info-value">${this.product.tolerance || '-'}</span>
            </div>
            <div class="info-row">
              <span class="info-key">ESR</span>
              <span class="info-value">${this.product.esr || '-'}</span>
            </div>
          </div>
        </div>

        <!-- 판매업체 가격 비교 테이블 -->
        <div class="price-table">
          <div class="price-table-title">💰 판매업체 가격 비교</div>
          <table>
            <thead>
              <tr>
                <th>업체명</th>
                <th>단가</th>
                <th>납기</th>
                <th>재고</th>
                <th>위치</th>
              </tr>
            </thead>
            <tbody>
              ${(this.product.vendorPrices || []).map((pvp, idx) => html`
                <!-- idx===0 이면 최저가 행 강조 -->
                <tr class="${idx === 0 ? 'rank-1' : ''}">
                  <td>
                    ${idx === 0 ? html`<span style="color:#34a853;font-weight:700">★ </span>` : ''}
                    ${pvp.vendorName}
                  </td>
                  <td class="price-cell">${this._fmtPrice(pvp.unitPrice)}</td>
                  <td>${pvp.leadTimeDays}일</td>
                  <td class="${this._stockClass(pvp.stockQuantity)}">
                    ${this._fmtStock(pvp.stockQuantity)}
                  </td>
                  <td>${pvp.location || '-'}</td>
                </tr>
              `)}
              ${(!this.product.vendorPrices?.length) ? html`
                <tr><td colspan="5" style="text-align:center;color:#9aa0a6;padding:20px">판매 업체 정보 없음</td></tr>
              ` : ''}
            </tbody>
          </table>
        </div>

        <!-- AI 유사물품 추천 -->
        ${this.similar.length > 0 ? html`
          <div class="similar-panel">
            <div class="panel-title" style="font-size:15px;font-weight:600;margin-bottom:14px">
              🤖 AI 유사물품 추천
            </div>
            <div class="similar-list">
              ${this.similar.map(s => html`
                <div class="similar-card" @click=${() => {
                  this.productId = s.id;
                  this._loadProduct();
                }}>
                  <div class="similar-info">
                    <div class="similar-name">
                      ${s.manufacturer} ${s.productName}
                      ${s.capacity ? `(${s.capacity})` : ''}
                    </div>
                    <div class="similar-spec">
                      ${s.packageType || ''} ${s.voltage || ''} ${s.temperatureChar || ''}
                    </div>
                  </div>
                  <div class="similar-price">${this._fmtPrice(s.minUnitPrice)}</div>
                </div>
              `)}
            </div>
          </div>
        ` : ''}
      </div>
    `;
  }
}

customElements.define('product-detail-view', ProductDetailView);