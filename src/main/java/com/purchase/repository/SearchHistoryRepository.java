package com.purchase.repository;

import com.purchase.entity.SearchHistory;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

/**
 * 검색 이력 데이터 접근 레이어
 */
@Repository
public interface SearchHistoryRepository extends JpaRepository<SearchHistory, Long> {

    /**
     * 최근 검색 이력 5건 조회 (대시보드 "최근 검색 이력" 섹션)
     * ORDER BY searchedAt DESC: 최신 검색어가 맨 위
     * LIMIT 5: 최근 5건만 가져옴
     */
    @Query("SELECT s FROM SearchHistory s ORDER BY s.searchedAt DESC LIMIT 5")
    List<SearchHistory> findTop5ByOrderBySearchedAtDesc();
}