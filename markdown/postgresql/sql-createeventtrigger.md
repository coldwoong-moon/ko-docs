<!-- 원문: https://www.postgresql.org/docs/19/sql-createeventtrigger.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# CREATE EVENT TRIGGER {#SQL-CREATEEVENTTRIGGER}

CREATE EVENT TRIGGER: 새 이벤트 트리거를 정의합니다

## 개요

```text
CREATE EVENT TRIGGER name
    ON event
    [ WHEN filter_variable IN (filter_value [, ... ]) [ AND ... ] ]
    EXECUTE { FUNCTION | PROCEDURE } function_name()
```

## 설명

`CREATE EVENT TRIGGER`는 새 이벤트 트리거를 만듭니다. 지정한 이벤트가 발생하고 트리거와 연관된 `WHEN` 조건(있는 경우)이 충족될 때마다 트리거 함수가 실행됩니다. 이벤트 트리거에 관한 일반적인 소개는 [38장](event-triggers.md)을 참고하세요. 이벤트 트리거를 만드는 사용자가 소유자가 됩니다.

## 매개변수

`name`
:   새 트리거에 지정할 이름입니다. 이 이름은 데이터베이스 안에서 고유해야 합니다.

`event`
:   지정한 함수의 호출을 일으키는 이벤트의 이름입니다. 이벤트 이름에 관한 자세한 정보는 [38.1절](event-trigger-definition.md)을 참고하세요.

`filter_variable`
:   이벤트를 필터링하는 데 사용할 변수의 이름입니다. 이를 통해 트리거가 지원되는 경우의 일부에서만 트리거가 실행되도록 제한할 수 있습니다. 현재 지원되는 유일한 `filter_variable`은 `TAG`입니다.

`filter_value`
:   트리거를 실행해야 하는, 연관된 `filter_variable`의 값 목록입니다. `TAG`의 경우 명령 태그의 목록을 의미합니다(예: `'DROP FUNCTION'`).

`function_name`
:   인수를 받지 않고 타입 `event_trigger`를 반환하는 것으로 선언된, 사용자가 제공하는 함수입니다.

    `CREATE EVENT TRIGGER`의 구문에서 키워드 `FUNCTION`과 `PROCEDURE`는 동등하지만, 참조하는 함수는 어떤 경우에도 프로시저가 아니라 함수여야 합니다. 여기서 키워드 `PROCEDURE`를 사용하는 것은 역사적인 것이며 더 이상 권장되지 않습니다.

## 참고 {#SQL-CREATEEVENTTRIGGER-NOTES}

슈퍼유저만 이벤트 트리거를 만들 수 있습니다.

이벤트 트리거는 단일 사용자 모드([postgres](app-postgres.md) 참고)와 [event_triggers](runtime-config-client.md#GUC-EVENT-TRIGGERS)가 `false`로 설정된 경우에 비활성화됩니다. 잘못된 이벤트 트리거 때문에 트리거를 삭제할 수조차 없을 정도로 데이터베이스를 사용할 수 없게 되면, [event_triggers](runtime-config-client.md#GUC-EVENT-TRIGGERS)를 `false`로 설정하여 이벤트 트리거를 일시적으로 비활성화한 상태로 다시 시작하거나 단일 사용자 모드로 다시 시작하세요. 그러면 트리거를 삭제할 수 있습니다.

## 예제 {#SQL-CREATEEVENTTRIGGER-EXAMPLES}

모든 [DDL](ddl.md) 명령의 실행을 금지하려면 다음과 같이 합니다.

```sql
CREATE OR REPLACE FUNCTION abort_any_command()
  RETURNS event_trigger
 LANGUAGE plpgsql
  AS $$
BEGIN
  RAISE EXCEPTION 'command % is disabled', tg_tag;
END;
$$;

CREATE EVENT TRIGGER abort_ddl ON ddl_command_start
   EXECUTE FUNCTION abort_any_command();
```

## 호환성 {#SQL-CREATEEVENTTRIGGER-COMPATIBILITY}

SQL 표준에는 `CREATE EVENT TRIGGER` 문이 없습니다.

## 함께 보기

-   [ALTER EVENT TRIGGER](sql-altereventtrigger.md)
-   [DROP EVENT TRIGGER](sql-dropeventtrigger.md)
-   [CREATE FUNCTION](sql-createfunction.md)
