/**
 * KPI 통계 카드 컴포넌트 (대시보드 상단 카드들)
 *
 * 와이어프레임의 아래 4개 카드에 해당:
 *   ┌───────────┐ ┌───────────┐ ┌───────────┐ ┌─────────┐
 *   │  총 물품수  │ │  등록업체수 │ │ 오늘 수집  │ │ 오류건수 │
 *   │ 1,234,567 │ │   8,921   │ │  45,231건 │ │   12건  │
 *   └───────────┘ └───────────┘ └───────────┘ └─────────┘
 *
 * 컴포넌트 재사용: 4개의 카드가 모두 동일한 <stat-card> 태그를 사용하고
 * title/value/icon/color 속성만 다르게 전달함으로써 중복 없이 구현
 */

import { LitElement, html, css } from 'https://cdn.jsdelivr.net/gh/lit/dist@3/core/lit-core.min.js';

class StatCard extends LitElement {

  static styles = css`
    :host {
      display: block;   /* 블록 레벨 요소로 표시 */
      flex: 1;          /* flex 컨테이너 내에서 균등 분배 */
    }

    .card {
      background: white;
      border-radius: 12px;
      padding: 20px 24px;
      box-shadow: 0 1px 3px rgba(0,0,0,0.08);
      border: 1px solid var(--border-color, #dadce0);
      display: flex;
      align-items: center;
      gap: 16px;
      transition: box-shadow 0.2s;  /* 호버 시 그림자 애니메이션 */
    }

    .card:hover {
      box-shadow: 0 4px 12px rgba(0,0,0,0.12);
    }

    .icon-area {
      width: 48px;
      height: 48px;
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 24px;
      /* background-color는 JavaScript에서 동적으로 설정 */
    }

    .content { flex: 1; }

    .label {
      font-size: 13px;
      color: var(--text-secondary, #5f6368);
      margin-bottom: 4px;
    }

    .value {
      font-size: 24px;
      font-weight: 700;
      color: var(--text-primary, #202124);
    }
  `;

  static properties = {
    /** 카드 제목 (예: "총 물품수") */
    title: { type: String },
    /** 카드 값 (예: "1,234,567") */
    value: { type: String },
    /** 아이콘 이모지 (예: "📦") */
    icon:  { type: String },
    /** 아이콘 배경색 (예: "#e8f0fe") */
    color: { type: String }
  };

  render() {
    return html`
      <div class="card">
        <!-- 아이콘 영역: style 바인딩으로 색상을 동적으로 적용 -->
        <div class="icon-area" style="background-color: ${this.color || '#f0f4f9'}">
          ${this.icon || '📊'}
        </div>
        <div class="content">
          <div class="label">${this.title || '통계'}</div>
          <!-- 값이 아직 로딩 중이면 "..." 표시 -->
          <div class="value">${this.value !== undefined ? this.value : '...'}</div>
        </div>
      </div>
    `;
  }
}

customElements.define('stat-card', StatCard);