package com.purchase.dto;

import com.purchase.entity.Product;
import com.purchase.entity.ProductVendorPrice;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

/**
 * 물품 데이터 전송 객체 (DTO: Data Transfer Object)
 *
 * DTO를 사용하는 이유:
 *   - Entity를 직접 API 응답으로 보내면 순환 참조(무한 루프) 발생 위험
 *     예: Product → ProductVendorPrice → Product → ... (무한 반복)
 *   - 불필요한 데이터(Lazy 관계 등)를 제외하고 필요한 것만 전송
 *   - API 응답 구조를 Entity 구조와 독립적으로 설계 가능
 *
 * 흐름: Entity (DB) → DTO → JSON → 브라우저(Polymer)
 */
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ProductDto {

    private Long id;
    private String partNumber;
    private String productName;
    private String manufacturer;
    private String packageType;
    private String capacity;
    private String voltage;
    private String temperatureChar;
    private String tolerance;
    private String esr;
    private String description;
    private LocalDateTime createdAt;

    /** 가장 저렴한 단가 (검색 결과 목록에서 대표 단가 표시용) */
    private BigDecimal minUnitPrice;

    /** 최저가 업체명 */
    private String cheapestVendorName;

    /** 판매업체별 가격/납기/재고 목록 (물품 상세 화면용) */
    private List<PriceInfo> vendorPrices;

    /**
     * Entity → DTO 변환 메서드 (정적 팩토리 메서드 패턴)
     *
     * 서비스 레이어에서 Entity를 조회한 후 이 메서드로 DTO로 변환
     * Stream API: Java 8+의 함수형 프로그래밍 방식으로 컬렉션 처리
     */
    public static ProductDto from(Product product) {
        // 판매 업체 가격 목록을 PriceInfo DTO 목록으로 변환
        List<PriceInfo> priceInfos = product.getVendorPrices().stream()
                .map(PriceInfo::from)               // 각 가격 정보를 PriceInfo로 변환
                .sorted((a, b) -> a.getUnitPrice()  // 단가 오름차순 정렬
                        .compareTo(b.getUnitPrice()))
                .collect(Collectors.toList());       // 결과를 List로 수집

        // 최저가 정보 추출 (목록 첫 번째 = 최저가)
        BigDecimal minPrice = priceInfos.isEmpty() ? null : priceInfos.get(0).getUnitPrice();
        String cheapestVendor = priceInfos.isEmpty() ? null : priceInfos.get(0).getVendorName();

        return ProductDto.builder()
                .id(product.getId())
                .partNumber(product.getPartNumber())
                .productName(product.getProductName())
                .manufacturer(product.getManufacturer())
                .packageType(product.getPackageType())
                .capacity(product.getCapacity())
                .voltage(product.getVoltage())
                .temperatureChar(product.getTemperatureChar())
                .tolerance(product.getTolerance())
                .esr(product.getEsr())
                .description(product.getDescription())
                .createdAt(product.getCreatedAt())
                .minUnitPrice(minPrice)
                .cheapestVendorName(cheapestVendor)
                .vendorPrices(priceInfos)
                .build();
    }

    /**
     * 판매업체 가격 정보 내부 DTO
     *
     * 물품 상세 화면의 "판매업체 가격 비교" 테이블 한 행에 해당
     */
    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class PriceInfo {
        private Long id;
        private Long vendorId;
        private String vendorName;   // 업체명
        private String location;     // 소재지
        private BigDecimal unitPrice; // 단가 (₩)
        private Integer leadTimeDays; // 납기 (일)
        private Long stockQuantity;   // 재고 (개)

        /** ProductVendorPrice Entity → PriceInfo DTO 변환 */
        public static PriceInfo from(ProductVendorPrice pvp) {
            return PriceInfo.builder()
                    .id(pvp.getId())
                    .vendorId(pvp.getVendor().getId())
                    .vendorName(pvp.getVendor().getCompanyName())
                    .location(pvp.getVendor().getLocation())
                    .unitPrice(pvp.getUnitPrice())
                    .leadTimeDays(pvp.getLeadTimeDays())
                    .stockQuantity(pvp.getStockQuantity())
                    .build();
        }
    }
}