<!-- 원문: https://www.postgresql.org/docs/19/view-pg-wait-events.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 53.40. `pg_wait_events` {#VIEW-PG-WAIT-EVENTS}

`pg_wait_events` 뷰는 대기 이벤트에 관한 설명을 제공합니다.

**표 53.40. `pg_wait_events` 열**

| 열 타입<br>설명 |
| --- |
| `type text`<br>대기 이벤트 유형입니다 |
| `name text`<br>대기 이벤트 이름입니다 |
| `description text`<br>대기 이벤트 설명입니다 |
