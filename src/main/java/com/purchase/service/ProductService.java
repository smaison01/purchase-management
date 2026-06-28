package com.purchase.service;

import com.purchase.dto.ProductDto;
import com.purchase.entity.Product;
import com.purchase.entity.SearchHistory;
import com.purchase.repository.ProductRepository;
import com.purchase.repository.ProductVendorPriceRepository;
import com.purchase.repository.SearchHistoryRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

/**
 * 물품 비즈니스 로직 서비스
 *
 * @Service    : 비즈니스 로직을 담당하는 Spring 빈(Bean) 선언
 * @Transactional: DB 작업 중 오류 발생 시 전체 롤백 보장
 *               readOnly=true: 조회 전용 트랜잭션 (성능 최적화, 실수로 데이터 수정 방지)
 *
 * 레이어 구조:
 *   Controller (HTTP 처리) → Service (비즈니스 로직) → Repository (DB 접근)
 *   - Controller는 요청/응답만 담당
 *   - Service는 실제 업무 로직 처리
 *   - Repository는 DB SQL 실행
 *
 * @RequiredArgsConstructor: final 필드를 인수로 받는 생성자를 자동 생성
 *   → Spring이 생성자를 통해 의존성을 자동 주입(DI: Dependency Injection)
 */
@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class ProductService {

    private final ProductRepository productRepository;
    private final ProductVendorPriceRepository priceRepository;
    private final SearchHistoryRepository searchHistoryRepository;

    /**
     * 물품 목록 검색 (AI 검색 화면)
     *
     * 동작 흐름:
     *   1. Pageable 객체 생성 (페이지 번호, 페이지 크기)
     *   2. Repository에 검색 조건 전달
     *   3. DB에서 페이지 단위로 데이터 조회
     *   4. Entity → DTO 변환 후 반환
     *   5. 검색 키워드 이력 저장 (비동기 처리 아님, 동기 저장)
     *
     * @param keyword       검색 키워드 (물품명, 제조사, 부품번호에서 검색)
     * @param manufacturer  제조사 필터
     * @param capacity      정전용량 필터
     * @param packageType   패키지 타입 필터
     * @param page          페이지 번호 (0부터 시작)
     * @param size          페이지당 항목 수
     * @return 검색 결과 (물품 목록 + 총 건수 + 페이지 정보)
     */
    @Transactional
    public Page<ProductDto> searchProducts(String keyword, String manufacturer,
                                           String capacity, String packageType,
                                           int page, int size) {
        // Pageable: 페이지네이션 설정 객체 (page=0이면 첫 번째 페이지)
        Pageable pageable = PageRequest.of(page, size);

        // DB에서 조건에 맞는 물품 조회 (SQL은 Repository의 @Query에 정의됨)
        Page<Product> products = productRepository.searchProducts(
                keyword, manufacturer, capacity, packageType, pageable);

        // 검색 키워드가 있을 때만 이력 저장 (빈 문자열, null 제외)
        if (keyword != null && !keyword.trim().isEmpty()) {
            SearchHistory history = SearchHistory.builder()
                    .keyword(keyword.trim())
                    .build();
            searchHistoryRepository.save(history);
        }

        // Page<Product> → Page<ProductDto> 변환
        // map(): 각 Product 엔티티를 ProductDto.from()으로 변환
        return products.map(ProductDto::from);
    }

    /**
     * 물품 상세 조회 (물품 상세 화면)
     *
     * findById()가 Optional<Product>를 반환하므로 orElseThrow()로 없을 경우 예외 발생
     */
    public ProductDto getProductDetail(Long id) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("물품을 찾을 수 없습니다. id=" + id));
        return ProductDto.from(product);
    }

    /**
     * 유사 물품 추천 (물품 상세 화면의 "AI 유사물품 추천" 섹션)
     *
     * 현재 물품과 동일한 물품명(MLCC, 저항 등)을 가진 타 제조사 제품을 최대 5개 추천
     * 실제 서비스에서는 AI 임베딩 벡터 유사도 검색을 사용하지만,
     * 여기서는 동일 물품명+다른 제조사 방식으로 단순 구현
     */
    public List<ProductDto> getSimilarProducts(Long id) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("물품을 찾을 수 없습니다."));

        // 동일 물품명의 타 제조사 제품 검색
        List<Product> similar = productRepository.findSimilarProducts(
                product.getProductName(), id);

        // 최대 5개만 추천
        return similar.stream()
                .limit(5)
                .map(ProductDto::from)
                .collect(Collectors.toList());
    }
}