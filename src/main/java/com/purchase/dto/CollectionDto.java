package com.purchase.dto;

import com.purchase.entity.CollectionLog;
import com.purchase.entity.CollectionSource;
import lombok.*;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;

/**
 * 데이터 수집 관련 DTO 모음
 */
public class CollectionDto {

    /**
     * 수집 소스 DTO (④ 데이터 수집 관리 화면의 "수집 소스 현황" 테이블 한 행)
     */
    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class SourceDto {
        private Long id;
        private String sourceName;
        private String method;         // API / EXCEL / FTP / CRAWL
        private String schedule;
        private String lastCollectedAt; // 포맷된 날짜 문자열
        private String status;          // OK / WARNING / ERROR / RUNNING
        private String statusMessage;

        /** Entity → DTO 변환 */
        public static SourceDto from(CollectionSource source) {
            DateTimeFormatter formatter = DateTimeFormatter.ofPattern("MM-dd HH:mm");
            String lastCollected = source.getLastCollectedAt() != null
                    ? source.getLastCollectedAt().format(formatter)
                    : "미수집";

            return SourceDto.builder()
                    .id(source.getId())
                    .sourceName(source.getSourceName())
                    .method(source.getMethod() != null ? source.getMethod().name() : "")
                    .schedule(source.getSchedule())
                    .lastCollectedAt(lastCollected)
                    .status(source.getStatus() != null ? source.getStatus().name() : "")
                    .statusMessage(source.getStatusMessage())
                    .build();
        }
    }

    /**
     * 수집 이력 로그 DTO (④ 화면의 "수집 이력 로그" 테이블 한 행)
     */
    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class LogDto {
        private Long id;
        private String sourceName;
        private String collectedAt;  // 포맷된 날짜 문자열
        private int count;
        private String result;       // SUCCESS / WARNING / ERROR
        private String message;

        /** Entity → DTO 변환 */
        public static LogDto from(CollectionLog log) {
            DateTimeFormatter formatter = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm");
            String collected = log.getCollectedAt() != null
                    ? log.getCollectedAt().format(formatter)
                    : "";

            return LogDto.builder()
                    .id(log.getId())
                    .sourceName(log.getSource() != null ? log.getSource().getSourceName() : "")
                    .collectedAt(collected)
                    .count(log.getCount() != null ? log.getCount() : 0)
                    .result(log.getResult())
                    .message(log.getMessage())
                    .build();
        }
    }
}