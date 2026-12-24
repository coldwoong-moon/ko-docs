<!-- 원문: https://www.postgresql.org/docs/19/event-trigger-definition.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 38.1. 이벤트 트리거 동작 개요 {#EVENT-TRIGGER-DEFINITION}

이벤트 트리거는 정의된 데이터베이스에서 연관된 이벤트가 발생할 때마다 실행됩니다. 현재 지원되는 이벤트는 `login`, `ddl_command_start`, `ddl_command_end`, `table_rewrite`, `sql_drop`입니다. 향후 릴리스에서 추가 이벤트에 대한 지원이 추가될 수 있습니다.

## 38.1.1. login {#EVENT-TRIGGER-LOGIN}

`login` 이벤트는 인증된 사용자가 시스템에 로그인할 때 발생합니다. 이 이벤트에 대한 트리거 프로시저에 버그가 있으면 시스템에 성공적으로 로그인하지 못할 수 있습니다. 그러한 버그는 연결 문자열이나 구성 파일에서 [event_triggers](runtime-config-client.md#GUC-EVENT-TRIGGERS)를 `false`로 설정하여 우회할 수 있습니다. 또는 시스템을 단일 사용자 모드로 다시 시작할 수도 있습니다(이 모드에서는 이벤트 트리거가 비활성화됩니다). 단일 사용자 모드를 사용하는 방법에 관한 자세한 내용은 [postgres](app-postgres.md) 참조 페이지를 참고하세요. `login` 이벤트는 대기 서버에서도 실행됩니다. 서버에 접근할 수 없게 되는 것을 방지하려면, 그러한 트리거는 대기 서버에서 실행될 때 데이터베이스에 아무것도 쓰지 않아야 합니다. 또한 `login` 이벤트 트리거에서는 오래 실행되는 질의를 피하는 것이 좋습니다. 예를 들어 psql에서 연결을 취소하더라도 진행 중인 `login` 트리거는 취소되지 않는다는 점에 유의하세요.

`login` 이벤트 트리거를 사용하는 방법의 예제는 [38.5절](event-trigger-database-login-example.md)을 참고하세요.

## 38.1.2. ddl_command_start {#EVENT-TRIGGER-DDL_COMMAND_START}

`ddl_command_start` 이벤트는 DDL 명령을 실행하기 직전에 발생합니다. 이 맥락에서 DDL 명령은 다음과 같습니다.

-   `CREATE`

-   `ALTER`

-   `DROP`

-   `COMMENT`

-   `GRANT`

-   `IMPORT FOREIGN SCHEMA`

-   `REINDEX`

-   `REFRESH MATERIALIZED VIEW`

-   `REVOKE`

-   `SECURITY LABEL`

`SELECT INTO` 명령은 `CREATE TABLE AS`와 동등하므로, `ddl_command_start`는 이 명령을 실행하기 직전에도 발생합니다.

예외로, 다음과 같은 공유 객체를 대상으로 하는 DDL 명령에서는 이 이벤트가 발생하지 않습니다.

-   데이터베이스

-   역할(역할 정의와 역할 멤버십)

-   테이블스페이스

-   매개변수 권한

-   `ALTER SYSTEM`

이 이벤트는 이벤트 트리거 자체를 대상으로 하는 명령에서도 발생하지 않습니다.

이벤트 트리거가 실행되기 전에 영향을 받는 객체가 존재하는지 여부는 검사하지 않습니다.

## 38.1.3. ddl_command_end {#EVENT-TRIGGER-DDL_COMMAND_END}

`ddl_command_end` 이벤트는 `ddl_command_start`와 같은 명령 집합을 실행한 직후에 발생합니다. 수행된 DDL 작업에 관한 자세한 내용을 얻으려면 `ddl_command_end` 이벤트 트리거 코드에서 집합 반환 함수 `pg_event_trigger_ddl_commands()`를 사용하세요([9.31절](functions-event-triggers.md) 참고). 트리거는 동작이 수행된 후(하지만 트랜잭션이 커밋되기 전에) 실행되므로, 시스템 카탈로그를 이미 변경된 상태로 읽을 수 있다는 점에 유의하세요.

## 38.1.4. sql_drop {#EVENT-TRIGGER-SQL_DROP}

`sql_drop` 이벤트는 데이터베이스 객체를 삭제하는 모든 작업에서 `ddl_command_end` 이벤트 트리거 직전에 발생합니다. 명백한 `DROP` 명령 외에 일부 `ALTER` 명령도 `sql_drop` 이벤트를 일으킬 수 있다는 점에 유의하세요.

삭제된 객체를 나열하려면 `sql_drop` 이벤트 트리거 코드에서 집합 반환 함수 `pg_event_trigger_dropped_objects()`를 사용하세요([9.31절](functions-event-triggers.md) 참고). 트리거는 객체가 시스템 카탈로그에서 삭제된 후에 실행되므로 더 이상 객체를 조회할 수 없다는 점에 유의하세요.

## 38.1.5. table_rewrite {#EVENT-TRIGGER-TABLE_REWRITE}

`table_rewrite` 이벤트는 `ALTER TABLE`과 `ALTER TYPE` 명령의 일부 동작으로 테이블이 다시 쓰이기 직전에 발생합니다. `CLUSTER`와 `VACUUM`처럼 테이블을 다시 쓸 수 있는 다른 제어 문도 있지만, 이 문들은 `table_rewrite` 이벤트를 일으키지 않습니다. 다시 쓰인 테이블의 OID를 찾으려면 함수 `pg_event_trigger_table_rewrite_oid()`를 사용하고, 다시 쓰는 이유를 알아내려면 함수 `pg_event_trigger_table_rewrite_reason()`을 사용하세요([9.31절](functions-event-triggers.md) 참고).

## 38.1.6. 중단된 트랜잭션의 이벤트 트리거 {#EVENT-TRIGGER-ABORTED-TRANSACTIONS}

이벤트 트리거는 (다른 함수와 마찬가지로) 중단된 트랜잭션에서 실행할 수 없습니다. 따라서 DDL 명령이 오류로 실패하면 연관된 `ddl_command_end` 트리거는 실행되지 않습니다. 반대로 `ddl_command_start` 트리거가 오류로 실패하면 더 이상 이벤트 트리거가 실행되지 않으며 명령 자체도 실행을 시도하지 않습니다. 마찬가지로 `ddl_command_end` 트리거가 오류로 실패하면, 트랜잭션이 중단되는 다른 모든 경우와 마찬가지로 DDL 문의 효과가 롤백됩니다.

## 38.1.7. 이벤트 트리거 만들기 {#EVENT-TRIGGER-CREATING}

이벤트 트리거는 [CREATE EVENT TRIGGER](sql-createeventtrigger.md) 명령을 사용하여 만듭니다. 이벤트 트리거를 만들려면 먼저 특수 반환 타입 `event_trigger`를 가진 함수를 만들어야 합니다. 이 함수는 값을 반환할 필요가 없으며 반환할 수도 없습니다. 이 반환 타입은 단지 함수가 이벤트 트리거로 호출될 것임을 알리는 신호 역할을 합니다.

특정 이벤트에 대해 둘 이상의 이벤트 트리거가 정의되어 있으면, 트리거 이름의 알파벳 순서로 실행됩니다.

트리거 정의에는 `WHEN` 조건도 지정할 수 있으므로, 예를 들어 사용자가 가로채려는 특정 명령에 대해서만 `ddl_command_start` 트리거를 실행할 수 있습니다. 그러한 트리거의 일반적인 용도는 사용자가 수행할 수 있는 DDL 작업의 범위를 제한하는 것입니다.
