package com.purchase.repository;

import com.purchase.entity.CollectionSource;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

/**
 * 수집 소스 데이터 접근 레이어
 * 기본 CRUD만 사용하므로 메서드 추가 없이 JpaRepository 상속만으로 충분
 */
@Repository
public interface CollectionSourceRepository extends JpaRepository<CollectionSource, Long> {
}