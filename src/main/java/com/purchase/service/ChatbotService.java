package com.purchase.service;

import com.purchase.dto.ChatDto;
import com.purchase.entity.ProductVendorPrice;
import com.purchase.repository.ProductVendorPriceRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/**
 * AI 챗봇 서비스
 *
 * 실제 AI API(OpenAI GPT, Claude 등)를 연동할 경우:
 *   1. 사용자 메시지를 AI API에 전송
 *   2. AI가 의도(Intent) 파악: "최저가 검색", "납기 조회", "업체 정보" 등
 *   3. AI가 필요한 DB 쿼리 파라미터 추출 (Function Calling)
 *   4. DB 조회 후 결과를 AI에게 전달 (RAG: Retrieval-Augmented Generation)
 *   5. AI가 자연어 답변 생성
 *
 * 현재 구현: 키워드 기반 규칙 엔진으로 AI 챗봇 시뮬레이션
 *   - "최저가", "싼", "저렴" → 최저가 검색
 *   - "납기", "언제" → 납기 정보 조회
 *   - "재고", "수량" → 재고 정보 조회
 *   - 그 외 → 일반 안내 메시지
 */
@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class ChatbotService {

    private final ProductVendorPriceRepository priceRepository;

    /**
     * 사용자 메시지를 분석하고 적절한 답변을 반환
     *
     * @param message 사용자 입력 메시지
     * @return 챗봇 응답 DTO
     */
    public ChatDto.Response processMessage(String message) {
        if (message == null || message.trim().isEmpty()) {
            return buildResponse("메시지를 입력해주세요.", "TEXT", null);
        }

        String lowerMsg = message.toLowerCase();

        // ── 최저가 문의 감지 ──
        // "최저가", "싸", "저렴", "싼"이 포함된 경우
        if (containsAny(lowerMsg, "최저가", "싸", "저렴", "싼", "가격")) {
            return handleCheapestQuery(message);
        }

        // ── 납기 문의 감지 ──
        if (containsAny(lowerMsg, "납기", "언제", "배송", "리드타임")) {
            return handleLeadTimeQuery(message);
        }

        // ── 재고 문의 감지 ──
        if (containsAny(lowerMsg, "재고", "수량", "남은", "있어")) {
            return handleStockQuery(message);
        }

        // ── 인사 감지 ──
        if (containsAny(lowerMsg, "안녕", "하이", "hello", "hi")) {
            return buildResponse(
                "안녕하세요! 반도체 구매 AI 어시스턴트입니다. 😊\n" +
                "다음과 같은 질문을 할 수 있습니다:\n" +
                "• 'MLCC 10uF 최저가 업체 알려줘'\n" +
                "• '삼성전기 저항 0805 납기 얼마야?'\n" +
                "• 'TDK 인덕터 1uH 재고 있어?'",
                "TEXT", null);
        }

        // ── 기본 안내 메시지 ──
        return buildResponse(
            "죄송합니다. 질문을 이해하지 못했습니다.\n" +
            "예시: 'MLCC 10uF 최저가 알려줘', '저항 0805 납기 조회해줘'\n" +
            "더 구체적인 물품명과 스펙을 입력하면 정확한 정보를 안내해드립니다.",
            "TEXT", null);
    }

    /**
     * 최저가 검색 처리
     *
     * 메시지에서 물품 키워드를 추출하여 DB에서 최저가 정보를 조회
     * 예: "MLCC 10uF 최저가" → keyword="MLCC 10uF"로 검색
     */
    private ChatDto.Response handleCheapestQuery(String message) {
        // 불필요한 단어 제거하여 검색 키워드 추출
        String keyword = message
                .replaceAll("(?i)(최저가|가장 싼|저렴한|싼|가격|알려줘|알려주세요|업체|중)", "")
                .trim();

        if (keyword.isEmpty()) {
            return buildResponse("어떤 물품의 최저가를 찾아드릴까요?\n예: 'MLCC 10uF 최저가'", "TEXT", null);
        }

        // DB에서 키워드로 최저가 데이터 검색
        List<ProductVendorPrice> results = priceRepository.findCheapestByKeyword(keyword);

        if (results.isEmpty()) {
            return buildResponse(
                "'" + keyword + "' 에 해당하는 물품을 찾지 못했습니다.\n" +
                "검색어를 다르게 입력해보세요. (예: 제조사명, 부품 종류, 스펙 값)",
                "TEXT", null);
        }

        // 최저가 결과 (첫 번째 = 가장 저렴한 업체)
        ProductVendorPrice cheapest = results.get(0);
        StringBuilder sb = new StringBuilder();
        sb.append("🔍 '").append(keyword).append("' 검색 결과:\n\n");
        sb.append("💰 최저가: ").append(cheapest.getVendor().getCompanyName()).append("\n");
        sb.append("   단가: ₩").append(cheapest.getUnitPrice()).append("\n");
        sb.append("   납기: ").append(cheapest.getLeadTimeDays()).append("일\n");
        sb.append("   재고: ").append(String.format("%,d", cheapest.getStockQuantity())).append("개\n");

        // 비교 업체 추가 (최대 2개)
        if (results.size() > 1) {
            sb.append("\n📋 다른 업체 비교:\n");
            results.stream().skip(1).limit(2).forEach(pvp -> {
                sb.append("   • ").append(pvp.getVendor().getCompanyName())
                  .append(": ₩").append(pvp.getUnitPrice())
                  .append(" (납기 ").append(pvp.getLeadTimeDays()).append("일)\n");
            });
        }

        return buildResponse(sb.toString(), "PRODUCT", cheapest.getProduct().getId());
    }

    /**
     * 납기 정보 검색 처리
     */
    private ChatDto.Response handleLeadTimeQuery(String message) {
        String keyword = message
                .replaceAll("(?i)(납기|언제|배송|리드타임|얼마야|알려줘|조회)", "")
                .trim();

        List<ProductVendorPrice> results = priceRepository.findCheapestByKeyword(keyword);
        if (results.isEmpty()) {
            return buildResponse("'" + keyword + "' 납기 정보를 찾을 수 없습니다.", "TEXT", null);
        }

        StringBuilder sb = new StringBuilder();
        sb.append("📦 '").append(keyword).append("' 납기 정보:\n\n");
        results.stream().limit(3).forEach(pvp -> {
            sb.append("• ").append(pvp.getVendor().getCompanyName())
              .append(": ").append(pvp.getLeadTimeDays()).append("일\n");
        });

        return buildResponse(sb.toString(), "PRODUCT", results.get(0).getProduct().getId());
    }

    /**
     * 재고 정보 검색 처리
     */
    private ChatDto.Response handleStockQuery(String message) {
        String keyword = message
                .replaceAll("(?i)(재고|수량|남은|있어|있나요|확인)", "")
                .trim();

        List<ProductVendorPrice> results = priceRepository.findCheapestByKeyword(keyword);
        if (results.isEmpty()) {
            return buildResponse("'" + keyword + "' 재고 정보를 찾을 수 없습니다.", "TEXT", null);
        }

        StringBuilder sb = new StringBuilder();
        sb.append("📊 '").append(keyword).append("' 재고 현황:\n\n");
        results.stream().limit(3).forEach(pvp -> {
            sb.append("• ").append(pvp.getVendor().getCompanyName())
              .append(": ").append(String.format("%,d", pvp.getStockQuantity())).append("개\n");
        });

        return buildResponse(sb.toString(), "PRODUCT", results.get(0).getProduct().getId());
    }

    /** ChatDto.Response 빌더 헬퍼 */
    private ChatDto.Response buildResponse(String message, String type, Long productId) {
        return ChatDto.Response.builder()
                .message(message)
                .type(type)
                .relatedProductId(productId)
                .build();
    }

    /** 문자열에 특정 키워드 중 하나 이상이 포함되는지 확인 */
    private boolean containsAny(String text, String... keywords) {
        for (String keyword : keywords) {
            if (text.contains(keyword)) return true;
        }
        return false;
    }
}