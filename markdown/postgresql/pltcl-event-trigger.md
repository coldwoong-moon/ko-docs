<!-- 원문: https://www.postgresql.org/docs/19/pltcl-event-trigger.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 42.7. PL/Tcl의 이벤트 트리거 함수 {#PLTCL-EVENT-TRIGGER}

이벤트 트리거 함수를 PL/Tcl로 작성할 수 있습니다. PostgreSQL에서는 이벤트 트리거로 호출할 함수를 인수가 없고 반환 타입이 `event_trigger`인 함수로 선언해야 합니다.

트리거 관리자의 정보는 다음 변수로 함수 본문에 전달됩니다.

`$TG_event`
:   트리거를 발생시킨 이벤트의 이름입니다.

`$TG_tag`
:   트리거를 발생시킨 명령 태그입니다.

트리거 함수의 반환 값은 무시됩니다.

다음은 지원되는 명령이 실행될 때마다 단순히 `NOTICE` 메시지를 발생시키는 간단한 이벤트 트리거 함수 예입니다.

```sql
CREATE OR REPLACE FUNCTION tclsnitch() RETURNS event_trigger AS $$
  elog NOTICE "tclsnitch: $TG_event $TG_tag"
$$ LANGUAGE pltcl;

CREATE EVENT TRIGGER tcl_a_snitch ON ddl_command_start EXECUTE FUNCTION tclsnitch();
```
