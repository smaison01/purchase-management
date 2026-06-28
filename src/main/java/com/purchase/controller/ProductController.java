package com.purchase.controller;

import com.purchase.dto.ProductDto;
import com.purchase.service.ProductService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * 물품 REST API 컨트롤러
 *
 * @RestController : @Controller + @ResponseBody 합성
 *   - @Controller: HTTP 요청을 처리하는 컨트롤러 빈 등록
 *   - @ResponseBody: 반환 값을 JSON으로 직렬화하여 HTTP 응답 본문에 담음
 *
 * @RequestMapping("/api/products"): 이 컨트롤러의 모든 엔드포인트 URL 앞에 /api/products를 붙임
 *
 * REST API 설계 원칙:
 *   GET    /api/products          → 목록 조회
 *   GET    /api/products/{id}     → 단건 상세 조회
 *   GET    /api/products/{id}/similar → 유사 물품 조회
 *   POST   /api/products          → 신규 등록 (미구현, 데이터 수집으로 대체)
 */
@RestController
@RequestMapping("/api/products")
@RequiredArgsConstructor
public class ProductController {

    private final ProductService productService;

    /**
     * 물품 목록 검색 API
     *
     * 브라우저 요청 예시:
     *   GET /api/products?keyword=MLCC&manufacturer=삼성전기&page=0&size=10
     *
     * @RequestParam(required=false): URL 파라미터가 없어도 오류 발생 안 함 (null로 처리)
     * @RequestParam(defaultValue="0"): 파라미터 미전송 시 기본값 사용
     *
     * ResponseEntity<Page<ProductDto>>:
     *   - ResponseEntity: HTTP 상태 코드 + 응답 본문을 함께 제어
     *   - Page<ProductDto>: 검색 결과 목록 + 페이지 정보 (totalElements, totalPages 등)
     */
    @GetMapping
    public ResponseEntity<Page<ProductDto>> searchProducts(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) String manufacturer,
            @RequestParam(required = false) String capacity,
            @RequestParam(required = false) String packageType,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {

        Page<ProductDto> result = productService.searchProducts(
                keyword, manufacturer, capacity, packageType, page, size);

        // HTTP 200 OK + 검색 결과 JSON 반환
        return ResponseEntity.ok(result);
    }

    /**
     * 물품 상세 조회 API
     *
     * 브라우저 요청 예시:
     *   GET /api/products/1
     *
     * @PathVariable: URL 경로의 {id} 부분을 Long 타입으로 바인딩
     */
    @GetMapping("/{id}")
    public ResponseEntity<ProductDto> getProduct(@PathVariable Long id) {
        return ResponseEntity.ok(productService.getProductDetail(id));
    }

    /**
     * 유사 물품 추천 API (물품 상세 화면의 "AI 유사물품 추천" 섹션)
     *
     * 브라우저 요청 예시:
     *   GET /api/products/1/similar
     */
    @GetMapping("/{id}/similar")
    public ResponseEntity<List<ProductDto>> getSimilarProducts(@PathVariable Long id) {
        return ResponseEntity.ok(productService.getSimilarProducts(id));
    }
}