package com.purchase.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

/**
 * 판매업체 엔티티
 *
 * 반도체 부품을 판매하는 업체 정보를 저장
 * 하나의 업체는 여러 물품의 가격 정보를 가질 수 있음 (1:N)
 */
@Entity
@Table(name = "VENDOR")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Vendor {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /** 업체명 (예: (주)OO전자부품) */
    @Column(name = "COMPANY_NAME", nullable = false, length = 200)
    private String companyName;

    /** 대표자명 */
    @Column(name = "REPRESENTATIVE", length = 100)
    private String representative;

    /** 소재지 (예: 서울, 경기, 부산) */
    @Column(name = "LOCATION", length = 200)
    private String location;

    /** 연락처 */
    @Column(name = "PHONE", length = 20)
    private String phone;

    /** 사업자등록번호 (형식: 000-00-00000) */
    @Column(name = "BUSINESS_NO", length = 20, unique = true)
    private String businessNo;

    /** 설립일 */
    @Column(name = "ESTABLISHED_DATE")
    private LocalDate establishedDate;

    /**
     * 취급 물품 카테고리
     * 쉼표로 구분된 문자열 저장 (예: "MLCC,저항,커패시터")
     * 정규화하면 별도 테이블이 필요하지만, 간단한 구현을 위해 문자열로 처리
     */
    @Column(name = "PRODUCT_CATEGORIES", length = 500)
    private String productCategories;

    /**
     * 이 업체가 판매하는 물품-가격 목록 (1:N 관계)
     * FetchType.LAZY: 업체 목록 조회 시 가격 정보는 즉시 로딩하지 않음 (성능 절약)
     */
    @OneToMany(mappedBy = "vendor", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    @Builder.Default
    private List<ProductVendorPrice> productPrices = new ArrayList<>();
}