package com.purchase.repository;

import com.purchase.entity.Vendor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

/**
 * 판매업체 데이터 접근 레이어
 */
@Repository
public interface VendorRepository extends JpaRepository<Vendor, Long> {

    /**
     * 업체명으로 검색 (업체 관리 화면 검색 기능)
     * Pageable로 페이지네이션 처리
     */
    @Query("SELECT v FROM Vendor v WHERE " +
           "(:keyword IS NULL OR " +
           " LOWER(v.companyName) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
           " LOWER(v.location) LIKE LOWER(CONCAT('%', :keyword, '%')))")
    Page<Vendor> searchVendors(@Param("keyword") String keyword, Pageable pageable);

    /** 전체 업체 수 (대시보드 통계용) */
    long count();
}