package com.purchase.controller;

import com.purchase.dto.DashboardStatsDto;
import com.purchase.service.DashboardService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 대시보드 REST API 컨트롤러
 *
 * 엔드포인트:
 *   GET /api/dashboard/stats → 대시보드 KPI 카드 + 배치 현황 + 검색 이력 전체 반환
 *
 * Polymer 대시보드 화면이 마운트될 때 이 API를 호출하여 통계 데이터를 가져옴
 */
@RestController
@RequestMapping("/api/dashboard")
@RequiredArgsConstructor
public class DashboardController {

    private final DashboardService dashboardService;

    @GetMapping("/stats")
    public ResponseEntity<DashboardStatsDto> getStats() {
        return ResponseEntity.ok(dashboardService.getStats());
    }
}