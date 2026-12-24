<!-- 원문: https://www.postgresql.org/docs/19/view-pg-prepared-statements.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 53.17. `pg_prepared_statements` {#VIEW-PG-PREPARED-STATEMENTS}

`pg_prepared_statements` 뷰는 현재 세션에서 사용할 수 있는 모든 준비된 문을 표시합니다. 준비된 문에 관한 자세한 정보는 [PREPARE](sql-prepare.md)를 참고하세요.

`pg_prepared_statements`에는 준비된 문마다 행이 하나씩 들어 있습니다. 새 준비된 문이 생성되면 행이 뷰에 추가되고, 준비된 문이 (예를 들어 [`DEALLOCATE`](sql-deallocate.md) 명령을 통해) 해제되면 행이 제거됩니다.

**표 53.17. `pg_prepared_statements` 열**

| 열 타입<br>설명 |
| --- |
| `name text`<br>준비된 문의 식별자입니다 |
| `statement text`<br>이 준비된 문을 생성하기 위해 클라이언트가 제출한 쿼리 문자열입니다. SQL을 통해 생성된 준비된 문의 경우 클라이언트가 제출한 `PREPARE` 문입니다. 프런트엔드/백엔드 프로토콜을 통해 생성된 준비된 문의 경우 준비된 문 자체의 텍스트입니다. |
| `prepare_time timestamptz`<br>준비된 문이 생성된 시각입니다 |
| `parameter_types regtype[]`<br>준비된 문에 기대되는 매개변수 타입이며, `regtype` 배열 형식입니다. 이 배열의 요소에 해당하는 OID는 `regtype` 값을 `oid`로 형 변환하여 얻을 수 있습니다. |
| `result_types regtype[]`<br>준비된 문이 반환하는 열의 타입이며, `regtype` 배열 형식입니다. 이 배열의 요소에 해당하는 OID는 `regtype` 값을 `oid`로 형 변환하여 얻을 수 있습니다. 준비된 문이 결과를 제공하지 않으면(예: DML 문) 이 필드는 null입니다. |
| `from_sql bool`<br>준비된 문이 `PREPARE` SQL 명령을 통해 생성되었으면 `true`, 문이 프런트엔드/백엔드 프로토콜을 통해 준비되었으면 `false`입니다 |
| `generic_plans int8`<br>범용 플랜이 선택된 횟수입니다 |
| `custom_plans int8`<br>사용자 정의 플랜이 선택된 횟수입니다 |

`pg_prepared_statements` 뷰는 읽기 전용입니다.
