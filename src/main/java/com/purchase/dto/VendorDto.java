package com.purchase.dto;

import com.purchase.entity.Vendor;
import lombok.*;

import java.time.LocalDate;

/**
 * 판매업체 데이터 전송 객체
 */
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class VendorDto {

    private Long id;
    private String companyName;
    private String representative;
    private String location;
    private String phone;
    private String businessNo;
    private LocalDate establishedDate;
    private String productCategories;

    /** 이 업체가 취급하는 물품 종류 수 */
    private int productCount;

    /** Entity → DTO 변환 */
    public static VendorDto from(Vendor vendor) {
        return VendorDto.builder()
                .id(vendor.getId())
                .companyName(vendor.getCompanyName())
                .representative(vendor.getRepresentative())
                .location(vendor.getLocation())
                .phone(vendor.getPhone())
                .businessNo(vendor.getBusinessNo())
                .establishedDate(vendor.getEstablishedDate())
                .productCategories(vendor.getProductCategories())
                .productCount(vendor.getProductPrices().size())
                .build();
    }
}