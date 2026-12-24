<!-- 원문: https://www.postgresql.org/docs/19/catalog-pg-am.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 52.3. `pg_am` {#CATALOG-PG-AM}

`pg_am` 카탈로그는 릴레이션 접근 메서드에 대한 정보를 저장합니다. 시스템이 지원하는 접근 메서드마다 행이 하나씩 있습니다. 현재는 테이블과 인덱스에만 접근 메서드가 있습니다. 테이블 접근 메서드와 인덱스 접근 메서드의 요구 사항은 각각 [62장](https://www.postgresql.org/docs/19/tableam.html)과 [63장](indexam.md)에서 자세히 설명합니다.

**표 52.3. `pg_am` 열**

| 열 타입<br>설명 |
| --- |
| `oid oid`<br>행 식별자입니다 |
| `amname name`<br>접근 메서드의 이름입니다 |
| `amhandler regproc` ([`pg_proc`](catalog-pg-proc.md).`oid` 참조)<br>접근 메서드에 대한 정보를 제공하는 핸들러 함수의 OID입니다 |
| `amtype char`<br>`t` = 테이블(구체화된 뷰 포함), `i` = 인덱스입니다. |

!!! note "Note"

    PostgreSQL 9.6 이전에는 `pg_am`에 인덱스 접근 메서드의 프로퍼티를 나타내는 많은 추가 열이 있었습니다. 그 데이터는 이제 C 코드 수준에서만 직접 볼 수 있습니다. 하지만 SQL 쿼리가 인덱스 접근 메서드 프로퍼티를 살펴볼 수 있도록 `pg_index_column_has_property()`와 관련 함수가 추가되었습니다. [표 9.77](functions-info.md#FUNCTIONS-INFO-CATALOG-TABLE)을 참고하세요.
