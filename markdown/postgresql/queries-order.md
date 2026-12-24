<!-- 원문: https://www.postgresql.org/docs/19/queries-order.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 7.5. 행 정렬하기 (`ORDER BY`) {#QUERIES-ORDER}

쿼리가 출력 테이블을 생성한 후(SELECT 목록을 처리한 후) 선택적으로 정렬할 수 있습니다. 정렬을 선택하지 않으면 행은 지정되지 않은 순서로 반환됩니다. 이 경우 실제 순서는 스캔 및 조인 플랜 유형과 디스크에서의 순서에 따라 달라지지만, 이에 의존해서는 안 됩니다. 특정한 출력 순서는 정렬 단계를 명시적으로 선택한 경우에만 보장할 수 있습니다.

`ORDER BY` 절은 정렬 순서를 지정합니다.

```text
SELECT select_list
    FROM table_expression
    ORDER BY sort_expression1 [ASC | DESC] [NULLS { FIRST | LAST }]
             [, sort_expression2 [ASC | DESC] [NULLS { FIRST | LAST }] ...]
```

정렬 표현식은 쿼리의 SELECT 목록에서 유효한 어떤 표현식이든 될 수 있습니다. 예를 들면 다음과 같습니다.

```sql
SELECT a, b FROM table1 ORDER BY a + b, c;
```

둘 이상의 표현식을 지정하면, 앞의 값이 같은 행을 정렬하는 데 뒤의 값을 사용합니다. 각 표현식 뒤에는 선택적으로 `ASC`나 `DESC` 키워드를 붙여 정렬 방향을 오름차순이나 내림차순으로 설정할 수 있습니다. `ASC` 순서가 기본값입니다. 오름차순은 더 작은 값을 먼저 두며, 여기에서 "더 작다"는 `<` 연산자로 정의됩니다. 마찬가지로 내림차순은 `>` 연산자로 결정됩니다. [^1]

`NULLS FIRST`와 `NULLS LAST` 옵션을 사용하여 정렬 순서에서 null이 null이 아닌 값의 앞에 나타날지 뒤에 나타날지 결정할 수 있습니다. 기본적으로 null 값은 null이 아닌 모든 값보다 큰 것처럼 정렬됩니다. 즉 `DESC` 순서에서는 `NULLS FIRST`가 기본값이고, 그 밖에는 `NULLS LAST`가 기본값입니다.

정렬 옵션은 각 정렬 열마다 독립적으로 적용된다는 점에 유의하세요. 예를 들어 `ORDER BY x, y DESC`는 `ORDER BY x ASC, y DESC`를 의미하며, `ORDER BY x DESC, y DESC`와 같지 않습니다.

`sort_expression`은 다음과 같이 출력 열의 열 레이블이나 번호일 수도 있습니다.

```sql
SELECT a + b AS sum, c FROM table1 ORDER BY sum;
SELECT a, max(b) FROM table1 GROUP BY a ORDER BY 1;
```

둘 다 첫 번째 출력 열로 정렬합니다. 출력 열 이름은 단독으로 써야 합니다. 즉 표현식에서 사용할 수 없습니다. 예를 들어 다음은 올바르지 *않습니다*.

```sql
SELECT a + b AS sum, c FROM table1 ORDER BY sum + c;          -- wrong
```

이 제한은 모호함을 줄이기 위한 것입니다. `ORDER BY` 항목이 출력 열 이름이나 테이블 표현식의 열과 모두 일치할 수 있는 단순한 이름이면 여전히 모호합니다. 이런 경우에는 출력 열을 사용합니다. 이는 `AS`를 사용하여 출력 열의 이름을 다른 테이블 열의 이름과 일치하게 바꾼 경우에만 혼란을 일으킵니다.

`ORDER BY`는 `UNION`, `INTERSECT` 또는 `EXCEPT` 조합의 결과에 적용할 수 있지만, 이 경우 표현식이 아니라 출력 열 이름이나 번호로만 정렬할 수 있습니다.

[^1]: 실제로 PostgreSQL은 표현식의 데이터 타입에 대한 *기본 B-tree 연산자 클래스*를 사용하여 `ASC`와 `DESC`의 정렬 순서를 결정합니다. 관례적으로 데이터 타입은 `<`와 `>` 연산자가 이 정렬 순서에 대응하도록 설정되지만, 사용자 정의 데이터 타입의 설계자는 다르게 만들 수도 있습니다.
