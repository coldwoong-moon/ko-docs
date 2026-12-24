<!-- 원문: https://www.postgresql.org/docs/19/intagg.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# F.18. intagg: 정수 집계기와 열거기 {#INTAGG}

`intagg` 모듈은 정수 집계기와 열거기를 제공합니다. 기능의 상위 집합을 제공하는 내장 함수가 있으므로 `intagg`는 이제 구식입니다. 하지만 이 모듈은 내장 함수를 감싸는 호환성 래퍼로 여전히 제공됩니다.

## F.18.1. 함수 {#INTAGG-FUNCTIONS}

집계기는 입력된 정수가 정확히 그대로 들어 있는 정수 배열을 만드는 집계 함수 `int_array_aggregate(integer)`입니다. 이는 모든 배열 타입에 대해 같은 일을 하는 `array_agg`의 래퍼입니다.

열거기는 `setof integer`를 반환하는 함수 `int_array_enum(integer[])`입니다. 이는 본질적으로 집계기의 역연산으로, 정수 배열이 주어지면 이를 행의 집합으로 펼칩니다. 이는 모든 배열 타입에 대해 같은 일을 하는 `unnest`의 래퍼입니다.

## F.18.2. 사용 예시 {#INTAGG-SAMPLES}

많은 데이터베이스 시스템에는 다대다 테이블이라는 개념이 있습니다. 이런 테이블은 보통 인덱스가 있는 두 테이블 사이에 있습니다. 예를 들면 다음과 같습니다.

```sql
CREATE TABLE left_table  (id INT PRIMARY KEY, ...);
CREATE TABLE right_table (id INT PRIMARY KEY, ...);
CREATE TABLE many_to_many(id_left  INT REFERENCES left_table,
                          id_right INT REFERENCES right_table);
```

이 테이블은 보통 다음과 같이 사용합니다.

```sql
SELECT right_table.*
FROM right_table JOIN many_to_many ON (right_table.id = many_to_many.id_right)
WHERE many_to_many.id_left = item;
```

이 쿼리는 왼쪽 테이블의 한 항목에 대해 오른쪽 테이블의 모든 항목을 반환합니다. 이는 SQL에서 매우 흔한 구문입니다.

그런데 `many_to_many` 테이블에 항목이 매우 많으면 이 방법이 번거로울 수 있습니다. 이런 조인은 흔히 인덱스 스캔을 일으키고, 특정한 왼쪽 항목에 대해 테이블의 오른쪽 항목마다 가져오기를 일으킵니다. 매우 동적인 시스템이라면 할 수 있는 일이 별로 없습니다. 하지만 상당히 정적인 데이터가 있다면 집계기로 요약 테이블을 만들 수 있습니다.

```sql
CREATE TABLE summary AS
  SELECT id_left, int_array_aggregate(id_right) AS rights
  FROM many_to_many
  GROUP BY id_left;
```

이렇게 하면 왼쪽 항목마다 행이 하나씩 있고 오른쪽 항목의 배열이 있는 테이블이 만들어집니다. 배열을 사용할 방법이 없으면 이는 별로 쓸모가 없으며, 그래서 배열 열거기가 있습니다. 다음과 같이 할 수 있습니다

```sql
SELECT id_left, int_array_enum(rights) FROM summary WHERE id_left = item;
```

`int_array_enum`을 사용하는 위의 쿼리는 다음과 같은 결과를 내놓습니다

```sql
SELECT id_left, id_right FROM many_to_many WHERE id_left = item;
```

차이점은 요약 테이블에 대한 쿼리는 테이블에서 행 하나만 가져오면 되지만, `many_to_many`에 대한 직접 쿼리는 인덱스 스캔을 하고 각 항목에 대해 행을 가져와야 한다는 것입니다.

한 시스템에서 `EXPLAIN`은 비용이 8488인 쿼리가 비용 329로 줄어든 것을 보여 주었습니다. 원래 쿼리는 `many_to_many` 테이블이 관련된 조인이었으며, 다음으로 교체되었습니다.

```sql
SELECT id_right, count(id_right) FROM
  ( SELECT id_left, int_array_enum(rights) AS id_right
    FROM summary
    JOIN (SELECT id FROM left_table
          WHERE id = item) AS lefts
    ON (summary.id_left = lefts.id)
  ) AS list
  GROUP BY id_right
  ORDER BY count DESC;
```
