package com.purchase.service;

import com.purchase.dto.CollectionDto;
import com.purchase.entity.CollectionLog;
import com.purchase.entity.CollectionSource;
import com.purchase.repository.CollectionLogRepository;
import com.purchase.repository.CollectionSourceRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Random;
import java.util.stream.Collectors;

/**
 * 데이터 수집 관리 서비스
 *
 * 실제 프로덕션에서는 Spring Batch를 사용하여:
 *   - ItemReader  : API/FTP/엑셀에서 데이터 읽기
 *   - ItemProcessor: 데이터 정제/변환
 *   - ItemWriter  : DB에 Bulk Insert
 * 여기서는 수집 시뮬레이션으로 구현
 */
@Service
@RequiredArgsConstructor
public class CollectionService {

    private final CollectionSourceRepository sourceRepository;
    private final CollectionLogRepository logRepository;

    /**
     * 수집 소스 목록 조회 (④ 화면 상단 테이블)
     */
    @Transactional(readOnly = true)
    public List<CollectionDto.SourceDto> getAllSources() {
        return sourceRepository.findAll().stream()
                .map(CollectionDto.SourceDto::from)
                .collect(Collectors.toList());
    }

    /**
     * 수집 이력 로그 조회 (④ 화면 하단 테이블, 페이지네이션)
     */
    @Transactional(readOnly = true)
    public Page<CollectionDto.LogDto> getLogs(int page, int size) {
        return logRepository.findAllWithSource(PageRequest.of(page, size))
                .map(CollectionDto.LogDto::from);
    }

    /**
     * 수동 수집 실행 (④ 화면 [수동 수집 실행] 버튼)
     *
     * 실제 구현에서는 Spring Batch Job을 비동기로 실행하지만,
     * 여기서는 수집 시뮬레이션만 구현 (1~2초 처리 후 결과 저장)
     *
     * @param sourceId 수집할 소스의 ID
     */
    @Transactional
    public CollectionDto.LogDto runCollection(Long sourceId) {
        // 수집 소스 조회 (없으면 예외)
        CollectionSource source = sourceRepository.findById(sourceId)
                .orElseThrow(() -> new RuntimeException("수집 소스를 찾을 수 없습니다."));

        // 수집 상태를 "진행중"으로 변경
        source.setStatus(CollectionSource.CollectionStatus.RUNNING);
        sourceRepository.save(source);

        // ── 수집 시뮬레이션 ──
        // 실제로는 여기서 API 호출, FTP 다운로드, 엑셀 파싱 등을 수행
        // 테스트용: 랜덤으로 수집 건수와 결과를 생성
        Random random = new Random();
        int count = random.nextInt(10000) + 1000;   // 1000~11000건 랜덤
        boolean hasWarning = random.nextDouble() < 0.1; // 10% 확률로 경고

        // 수집 완료 상태로 업데이트
        CollectionSource.CollectionStatus newStatus = hasWarning
                ? CollectionSource.CollectionStatus.WARNING
                : CollectionSource.CollectionStatus.OK;
        source.setStatus(newStatus);
        source.setLastCollectedAt(LocalDateTime.now());
        sourceRepository.save(source);

        // 수집 이력 로그 저장
        String result = hasWarning ? "WARNING" : "SUCCESS";
        String message = hasWarning
                ? "✅수집완료 ⚠️경고" + random.nextInt(5) + "건"
                : "✅성공 " + count + "건 처리";

        CollectionLog log = CollectionLog.builder()
                .source(source)
                .collectedAt(LocalDateTime.now())
                .count(count)
                .result(result)
                .message(message)
                .build();
        logRepository.save(log);

        return CollectionDto.LogDto.from(log);
    }
}