package com.purchase.repository;

import com.purchase.entity.ProductVendorPrice;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

/**
 * 물품-업체 가격 데이터 접근 레이어
 */
@Repository
public interface ProductVendorPriceRepository extends JpaRepository<ProductVendorPrice, Long> {

    /**
     * 특정 물품의 모든 업체 가격 조회 (가격 오름차순)
     *
     * 물품 상세 화면의 "판매업체 가격 비교" 테이블 데이터
     * ORDER BY p.unitPrice ASC → 최저가 업체가 맨 위에 표시
     */
    @Query("SELECT p FROM ProductVendorPrice p " +
           "JOIN FETCH p.vendor " +        // 업체 정보를 한 번의 쿼리로 함께 로딩 (N+1 문제 방지)
           "WHERE p.product.id = :productId " +
           "ORDER BY p.unitPrice ASC")
    List<ProductVendorPrice> findByProductIdOrderByUnitPrice(@Param("productId") Long productId);

    /**
     * 오늘 수집된 가격 정보 건수 (대시보드 통계용)
     * LocalDateTime.now().toLocalDate()의 시작~끝 범위로 오늘 데이터만 조회
     */
    @Query("SELECT COUNT(p) FROM ProductVendorPrice p " +
           "WHERE p.updatedAt >= CURRENT_DATE")
    long countTodayCollected();

    /**
     * 챗봇용: 특정 키워드를 포함하는 물품 중 최저가 정보 조회
     * 챗봇이 "MLCC 10uF 최저가 알려줘"라고 물으면 이 쿼리로 답변 데이터를 찾음
     */
    @Query("SELECT p FROM ProductVendorPrice p " +
           "JOIN FETCH p.product pr " +
           "JOIN FETCH p.vendor v " +
           "WHERE LOWER(pr.productName) LIKE LOWER(CONCAT('%', :keyword, '%')) " +
           "OR LOWER(pr.capacity) LIKE LOWER(CONCAT('%', :keyword, '%')) " +
           "ORDER BY p.unitPrice ASC")
    List<ProductVendorPrice> findCheapestByKeyword(@Param("keyword") String keyword);
}