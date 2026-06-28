/**
 * AI 챗봇 패널 컴포넌트
 *
 * 와이어프레임의 우측 챗봇 패널에 해당:
 *   ┌─────────────────┐
 *   │ 🤖 AI 챗봇 [━]   │
 *   ├─────────────────┤
 *   │ 안녕하세요! ...   │  ← 봇 메시지
 *   │ 👤 질문 ...      │  ← 사용자 메시지
 *   │ 🤖 답변 ...      │  ← 봇 답변
 *   ├─────────────────┤
 *   │ [메시지 입력...] │
 *   │              [▶] │
 *   └─────────────────┘
 *
 * 비동기 API 통신:
 *   사용자 입력 → POST /api/chat → 서버에서 ChatbotService 처리 → 응답 → 화면에 표시
 */

import { LitElement, html, css } from 'https://cdn.jsdelivr.net/gh/lit/dist@3/core/lit-core.min.js';

class ChatBot extends LitElement {

  static styles = css`
    :host {
      display: flex;
      flex-direction: column;
      width: 300px;
      height: 100%;
      border-left: 1px solid var(--border-color, #dadce0);
      background: white;
      flex-shrink: 0;
    }

    .header {
      padding: 16px;
      border-bottom: 1px solid var(--border-color, #dadce0);
      font-weight: 600;
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 14px;
      background: #f8f9fa;
    }

    .messages {
      flex: 1;
      overflow-y: auto;   /* 메시지가 넘치면 스크롤 표시 */
      padding: 16px;
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .message {
      max-width: 85%;
      padding: 10px 14px;
      border-radius: 12px;
      font-size: 13px;
      line-height: 1.5;
      white-space: pre-wrap;  /* 줄바꿈 문자(\n)를 실제 줄바꿈으로 표시 */
      word-break: break-word;
    }

    /* 봇 메시지: 왼쪽 정렬 */
    .message.bot {
      background: #f0f4f9;
      align-self: flex-start;
      color: #202124;
    }

    /* 사용자 메시지: 오른쪽 정렬 */
    .message.user {
      background: var(--primary-color, #1a73e8);
      color: white;
      align-self: flex-end;
    }

    .input-area {
      padding: 12px;
      border-top: 1px solid var(--border-color, #dadce0);
      display: flex;
      gap: 8px;
      background: white;
    }

    .input-area input {
      flex: 1;
      border: 1px solid var(--border-color, #dadce0);
      border-radius: 20px;     /* 둥근 입력 필드 */
      padding: 8px 16px;
      font-size: 13px;
      outline: none;
      transition: border-color 0.2s;
      font-family: inherit;
    }

    .input-area input:focus {
      border-color: var(--primary-color, #1a73e8);
    }

    .send-btn {
      width: 36px;
      height: 36px;
      border-radius: 50%;
      background: var(--primary-color, #1a73e8);
      color: white;
      border: none;
      cursor: pointer;
      font-size: 16px;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: background-color 0.2s, transform 0.1s;
      flex-shrink: 0;
    }

    .send-btn:hover { background: #1558b0; }
    .send-btn:active { transform: scale(0.92); }

    /* 로딩 인디케이터 (봇이 응답 중일 때) */
    .loading {
      display: flex;
      gap: 4px;
      padding: 10px 14px;
      background: #f0f4f9;
      border-radius: 12px;
      align-self: flex-start;
    }
    .loading span {
      width: 6px; height: 6px;
      background: #9aa0a6;
      border-radius: 50%;
      animation: bounce 1.2s infinite;
    }
    .loading span:nth-child(2) { animation-delay: 0.2s; }
    .loading span:nth-child(3) { animation-delay: 0.4s; }

    @keyframes bounce {
      0%, 80%, 100% { transform: scale(0.6); opacity: 0.5; }
      40% { transform: scale(1.0); opacity: 1; }
    }

    .product-link {
      color: var(--primary-color, #1a73e8);
      cursor: pointer;
      text-decoration: underline;
      font-size: 12px;
      margin-top: 4px;
      display: block;
    }
  `;

  static properties = {
    /** 메시지 목록. 각 항목: { role: 'user'|'bot', text: '...' } */
    messages: { type: Array },
    /** 현재 입력 중인 텍스트 */
    inputText: { type: String },
    /** API 응답 대기 중 여부 */
    isLoading: { type: Boolean }
  };

  constructor() {
    super();
    this.messages = [
      // 초기 환영 메시지
      {
        role: 'bot',
        text: '안녕하세요! 반도체 구매 AI 어시스턴트입니다.\n\n무엇이든 물어보세요! 예:\n• "MLCC 10uF 최저가 업체"\n• "STM32 납기 알려줘"\n• "저항 0805 재고 있어?"'
      }
    ];
    this.inputText = '';
    this.isLoading = false;
  }

  /**
   * 메시지 전송 처리
   *
   * async/await: 비동기 처리를 동기처럼 읽기 쉽게 작성
   * fetch(): 브라우저 내장 HTTP 클라이언트 (XMLHttpRequest의 현대적 대안)
   */
  async _sendMessage() {
    const text = this.inputText.trim();
    if (!text || this.isLoading) return;

    // 1. 사용자 메시지를 목록에 추가 (즉시 화면에 표시)
    // [...this.messages]: 새 배열 생성 (불변성 유지 → LitElement가 변경을 감지)
    this.messages = [...this.messages, { role: 'user', text }];
    this.inputText = '';    // 입력 필드 초기화
    this.isLoading = true;  // 로딩 인디케이터 표시

    // 2. 스크롤을 맨 아래로 이동 (가장 최근 메시지 보이게)
    this._scrollToBottom();

    try {
      // 3. 백엔드 챗봇 API 호출
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'  // 요청 본문이 JSON임을 선언
        },
        body: JSON.stringify({ message: text })  // JavaScript 객체를 JSON 문자열로 변환
      });

      // 4. JSON 응답 파싱 (서버가 반환한 ChatDto.Response)
      const data = await response.json();

      // 5. 봇 응답 메시지를 목록에 추가
      const botMessage = { role: 'bot', text: data.message };
      // 관련 물품 ID가 있으면 상세 페이지 링크 추가
      if (data.relatedProductId) {
        botMessage.productId = data.relatedProductId;
      }
      this.messages = [...this.messages, botMessage];

    } catch (error) {
      // API 호출 실패 시 오류 메시지 표시
      this.messages = [...this.messages, {
        role: 'bot',
        text: '죄송합니다. 서버와의 통신 중 오류가 발생했습니다.\n잠시 후 다시 시도해주세요.'
      }];
    } finally {
      // try/catch 결과와 무관하게 항상 실행: 로딩 상태 해제
      this.isLoading = false;
      this._scrollToBottom();
    }
  }

  /** Enter 키 입력 시 메시지 전송 */
  _onKeyDown(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();   // Enter의 기본 동작(줄바꿈) 차단
      this._sendMessage();
    }
  }

  /** 채팅 목록을 맨 아래로 스크롤 */
  _scrollToBottom() {
    // updateComplete: LitElement가 DOM을 업데이트 완료한 후 스크롤
    // (DOM 업데이트 전에 스크롤하면 최신 메시지가 아닌 이전 위치로 스크롤됨)
    this.updateComplete.then(() => {
      const container = this.shadowRoot.querySelector('.messages');
      if (container) container.scrollTop = container.scrollHeight;
    });
  }

  /** 물품 상세 페이지로 이동 이벤트 발생 */
  _goToProduct(productId) {
    this.dispatchEvent(new CustomEvent('navigate-product', {
      detail: { productId },
      bubbles: true,
      composed: true
    }));
  }

  render() {
    return html`
      <div class="header">
        <span>🤖 AI 챗봇</span>
      </div>

      <div class="messages">
        <!-- 메시지 목록 렌더링 -->
        ${this.messages.map(msg => html`
          <div class="message ${msg.role}">
            ${msg.text}
            <!-- 관련 물품이 있으면 상세보기 링크 표시 -->
            ${msg.productId ? html`
              <span class="product-link"
                    @click=${() => this._goToProduct(msg.productId)}>
                → 물품 상세 보기
              </span>
            ` : ''}
          </div>
        `)}

        <!-- 로딩 중일 때 점 세 개 애니메이션 표시 -->
        ${this.isLoading ? html`
          <div class="loading">
            <span></span><span></span><span></span>
          </div>
        ` : ''}
      </div>

      <div class="input-area">
        <input
          type="text"
          placeholder="메시지 입력..."
          .value=${this.inputText}
          @input=${e => this.inputText = e.target.value}
          @keydown=${this._onKeyDown}
        />
        <!-- @click: 클릭 이벤트 바인딩, ?disabled: 조건부 속성 바인딩 -->
        <button class="send-btn"
                @click=${this._sendMessage}
                ?disabled=${this.isLoading}>
          ▶
        </button>
      </div>
    `;
  }
}

customElements.define('chat-bot', ChatBot);