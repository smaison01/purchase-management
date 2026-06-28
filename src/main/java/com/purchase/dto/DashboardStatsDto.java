package com.purchase.dto;

import lombok.*;
import java.util.List;

/**
 * 대시보드 통계 데이터 전송 객체
 *
 * 와이어프레임의 ① 메인 대시보드에서 보여주는 KPI 카드들:
 *   - 총 물품수 (1,234,567)
 *   - 등록업체수 (8,921)
 *   - 오늘 수집 (45,231건)
 *   - 오류건수 (12건)
 * + 배치 수집 현황 + 최근 검색 이력
 */
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class DashboardStatsDto {

    /** 총 물품 수 */
    private long totalProducts;

    /** 등록된 판매업체 수 */
    private long totalVendors;

    /** 오늘 수집된 가격 정보 건수 */
    private long todayCollected;

    /** 오늘 오류/경고 건수 */
    private long errorCount;

    /** 최근 검색 이력 목록 (최대 5건) */
    private List<SearchItem> recentSearches;

    /** 수집 소스별 상태 목록 */
    private List<BatchStatus> batchStatuses;

    /**
     * 최근 검색 이력 항목
     */
    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class SearchItem {
        private String keyword;
        private String timeAgo;  // "2분 전", "15분 전" 등 사람이 읽기 좋은 형태
    }

    /**
     * 배치 스케줄 현황 항목
     * 와이어프레임의 "배치 스케줄" 패널에 표시
     */
    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class BatchStatus {
        private String sourceName;   // 수집 소스명
        private String schedule;     // 스케줄
        private String status;       // OK / WARNING / ERROR / RUNNING
        private String lastRun;      // "06:00완료", "진행중..." 등
    }
}