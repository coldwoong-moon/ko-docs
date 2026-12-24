<!-- 원문: https://www.postgresql.org/docs/19/oauth-validators.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 50장. OAuth 검증기 모듈 {#OAUTH-VALIDATORS}

PostgreSQL은 OAuth 베어러 토큰의 서버 측 검증을 수행하는 사용자 정의 모듈을 만드는 인프라를 제공합니다. OAuth 구현은 매우 다양하고 베어러 토큰 검증은 발급 주체에 크게 의존하므로, 서버는 스스로 토큰을 확인할 수 없습니다. 검증기 모듈은 서버와 사용 중인 OAuth 제공자 사이의 통합 계층을 제공합니다.

OAuth 검증기 모듈은 최소한 초기화 함수([50.2절](oauth-validator-init.md) 참고)와 검증을 수행하는 데 필요한 콜백([50.3.2절](oauth-validator-callbacks.md#OAUTH-VALIDATOR-CALLBACK-VALIDATE) 참고)으로 구성되어야 합니다.

!!! warning "Warning"

    잘못 동작하는 검증기는 권한이 없는 사용자를 데이터베이스에 들여보낼 수 있으므로, 올바른 구현은 서버의 안전에 매우 중요합니다. 설계 고려 사항은 [50.1절](oauth-validator-design.md)을 참고하세요.

**목차**

-   [50.1. 검증기 모듈을 안전하게 설계하기](oauth-validator-design.md)
    -   [50.1.1. 검증기의 책임](oauth-validator-design.md#OAUTH-VALIDATOR-DESIGN-RESPONSIBILITIES)
    -   [50.1.2. 일반 코딩 지침](oauth-validator-design.md#OAUTH-VALIDATOR-DESIGN-GUIDELINES)
    -   [50.1.3. 사용자 인가(사용자 맵 위임)](oauth-validator-design.md#OAUTH-VALIDATOR-DESIGN-USERMAP-DELEGATION)
-   [50.2. 초기화 함수](oauth-validator-init.md)
-   [50.3. OAuth 검증기 콜백](oauth-validator-callbacks.md)
    -   [50.3.1. 시작 콜백](oauth-validator-callbacks.md#OAUTH-VALIDATOR-CALLBACK-STARTUP)
    -   [50.3.2. 검증 콜백](oauth-validator-callbacks.md#OAUTH-VALIDATOR-CALLBACK-VALIDATE)
    -   [50.3.3. 종료 콜백](oauth-validator-callbacks.md#OAUTH-VALIDATOR-CALLBACK-SHUTDOWN)
-   [50.4. 사용자 정의 HBA 옵션](oauth-validator-hba.md)
    -   [50.4.1. 옵션 API](oauth-validator-hba.md#OAUTH-VALIDATOR-HBA-API)
    -   [50.4.2. 한계](oauth-validator-hba.md#OAUTH-VALIDATOR-HBA-LIMITATIONS)
    -   [50.4.3. 사용 예](oauth-validator-hba.md#OAUTH-VALIDATOR-HBA-EXAMPLE-USAGE)
