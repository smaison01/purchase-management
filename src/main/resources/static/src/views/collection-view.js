/**
 * 데이터 수집 관리 뷰 컴포넌트 (④ 데이터 수집 관리 화면)
 *
 * 표시 항목:
 *   - 수집 소스 현황 테이블 (API/Excel/FTP/크롤링별 상태)
 *   - 엑셀 수동 업로드 패널
 *   - 수집 이력 로그 테이블
 *   - [수동 수집 실행] 버튼
 */

import { LitElement, html, css } from 'https://cdn.jsdelivr.net/gh/lit/dist@3/core/lit-core.min.js';

class CollectionView extends LitElement {

  static styles = css`
    :host { display: block; }
    .page { padding: 28px 32px; }
    h1 { font-size: 22px; font-weight: 700; margin-bottom: 24px; }

    .panel {
      background: white;
      border: 1px solid var(--border-color, #dadce0);
      border-radius: 12px;
      overflow: hidden;
      margin-bottom: 20px;
    }

    .panel-header {
      padding: 16px 24px;
      background: #f8f9fa;
      border-bottom: 1px solid var(--border-color, #dadce0);
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 15px;
      font-weight: 600;
    }

    .run-all-btn {
      padding: 8px 18px;
      background: var(--primary-color, #1a73e8);
      color: white;
      border: none;
      border-radius: 8px;
      cursor: pointer;
      font-size: 13px;
      font-family: inherit;
      font-weight: 600;
    }
    .run-all-btn:hover { background: #1558b0; }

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
    }

    tbody tr {
      border-bottom: 1px solid #f0f0f0;
      transition: background-color 0.15s;
    }
    tbody tr:last-child { border-bottom: none; }
    tbody tr:hover { background: #fafafa; }
    tbody td { padding: 12px 16px; }

    .status-badge {
      padding: 3px 10px;
      border-radius: 10px;
      font-size: 11px;
      font-weight: 700;
    }
    .status-OK      { background: #e6f4ea; color: #137333; }
    .status-WARNING { background: #fef7e0; color: #b06000; }
    .status-ERROR   { background: #fce8e6; color: #c5221f; }
    .status-RUNNING { background: #e8f0fe; color: #1a73e8; animation: pulse 1.5s infinite; }

    @keyframes pulse {
      0%, 100% { opacity: 1; }
      50% { opacity: 0.6; }
    }

    .run-btn {
      padding: 4px 12px;
      border: 1px solid var(--border-color, #dadce0);
      background: white;
      border-radius: 6px;
      cursor: pointer;
      font-size: 12px;
      font-family: inherit;
      transition: background-color 0.15s;
    }
    .run-btn:hover { background: #f0f4f9; color: var(--primary-color, #1a73e8); }

    /* 엑셀 업로드 패널 */
    .upload-panel {
      padding: 20px 24px;
    }

    .upload-row {
      display: flex;
      gap: 12px;
      align-items: center;
      margin-bottom: 12px;
      flex-wrap: wrap;
    }

    .upload-label { font-size: 13px; font-weight: 500; min-width: 80px; }

    .upload-select, .upload-input {
      border: 1px solid var(--border-color, #dadce0);
      border-radius: 6px;
      padding: 8px 12px;
      font-size: 13px;
      font-family: inherit;
    }

    .upload-btn {
      padding: 8px 16px;
      border: 1px solid var(--border-color, #dadce0);
      background: white;
      border-radius: 6px;
      cursor: pointer;
      font-size: 13px;
      font-family: inherit;
    }
    .upload-btn.primary {
      background: #34a853;
      color: white;
      border-color: transparent;
    }
    .upload-btn.primary:hover { background: #2d8e47; }

    .result-badge {
      font-size: 12px;
      padding: 3px 8px;
      border-radius: 10px;
    }
    .result-SUCCESS { background: #e6f4ea; color: #137333; }
    .result-WARNING { background: #fef7e0; color: #b06000; }
    .result-ERROR   { background: #fce8e6; color: #c5221f; }

    .method-badge {
      font-size: 11px;
      padding: 2px 8px;
      border-radius: 4px;
      background: #e8f0fe;
      color: #1a73e8;
      font-weight: 600;
    }
  `;

  static properties = {
    sources:       { type: Array },
    logs:          { type: Array },
    totalLogPages: { type: Number },
    currentLogPage:{ type: Number },
    loadingSources:{ type: Boolean },
    loadingLogs:   { type: Boolean },
    runningId:     { type: Number }   // 현재 수집 실행 중인 소스 ID
  };

  constructor() {
    super();
    this.sources       = [];
    this.logs          = [];
    this.totalLogPages = 0;
    this.currentLogPage= 0;
    this.loadingSources= false;
    this.loadingLogs   = false;
    this.runningId     = null;
  }

  connectedCallback() {
    super.connectedCallback();
    this._loadSources();
    this._loadLogs(0);
  }

  async _loadSources() {
    this.loadingSources = true;
    try {
      const res = await fetch('/api/collection/sources');
      this.sources = await res.json();
    } finally {
      this.loadingSources = false;
    }
  }

  async _loadLogs(page = 0) {
    this.loadingLogs   = true;
    this.currentLogPage = page;
    try {
      const res  = await fetch(`/api/collection/logs?page=${page}&size=8`);
      const data = await res.json();
      this.logs          = data.content;
      this.totalLogPages = data.totalPages;
    } finally {
      this.loadingLogs = false;
    }
  }

  /**
   * 수동 수집 실행
   *
   * 1. 서버에 POST 요청으로 수집 실행
   * 2. 완료 후 소스 목록과 로그를 새로 고침
   */
  async _runCollection(sourceId) {
    this.runningId = sourceId;  // 로딩 표시용
    try {
      await fetch(`/api/collection/sources/${sourceId}/run`, { method: 'POST' });
      // 수집 완료 후 화면 데이터 갱신
      await this._loadSources();
      await this._loadLogs(0);
    } catch (e) {
      alert('수집 실행 중 오류가 발생했습니다.');
    } finally {
      this.runningId = null;
    }
  }

  render() {
    return html`
      <div class="page">
        <h1>📥 데이터 수집 관리</h1>

        <!-- 수집 소스 현황 패널 -->
        <div class="panel">
          <div class="panel-header">
            <span>🔌 수집 소스 현황</span>
            <button class="run-all-btn" @click=${() => alert('전체 수집은 준비 중입니다.')}>
              ▶ 수동 수집 실행
            </button>
          </div>

          <table>
            <thead>
              <tr>
                <th>소스명</th>
                <th>방식</th>
                <th>주기</th>
                <th>마지막 수집</th>
                <th>상태</th>
                <th>실행</th>
              </tr>
            </thead>
            <tbody>
              ${this.sources.map(src => html`
                <tr>
                  <td><strong>${src.sourceName}</strong></td>
                  <td><span class="method-badge">${src.method}</span></td>
                  <td>${src.schedule}</td>
                  <td>${src.lastCollectedAt}</td>
                  <td>
                    <span class="status-badge status-${src.status}">
                      ${src.status === 'OK' ? '✅' : src.status === 'WARNING' ? '⚠️' : src.status === 'RUNNING' ? '🔄' : '❌'}
                      ${src.status}
                    </span>
                  </td>
                  <td>
                    <!-- 수집 실행 중이면 로딩 표시 -->
                    ${this.runningId === src.id
                      ? html`<span style="font-size:12px;color:#9aa0a6">실행중...</span>`
                      : html`<button class="run-btn" @click=${() => this._runCollection(src.id)}>▶ 실행</button>`
                    }
                  </td>
                </tr>
              `)}
            </tbody>
          </table>
        </div>

        <!-- 엑셀 수동 업로드 패널 -->
        <div class="panel">
          <div class="panel-header">📊 엑셀 수동 업로드</div>
          <div class="upload-panel">
            <div class="upload-row">
              <span class="upload-label">업체 선택</span>
              <select class="upload-select">
                <option value="">선택하세요</option>
                <option>(주)OO전자부품</option>
                <option>(주)XX부품</option>
                <option>△△반도체</option>
              </select>
            </div>
            <div class="upload-row">
              <span class="upload-label">파일 선택</span>
              <input class="upload-input" type="file" accept=".xlsx,.xls" />
              <button class="upload-btn primary">📤 업로드 실행</button>
            </div>
            <div class="upload-row">
              <button class="upload-btn" @click=${() => alert('엑셀 템플릿을 다운로드합니다.')}>
                📥 엑셀 템플릿 다운로드
              </button>
            </div>
          </div>
        </div>

        <!-- 수집 이력 로그 패널 -->
        <div class="panel">
          <div class="panel-header">📋 수집 이력 로그</div>
          <table>
            <thead>
              <tr>
                <th>일시</th>
                <th>소스</th>
                <th>건수</th>
                <th>결과</th>
                <th>메시지</th>
              </tr>
            </thead>
            <tbody>
              ${this.logs.map(log => html`
                <tr>
                  <td>${log.collectedAt}</td>
                  <td>${log.sourceName}</td>
                  <td>${log.count?.toLocaleString()}건</td>
                  <td>
                    <span class="result-badge result-${log.result}">
                      ${log.result}
                    </span>
                  </td>
                  <td>${log.message}</td>
                </tr>
              `)}
            </tbody>
          </table>

          <!-- 로그 페이지네이션 -->
          ${this.totalLogPages > 1 ? html`
            <div style="display:flex;justify-content:center;gap:8px;padding:16px">
              <button style="padding:4px 12px;border:1px solid #dadce0;border-radius:6px;cursor:pointer"
                      @click=${() => this._loadLogs(this.currentLogPage - 1)}
                      ?disabled=${this.currentLogPage === 0}>‹ 이전</button>
              <span style="line-height:30px;font-size:13px;color:#5f6368">
                ${this.currentLogPage + 1} / ${this.totalLogPages}
              </span>
              <button style="padding:4px 12px;border:1px solid #dadce0;border-radius:6px;cursor:pointer"
                      @click=${() => this._loadLogs(this.currentLogPage + 1)}
                      ?disabled=${this.currentLogPage >= this.totalLogPages - 1}>다음 ›</button>
            </div>
          ` : ''}
        </div>
      </div>
    `;
  }
}

customElements.define('collection-view', CollectionView);