package com.purchase.controller;

import com.purchase.dto.ChatDto;
import com.purchase.service.ChatbotService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

/**
 * AI 챗봇 REST API 컨트롤러
 *
 * 엔드포인트:
 *   POST /api/chat { "message": "MLCC 10uF 최저가 알려줘" }
 *
 * Polymer 챗봇 패널에서 사용자가 메시지를 입력하고 [전송] 버튼을 누르면
 * 이 API로 POST 요청을 보내고 AI 응답을 받아 화면에 표시
 */
@RestController
@RequestMapping("/api/chat")
@RequiredArgsConstructor
public class ChatController {

    private final ChatbotService chatbotService;

    /**
     * 챗봇 메시지 처리
     *
     * @RequestBody: HTTP 요청 본문의 JSON을 ChatDto.Request 객체로 자동 변환
     * Content-Type: application/json 필수
     *
     * 요청 예시:
     *   POST /api/chat
     *   { "message": "MLCC 10uF 0805 최저가 업체 알려줘" }
     *
     * 응답 예시:
     *   { "message": "💰 최저가: (주)OO전자부품\n단가: ₩45\n납기: 3일",
     *     "type": "PRODUCT", "relatedProductId": 1 }
     */
    @PostMapping
    public ResponseEntity<ChatDto.Response> chat(@RequestBody ChatDto.Request request) {
        ChatDto.Response response = chatbotService.processMessage(request.getMessage());
        return ResponseEntity.ok(response);
    }
}