<!-- 원문: https://www.postgresql.org/docs/19/event-trigger-example.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 38.3. 완전한 이벤트 트리거 예제 {#EVENT-TRIGGER-EXAMPLE}

다음은 C로 작성한 이벤트 트리거 함수의 매우 간단한 예제입니다. (절차적 언어로 작성한 트리거의 예제는 절차적 언어의 문서에서 찾을 수 있습니다.)

함수 `noddl`은 호출될 때마다 예외를 발생시킵니다. 이벤트 트리거 정의는 이 함수를 `ddl_command_start` 이벤트와 연관시켰습니다. 그 효과로 ([38.1절](event-trigger-definition.md)에서 언급한 예외를 제외한) 모든 DDL 명령이 실행되지 못합니다.

트리거 함수의 소스 코드는 다음과 같습니다.

```text
#include "postgres.h"

#include "commands/event_trigger.h"
#include "fmgr.h"

PG_MODULE_MAGIC;

PG_FUNCTION_INFO_V1(noddl);

Datum
noddl(PG_FUNCTION_ARGS)
{
    EventTriggerData *trigdata;

    if (!CALLED_AS_EVENT_TRIGGER(fcinfo))  /* internal error */
        elog(ERROR, "not fired by event trigger manager");

    trigdata = (EventTriggerData *) fcinfo->context;

    ereport(ERROR,
            (errcode(ERRCODE_INSUFFICIENT_PRIVILEGE),
             errmsg("command \"%s\" denied",
                    GetCommandTagName(trigdata->tag))));

    PG_RETURN_NULL();
}
```

소스 코드를 컴파일한 후([36.10.5절](xfunc-c.md#DFUNC) 참고), 함수와 트리거를 선언합니다.

```sql
CREATE FUNCTION noddl() RETURNS event_trigger
    AS 'noddl' LANGUAGE C;

CREATE EVENT TRIGGER noddl ON ddl_command_start
    EXECUTE FUNCTION noddl();
```

이제 트리거의 동작을 테스트할 수 있습니다.

```text
=# \dy
                     List of event triggers
 Name  |       Event       | Owner | Enabled | Function | Tags
-------+-------------------+-------+---------+----------+------
 noddl | ddl_command_start | dim   | enabled | noddl    |
(1 row)

=# CREATE TABLE foo(id serial);
ERROR:  command "CREATE TABLE" denied
```

이 상황에서 필요할 때 일부 DDL 명령을 실행할 수 있으려면 이벤트 트리거를 삭제하거나 비활성화해야 합니다. 트랜잭션이 지속되는 동안에만 트리거를 비활성화하는 것이 편리할 수 있습니다.

```sql
BEGIN;
ALTER EVENT TRIGGER noddl DISABLE;
CREATE TABLE foo (id serial);
ALTER EVENT TRIGGER noddl ENABLE;
COMMIT;
```

(이벤트 트리거 자체에 대한 DDL 명령은 이벤트 트리거의 영향을 받지 않는다는 점을 기억하세요.)
