package com.purchase.repository;

import com.purchase.entity.CollectionLog;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

/**
 * 수집 이력 로그 데이터 접근 레이어
 */
@Repository
public interface CollectionLogRepository extends JpaRepository<CollectionLog, Long> {

    /**
     * 수집 이력 전체 조회 (최신순, 페이지네이션)
     * JOIN FETCH: 수집 소스 정보를 한 번의 쿼리로 함께 로딩
     */
    @Query("SELECT l FROM CollectionLog l JOIN FETCH l.source ORDER BY l.collectedAt DESC")
    Page<CollectionLog> findAllWithSource(Pageable pageable);

    /**
     * 오류 건수 조회 (대시보드 통계 - "오류건수" 카드)
     * 오늘 수집된 로그 중 ERROR 또는 WARNING 결과 수 반환
     */
    @Query("SELECT COUNT(l) FROM CollectionLog l " +
           "WHERE l.result IN ('WARNING', 'ERROR') AND l.collectedAt >= CURRENT_DATE")
    long countTodayErrors();
}