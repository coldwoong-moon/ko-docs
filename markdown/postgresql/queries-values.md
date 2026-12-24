<!-- 원문: https://www.postgresql.org/docs/19/queries-values.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 7.7. `VALUES` 목록 {#QUERIES-VALUES}

`VALUES`는 디스크에 테이블을 실제로 생성하고 채우지 않고도 쿼리에서 사용할 수 있는 "상수 테이블"을 생성하는 방법을 제공합니다. 구문은 다음과 같습니다.

```text
VALUES ( expression [, ...] ) [, ...]
```

괄호로 묶은 각 표현식 목록은 테이블의 행 하나를 생성합니다. 모든 목록은 요소의 수(즉, 테이블의 열 수)가 같아야 하며, 각 목록에서 대응하는 항목의 데이터 타입은 호환되어야 합니다. 결과의 각 열에 할당되는 실제 데이터 타입은 `UNION`과 같은 규칙을 사용하여 결정됩니다([10.5절](typeconv-union-case.md) 참고).

예를 들어 다음은

```sql
VALUES (1, 'one'), (2, 'two'), (3, 'three');
```

두 개의 열과 세 개의 행으로 이루어진 테이블을 반환합니다. 이는 사실상 다음과 동등합니다.

```sql
SELECT 1 AS column1, 'one' AS column2
UNION ALL
SELECT 2, 'two'
UNION ALL
SELECT 3, 'three';
```

기본적으로 PostgreSQL은 `VALUES` 테이블의 열에 `column1`, `column2` 등의 이름을 할당합니다. 열 이름은 SQL 표준에 지정되어 있지 않고 데이터베이스 시스템마다 다르게 처리하므로, 보통 다음과 같이 테이블 별칭 목록으로 기본 이름을 재정의하는 것이 좋습니다.

```text
=> SELECT * FROM (VALUES (1, 'one'), (2, 'two'), (3, 'three')) AS t (num,letter);
 num | letter
-----+--------
   1 | one
   2 | two
   3 | three
(3 rows)
```

구문상 표현식 목록이 뒤따르는 `VALUES`는 다음과 동등하게 취급되며,

```text
SELECT select_list FROM table_expression
```

`SELECT`가 나타날 수 있는 곳이면 어디든 나타날 수 있습니다. 예를 들어 `UNION`의 일부로 사용하거나 `sort_specification`(`ORDER BY`, `LIMIT`, `OFFSET`)을 붙일 수 있습니다. `VALUES`는 `INSERT` 명령의 데이터 소스로 가장 흔히 사용하며, 그다음으로는 서브쿼리로 흔히 사용합니다.

자세한 정보는 [VALUES](sql-values.md)를 참고하세요.
