package com.purchase.repository;

import com.purchase.entity.Product;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

/**
 * 물품 데이터 접근 레이어 (Repository)
 *
 * JpaRepository<Product, Long>를 상속하면 기본 CRUD 메서드가 자동 생성됨:
 *   - save(product)       → INSERT / UPDATE
 *   - findById(id)        → SELECT WHERE id=?
 *   - findAll()           → SELECT ALL
 *   - delete(product)     → DELETE
 *   - count()             → SELECT COUNT(*)
 *
 * @Repository: 데이터 접근 레이어임을 선언, Spring이 자동으로 빈(Bean) 등록
 *
 * Spring Data JPA의 메서드 이름 규칙:
 *   findBy + 필드명 + 조건 → 자동으로 SQL 생성
 *   예: findByManufacturer("삼성전기") → SELECT * FROM PRODUCT WHERE MANUFACTURER='삼성전기'
 */
@Repository
public interface ProductRepository extends JpaRepository<Product, Long> {

    /**
     * 다중 조건 검색 (AI 검색 화면 핵심 쿼리)
     *
     * @Query: 복잡한 검색 조건은 JPQL(Java Persistence Query Language)로 직접 작성
     * JPQL은 SQL과 유사하지만 테이블명 대신 엔티티명, 컬럼명 대신 필드명을 사용
     *
     * :keyword가 null이면 해당 조건 무시 (동적 검색 구현)
     * LOWER(): 대소문자 구분 없이 검색
     * LIKE '%:keyword%': 키워드를 포함하는 데이터 검색
     *
     * Pageable: 페이지네이션 처리 (한 번에 가져올 데이터 수, 현재 페이지 번호)
     * Page<Product>: 검색 결과 + 전체 건수 + 페이지 정보를 함께 반환
     */
    @Query("SELECT p FROM Product p WHERE " +
           "(:keyword IS NULL OR " +
           " LOWER(p.productName) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
           " LOWER(p.manufacturer) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
           " LOWER(p.partNumber) LIKE LOWER(CONCAT('%', :keyword, '%'))) AND " +
           "(:manufacturer IS NULL OR p.manufacturer = :manufacturer) AND " +
           "(:capacity IS NULL OR p.capacity = :capacity) AND " +
           "(:packageType IS NULL OR p.packageType = :packageType)")
    Page<Product> searchProducts(
            @Param("keyword") String keyword,
            @Param("manufacturer") String manufacturer,
            @Param("capacity") String capacity,
            @Param("packageType") String packageType,
            Pageable pageable
    );

    /**
     * 유사 물품 검색 (AI 추천 기능용)
     *
     * 동일 물품명 + 유사 스펙의 다른 제조사 제품을 찾아서 추천
     * :id 를 제외: 현재 보고 있는 물품 자신은 추천 목록에서 제외
     */
    @Query("SELECT p FROM Product p WHERE " +
           "p.productName = :productName AND p.id != :id " +
           "ORDER BY p.manufacturer")
    List<Product> findSimilarProducts(@Param("productName") String productName,
                                       @Param("id") Long id);

    /** 제조사별 물품 목록 조회 */
    List<Product> findByManufacturerOrderByProductName(String manufacturer);

    /** 전체 물품 수 조회 (대시보드 통계용) */
    long count();
}