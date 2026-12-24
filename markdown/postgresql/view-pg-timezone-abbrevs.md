<!-- 원문: https://www.postgresql.org/docs/19/view-pg-timezone-abbrevs.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 53.35. `pg_timezone_abbrevs` {#VIEW-PG-TIMEZONE-ABBREVS}

`pg_timezone_abbrevs` 뷰는 현재 날짜/시간 입력 루틴이 인식하는 시간대 약어의 목록을 제공합니다. 이 뷰의 내용은 런타임 매개변수 [TimeZone](runtime-config-client.md#GUC-TIMEZONE)나 [timezone_abbreviations](runtime-config-client.md#GUC-TIMEZONE-ABBREVIATIONS)를 수정하면 바뀝니다.

**표 53.35. `pg_timezone_abbrevs` 열**

| 열 타입<br>설명 |
| --- |
| `abbrev text`<br>시간대 약어입니다 |
| `utc_offset interval`<br>UTC와의 오프셋입니다(양수는 그리니치의 동쪽을 의미함) |
| `is_dst bool`<br>일광 절약 시간 약어이면 참입니다 |

대부분의 시간대 약어는 UTC로부터의 고정 오프셋을 나타내지만, 역사적으로 값이 달라진 것도 있습니다(자세한 내용은 [B.4절](https://www.postgresql.org/docs/19/datetime-config-files.html) 참고). 그런 경우 이 뷰는 현재의 의미를 보여 줍니다.
