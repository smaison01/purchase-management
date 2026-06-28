package com.purchase.service;

import com.purchase.dto.DashboardStatsDto;
import com.purchase.entity.CollectionSource;
import com.purchase.entity.SearchHistory;
import com.purchase.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.stream.Collectors;

/**
 * 대시보드 통계 서비스
 *
 * 여러 Repository에서 데이터를 모아 대시보드 통계 DTO를 조립(Aggregation)
 */
@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class DashboardService {

    private final ProductRepository productRepository;
    private final VendorRepository vendorRepository;
    private final ProductVendorPriceRepository priceRepository;
    private final CollectionLogRepository collectionLogRepository;
    private final CollectionSourceRepository collectionSourceRepository;
    private final SearchHistoryRepository searchHistoryRepository;

    /**
     * 대시보드 통계 데이터 조합
     *
     * 각 Repository에서 별도로 COUNT 쿼리를 실행하여 KPI 카드 데이터를 생성
     * 실제 대용량 서비스에서는 Redis 캐시에 통계를 저장하고 주기적으로 업데이트
     */
    public DashboardStatsDto getStats() {
        // ── KPI 카드 데이터 ──
        long totalProducts = productRepository.count();          // 총 물품 수
        long totalVendors = vendorRepository.count();            // 총 업체 수
        long todayCollected = priceRepository.countTodayCollected(); // 오늘 수집건수
        long errorCount = collectionLogRepository.countTodayErrors(); // 오늘 오류건수

        // ── 최근 검색 이력 (최근 5건) ──
        List<SearchHistory> histories = searchHistoryRepository.findTop5ByOrderBySearchedAtDesc();
        List<DashboardStatsDto.SearchItem> recentSearches = histories.stream()
                .map(h -> DashboardStatsDto.SearchItem.builder()
                        .keyword(h.getKeyword())
                        .timeAgo(formatTimeAgo(h.getSearchedAt()))  // "2분 전" 형태로 변환
                        .build())
                .collect(Collectors.toList());

        // ── 배치 스케줄 현황 ──
        List<CollectionSource> sources = collectionSourceRepository.findAll();
        List<DashboardStatsDto.BatchStatus> batchStatuses = sources.stream()
                .map(s -> DashboardStatsDto.BatchStatus.builder()
                        .sourceName(s.getSourceName())
                        .schedule(s.getSchedule())
                        .status(s.getStatus() != null ? s.getStatus().name() : "")
                        .lastRun(formatLastRun(s))
                        .build())
                .collect(Collectors.toList());

        return DashboardStatsDto.builder()
                .totalProducts(totalProducts)
                .totalVendors(totalVendors)
                .todayCollected(todayCollected)
                .errorCount(errorCount)
                .recentSearches(recentSearches)
                .batchStatuses(batchStatuses)
                .build();
    }

    /**
     * 검색 시각을 "N분 전", "N시간 전" 형태로 변환
     *
     * ChronoUnit: Java Time API에서 시간 단위를 표현하는 열거형
     * between(): 두 날짜/시간의 차이를 계산
     */
    private String formatTimeAgo(LocalDateTime dateTime) {
        if (dateTime == null) return "";
        long minutes = ChronoUnit.MINUTES.between(dateTime, LocalDateTime.now());
        if (minutes < 1) return "방금 전";
        if (minutes < 60) return minutes + "분 전";
        long hours = ChronoUnit.HOURS.between(dateTime, LocalDateTime.now());
        if (hours < 24) return hours + "시간 전";
        long days = ChronoUnit.DAYS.between(dateTime, LocalDateTime.now());
        return days + "일 전";
    }

    /**
     * 마지막 수집 결과를 한 줄 요약 문자열로 변환
     * 와이어프레임의 "✅ API수집 06:00완료" 형태
     */
    private String formatLastRun(CollectionSource source) {
        if (source.getLastCollectedAt() == null) return "미실행";
        if (source.getStatus() == CollectionSource.CollectionStatus.RUNNING) return "진행중...";
        String time = source.getLastCollectedAt()
                .toLocalTime().toString().substring(0, 5);  // "HH:mm" 형태
        return time + "완료";
    }
}