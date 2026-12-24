<!-- 원문: https://www.postgresql.org/docs/19/regress.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 31장. 회귀 테스트 {#REGRESS}

회귀 테스트는 PostgreSQL의 SQL 구현에 대한 포괄적인 테스트 모음입니다. 표준 SQL 작업뿐만 아니라 PostgreSQL의 확장 기능도 테스트합니다.

**목차**

-   [31.1. 테스트 실행](regress-run.md)
    -   [31.1.1. 임시 설치에 대해 테스트 실행하기](regress-run.md#REGRESS-RUN-TEMP-INST)
    -   [31.1.2. 기존 설치에 대해 테스트 실행하기](regress-run.md#REGRESS-RUN-EXISTING-INST)
    -   [31.1.3. 특정 테스트 실행하기](regress-run.md#REGRESS-SUBSET)
    -   [31.1.4. 추가 테스트 모음](regress-run.md#REGRESS-ADDITIONAL)
    -   [31.1.5. 로캘과 인코딩](regress-run.md#REGRESS-RUN-LOCALE)
    -   [31.1.6. 경로 치환](regress-run.md#REGRESS-RUN-PATH-SUBSTITUTION)
    -   [31.1.7. 사용자 정의 서버 설정](regress-run.md#REGRESS-RUN-CUSTOM-SETTINGS)
    -   [31.1.8. 추가 테스트](regress-run.md#REGRESS-RUN-EXTRA-TESTS)
-   [31.2. 테스트 평가](regress-evaluation.md)
    -   [31.2.1. 오류 메시지 차이](regress-evaluation.md#REGRESS-EVALUATION-MESSAGE-DIFFERENCES)
    -   [31.2.2. 로캘 차이](regress-evaluation.md#REGRESS-EVALUATION-LOCALE-DIFFERENCES)
    -   [31.2.3. 날짜와 시간 차이](regress-evaluation.md#REGRESS-EVALUATION-DATE-TIME-DIFFERENCES)
    -   [31.2.4. 부동소수점 차이](regress-evaluation.md#REGRESS-EVALUATION-FLOAT-DIFFERENCES)
    -   [31.2.5. 행 순서 차이](regress-evaluation.md#REGRESS-EVALUATION-ORDERING-DIFFERENCES)
    -   [31.2.6. 부족한 스택 깊이](regress-evaluation.md#REGRESS-EVALUATION-STACK-DEPTH)
    -   [31.2.7. "random" 테스트](regress-evaluation.md#REGRESS-EVALUATION-RANDOM-TEST)
    -   [31.2.8. 구성 매개변수](regress-evaluation.md#REGRESS-EVALUATION-CONFIG-PARAMS)
-   [31.3. 변형 비교 파일](regress-variant.md)
-   [31.4. TAP 테스트](regress-tap.md)
    -   [31.4.1. 환경 변수](regress-tap.md#REGRESS-TAP-VARS)
-   [31.5. 테스트 커버리지 검사](regress-coverage.md)
    -   [31.5.1. Autoconf와 Make를 사용한 커버리지](regress-coverage.md#REGRESS-COVERAGE-CONFIGURE)
    -   [31.5.2. Meson을 사용한 커버리지](regress-coverage.md#REGRESS-COVERAGE-MESON)
