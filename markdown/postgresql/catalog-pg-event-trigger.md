<!-- 원문: https://www.postgresql.org/docs/19/catalog-pg-event-trigger.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 52.21. `pg_event_trigger` {#CATALOG-PG-EVENT-TRIGGER}

`pg_event_trigger` 카탈로그는 이벤트 트리거를 저장합니다. 자세한 내용은 [38장](event-triggers.md)을 참고하세요.

**표 52.21. `pg_event_trigger` 열**

| 열 타입<br>설명 |
| --- |
| `oid oid`<br>행 식별자입니다 |
| `evtname name`<br>트리거 이름입니다(고유해야 함) |
| `evtevent name`<br>이 트리거가 발동되는 이벤트를 식별합니다 |
| `evtowner oid` ([`pg_authid`](catalog-pg-authid.md).`oid` 참조)<br>이벤트 트리거의 소유자입니다 |
| `evtfoid oid` ([`pg_proc`](catalog-pg-proc.md).`oid` 참조)<br>호출할 함수입니다 |
| `evtenabled char`<br>이벤트 트리거가 어떤 [session_replication_role](runtime-config-client.md#GUC-SESSION-REPLICATION-ROLE) 모드에서 발동되는지 제어합니다. `O` = 트리거가 "origin"과 "local" 모드에서 발동됨, `D` = 트리거가 비활성화됨, `R` = 트리거가 "replica" 모드에서 발동됨, `A` = 트리거가 항상 발동됨입니다. |
| `evttags text[]`<br>이 트리거가 발동될 명령 태그입니다. NULL이면 이 트리거의 발동은 명령 태그를 기준으로 제한되지 않습니다. |
