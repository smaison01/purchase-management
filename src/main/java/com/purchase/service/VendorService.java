package com.purchase.service;

import com.purchase.dto.VendorDto;
import com.purchase.entity.Vendor;
import com.purchase.repository.VendorRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * 판매업체 비즈니스 로직 서비스
 */
@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class VendorService {

    private final VendorRepository vendorRepository;

    /**
     * 업체 목록 검색 (⑤ 판매업체 관리 화면)
     * keyword가 null이면 전체 조회
     */
    public Page<VendorDto> searchVendors(String keyword, int page, int size) {
        Page<Vendor> vendors = vendorRepository.searchVendors(
                keyword, PageRequest.of(page, size));

        // 각 업체 Entity를 VendorDto로 변환하여 반환
        return vendors.map(VendorDto::from);
    }

    /**
     * 업체 상세 조회 (업체 목록에서 행 클릭 시 우측 패널에 표시)
     */
    public VendorDto getVendorDetail(Long id) {
        Vendor vendor = vendorRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("업체를 찾을 수 없습니다. id=" + id));
        return VendorDto.from(vendor);
    }
}