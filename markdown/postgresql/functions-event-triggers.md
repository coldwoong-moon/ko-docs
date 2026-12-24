<!-- 원문: https://www.postgresql.org/docs/19/functions-event-triggers.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 9.31. 이벤트 트리거 함수 {#FUNCTIONS-EVENT-TRIGGERS}

PostgreSQL은 이벤트 트리거에서 정보를 가져오는 다음과 같은 도우미 함수를 제공합니다.

이벤트 트리거에 관한 자세한 정보는 [38장](event-triggers.md)을 참고하세요.

## 9.31.1. 명령 종료 시 변경 사항 캡처 {#PG-EVENT-TRIGGER-DDL-COMMAND-END-FUNCTIONS}

```text
pg_event_trigger_ddl_commands () → setof record
```

`pg_event_trigger_ddl_commands`는 `ddl_command_end` 이벤트 트리거에 연결된 함수에서 호출하면 각 사용자 동작이 실행한 DDL 명령의 목록을 반환합니다. 다른 맥락에서 호출하면 오류가 발생합니다. `pg_event_trigger_ddl_commands`는 실행된 각 기본 명령마다 한 행을 반환합니다. 단일 SQL 문장인 일부 명령은 둘 이상의 행을 반환할 수 있습니다. 이 함수는 다음 열을 반환합니다.

| 이름 | 타입 | 설명 |
| --- | --- | --- |
| `classid` | `oid` | 객체가 속한 카탈로그의 OID |
| `objid` | `oid` | 객체 자체의 OID |
| `objsubid` | `integer` | 하위 객체 ID(예: 열의 속성 번호) |
| `command_tag` | `text` | 명령 태그 |
| `object_type` | `text` | 객체의 타입 |
| `schema_name` | `text` | 객체가 속한 스키마가 있으면 그 이름, 없으면 `NULL`. 따옴표는 적용되지 않습니다. |
| `object_identity` | `text` | 스키마로 한정된, 객체 식별 정보의 텍스트 표현. 식별 정보에 포함된 각 식별자는 필요하면 따옴표로 묶입니다. |
| `in_extension` | `boolean` | 명령이 확장 스크립트의 일부이면 참 |
| `command` | `pg_ddl_command` | 내부 형식으로 된 명령의 완전한 표현. 직접 출력할 수는 없지만 다른 함수에 전달하여 명령에 관한 여러 정보를 얻을 수 있습니다. |

## 9.31.2. DDL 명령으로 삭제된 객체 처리 {#PG-EVENT-TRIGGER-SQL-DROP-FUNCTIONS}

```text
pg_event_trigger_dropped_objects () → setof record
```

`pg_event_trigger_dropped_objects`는 이 함수를 호출한 `sql_drop` 이벤트의 명령이 삭제한 모든 객체의 목록을 반환합니다. 다른 맥락에서 호출하면 오류가 발생합니다. 이 함수는 다음 열을 반환합니다.

| 이름 | 타입 | 설명 |
| --- | --- | --- |
| `classid` | `oid` | 객체가 속했던 카탈로그의 OID |
| `objid` | `oid` | 객체 자체의 OID |
| `objsubid` | `integer` | 하위 객체 ID(예: 열의 속성 번호) |
| `original` | `boolean` | 삭제의 루트 객체 가운데 하나였으면 참 |
| `normal` | `boolean` | 의존성 그래프에서 이 객체로 이어지는 일반 의존 관계가 있었으면 참 |
| `is_temporary` | `boolean` | 임시 객체였으면 참 |
| `object_type` | `text` | 객체의 타입 |
| `schema_name` | `text` | 객체가 속했던 스키마가 있으면 그 이름, 없으면 `NULL`. 따옴표는 적용되지 않습니다. |
| `object_name` | `text` | 스키마와 이름의 조합을 객체의 고유 식별자로 사용할 수 있으면 객체의 이름, 그러지 않으면 `NULL`. 따옴표는 적용되지 않으며 이름은 절대 스키마로 한정되지 않습니다. |
| `object_identity` | `text` | 스키마로 한정된, 객체 식별 정보의 텍스트 표현. 식별 정보에 포함된 각 식별자는 필요하면 따옴표로 묶입니다. |
| `address_names` | `text[]` | `object_type` 및 `address_args`와 함께, 같은 종류의 동일한 이름을 가진 객체가 들어 있는 원격 서버에서 객체 주소를 다시 만들기 위해 `pg_get_object_address` 함수가 사용할 수 있는 배열 |
| `address_args` | `text[]` | `address_names`를 보완하는 것 |

`pg_event_trigger_dropped_objects` 함수는 이벤트 트리거에서 다음과 같이 사용할 수 있습니다.

```sql
CREATE FUNCTION test_event_trigger_for_drops()
        RETURNS event_trigger LANGUAGE plpgsql AS $$
DECLARE
    obj record;
BEGIN
    FOR obj IN SELECT * FROM pg_event_trigger_dropped_objects()
    LOOP
        RAISE NOTICE '% dropped object: % %.% %',
                     tg_tag,
                     obj.object_type,
                     obj.schema_name,
                     obj.object_name,
                     obj.object_identity;
    END LOOP;
END;
$$;
CREATE EVENT TRIGGER test_event_trigger_for_drops
   ON sql_drop
   EXECUTE FUNCTION test_event_trigger_for_drops();
```

## 9.31.3. 테이블 재작성 이벤트 처리 {#PG-EVENT-TRIGGER-TABLE-REWRITE-FUNCTIONS}

[표 9.112](#FUNCTIONS-EVENT-TRIGGER-TABLE-REWRITE)에 나온 함수는 `table_rewrite` 이벤트가 방금 호출된 테이블에 관한 정보를 제공합니다. 다른 맥락에서 호출하면 오류가 발생합니다.

<a id="FUNCTIONS-EVENT-TRIGGER-TABLE-REWRITE"></a>**표 9.112. 테이블 재작성 정보 함수**

| 함수<br>설명 |
| --- |
| `pg_event_trigger_table_rewrite_oid ()` → `oid`<br>곧 재작성될 테이블의 OID를 반환합니다. |
| `pg_event_trigger_table_rewrite_reason ()` → `integer`<br>재작성 이유를 설명하는 코드를 반환합니다. 값은 다음 값들로 만든 비트맵입니다. `1`(테이블의 지속성이 바뀜), `2`(열의 기본값이 바뀜), `4`(열에 새 데이터 타입이 있음), `8`(테이블 접근 메서드가 바뀜)입니다. |

이 함수들은 이벤트 트리거에서 다음과 같이 사용할 수 있습니다.

```sql
CREATE FUNCTION test_event_trigger_table_rewrite_oid()
 RETURNS event_trigger
 LANGUAGE plpgsql AS
$$
BEGIN
  RAISE NOTICE 'rewriting table % for reason %',
                pg_event_trigger_table_rewrite_oid()::regclass,
                pg_event_trigger_table_rewrite_reason();
END;
$$;

CREATE EVENT TRIGGER test_table_rewrite_oid
                  ON table_rewrite
   EXECUTE FUNCTION test_event_trigger_table_rewrite_oid();
```
