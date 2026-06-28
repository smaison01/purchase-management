/**
 * 대시보드 뷰 컴포넌트 (① 메인 대시보드)
 *
 * 표시 항목:
 *   - 상단 검색바
 *   - KPI 카드 4개 (총 물품수, 등록업체수, 오늘 수집, 오류건수)
 *   - 배치 수집 현황 패널
 *   - 배치 스케줄 패널
 *   - 최근 검색 이력
 *
 * 데이터 흐름:
 *   1. 컴포넌트 마운트 시 GET /api/dashboard/stats 호출
 *   2. 서버에서 DashboardStatsDto JSON 반환
 *   3. 데이터를 컴포넌트 속성에 저장 → render() 자동 실행
 *   4. KPI 카드, 이력 등 화면에 표시
 */

import { LitElement, html, css } from 'https://cdn.jsdelivr.net/gh/lit/dist@3/core/lit-core.min.js';
import '../components/stat-card.js';

class DashboardView extends LitElement {

  static styles = css`
    :host { display: block; }

    .page { padding: 28px 32px; }

    .page-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 28px;
    }

    h1 { font-size: 22px; font-weight: 700; }

    /* KPI 카드 컨테이너 */
    .stats-grid {
      display: flex;
      gap: 16px;
      margin-bottom: 24px;
      flex-wrap: wrap;  /* 창이 좁으면 카드가 줄바꿈 */
    }

    /* 하단 패널들: 2열 그리드 */
    .panels {
      display: grid;
      grid-template-columns: 1fr 1fr;  /* 두 열로 균등 분할 */
      gap: 16px;
      margin-bottom: 16px;
    }

    .panel {
      background: white;
      border-radius: 12px;
      padding: 20px;
      border: 1px solid var(--border-color, #dadce0);
    }

    .panel-title {
      font-size: 15px;
      font-weight: 600;
      margin-bottom: 16px;
      color: #202124;
    }

    .batch-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 8px 0;
      border-bottom: 1px solid #f0f0f0;
      font-size: 13px;
    }

    .batch-item:last-child { border-bottom: none; }

    .status-badge {
      font-size: 11px;
      padding: 2px 8px;
      border-radius: 10px;
      font-weight: 600;
    }
    .status-OK      { background: #e6f4ea; color: #137333; }
    .status-WARNING { background: #fef7e0; color: #b06000; }
    .status-ERROR   { background: #fce8e6; color: #c5221f; }
    .status-RUNNING { background: #e8f0fe; color: #1a73e8; }

    .search-history { display: flex; flex-direction: column; gap: 8px; }

    .history-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 8px 0;
      border-bottom: 1px solid #f0f0f0;
      font-size: 13px;
      cursor: pointer;
    }

    .history-item:last-child { border-bottom: none; }
    .history-item:hover { color: var(--primary-color, #1a73e8); }

    .time-ago { color: #9aa0a6; font-size: 12px; }

    .loading-msg {
      text-align: center;
      color: #9aa0a6;
      padding: 40px;
      font-size: 14px;
    }

    /* 배치 진행률 바 */
    .progress-bar {
      height: 8px;
      background: #e8eaed;
      border-radius: 4px;
      overflow: hidden;
      margin: 8px 0;
    }
    .progress-fill {
      height: 100%;
      background: var(--primary-color, #1a73e8);
      border-radius: 4px;
      transition: width 0.5s ease;
    }
  `;

  static properties = {
    /** 서버에서 받아온 대시보드 통계 데이터 */
    stats: { type: Object },
    /** 데이터 로딩 중 여부 */
    loading: { type: Boolean }
  };

  constructor() {
    super();
    this.stats = null;
    this.loading = true;
  }

  /**
   * connectedCallback: 컴포넌트가 화면에 추가될 때 API 호출
   * → 페이지가 처음 표시될 때 데이터를 자동으로 로딩
   */
  connectedCallback() {
    super.connectedCallback();
    this._loadStats();
  }

  /**
   * 대시보드 통계 데이터 로딩
   *
   * fetch(): GET 요청 (method 미지정 시 기본값)
   * await: Promise가 완료될 때까지 기다림 (비동기를 동기처럼 작성)
   */
  async _loadStats() {
    this.loading = true;
    try {
      const response = await fetch('/api/dashboard/stats');
      this.stats = await response.json();  // JSON 문자열 → JavaScript 객체
    } catch (e) {
      console.error('대시보드 데이터 로딩 실패:', e);
    } finally {
      this.loading = false;
    }
  }

  /** 숫자를 천 단위 콤마 포맷으로 변환 (예: 1234567 → "1,234,567") */
  _fmt(n) {
    if (n === undefined || n === null) return '...';
    return Number(n).toLocaleString('ko-KR');
  }

  render() {
    if (this.loading) {
      return html`<div class="loading-msg">📊 대시보드 데이터를 불러오는 중...</div>`;
    }

    return html`
      <div class="page">
        <!-- 페이지 헤더 -->
        <div class="page-header">
          <h1>📊 대시보드</h1>
          <!-- 마지막 업데이트 시각 -->
          <span style="font-size:13px;color:#9aa0a6">
            마지막 업데이트: ${new Date().toLocaleTimeString('ko-KR')}
          </span>
        </div>

        <!-- KPI 카드 4개: stat-card 컴포넌트 재사용 -->
        <div class="stats-grid">
          <!-- .title, .value, .icon, .color: JavaScript 속성으로 값 전달 -->
          <stat-card
            .title=${'총 물품수'}
            .value=${this._fmt(this.stats?.totalProducts)}
            .icon=${'📦'}
            .color=${'#e8f0fe'}
          ></stat-card>

          <stat-card
            .title=${'등록업체수'}
            .value=${this._fmt(this.stats?.totalVendors)}
            .icon=${'🏢'}
            .color=${'#e6f4ea'}
          ></stat-card>

          <stat-card
            .title=${'오늘 수집'}
            .value=${this._fmt(this.stats?.todayCollected) + '건'}
            .icon=${'📥'}
            .color=${'#fef7e0'}
          ></stat-card>

          <stat-card
            .title=${'오류건수'}
            .value=${this._fmt(this.stats?.errorCount) + '건'}
            .icon=${'⚠️'}
            .color=${this.stats?.errorCount > 0 ? '#fce8e6' : '#e8f0fe'}
          ></stat-card>
        </div>

        <!-- 하단 패널 그리드 -->
        <div class="panels">

          <!-- 배치 수집 현황 패널 -->
          <div class="panel">
            <div class="panel-title">🔄 배치 수집 현황</div>
            <div class="progress-bar">
              <div class="progress-fill" style="width: 78%"></div>
            </div>
            <div style="font-size:12px;color:#9aa0a6;margin-bottom:12px">▓▓▓▓▓▓░░ 78% 완료</div>

            <!-- stats.batchStatuses 배열을 map()으로 렌더링 -->
            ${(this.stats?.batchStatuses || []).map(b => html`
              <div class="batch-item">
                <span>${b.sourceName}</span>
                <div style="display:flex;align-items:center;gap:8px">
                  <span>${b.lastRun}</span>
                  <!-- status-OK, status-WARNING 등 동적 클래스 적용 -->
                  <span class="status-badge status-${b.status}">${b.status}</span>
                </div>
              </div>
            `)}
          </div>

          <!-- 배치 스케줄 패널 -->
          <div class="panel">
            <div class="panel-title">📅 배치 스케줄</div>
            ${(this.stats?.batchStatuses || []).map(b => html`
              <div class="batch-item">
                <span>
                  ${b.status === 'OK' ? '✅' : b.status === 'WARNING' ? '⚠️' : b.status === 'RUNNING' ? '🔄' : '❌'}
                  ${b.sourceName}
                </span>
                <span style="color:#9aa0a6;font-size:12px">${b.schedule}</span>
              </div>
            `)}
          </div>
        </div>

        <!-- 최근 검색 이력 패널 (전체 너비) -->
        <div class="panel">
          <div class="panel-title">🔍 최근 검색 이력</div>
          <div class="search-history">
            ${(this.stats?.recentSearches || []).map(s => html`
              <div class="history-item">
                <span>· ${s.keyword}</span>
                <span class="time-ago">(${s.timeAgo})</span>
              </div>
            `)}
            ${(!this.stats?.recentSearches?.length) ? html`
              <div style="color:#9aa0a6;font-size:13px;padding:8px 0">최근 검색 이력이 없습니다.</div>
            ` : ''}
          </div>
        </div>
      </div>
    `;
  }
}

customElements.define('dashboard-view', DashboardView);