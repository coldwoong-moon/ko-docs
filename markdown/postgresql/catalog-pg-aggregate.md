<!-- 원문: https://www.postgresql.org/docs/19/catalog-pg-aggregate.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 52.2. `pg_aggregate` {#CATALOG-PG-AGGREGATE}

`pg_aggregate` 카탈로그는 집계 함수에 대한 정보를 저장합니다. 집계 함수는 값의 집합(보통 쿼리 조건과 일치하는 각 행의 한 열)에 대해 동작하여 그 모든 값에서 계산한 단일 값을 반환하는 함수입니다. 대표적인 집계 함수로 `sum`, `count`, `max`가 있습니다. `pg_aggregate`의 각 항목은 [`pg_proc`](catalog-pg-proc.md)에 있는 항목의 확장입니다. `pg_proc` 항목에는 집계의 이름, 입력 및 출력 데이터 타입, 그리고 일반 함수와 비슷한 다른 정보가 들어 있습니다.

**표 52.2. `pg_aggregate` 열**

| 열 타입<br>설명 |
| --- |
| `aggfnoid regproc` ([`pg_proc`](catalog-pg-proc.md).`oid` 참조)<br>집계 함수의 `pg_proc` OID입니다 |
| `aggkind char`<br>집계 종류입니다. "일반" 집계는 `n`, "순서 집합" 집계는 `o`, "가상 집합" 집계는 `h`입니다 |
| `aggnumdirectargs int2`<br>순서 집합 집계 또는 가상 집합 집계의 직접(집계되지 않는) 인수의 수입니다. 가변 배열은 인수 하나로 셉니다. `pronargs`와 같으면 집계는 가변 인수를 받아야 하며, 가변 배열은 마지막 직접 인수뿐 아니라 집계되는 인수도 설명합니다. 일반 집계에서는 항상 0입니다. |
| `aggtransfn regproc` ([`pg_proc`](catalog-pg-proc.md).`oid` 참조)<br>전이 함수입니다 |
| `aggfinalfn regproc` ([`pg_proc`](catalog-pg-proc.md).`oid` 참조)<br>최종 함수입니다(없으면 0) |
| `aggcombinefn regproc` ([`pg_proc`](catalog-pg-proc.md).`oid` 참조)<br>결합 함수입니다(없으면 0) |
| `aggserialfn regproc` ([`pg_proc`](catalog-pg-proc.md).`oid` 참조)<br>직렬화 함수입니다(없으면 0) |
| `aggdeserialfn regproc` ([`pg_proc`](catalog-pg-proc.md).`oid` 참조)<br>역직렬화 함수입니다(없으면 0) |
| `aggmtransfn regproc` ([`pg_proc`](catalog-pg-proc.md).`oid` 참조)<br>이동 집계 모드의 정방향 전이 함수입니다(없으면 0) |
| `aggminvtransfn regproc` ([`pg_proc`](catalog-pg-proc.md).`oid` 참조)<br>이동 집계 모드의 역방향 전이 함수입니다(없으면 0) |
| `aggmfinalfn regproc` ([`pg_proc`](catalog-pg-proc.md).`oid` 참조)<br>이동 집계 모드의 최종 함수입니다(없으면 0) |
| `aggfinalextra bool`<br>`aggfinalfn`에 추가 더미 인수를 전달하면 true입니다 |
| `aggmfinalextra bool`<br>`aggmfinalfn`에 추가 더미 인수를 전달하면 true입니다 |
| `aggfinalmodify char`<br>`aggfinalfn`이 전이 상태 값을 수정하는지 여부입니다. 읽기 전용이면 `r`, `aggfinalfn` 이후에 `aggtransfn`을 적용할 수 없으면 `s`, 값에 쓰면 `w`입니다 |
| `aggmfinalmodify char`<br>`aggfinalmodify`와 같지만 `aggmfinalfn`에 대한 것입니다 |
| `aggsortop oid` ([`pg_operator`](catalog-pg-operator.md).`oid` 참조)<br>연결된 정렬 연산자입니다(없으면 0) |
| `aggtranstype oid` ([`pg_type`](catalog-pg-type.md).`oid` 참조)<br>집계 함수의 내부 전이(상태) 데이터의 데이터 타입입니다 |
| `aggtransspace int4`<br>전이 상태 데이터의 대략적인 평균 크기(바이트)입니다. 양수 값은 추정치를 제공하고, 0은 기본 추정치를 사용함을 의미합니다. 음수 값은 집계가 입력 행을 누적하는 경우(예: array_agg, string_agg)처럼 상태 데이터의 크기가 제한 없이 커질 수 있음을 나타냅니다. |
| `aggmtranstype oid` ([`pg_type`](catalog-pg-type.md).`oid` 참조)<br>이동 집계 모드에서 집계 함수의 내부 전이(상태) 데이터의 데이터 타입입니다(없으면 0) |
| `aggmtransspace int4`<br>이동 집계 모드에서 전이 상태 데이터의 대략적인 평균 크기(바이트)이며, 기본 추정치를 사용하면 0입니다 |
| `agginitval text`<br>전이 상태의 초깃값입니다. 초깃값을 외부 문자열 표현으로 담은 텍스트 필드입니다. 이 필드가 null이면 전이 상태 값은 null로 시작합니다. |
| `aggminitval text`<br>이동 집계 모드에서 전이 상태의 초깃값입니다. 초깃값을 외부 문자열 표현으로 담은 텍스트 필드입니다. 이 필드가 null이면 전이 상태 값은 null로 시작합니다. |

새 집계 함수는 [`CREATE AGGREGATE`](sql-createaggregate.md) 명령으로 등록합니다. 집계 함수 작성과 전이 함수의 의미 등에 대한 자세한 내용은 [36.12절](xaggr.md)을 참고하세요.
