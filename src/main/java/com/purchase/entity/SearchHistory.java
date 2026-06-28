package com.purchase.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

/**
 * 검색 이력 엔티티
 *
 * 사용자가 검색한 키워드와 시간을 기록
 * 와이어프레임의 "최근 검색 이력" 섹션에 해당
 */
@Entity
@Table(name = "SEARCH_HISTORY")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class SearchHistory {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /** 검색 키워드 (예: "삼성전기 MLCC 10uF 0805") */
    @Column(name = "KEYWORD", nullable = false, length = 500)
    private String keyword;

    /** 검색 일시 */
    @Column(name = "SEARCHED_AT")
    private LocalDateTime searchedAt;

    @PrePersist
    public void prePersist() {
        this.searchedAt = LocalDateTime.now();
    }
}