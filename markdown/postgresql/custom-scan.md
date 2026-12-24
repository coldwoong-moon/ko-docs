<!-- 원문: https://www.postgresql.org/docs/19/custom-scan.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 60장. 사용자 정의 스캔 제공자 작성하기 {#CUSTOM-SCAN}

PostgreSQL은 확장 모듈이 시스템에 새 스캔 유형을 추가할 수 있도록 하기 위한 일련의 실험적 기능을 지원합니다. 자신의 외부 테이블을 스캔하는 방법을 아는 것만 담당하는 [외부 데이터 래퍼](fdwhandler.md)와 달리, 사용자 정의 스캔 제공자는 시스템의 어떤 릴레이션이든 스캔할 수 있는 대안적인 방법을 제공할 수 있습니다. 일반적으로 사용자 정의 스캔 제공자를 작성하는 동기는 캐싱이나 어떤 형태의 하드웨어 가속처럼 코어 시스템이 지원하지 않는 최적화를 사용할 수 있게 하는 것입니다. 이 장에서는 새 사용자 정의 스캔 제공자를 작성하는 방법을 개괄합니다.

새로운 유형의 사용자 정의 스캔을 구현하는 것은 세 단계 과정입니다. 첫째, 계획 단계에서 제안된 전략을 사용하는 스캔을 나타내는 접근 경로를 생성해야 합니다. 둘째, 플래너가 그러한 접근 경로 중 하나를 특정 릴레이션을 스캔하는 최적의 전략으로 선택하면, 그 접근 경로를 플랜으로 변환해야 합니다. 마지막으로, 그 플랜을 실행하여 같은 릴레이션을 대상으로 하는 다른 어떤 접근 경로로도 생성되었을 것과 같은 결과를 생성할 수 있어야 합니다.

**목차**

-   [60.1. 사용자 정의 스캔 경로 만들기](custom-scan-path.md)
    -   [60.1.1. 사용자 정의 스캔 경로 콜백](custom-scan-path.md#CUSTOM-SCAN-PATH-CALLBACKS)
-   [60.2. 사용자 정의 스캔 플랜 만들기](custom-scan-plan.md)
    -   [60.2.1. 사용자 정의 스캔 플랜 콜백](custom-scan-plan.md#CUSTOM-SCAN-PLAN-CALLBACKS)
-   [60.3. 사용자 정의 스캔 실행하기](custom-scan-execution.md)
    -   [60.3.1. 사용자 정의 스캔 실행 콜백](custom-scan-execution.md#CUSTOM-SCAN-EXECUTION-CALLBACKS)
