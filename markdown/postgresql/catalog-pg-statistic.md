<!-- 원문: https://www.postgresql.org/docs/19/catalog-pg-statistic.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 52.51. `pg_statistic` {#CATALOG-PG-STATISTIC}

`pg_statistic` 카탈로그는 데이터베이스의 내용에 대한 통계 데이터를 저장합니다. 항목은 [`ANALYZE`](sql-analyze.md)가 생성하고 이후 쿼리 플래너가 사용합니다. 최신 상태라고 가정하더라도 모든 통계 데이터는 본질적으로 근사값이라는 점에 유의하세요.

보통 분석된 테이블 열마다 `stainherit` = `false`인 항목이 하나씩 있습니다. 테이블에 상속 자식이나 파티션이 있으면 `stainherit` = `true`인 두 번째 항목도 생성됩니다. 이 행은 상속 트리 전체에 대한 열의 통계, 즉 `SELECT column FROM table*`로 보게 될 데이터의 통계를 나타내는 반면, `stainherit` = `false` 행은 `SELECT column FROM ONLY table`의 결과를 나타냅니다.

`pg_statistic`은 인덱스 표현식의 값에 대한 통계 데이터도 저장합니다. 이는 실제 데이터 열인 것처럼 설명되며, 특히 `starelid`는 인덱스를 참조합니다. 하지만 표현식이 아닌 일반 인덱스 열에 대해서는 기반 테이블 열의 항목과 중복되므로 항목을 만들지 않습니다. 현재 인덱스 표현식의 항목은 항상 `stainherit` = `false`입니다.

데이터의 종류에 따라 적절한 통계의 종류가 다를 수 있으므로, `pg_statistic`은 저장하는 통계의 종류에 대해 많은 것을 가정하지 않도록 설계되었습니다. (null 여부 같은) 극히 일반적인 통계만 `pg_statistic`에 전용 열이 있습니다. 그 외의 모든 것은 "슬롯"에 저장됩니다. 슬롯은 연결된 열의 그룹이며, 그 내용은 슬롯의 열 중 하나에 있는 코드 번호로 식별됩니다. 자세한 내용은 `src/include/catalog/pg_statistic.h`를 참고하세요.

테이블 내용에 대한 통계 정보조차 민감한 것으로 간주될 수 있으므로 `pg_statistic`은 공개적으로 읽을 수 있어서는 안 됩니다. (예: 급여 열의 최솟값과 최댓값은 꽤 흥미로울 수 있습니다.) [`pg_stats`](view-pg-stats.md)는 현재 사용자가 읽을 수 있는 테이블에 대한 정보만 노출하는, 공개적으로 읽을 수 있는 `pg_statistic`에 대한 뷰입니다.

**표 52.51. `pg_statistic` 열**

| 열 타입<br>설명 |
| --- |
| `starelid oid` ([`pg_class`](catalog-pg-class.md).`oid` 참조)<br>설명된 열이 속한 테이블 또는 인덱스입니다 |
| `staattnum int2` ([`pg_attribute`](catalog-pg-attribute.md).`attnum` 참조)<br>설명된 열의 번호입니다 |
| `stainherit bool`<br>참이면 통계에 지정된 릴레이션의 값뿐만 아니라 자식 테이블의 값도 포함됩니다 |
| `stanullfrac float4`<br>열의 항목 중 null인 비율입니다 |
| `stawidth int4`<br>null이 아닌 항목의 평균 저장 너비(바이트)입니다 |
| `stadistinct float4`<br>열에 있는 서로 다른 null이 아닌 데이터 값의 수입니다. 0보다 큰 값은 서로 다른 값의 실제 수입니다. 0보다 작은 값은 테이블 행 수에 대한 승수의 음수입니다. 예를 들어 값의 약 80%가 null이 아니고 각 null이 아닌 값이 평균적으로 약 두 번 나타나는 열은 `stadistinct` = -0.4로 나타낼 수 있습니다. 0 값은 서로 다른 값의 수를 알 수 없음을 의미합니다. |
| `stakindN int2`<br>`pg_statistic` 행의 `N`번째 "슬롯"에 저장된 통계의 종류를 나타내는 코드 번호입니다. |
| `staopN oid` ([`pg_operator`](catalog-pg-operator.md).`oid` 참조)<br>`N`번째 "슬롯"에 저장된 통계를 도출하는 데 사용된 연산자입니다. 예를 들어 히스토그램 슬롯은 데이터의 정렬 순서를 정의하는 `<` 연산자를 보여 줍니다. 통계 종류에 연산자가 필요하지 않으면 0입니다. |
| `stacollN oid` ([`pg_collation`](catalog-pg-collation.md).`oid` 참조)<br>`N`번째 "슬롯"에 저장된 통계를 도출하는 데 사용된 콜레이션입니다. 예를 들어 콜레이션 가능한 열의 히스토그램 슬롯은 데이터의 정렬 순서를 정의하는 콜레이션을 보여 줍니다. 콜레이션할 수 없는 데이터이면 0입니다. |
| `stanumbersN float4[]`<br>`N`번째 "슬롯"에 대한 적절한 종류의 수치 통계이며, 슬롯 종류에 수치 값이 포함되지 않으면 null입니다 |
| `stavaluesN anyarray`<br>`N`번째 "슬롯"에 대한 적절한 종류의 열 데이터 값이며, 슬롯 종류가 데이터 값을 저장하지 않으면 null입니다. 각 배열의 요소 값은 실제로 특정 열의 데이터 타입이거나 배열의 요소 타입 같은 관련 타입이므로, 이 열들의 타입을 `anyarray`보다 더 구체적으로 정의할 방법은 없습니다. |
