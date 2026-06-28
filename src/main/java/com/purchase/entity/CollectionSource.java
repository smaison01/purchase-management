package com.purchase.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

/**
 * 데이터 수집 소스 엔티티
 *
 * 어떤 방식으로 물품 가격 데이터를 수집하는지 설정 정보를 저장
 * 와이어프레임의 "④ 데이터 수집 관리 화면"에서 보여주는 소스 목록에 해당
 */
@Entity
@Table(name = "COLLECTION_SOURCE")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CollectionSource {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /** 소스명 (예: 디지키 API, 마우저 API, A업체 엑셀) */
    @Column(name = "SOURCE_NAME", nullable = false, length = 200)
    private String sourceName;

    /**
     * 수집 방식 (Enum으로 타입 안전성 확보)
     *
     * @Enumerated(STRING): DB에 숫자 대신 문자열(API, EXCEL 등)로 저장
     * → DB 조회 시 의미를 바로 파악 가능
     */
    @Enumerated(EnumType.STRING)
    @Column(name = "METHOD", length = 20)
    private CollectionMethod method;

    /** 수집 스케줄 (예: 매일 06:00, 수동) */
    @Column(name = "SCHEDULE", length = 100)
    private String schedule;

    /** 마지막 수집 완료 일시 */
    @Column(name = "LAST_COLLECTED_AT")
    private LocalDateTime lastCollectedAt;

    /**
     * 현재 상태
     * OK      : 정상
     * WARNING : 경고 (일부 오류 발생)
     * ERROR   : 오류 (수집 실패)
     * RUNNING : 수집 진행 중
     */
    @Enumerated(EnumType.STRING)
    @Column(name = "STATUS", length = 20)
    private CollectionStatus status;

    /** 상태 설명 메시지 */
    @Column(name = "STATUS_MESSAGE", length = 500)
    private String statusMessage;

    /** 수집 방식 열거형 */
    public enum CollectionMethod {
        API,        // REST API 호출
        EXCEL,      // 엑셀 파일 업로드
        FTP,        // FTP/SFTP 파일 수신
        CRAWL,      // 웹 크롤링
        PUBLIC_API  // 공공데이터 API
    }

    /** 수집 상태 열거형 */
    public enum CollectionStatus {
        OK,         // 정상
        WARNING,    // 경고
        ERROR,      // 오류
        RUNNING     // 진행 중
    }
}