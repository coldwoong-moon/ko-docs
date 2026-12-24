<!-- 원문: https://www.postgresql.org/docs/19/view-pg-timezone-names.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 53.36. `pg_timezone_names` {#VIEW-PG-TIMEZONE-NAMES}

`pg_timezone_names` 뷰는 `SET TIMEZONE`이 인식하는 시간대 이름의 목록을 연관된 약어, UTC 오프셋, 일광 절약 시간 상태와 함께 제공합니다. (엄밀히 말하면 윤초를 처리하지 않으므로 PostgreSQL은 UTC를 사용하지 않습니다.) [`pg_timezone_abbrevs`](https://www.postgresql.org/docs/19/view-pg-timezone-abbrevs.html)에 나오는 약어와 달리, 이 이름 가운데 다수는 일련의 일광 절약 시간 전환 날짜 규칙을 내포합니다. 따라서 연관된 정보는 지역 DST 경계를 넘을 때 바뀝니다. 표시되는 정보는 `CURRENT_TIMESTAMP`의 현재 값을 바탕으로 계산됩니다.

**표 53.36. `pg_timezone_names` 열**

| 열 타입<br>설명 |
| --- |
| `name text`<br>시간대 이름입니다 |
| `abbrev text`<br>시간대 약어입니다 |
| `utc_offset interval`<br>UTC와의 오프셋입니다(양수는 그리니치의 동쪽을 의미함) |
| `is_dst bool`<br>현재 일광 절약 시간을 적용 중이면 true입니다 |
