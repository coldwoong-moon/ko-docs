<!-- 원문: https://www.postgresql.org/docs/19/queries-select-lists.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 7.3. 선택 목록 {#QUERIES-SELECT-LISTS}

앞 절에서 본 것처럼 `SELECT` 명령의 테이블 표현식은 테이블과 뷰를 결합하고, 행을 제거하고, 그룹화하는 등의 과정을 거쳐 중간 가상 테이블을 구성합니다. 이 테이블은 마지막으로 *SELECT 목록*의 처리로 전달됩니다. SELECT 목록은 중간 테이블의 어느 *열*을 실제로 출력할지 결정합니다.

## 7.3.1. SELECT 목록 항목 {#QUERIES-SELECT-LIST-ITEMS}

가장 간단한 종류의 SELECT 목록은 테이블 표현식이 생성하는 모든 열을 내보내는 `*`입니다. 그렇지 않은 경우 SELECT 목록은 쉼표로 구분된 값 표현식([4.2절](sql-expressions.md)에 정의됨)의 목록입니다. 예를 들어 열 이름의 목록일 수 있습니다.

```sql
SELECT a, b, c FROM ...
```

열 이름 `a`, `b`, `c`는 `FROM` 절에서 참조하는 테이블의 실제 열 이름이거나, [7.2.1.2절](queries-table-expressions.md#QUERIES-TABLE-ALIASES)에서 설명한 대로 부여한 별칭입니다. SELECT 목록에서 사용할 수 있는 이름 공간은 `WHERE` 절과 같습니다. 단, 그룹화를 사용하면 `HAVING` 절과 같습니다.

둘 이상의 테이블에 같은 이름의 열이 있으면 다음과 같이 테이블 이름도 지정해야 합니다.

```sql
SELECT tbl1.a, tbl2.a, tbl1.b FROM ...
```

여러 테이블을 다룰 때는 특정 테이블의 모든 열을 요청하는 것도 유용할 수 있습니다.

```sql
SELECT tbl1.*, tbl2.a FROM ...
```

`table_name.*` 표기에 관한 자세한 내용은 [8.16.5절](rowtypes.md#ROWTYPES-USAGE)을 참고하세요.

SELECT 목록에 임의의 값 표현식을 사용하면 개념적으로 반환되는 테이블에 새 가상 열이 추가됩니다. 값 표현식은 각 결과 행마다 한 번씩, 열 참조를 그 행의 값으로 대체하여 평가됩니다. 하지만 SELECT 목록의 표현식이 `FROM` 절의 테이블 표현식에 있는 열을 반드시 참조할 필요는 없습니다. 예를 들어 상수 산술 표현식일 수도 있습니다.

## 7.3.2. 열 레이블 {#QUERIES-COLUMN-LABELS}

`ORDER BY` 절에서 사용하거나 클라이언트 애플리케이션이 표시하는 것과 같은 후속 처리를 위해 SELECT 목록의 항목에 이름을 할당할 수 있습니다. 예를 들면 다음과 같습니다.

```sql
SELECT a AS value, b + c AS sum FROM ...
```

`AS`를 사용하여 출력 열 이름을 지정하지 않으면 시스템이 기본 열 이름을 할당합니다. 단순한 열 참조의 경우 참조된 열의 이름입니다. 함수 호출의 경우 함수의 이름입니다. 복잡한 표현식의 경우 시스템이 일반적인 이름을 생성합니다.

`AS` 키워드는 보통 선택 사항이지만, 원하는 열 이름이 PostgreSQL 키워드와 일치하는 일부 경우에는 모호함을 피하기 위해 `AS`를 쓰거나 열 이름을 큰따옴표로 묶어야 합니다. ([부록 C](https://www.postgresql.org/docs/19/sql-keywords-appendix.html)에 열 레이블로 사용할 때 `AS`가 필요한 키워드가 나와 있습니다.) 예를 들어 `FROM`은 그런 키워드 가운데 하나이므로 다음은 작동하지 않습니다.

```sql
SELECT a from, b + c AS sum FROM ...
```

하지만 다음은 둘 다 작동합니다.

```sql
SELECT a AS from, b + c AS sum FROM ...
SELECT a "from", b + c AS sum FROM ...
```

앞으로 추가될 수 있는 키워드에 대해 가장 안전하게 대비하려면, 항상 `AS`를 쓰거나 출력 열 이름을 큰따옴표로 묶는 것이 좋습니다.

!!! note "Note"

    여기에서 출력 열의 이름을 지정하는 것은 `FROM` 절에서 하는 것([7.2.1.2절](queries-table-expressions.md#QUERIES-TABLE-ALIASES) 참고)과 다릅니다. 같은 열의 이름을 두 번 바꿀 수 있지만, 전달되는 것은 SELECT 목록에서 할당한 이름입니다.

## 7.3.3. `DISTINCT` {#QUERIES-DISTINCT}

SELECT 목록을 처리한 후 결과 테이블에서 선택적으로 중복 행을 제거할 수 있습니다. 이를 지정하려면 `SELECT` 바로 뒤에 `DISTINCT` 키워드를 씁니다.

```text
SELECT DISTINCT select_list ...
```

(`DISTINCT` 대신 `ALL` 키워드를 사용하여 모든 행을 유지하는 기본 동작을 지정할 수 있습니다.)

당연히 두 행은 하나 이상의 열 값이 다르면 서로 다른 것으로 간주됩니다. 이 비교에서 null 값은 서로 같은 것으로 간주됩니다.

또는 어떤 행을 서로 다른 것으로 간주할지 임의의 표현식으로 결정할 수도 있습니다.

```text
SELECT DISTINCT ON (expression [, expression ...]) select_list ...
```

여기에서 `expression`은 모든 행에 대해 평가되는 임의의 값 표현식입니다. 모든 표현식이 같은 행 집합은 중복으로 간주되며, 집합의 첫 번째 행만 출력에 유지됩니다. `DISTINCT` 필터에 도달하는 행의 순서가 고유함을 보장할 만큼 충분한 열로 쿼리를 정렬하지 않으면, 집합의 "첫 번째 행"은 예측할 수 없다는 점에 유의하세요. (`DISTINCT ON` 처리는 `ORDER BY` 정렬 후에 수행됩니다.)

`DISTINCT ON` 절은 SQL 표준의 일부가 아니며, 결과가 불확정적일 수 있기 때문에 나쁜 스타일로 간주되기도 합니다. `GROUP BY`와 `FROM`의 서브쿼리를 적절히 사용하면 이 구성을 피할 수 있지만, 가장 편리한 대안인 경우가 많습니다.
