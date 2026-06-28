package com.purchase.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

/**
 * 데이터 수집 이력 로그 엔티티
 *
 * 매번 수집이 실행될 때마다 결과를 기록
 * 와이어프레임의 "수집 이력 로그" 테이블에 해당
 */
@Entity
@Table(name = "COLLECTION_LOG")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CollectionLog {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /**
     * 어떤 수집 소스에서 실행된 로그인지 참조
     * ManyToOne: 여러 로그가 하나의 수집 소스에 속함
     */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "SOURCE_ID")
    private CollectionSource source;

    /** 수집 실행 일시 */
    @Column(name = "COLLECTED_AT")
    private LocalDateTime collectedAt;

    /** 수집된 데이터 건수 */
    @Column(name = "COUNT")
    private Integer count;

    /** 수집 결과 (SUCCESS / WARNING / ERROR) */
    @Column(name = "RESULT", length = 20)
    private String result;

    /** 상세 결과 메시지 (예: ✅성공, ⚠️경고3건) */
    @Column(name = "MESSAGE", length = 500)
    private String message;

    @PrePersist
    public void prePersist() {
        if (this.collectedAt == null) {
            this.collectedAt = LocalDateTime.now();
        }
    }
}