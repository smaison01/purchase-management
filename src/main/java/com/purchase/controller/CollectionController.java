package com.purchase.controller;

import com.purchase.dto.CollectionDto;
import com.purchase.service.CollectionService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * 데이터 수집 관리 REST API 컨트롤러
 *
 * 엔드포인트:
 *   GET  /api/collection/sources         → 수집 소스 목록
 *   POST /api/collection/sources/{id}/run → 수동 수집 실행
 *   GET  /api/collection/logs            → 수집 이력 목록
 */
@RestController
@RequestMapping("/api/collection")
@RequiredArgsConstructor
public class CollectionController {

    private final CollectionService collectionService;

    /** 수집 소스 목록 조회 (④ 화면 상단 "수집 소스 현황" 테이블) */
    @GetMapping("/sources")
    public ResponseEntity<List<CollectionDto.SourceDto>> getSources() {
        return ResponseEntity.ok(collectionService.getAllSources());
    }

    /**
     * 수동 수집 실행 (④ 화면 [수동 수집 실행] 버튼 또는 [설정] 버튼)
     *
     * POST 요청: 서버 상태를 변경하는 작업이므로 POST 사용 (GET은 조회 전용)
     * HTTP 200 + 실행 결과 로그 반환
     */
    @PostMapping("/sources/{id}/run")
    public ResponseEntity<CollectionDto.LogDto> runCollection(@PathVariable Long id) {
        return ResponseEntity.ok(collectionService.runCollection(id));
    }

    /**
     * 수집 이력 로그 조회 (④ 화면 하단 "수집 이력 로그" 테이블)
     * 최신순, 페이지네이션 적용
     */
    @GetMapping("/logs")
    public ResponseEntity<Page<CollectionDto.LogDto>> getLogs(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        return ResponseEntity.ok(collectionService.getLogs(page, size));
    }
}