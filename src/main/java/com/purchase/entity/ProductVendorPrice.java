package com.purchase.entity;

import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 물품-업체 가격 정보 엔티티 (연결 테이블)
 *
 * Product(물품) ↔ Vendor(업체)의 N:M 관계를 중간 테이블로 풀어낸 구조
 * 하나의 물품은 여러 업체에서 팔리고, 각 업체마다 가격/납기/재고가 다름
 *
 * 예시:
 *   삼성전기 MLCC 10uF → (주)OO전자부품: ₩45, 납기 3일, 재고 50,000개
 *   삼성전기 MLCC 10uF → (주)XX부품:    ₩52, 납기 5일, 재고 30,000개
 */
@Entity
@Table(name = "PRODUCT_VENDOR_PRICE")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ProductVendorPrice {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /**
     * 물품 참조 (다대일 관계)
     *
     * @ManyToOne : 여러 가격 레코드가 하나의 물품을 참조
     * @JoinColumn: DB에 실제로 생성될 FK(외래키) 컬럼명 지정
     * FetchType.LAZY: 가격 정보를 로딩할 때 물품 정보는 즉시 로딩하지 않음
     */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "PRODUCT_ID", nullable = false)
    private Product product;

    /**
     * 업체 참조 (다대일 관계)
     * 여러 가격 레코드가 하나의 업체를 참조
     */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "VENDOR_ID", nullable = false)
    private Vendor vendor;

    /**
     * 단가 (원 단위)
     * BigDecimal: 금액 계산 시 부동소수점 오류를 방지하기 위해 사용
     * precision=10, scale=2 → 최대 10자리, 소수점 2자리 (예: 12345678.99)
     */
    @Column(name = "UNIT_PRICE", precision = 10, scale = 2)
    private BigDecimal unitPrice;

    /** 납기 일수 (일 단위, 예: 3 → 주문 후 3일 안에 납품) */
    @Column(name = "LEAD_TIME_DAYS")
    private Integer leadTimeDays;

    /** 현재 재고 수량 (개) */
    @Column(name = "STOCK_QUANTITY")
    private Long stockQuantity;

    /** 가격 정보 최종 업데이트 일시 (데이터 수집 시 자동 갱신) */
    @Column(name = "UPDATED_AT")
    private LocalDateTime updatedAt;

    @PrePersist
    @PreUpdate
    public void updateTimestamp() {
        this.updatedAt = LocalDateTime.now();
    }
}