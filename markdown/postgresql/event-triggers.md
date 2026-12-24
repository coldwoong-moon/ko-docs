<!-- 원문: https://www.postgresql.org/docs/19/event-triggers.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 38장. 이벤트 트리거 {#EVENT-TRIGGERS}

[37장](triggers.md)에서 설명한 트리거 메커니즘을 보완하기 위해 PostgreSQL은 이벤트 트리거도 제공합니다. 단일 테이블에 연결되고 DML 이벤트만 포착하는 일반 트리거와 달리, 이벤트 트리거는 특정 데이터베이스 전체에 적용되며 DDL 이벤트를 포착할 수 있습니다.

일반 트리거와 마찬가지로 이벤트 트리거는 이벤트 트리거 지원이 포함된 모든 절차적 언어나 C로 작성할 수 있지만, 일반 SQL로는 작성할 수 없습니다.

**목차**

-   [38.1. 이벤트 트리거 동작 개요](event-trigger-definition.md)
    -   [38.1.1. login](event-trigger-definition.md#EVENT-TRIGGER-LOGIN)
    -   [38.1.2. ddl_command_start](event-trigger-definition.md#EVENT-TRIGGER-DDL_COMMAND_START)
    -   [38.1.3. ddl_command_end](event-trigger-definition.md#EVENT-TRIGGER-DDL_COMMAND_END)
    -   [38.1.4. sql_drop](event-trigger-definition.md#EVENT-TRIGGER-SQL_DROP)
    -   [38.1.5. table_rewrite](event-trigger-definition.md#EVENT-TRIGGER-TABLE_REWRITE)
    -   [38.1.6. 중단된 트랜잭션의 이벤트 트리거](event-trigger-definition.md#EVENT-TRIGGER-ABORTED-TRANSACTIONS)
    -   [38.1.7. 이벤트 트리거 만들기](event-trigger-definition.md#EVENT-TRIGGER-CREATING)
-   [38.2. C로 이벤트 트리거 함수 작성](event-trigger-interface.md)
-   [38.3. 완전한 이벤트 트리거 예제](event-trigger-example.md)
-   [38.4. 테이블 다시 쓰기 이벤트 트리거 예제](event-trigger-table-rewrite-example.md)
-   [38.5. 데이터베이스 로그인 이벤트 트리거 예제](event-trigger-database-login-example.md)
