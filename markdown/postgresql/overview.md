<!-- 원문: https://www.postgresql.org/docs/19/overview.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 51장. PostgreSQL 내부 구조 개요 {#OVERVIEW}

!!! note "저자"

    이 장은 O.Univ.Prof.Dr. Georg Gottlob과 Univ.Ass. Mag. Katrin Seyr의 지도 아래 빈 공과대학교(Vienna University of Technology)에서 작성된 Stefan Simkovics의 석사 학위 논문 [[sim98]](biblio.md#SIM98)의 일부로 시작되었습니다.

이 장에서는 PostgreSQL 백엔드의 내부 구조를 개괄합니다. 다음 절들을 읽고 나면 쿼리가 어떻게 처리되는지 알 수 있을 것입니다. 이 장은 쿼리를 받은 시점부터 결과를 클라이언트에 반환하는 시점까지 백엔드 안에서 일어나는 작업의 일반적인 순서를 독자가 이해하는 데 도움을 주기 위한 것입니다.

**목차**

-   [51.1. 쿼리의 경로](query-path.md)
-   [51.2. 연결이 설정되는 방식](connect-estab.md)
-   [51.3. 파서 단계](parser-stage.md)
    -   [51.3.1. 파서](parser-stage.md#PARSER-STAGE-PARSER)
    -   [51.3.2. 변환 과정](parser-stage.md#PARSER-STAGE-TRANSFORMATION-PROCESS)
-   [51.4. PostgreSQL 규칙 시스템](rule-system.md)
-   [51.5. 플래너/최적화기](planner-optimizer.md)
    -   [51.5.1. 가능한 플랜 생성하기](planner-optimizer.md#PLANNER-OPTIMIZER-GENERATING-POSSIBLE-PLANS)
-   [51.6. 실행기](executor.md)
