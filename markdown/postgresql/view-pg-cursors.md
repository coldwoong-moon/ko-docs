<!-- 원문: https://www.postgresql.org/docs/19/view-pg-cursors.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 53.7. `pg_cursors` {#VIEW-PG-CURSORS}

`pg_cursors` 뷰는 현재 사용할 수 있는 커서를 나열합니다. 커서는 여러 가지 방법으로 정의할 수 있습니다.

-   SQL의 [`DECLARE`](sql-declare.md) 문을 통해

-   [54.2.3절](https://www.postgresql.org/docs/19/protocol-flow.html#PROTOCOL-FLOW-EXT-QUERY)에 설명된 대로 프런트엔드/백엔드 프로토콜의 Bind 메시지를 통해

-   [45.1절](https://www.postgresql.org/docs/19/spi-interface.html)에 설명된 대로 서버 프로그래밍 인터페이스(SPI)를 통해

`pg_cursors` 뷰는 이런 수단 가운데 어느 것으로든 생성된 커서를 표시합니다. 커서는 `WITH HOLD`로 선언하지 않은 한 자신을 정의한 트랜잭션의 기간 동안만 존재합니다. 따라서 유지할 수 없는(non-holdable) 커서는 자신을 생성한 트랜잭션이 끝날 때까지만 뷰에 있습니다.

!!! note "Note"

    커서는 절차적 언어처럼 PostgreSQL의 일부 구성 요소를 구현하는 데 내부적으로 사용됩니다. 따라서 `pg_cursors` 뷰에는 사용자가 명시적으로 생성하지 않은 커서가 포함될 수 있습니다.

**표 53.7. `pg_cursors` 열**

| 열 타입<br>설명 |
| --- |
| `name text`<br>커서의 이름입니다 |
| `statement text`<br>이 커서를 선언하기 위해 제출된 쿼리 문자열 그대로입니다 |
| `is_holdable bool`<br>커서가 유지 가능하면(즉 커서를 선언한 트랜잭션이 커밋된 뒤에도 접근할 수 있으면) `true`, 그렇지 않으면 `false`입니다 |
| `is_binary bool`<br>커서가 `BINARY`로 선언되었으면 `true`, 그렇지 않으면 `false`입니다 |
| `is_scrollable bool`<br>커서가 스크롤 가능하면(즉 행을 비순차적으로 가져올 수 있으면) `true`, 그렇지 않으면 `false`입니다 |
| `creation_time timestamptz`<br>커서가 선언된 시각입니다 |

`pg_cursors` 뷰는 읽기 전용입니다.
