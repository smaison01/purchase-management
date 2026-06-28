package com.purchase;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

/**
 * 구매물품관리서비스 메인 진입점
 *
 * @SpringBootApplication: 세 가지 어노테이션의 합성
 *   - @SpringBootConfiguration : 설정 클래스임을 선언
 *   - @EnableAutoConfiguration : Spring Boot가 classpath를 스캔해 필요한 빈(Bean)을 자동 등록
 *   - @ComponentScan           : com.purchase 패키지 하위의 @Component, @Service, @Repository, @Controller를 자동 탐색
 *
 * 실행 순서:
 *   1. main() 실행
 *   2. Spring 컨텍스트 초기화 (빈 등록, 의존성 주입)
 *   3. H2 DB 생성 → schema.sql → data.sql 순으로 실행
 *   4. 내장 Tomcat 서버 시작 (포트 8080)
 *   5. http://localhost:8080 에서 서비스 접근 가능
 */
@SpringBootApplication
public class PurchaseManagementApplication {

    public static void main(String[] args) {
        SpringApplication.run(PurchaseManagementApplication.class, args);
    }
}