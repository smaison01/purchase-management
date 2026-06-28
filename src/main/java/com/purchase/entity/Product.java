package com.purchase.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

/**
 * 물품(반도체 부품) 엔티티
 *
 * @Entity : 이 클래스가 DB 테이블과 매핑되는 JPA 엔티티임을 선언
 * @Table  : 매핑될 DB 테이블 이름 지정 (없으면 클래스명이 테이블명이 됨)
 *
 * JPA 동작 방식:
 *   1. 앱 시작 시 이 클래스를 분석해 PRODUCT 테이블을 자동 생성
 *   2. Java 객체 ↔ DB 행(Row) 자동 변환
 *   3. productRepository.save(product) → INSERT INTO PRODUCT VALUES(...)
 *   4. productRepository.findById(1L) → SELECT * FROM PRODUCT WHERE ID=1
 */
@Entity
@Table(name = "PRODUCT")
@Getter
@Setter
@NoArgsConstructor    // 기본 생성자 자동 생성 (JPA 필수)
@AllArgsConstructor   // 모든 필드를 인수로 받는 생성자 자동 생성
@Builder              // 빌더 패턴으로 객체 생성 가능 (Product.builder().productName("...").build())
public class Product {

    /**
     * 기본 키(Primary Key) - 자동 증가
     *
     * @Id            : 이 필드가 테이블의 PK임을 선언
     * @GeneratedValue: PK 자동 생성 전략
     *   - IDENTITY : DB의 AUTO_INCREMENT 사용 (H2, MySQL 호환)
     */
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /** 제조사 부품번호 (예: CL21B106KOQNNNE) - 업계 표준 식별자 */
    @Column(name = "PART_NUMBER", length = 100)
    private String partNumber;

    /** 물품명/부품 종류 (예: MLCC, 저항, 인덕터, MCU) */
    @Column(name = "PRODUCT_NAME", nullable = false, length = 200)
    private String productName;

    /** 제조사 (예: 삼성전기, 무라타, TDK, TI) */
    @Column(name = "MANUFACTURER", length = 100)
    private String manufacturer;

    /** 패키지 크기/타입 (예: 0402, 0603, 0805 - 단위: inch) */
    @Column(name = "PACKAGE_TYPE", length = 50)
    private String packageType;

    /** 정전용량/저항값/인덕턴스값 (예: 10uF, 100Ω, 1uH) */
    @Column(name = "CAPACITY", length = 50)
    private String capacity;

    /** 정격전압 (예: 10V, 25V, 50V) */
    @Column(name = "VOLTAGE", length = 50)
    private String voltage;

    /** 온도 특성 코드 (예: X5R, X7R, C0G - 온도에 따른 용량 변화 특성) */
    @Column(name = "TEMPERATURE_CHAR", length = 50)
    private String temperatureChar;

    /** 허용오차 (예: ±10%, ±5%, ±1%) */
    @Column(name = "TOLERANCE", length = 50)
    private String tolerance;

    /** ESR(등가 직렬 저항) - 커패시터 품질 지표 */
    @Column(name = "ESR", length = 50)
    private String esr;

    /** 물품 추가 설명 */
    @Column(name = "DESCRIPTION", length = 500)
    private String description;

    /** 물품 등록 일시 */
    @Column(name = "CREATED_AT")
    private LocalDateTime createdAt;

    /**
     * 판매업체 가격 목록 (1:N 관계)
     *
     * @OneToMany : 하나의 Product에 여러 ProductVendorPrice가 존재
     * mappedBy  : ProductVendorPrice.product 필드가 이 관계의 주인임을 선언
     * cascade   : Product 저장/삭제 시 연관된 가격 정보도 함께 처리
     * FetchType.LAZY : 실제로 사용할 때만 DB에서 가격 정보를 로딩 (성능 최적화)
     */
    @OneToMany(mappedBy = "product", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    @Builder.Default
    private List<ProductVendorPrice> vendorPrices = new ArrayList<>();

    /** 엔티티 저장 전 자동으로 현재 시간을 등록 일시에 세팅 */
    @PrePersist
    public void prePersist() {
        this.createdAt = LocalDateTime.now();
    }
}