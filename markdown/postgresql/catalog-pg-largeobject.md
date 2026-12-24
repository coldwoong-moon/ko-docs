<!-- 원문: https://www.postgresql.org/docs/19/catalog-pg-largeobject.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 52.30. `pg_largeobject` {#CATALOG-PG-LARGEOBJECT}

`pg_largeobject` 카탈로그는 "대형 객체"를 구성하는 데이터를 담습니다. 대형 객체는 생성될 때 할당된 OID로 식별됩니다. 각 대형 객체는 `pg_largeobject`에 행으로 편리하게 저장할 수 있을 만큼 작은 세그먼트 또는 "페이지"로 나뉩니다. 페이지당 데이터의 양은 `LOBLKSIZE`로 정의됩니다(현재 `BLCKSZ/4`이며, 보통 2 kB입니다).

PostgreSQL 9.0 이전에는 대형 객체와 연결된 권한 구조가 없었습니다. 그 결과 `pg_largeobject`를 공개적으로 읽을 수 있었고, 시스템에 있는 모든 대형 객체의 OID(와 내용)를 얻는 데 사용할 수 있었습니다. 이제는 그렇지 않습니다. 대형 객체 OID의 목록을 얻으려면 [`pg_largeobject_metadata`](catalog-pg-largeobject-metadata.md)를 사용하세요.

**표 52.30. `pg_largeobject` 열**

| 열 타입<br>설명 |
| --- |
| `loid oid` ([`pg_largeobject_metadata`](catalog-pg-largeobject-metadata.md).`oid` 참조)<br>이 페이지를 포함하는 대형 객체의 식별자입니다 |
| `pageno int4`<br>대형 객체 안에서 이 페이지의 페이지 번호입니다(0부터 셈) |
| `data bytea`<br>대형 객체에 저장된 실제 데이터입니다. `LOBLKSIZE`바이트보다 큰 일은 없으며 더 작을 수 있습니다. |

`pg_largeobject`의 각 행은 객체 안의 바이트 오프셋(`pageno * LOBLKSIZE`)에서 시작하는, 대형 객체의 한 페이지에 대한 데이터를 담습니다. 구현은 희소 저장을 허용합니다. 페이지가 없을 수 있으며, 객체의 마지막 페이지가 아니더라도 `LOBLKSIZE`바이트보다 짧을 수 있습니다. 대형 객체 안에서 없는 영역은 0으로 읽힙니다.
