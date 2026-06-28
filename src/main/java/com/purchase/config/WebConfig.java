package com.purchase.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

/**
 * 웹 MVC 설정 클래스
 *
 * WebMvcConfigurer 인터페이스를 구현해 Spring MVC의 기본 설정을 커스터마이징함
 * @Configuration: Spring이 시작할 때 이 클래스를 설정으로 인식하여 자동으로 적용
 */
@Configuration
public class WebConfig implements WebMvcConfigurer {

    /**
     * CORS(Cross-Origin Resource Sharing) 설정
     *
     * CORS란? 브라우저 보안 정책으로, 다른 출처(포트/도메인)의 요청을 기본적으로 차단함
     * 예: Polymer 프론트엔드(localhost:3000)가 백엔드 API(localhost:8080)를 호출할 때 차단됨
     *
     * 여기서는 같은 서버에서 제공하므로 기본적으로 문제없지만,
     * 개발 중 별도 서버에서 테스트할 경우를 대비해 모든 출처를 허용함
     */
    @Override
    public void addCorsMappings(CorsRegistry registry) {
        registry.addMapping("/api/**")      // /api/로 시작하는 모든 엔드포인트에 적용
                .allowedOriginPatterns("*") // 모든 출처 허용 (개발 환경)
                .allowedMethods("GET", "POST", "PUT", "DELETE", "OPTIONS")
                .allowedHeaders("*")
                .allowCredentials(true);
    }

    /**
     * 정적 리소스(Static Resources) 제공 설정
     *
     * /static/ 폴더 안의 HTML, JS, CSS 파일을 브라우저에서 직접 접근할 수 있도록 설정
     * 즉, Spring Boot가 Polymer 프론트엔드 파일을 직접 서빙(Serving)함
     * → 별도의 웹 서버(Nginx 등) 없이도 프론트엔드와 백엔드를 함께 실행 가능
     */
    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        registry.addResourceHandler("/**")
                .addResourceLocations("classpath:/static/");
    }
}