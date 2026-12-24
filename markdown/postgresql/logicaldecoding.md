<!-- 원문: https://www.postgresql.org/docs/19/logicaldecoding.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 47장. 논리 디코딩 {#LOGICALDECODING}

PostgreSQL은 SQL을 통해 수행된 수정을 외부 소비자에게 스트리밍하는 기반 구조를 제공합니다. 이 기능은 복제 솔루션과 감사를 포함한 다양한 목적으로 사용할 수 있습니다.

변경은 논리 복제 슬롯으로 식별되는 스트림으로 전송됩니다.

변경이 스트리밍되는 형식은 사용하는 출력 플러그인이 결정합니다. PostgreSQL 배포판에는 예제 플러그인이 제공됩니다. 코어 코드를 수정하지 않고도 추가 플러그인을 작성하여 사용할 수 있는 형식의 선택지를 확장할 수 있습니다. 모든 출력 플러그인은 `INSERT`가 생성한 각 개별 새 행과 `UPDATE`가 만든 새 행 버전에 접근할 수 있습니다. `UPDATE`와 `DELETE`에 대한 이전 행 버전을 사용할 수 있는지는 구성된 복제본 식별자에 따라 다릅니다([`REPLICA IDENTITY`](sql-altertable.md#SQL-ALTERTABLE-REPLICA-IDENTITY) 참고).

변경은 스트리밍 복제 프로토콜을 사용하거나([54.4절](https://www.postgresql.org/docs/19/protocol-replication.html) 및 [47.3절](logicaldecoding-walsender.md) 참고), SQL을 통해 함수를 호출하여([47.4절](logicaldecoding-sql.md) 참고) 소비할 수 있습니다. 코어 코드를 수정하지 않고 복제 슬롯의 출력을 소비하는 추가 방법을 작성할 수도 있습니다([47.8절](logicaldecoding-writer.md) 참고).

**목차**

-   [47.1. 논리적 디코딩 예제](logicaldecoding-example.md)
-   [47.2. 논리적 디코딩 개념](logicaldecoding-explanation.md)
    -   [47.2.1. 논리 디코딩](logicaldecoding-explanation.md#LOGICALDECODING-EXPLANATION-LOG-DEC)
    -   [47.2.2. 복제 슬롯](logicaldecoding-explanation.md#LOGICALDECODING-REPLICATION-SLOTS)
    -   [47.2.3. 복제 슬롯 동기화](logicaldecoding-explanation.md#LOGICALDECODING-REPLICATION-SLOTS-SYNCHRONIZATION)
    -   [47.2.4. 출력 플러그인](logicaldecoding-explanation.md#LOGICALDECODING-EXPLANATION-OUTPUT-PLUGINS)
    -   [47.2.5. 내보낸 스냅숏](logicaldecoding-explanation.md#LOGICALDECODING-EXPLANATION-EXPORTED-SNAPSHOTS)
-   [47.3. 스트리밍 복제 프로토콜 인터페이스](logicaldecoding-walsender.md)
-   [47.4. 논리적 디코딩 SQL 인터페이스](logicaldecoding-sql.md)
-   [47.5. 논리적 디코딩과 관련된 시스템 카탈로그](logicaldecoding-catalogs.md)
-   [47.6. 논리적 디코딩 출력 플러그인](logicaldecoding-output-plugin.md)
    -   [47.6.1. pgoutput: 표준 논리적 디코딩 출력 플러그인](logicaldecoding-output-plugin.md#LOGICALDECODING-PGOUTPUT)
-   [47.7. 논리적 디코딩 출력 플러그인 작성하기](logicaldecoding-output-plugin-writing.md)
    -   [47.7.1. 초기화 함수](logicaldecoding-output-plugin-writing.md#LOGICALDECODING-OUTPUT-INIT)
    -   [47.7.2. 기능](logicaldecoding-output-plugin-writing.md#LOGICALDECODING-CAPABILITIES)
    -   [47.7.3. 출력 모드](logicaldecoding-output-plugin-writing.md#LOGICALDECODING-OUTPUT-MODE)
    -   [47.7.4. 출력 플러그인 콜백](logicaldecoding-output-plugin-writing.md#LOGICALDECODING-OUTPUT-PLUGIN-CALLBACKS)
    -   [47.7.5. 출력을 생성하는 함수](logicaldecoding-output-plugin-writing.md#LOGICALDECODING-OUTPUT-PLUGIN-OUTPUT)
-   [47.8. 논리적 디코딩 출력 기록기](logicaldecoding-writer.md)
-   [47.9. 논리적 디코딩의 동기 복제 지원](logicaldecoding-synchronous.md)
    -   [47.9.1. 개요](logicaldecoding-synchronous.md#LOGICALDECODING-SYNCHRONOUS-OVERVIEW)
    -   [47.9.2. 주의 사항](logicaldecoding-synchronous.md#LOGICALDECODING-SYNCHRONOUS-CAVEATS)
-   [47.10. 논리적 디코딩을 위한 대용량 트랜잭션 스트리밍](logicaldecoding-streaming.md)
-   [47.11. 논리적 디코딩의 2단계 커밋 지원](logicaldecoding-two-phase-commits.md)
