package com.purchase.dto;

import lombok.*;

/**
 * AI 챗봇 요청/응답 DTO
 *
 * 챗봇 동작 흐름:
 *   브라우저 → POST /api/chat {message: "MLCC 10uF 최저가?"} → ChatbotService → DB 검색 → ChatResponseDto → 브라우저
 */
public class ChatDto {

    /**
     * 챗봇 요청 DTO (사용자가 챗봇에 입력한 메시지)
     */
    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    public static class Request {
        /** 사용자 입력 메시지 (예: "MLCC 10uF 중 가장 저렴한 업체 알려줘") */
        private String message;
    }

    /**
     * 챗봇 응답 DTO (AI가 반환하는 답변)
     */
    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class Response {
        /** AI 답변 텍스트 */
        private String message;

        /**
         * 응답 유형
         * - TEXT    : 일반 텍스트 답변
         * - PRODUCT : 물품 검색 결과 포함 답변
         * - VENDOR  : 업체 정보 포함 답변
         * - ERROR   : 오류/이해 불가 답변
         */
        private String type;

        /** 관련 물품 ID (Polymer 화면에서 상세 페이지로 이동 시 사용) */
        private Long relatedProductId;
    }
}