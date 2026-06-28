package com.purchase.controller;

import com.purchase.dto.VendorDto;
import com.purchase.service.VendorService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

/**
 * 판매업체 REST API 컨트롤러
 *
 * 엔드포인트:
 *   GET /api/vendors?keyword=&page=0&size=10  → 업체 목록 검색
 *   GET /api/vendors/{id}                     → 업체 상세 조회
 */
@RestController
@RequestMapping("/api/vendors")
@RequiredArgsConstructor
public class VendorController {

    private final VendorService vendorService;

    /** 업체 목록 검색 (⑤ 판매업체 관리 화면의 업체 목록 테이블) */
    @GetMapping
    public ResponseEntity<Page<VendorDto>> searchVendors(
            @RequestParam(required = false) String keyword,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        return ResponseEntity.ok(vendorService.searchVendors(keyword, page, size));
    }

    /** 업체 상세 조회 (업체 목록 행 클릭 시 우측 상세 패널에 표시) */
    @GetMapping("/{id}")
    public ResponseEntity<VendorDto> getVendor(@PathVariable Long id) {
        return ResponseEntity.ok(vendorService.getVendorDetail(id));
    }
}