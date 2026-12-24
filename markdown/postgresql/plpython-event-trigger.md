<!-- 원문: https://www.postgresql.org/docs/19/plpython-event-trigger.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 44.6. 이벤트 트리거 함수 {#PLPYTHON-EVENT-TRIGGER}

PL/Python을 사용하여 이벤트 트리거를 정의할 수 있습니다([38장](event-triggers.md)도 참고하세요). PostgreSQL에서는 이벤트 트리거로 호출할 함수를 인수가 없고 반환 타입이 `event_trigger`인 함수로 선언해야 합니다.

함수를 이벤트 트리거로 사용하면 딕셔너리 `TD`에 트리거 관련 값이 들어 있습니다.

`TD["event"]`
:   트리거를 발생시킨 이벤트이며 문자열입니다. 예를 들면 `ddl_command_start`입니다.

`TD["tag"]`
:   트리거를 발생시킨 명령 태그이며 문자열입니다. 예를 들면 `DROP TABLE`입니다.

[예제 44.1](#PLPYTHON-EVENT-TRIGGER-EXAMPLE)은 PL/Python으로 작성한 이벤트 트리거 함수의 예를 보여 줍니다.

<a id="PLPYTHON-EVENT-TRIGGER-EXAMPLE"></a>**예제 44.1. PL/Python 이벤트 트리거 함수**

이 예제 트리거는 지원되는 명령이 실행될 때마다 단순히 `NOTICE` 메시지를 발생시킵니다.

```text
CREATE OR REPLACE FUNCTION pysnitch() RETURNS event_trigger
LANGUAGE plpython3u
AS $$
  plpy.notice("TD[event] => " + TD["event"] + " ; TD[tag] => " + TD["tag"]);
$$;

CREATE EVENT TRIGGER pysnitch ON ddl_command_start EXECUTE FUNCTION pysnitch();
```
