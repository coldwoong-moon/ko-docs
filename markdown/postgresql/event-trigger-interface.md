<!-- 원문: https://www.postgresql.org/docs/19/event-trigger-interface.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 38.2. C로 이벤트 트리거 함수 작성 {#EVENT-TRIGGER-INTERFACE}

이 절에서는 이벤트 트리거 함수에 대한 인터페이스의 저수준 세부 사항을 설명합니다. 이 정보는 C로 이벤트 트리거 함수를 작성할 때만 필요합니다. 더 높은 수준의 언어를 사용하면 이러한 세부 사항은 자동으로 처리됩니다. 대부분의 경우 C로 이벤트 트리거를 작성하기 전에 절차적 언어를 사용하는 것을 고려해야 합니다. 각 절차적 언어의 문서에는 그 언어로 이벤트 트리거를 작성하는 방법이 설명되어 있습니다.

이벤트 트리거 함수는 "버전 1" 함수 관리자 인터페이스를 사용해야 합니다.

이벤트 트리거 관리자가 함수를 호출할 때는 일반적인 인수를 전달하지 않고, `EventTriggerData` 구조체를 가리키는 "context" 포인터를 전달합니다. C 함수는 다음 매크로를 실행하여 이벤트 트리거 관리자가 자신을 호출했는지 확인할 수 있습니다.

```text
CALLED_AS_EVENT_TRIGGER(fcinfo)
```

이 매크로는 다음과 같이 확장됩니다.

```text
((fcinfo)->context != NULL && IsA((fcinfo)->context, EventTriggerData))
```

이것이 true를 반환하면 `fcinfo->context`를 `EventTriggerData *` 타입으로 캐스트하고, 가리키는 `EventTriggerData` 구조체를 사용해도 안전합니다. 함수는 `EventTriggerData` 구조체나 그것이 가리키는 데이터를 변경해서는 *안 됩니다*.

`struct EventTriggerData`는 `commands/event_trigger.h`에 다음과 같이 정의되어 있습니다.

```text
typedef struct EventTriggerData
{
    NodeTag     type;
    const char *event;      /* event name */
    Node       *parsetree;  /* parse tree */
    CommandTag  tag;        /* command tag */
} EventTriggerData;
```

여기서 멤버는 다음과 같이 정의됩니다.

`type`
:   항상 `T_EventTriggerData`입니다.

`event`
:   함수가 호출된 이벤트를 설명하며, `"login"`, `"ddl_command_start"`, `"ddl_command_end"`, `"sql_drop"`, `"table_rewrite"` 가운데 하나입니다. 이 이벤트들의 의미는 [38.1절](event-trigger-definition.md)을 참고하세요.

`parsetree`
:   명령의 구문 분석 트리에 대한 포인터입니다. 자세한 내용은 PostgreSQL 소스 코드를 확인하세요. 구문 분석 트리 구조는 예고 없이 변경될 수 있습니다.

`tag`
:   이벤트 트리거가 실행되는 이벤트와 연관된 명령 태그입니다. 예를 들어 `"CREATE FUNCTION"`입니다.

이벤트 트리거 함수는 `NULL` 포인터를 반환해야 합니다(SQL null 값이 *아니므로* `isNull`을 true로 설정하지 마세요).
