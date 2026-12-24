<!-- 원문: https://www.postgresql.org/docs/19/catalog-pg-range.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 52.43. `pg_range` {#CATALOG-PG-RANGE}

`pg_range` 카탈로그는 범위 타입에 대한 정보를 저장합니다. 이는 [`pg_type`](catalog-pg-type.md)에 있는 그 타입들의 항목에 추가되는 것입니다.

**표 52.43. `pg_range` 열**

| 열 타입<br>설명 |
| --- |
| `rngtypid oid` ([`pg_type`](catalog-pg-type.md).`oid` 참조)<br>범위 타입의 OID입니다 |
| `rngsubtype oid` ([`pg_type`](catalog-pg-type.md).`oid` 참조)<br>이 범위 타입의 요소 타입(하위 타입)의 OID입니다 |
| `rngmultitypid oid` ([`pg_type`](catalog-pg-type.md).`oid` 참조)<br>이 범위 타입에 대한 다중 범위 타입의 OID입니다 |
| `rngcollation oid` ([`pg_collation`](catalog-pg-collation.md).`oid` 참조)<br>범위 비교에 사용되는 콜레이션의 OID이며, 없으면 0입니다 |
| `rngsubopc oid` ([`pg_opclass`](catalog-pg-opclass.md).`oid` 참조)<br>범위 비교에 사용되는, 하위 타입의 연산자 클래스의 OID입니다 |
| `rngconstruct2 regproc` ([`pg_proc`](catalog-pg-proc.md).`oid` 참조)<br>인수가 2개인 범위 생성자 함수(하한과 상한)의 OID입니다 |
| `rngconstruct3 regproc` ([`pg_proc`](catalog-pg-proc.md).`oid` 참조)<br>인수가 3개인 범위 생성자 함수(하한, 상한, 플래그)의 OID입니다 |
| `rngmltconstruct0 regproc` ([`pg_proc`](catalog-pg-proc.md).`oid` 참조)<br>인수가 0개인 다중 범위 생성자 함수(빈 범위를 구성)의 OID입니다 |
| `rngmltconstruct1 regproc` ([`pg_proc`](catalog-pg-proc.md).`oid` 참조)<br>인수가 1개인 다중 범위 생성자 함수(단일 범위에서 다중 범위를 구성하며 캐스트 함수로도 사용됨)의 OID입니다 |
| `rngmltconstruct2 regproc` ([`pg_proc`](catalog-pg-proc.md).`oid` 참조)<br>인수가 2개인 다중 범위 생성자 함수(범위의 배열에서 다중 범위를 구성)의 OID입니다 |
| `rngcanonical regproc` ([`pg_proc`](catalog-pg-proc.md).`oid` 참조)<br>범위 값을 정규 형식으로 변환하는 함수의 OID이며, 없으면 0입니다 |
| `rngsubdiff regproc` ([`pg_proc`](catalog-pg-proc.md).`oid` 참조)<br>두 요소 값의 차이를 `double precision`으로 반환하는 함수의 OID이며, 없으면 0입니다 |

`rngsubopc`(요소 타입이 콜레이션 가능하면 `rngcollation`도 함께)는 범위 타입이 사용하는 정렬 순서를 결정합니다. `rngcanonical`은 요소 타입이 이산적일 때 사용됩니다. `rngsubdiff`는 선택 사항이지만, 범위 타입에 대한 GiST 인덱스의 성능을 향상시키려면 제공해야 합니다.
