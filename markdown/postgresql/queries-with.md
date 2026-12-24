<!-- 원문: https://www.postgresql.org/docs/19/queries-with.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 7.8. `WITH` 쿼리 (공통 테이블 표현식) {#QUERIES-WITH}

`WITH`는 더 큰 쿼리에서 사용할 보조 문을 작성하는 방법을 제공합니다. 흔히 공통 테이블 표현식(Common Table Expression) 또는 CTE라고 하는 이러한 문은 하나의 쿼리에서만 존재하는 임시 테이블을 정의하는 것으로 생각할 수 있습니다. `WITH` 절의 각 보조 문은 `SELECT`, `INSERT`, `UPDATE`, `DELETE` 또는 `MERGE`일 수 있으며, `WITH` 절 자체는 역시 `SELECT`, `INSERT`, `UPDATE`, `DELETE` 또는 `MERGE`일 수 있는 기본 문에 붙습니다.

## 7.8.1. `WITH` 안의 `SELECT` {#QUERIES-WITH-SELECT}

`WITH` 안의 `SELECT`의 기본적인 가치는 복잡한 쿼리를 더 단순한 부분으로 나누는 것입니다. 예를 들면 다음과 같습니다.

```sql
WITH regional_sales AS (
    SELECT region, SUM(amount) AS total_sales
    FROM orders
    GROUP BY region
), top_regions AS (
    SELECT region
    FROM regional_sales
    WHERE total_sales > (SELECT SUM(total_sales)/10 FROM regional_sales)
)
SELECT region,
       product,
       SUM(quantity) AS product_units,
       SUM(amount) AS product_sales
FROM orders
WHERE region IN (SELECT region FROM top_regions)
GROUP BY region, product;
```

이 쿼리는 판매 상위 지역에서만 제품별 판매 총계를 표시합니다. `WITH` 절은 `regional_sales`와 `top_regions`라는 두 개의 보조 문을 정의합니다. `regional_sales`의 출력은 `top_regions`에서 사용되고, `top_regions`의 출력은 기본 `SELECT` 쿼리에서 사용됩니다. 이 예제는 `WITH` 없이 작성할 수도 있지만, 두 수준으로 중첩된 하위 `SELECT`가 필요했을 것입니다. 이 방식이 따라가기 조금 더 쉽습니다.

## 7.8.2. 재귀 쿼리 {#QUERIES-WITH-RECURSIVE}

선택적인 `RECURSIVE` 한정어는 `WITH`를 단순한 구문상의 편의에서, 표준 SQL로는 달리 할 수 없는 일을 해내는 기능으로 바꿉니다. `RECURSIVE`를 사용하면 `WITH` 쿼리가 자신의 출력을 참조할 수 있습니다. 매우 간단한 예는 1부터 100까지의 정수를 더하는 다음 쿼리입니다.

```sql
WITH RECURSIVE t(n) AS (
    VALUES (1)
  UNION ALL
    SELECT n+1 FROM t WHERE n < 100
)
SELECT sum(n) FROM t;
```

재귀 `WITH` 쿼리의 일반적인 형식은 항상 *비재귀 항*, `UNION`(또는 `UNION ALL`), *재귀 항*의 순서이며, 재귀 항에만 쿼리 자신의 출력에 대한 참조가 들어갈 수 있습니다. 이런 쿼리는 다음과 같이 실행됩니다.

**재귀 쿼리 평가**

1.  비재귀 항을 평가합니다. `UNION`의 경우(`UNION ALL`은 해당하지 않음) 중복 행을 버립니다. 남은 모든 행을 재귀 쿼리의 결과에 포함하고, 임시 *작업 테이블*에도 넣습니다.

2.  작업 테이블이 비어 있지 않은 동안 다음 단계를 반복합니다.

    1.  재귀적 자기 참조를 작업 테이블의 현재 내용으로 대체하여 재귀 항을 평가합니다. `UNION`의 경우(`UNION ALL`은 해당하지 않음) 중복 행과 이전 결과 행과 중복되는 행을 버립니다. 남은 모든 행을 재귀 쿼리의 결과에 포함하고, 임시 *중간 테이블*에도 넣습니다.

    2.  작업 테이블의 내용을 중간 테이블의 내용으로 바꾼 다음 중간 테이블을 비웁니다.

!!! note "Note"

    `RECURSIVE`를 사용하면 쿼리를 재귀적으로 지정할 수 있지만, 내부적으로 이런 쿼리는 반복적으로 평가됩니다.

위의 예제에서 작업 테이블에는 각 단계마다 행이 하나만 있으며, 연속된 단계에서 1부터 100까지의 값을 갖습니다. 100번째 단계에서는 `WHERE` 절 때문에 출력이 없으므로 쿼리가 종료됩니다.

재귀 쿼리는 보통 계층적 데이터나 트리 구조의 데이터를 다루는 데 사용합니다. 유용한 예는 직접 포함 관계만 나타내는 테이블이 주어졌을 때 제품의 직접 및 간접 하위 부품을 모두 찾는 다음 쿼리입니다.

```sql
WITH RECURSIVE included_parts(sub_part, part, quantity) AS (
    SELECT sub_part, part, quantity FROM parts WHERE part = 'our_product'
  UNION ALL
    SELECT p.sub_part, p.part, p.quantity * pr.quantity
    FROM included_parts pr, parts p
    WHERE p.part = pr.sub_part
)
SELECT sub_part, SUM(quantity) AS total_quantity
FROM included_parts
GROUP BY sub_part
```

### 7.8.2.1. 검색 순서 {#QUERIES-WITH-SEARCH}

재귀 쿼리를 사용하여 트리 순회를 계산할 때 결과를 깊이 우선이나 너비 우선 순서로 정렬하고 싶을 수 있습니다. 다른 데이터 열과 함께 정렬용 열을 계산하고 마지막에 그 열을 사용하여 결과를 정렬하면 됩니다. 이렇게 해도 쿼리 평가가 행을 방문하는 순서를 실제로 제어하지는 않는다는 점에 유의하세요. SQL에서 늘 그렇듯이 그것은 구현에 따라 다릅니다. 이 방식은 단지 나중에 결과를 정렬하는 편리한 방법을 제공할 뿐입니다.

깊이 우선 순서를 만들려면 각 결과 행에 대해 지금까지 방문한 행의 배열을 계산합니다. 예를 들어 `link` 필드를 사용하여 `tree` 테이블을 검색하는 다음 쿼리를 생각해 보세요.

```sql
WITH RECURSIVE search_tree(id, link, data) AS (
    SELECT t.id, t.link, t.data
    FROM tree t
  UNION ALL
    SELECT t.id, t.link, t.data
    FROM tree t, search_tree st
    WHERE t.id = st.link
)
SELECT * FROM search_tree;
```

깊이 우선 정렬 정보를 추가하려면 다음과 같이 쓸 수 있습니다.

```sql
WITH RECURSIVE search_tree(id, link, data, path) AS (
    SELECT t.id, t.link, t.data, ARRAY[t.id]
    FROM tree t
  UNION ALL
    SELECT t.id, t.link, t.data, path || t.id
    FROM tree t, search_tree st
    WHERE t.id = st.link
)
SELECT * FROM search_tree ORDER BY path;
```

행을 식별하는 데 둘 이상의 필드를 사용해야 하는 일반적인 경우에는 행의 배열을 사용합니다. 예를 들어 `f1`과 `f2` 필드를 추적해야 한다면 다음과 같습니다.

```sql
WITH RECURSIVE search_tree(id, link, data, path) AS (
    SELECT t.id, t.link, t.data, ARRAY[ROW(t.f1, t.f2)]
    FROM tree t
  UNION ALL
    SELECT t.id, t.link, t.data, path || ROW(t.f1, t.f2)
    FROM tree t, search_tree st
    WHERE t.id = st.link
)
SELECT * FROM search_tree ORDER BY path;
```

!!! tip "Tip"

    필드를 하나만 추적하면 되는 흔한 경우에는 `ROW()` 구문을 생략하세요. 그러면 복합 타입 배열 대신 단순한 배열을 사용할 수 있어 효율이 높아집니다.

너비 우선 순서를 만들려면 검색의 깊이를 추적하는 열을 추가할 수 있습니다. 예를 들면 다음과 같습니다.

```sql
WITH RECURSIVE search_tree(id, link, data, depth) AS (
    SELECT t.id, t.link, t.data, 0
    FROM tree t
  UNION ALL
    SELECT t.id, t.link, t.data, depth + 1
    FROM tree t, search_tree st
    WHERE t.id = st.link
)
SELECT * FROM search_tree ORDER BY depth;
```

안정적인 정렬을 얻으려면 데이터 열을 보조 정렬 열로 추가합니다.

!!! tip "Tip"

    재귀 쿼리 평가 알고리즘은 너비 우선 검색 순서로 출력을 생성합니다. 하지만 이는 구현 세부 사항이므로 이에 의존하는 것은 바람직하지 않을 수 있습니다. 각 수준 안에서 행의 순서는 분명히 정의되어 있지 않으므로, 어떤 경우든 명시적인 정렬이 필요할 수 있습니다.

깊이 우선이나 너비 우선 정렬 열을 계산하는 내장 구문이 있습니다. 예를 들면 다음과 같습니다.

```sql
WITH RECURSIVE search_tree(id, link, data) AS (
    SELECT t.id, t.link, t.data
    FROM tree t
  UNION ALL
    SELECT t.id, t.link, t.data
    FROM tree t, search_tree st
    WHERE t.id = st.link
) SEARCH DEPTH FIRST BY id SET ordercol
SELECT * FROM search_tree ORDER BY ordercol;

WITH RECURSIVE search_tree(id, link, data) AS (
    SELECT t.id, t.link, t.data
    FROM tree t
  UNION ALL
    SELECT t.id, t.link, t.data
    FROM tree t, search_tree st
    WHERE t.id = st.link
) SEARCH BREADTH FIRST BY id SET ordercol
SELECT * FROM search_tree ORDER BY ordercol;
```

이 구문은 내부적으로 위에서 직접 작성한 형식과 비슷한 것으로 확장됩니다. `SEARCH` 절은 깊이 우선 검색과 너비 우선 검색 가운데 어느 것을 원하는지, 정렬을 위해 추적할 열의 목록, 정렬에 사용할 수 있는 결과 데이터가 들어갈 열 이름을 지정합니다. 그 열은 CTE의 출력 행에 암묵적으로 추가됩니다.

### 7.8.2.2. 순환 감지 {#QUERIES-WITH-CYCLE}

재귀 쿼리를 다룰 때는 쿼리의 재귀 부분이 결국 튜플을 반환하지 않게 되는지 확인하는 것이 중요합니다. 그러지 않으면 쿼리가 무한히 반복됩니다. 때로는 `UNION ALL` 대신 `UNION`을 사용하면 이전 출력 행과 중복되는 행을 버리므로 이 목적을 달성할 수 있습니다. 하지만 순환에 완전히 중복되는 출력 행이 포함되지 않는 경우도 많습니다. 이미 같은 지점에 도달했는지 확인하기 위해 하나 또는 몇 개의 필드만 검사해야 할 수도 있습니다. 이런 상황을 처리하는 표준적인 방법은 이미 방문한 값의 배열을 계산하는 것입니다. 예를 들어 `link` 필드를 사용하여 `graph` 테이블을 검색하는 다음 쿼리를 다시 생각해 보세요.

```sql
WITH RECURSIVE search_graph(id, link, data, depth) AS (
    SELECT g.id, g.link, g.data, 0
    FROM graph g
  UNION ALL
    SELECT g.id, g.link, g.data, sg.depth + 1
    FROM graph g, search_graph sg
    WHERE g.id = sg.link
)
SELECT * FROM search_graph;
```

이 쿼리는 `link` 관계에 순환이 있으면 무한히 반복됩니다. "depth" 출력이 필요하므로 `UNION ALL`을 `UNION`으로 바꾸는 것만으로는 반복이 사라지지 않습니다. 대신 특정 링크 경로를 따라가는 동안 같은 행에 다시 도달했는지 인식해야 합니다. 반복하기 쉬운 쿼리에 `is_cycle`과 `path` 두 열을 추가합니다.

```sql
WITH RECURSIVE search_graph(id, link, data, depth, is_cycle, path) AS (
    SELECT g.id, g.link, g.data, 0,
      false,
      ARRAY[g.id]
    FROM graph g
  UNION ALL
    SELECT g.id, g.link, g.data, sg.depth + 1,
      g.id = ANY(path),
      path || g.id
    FROM graph g, search_graph sg
    WHERE g.id = sg.link AND NOT is_cycle
)
SELECT * FROM search_graph;
```

배열 값은 순환을 막는 것 외에도, 특정 행에 도달하기 위해 거친 "경로"를 나타내므로 그 자체로 유용한 경우가 많습니다.

순환을 인식하기 위해 둘 이상의 필드를 검사해야 하는 일반적인 경우에는 행의 배열을 사용합니다. 예를 들어 `f1`과 `f2` 필드를 비교해야 한다면 다음과 같습니다.

```sql
WITH RECURSIVE search_graph(id, link, data, depth, is_cycle, path) AS (
    SELECT g.id, g.link, g.data, 0,
      false,
      ARRAY[ROW(g.f1, g.f2)]
    FROM graph g
  UNION ALL
    SELECT g.id, g.link, g.data, sg.depth + 1,
      ROW(g.f1, g.f2) = ANY(path),
      path || ROW(g.f1, g.f2)
    FROM graph g, search_graph sg
    WHERE g.id = sg.link AND NOT is_cycle
)
SELECT * FROM search_graph;
```

!!! tip "Tip"

    순환을 인식하는 데 필드를 하나만 검사하면 되는 흔한 경우에는 `ROW()` 구문을 생략하세요. 그러면 복합 타입 배열 대신 단순한 배열을 사용할 수 있어 효율이 높아집니다.

순환 감지를 단순화하는 내장 구문이 있습니다. 위의 쿼리는 다음과 같이 쓸 수도 있으며,

```sql
WITH RECURSIVE search_graph(id, link, data, depth) AS (
    SELECT g.id, g.link, g.data, 1
    FROM graph g
  UNION ALL
    SELECT g.id, g.link, g.data, sg.depth + 1
    FROM graph g, search_graph sg
    WHERE g.id = sg.link
) CYCLE id SET is_cycle USING path
SELECT * FROM search_graph;
```

내부적으로 위의 형식으로 재작성됩니다. `CYCLE` 절은 먼저 순환 감지를 위해 추적할 열의 목록을 지정하고, 그다음 순환이 감지되었는지 나타낼 열 이름을 지정하고, 마지막으로 경로를 추적할 또 다른 열의 이름을 지정합니다. 순환 열과 경로 열은 CTE의 출력 행에 암묵적으로 추가됩니다.

!!! tip "Tip"

    순환 경로 열은 앞 절에서 본 깊이 우선 정렬 열과 같은 방식으로 계산됩니다. 쿼리에는 `SEARCH` 절과 `CYCLE` 절이 모두 있을 수 있지만, 깊이 우선 검색 지정과 순환 감지 지정을 함께 쓰면 중복 계산이 생기므로 `CYCLE` 절만 사용하고 경로 열로 정렬하는 것이 더 효율적입니다. 너비 우선 정렬을 원한다면 `SEARCH`와 `CYCLE`을 모두 지정하는 것이 유용할 수 있습니다.

쿼리가 무한히 반복될지 확실하지 않을 때 테스트하는 유용한 요령은 부모 쿼리에 `LIMIT`를 두는 것입니다. 예를 들어 다음 쿼리는 `LIMIT`가 없으면 영원히 반복됩니다.

```sql
WITH RECURSIVE t(n) AS (
    SELECT 1
  UNION ALL
    SELECT n+1 FROM t
)
SELECT n FROM t LIMIT 100;
```

이 방법은 PostgreSQL의 구현이 부모 쿼리가 실제로 가져가는 만큼만 `WITH` 쿼리의 행을 평가하기 때문에 작동합니다. 다른 시스템은 다르게 작동할 수 있으므로 프로덕션에서 이 요령을 사용하는 것은 권장하지 않습니다. 또한 외부 쿼리가 재귀 쿼리의 결과를 정렬하거나 다른 테이블과 조인하게 하면 보통 작동하지 않습니다. 이런 경우 외부 쿼리는 보통 어차피 `WITH` 쿼리의 출력을 모두 가져오려고 하기 때문입니다.

## 7.8.3. 공통 테이블 표현식의 구체화 {#QUERIES-WITH-CTE-MATERIALIZATION}

`WITH` 쿼리의 유용한 속성은 부모 쿼리나 형제 `WITH` 쿼리가 두 번 이상 참조하더라도 보통 부모 쿼리를 실행할 때마다 한 번만 평가된다는 것입니다. 따라서 여러 곳에서 필요한 비용이 많이 드는 계산을 `WITH` 쿼리에 두어 중복 작업을 피할 수 있습니다. 또 다른 용도는 부작용이 있는 함수가 원하지 않게 여러 번 평가되는 것을 막는 것입니다. 하지만 동전의 뒷면으로, 최적화기는 부모 쿼리의 제한을 여러 번 참조되는 `WITH` 쿼리로 밀어 내릴 수 없습니다. 하나에만 영향을 주어야 할 때 `WITH` 쿼리 출력의 모든 사용에 영향을 줄 수 있기 때문입니다. 여러 번 참조되는 `WITH` 쿼리는 부모 쿼리가 나중에 버릴 수도 있는 행을 억제하지 않고 작성된 그대로 평가됩니다. (하지만 위에서 언급했듯이 쿼리에 대한 참조가 제한된 수의 행만 요구하면 평가가 일찍 중단될 수 있습니다.)

하지만 `WITH` 쿼리가 재귀적이지 않고 부작용이 없으면(즉, volatile 함수가 없는 `SELECT`이면) 부모 쿼리에 합쳐져 두 쿼리 수준을 함께 최적화할 수 있습니다. 기본적으로 부모 쿼리가 `WITH` 쿼리를 한 번만 참조하면 이렇게 되고, 두 번 이상 참조하면 그렇게 되지 않습니다. `MATERIALIZED`를 지정하여 `WITH` 쿼리를 따로 계산하도록 강제하거나, `NOT MATERIALIZED`를 지정하여 부모 쿼리에 병합하도록 강제하여 이 결정을 재정의할 수 있습니다. 후자를 선택하면 `WITH` 쿼리를 중복으로 계산할 위험이 있지만, `WITH` 쿼리를 사용하는 각 곳에서 `WITH` 쿼리 전체 출력의 작은 부분만 필요하다면 여전히 전체적으로 이득일 수 있습니다.

이 규칙의 간단한 예는 다음과 같습니다.

```sql
WITH w AS (
    SELECT * FROM big_table
)
SELECT * FROM w WHERE key = 123;
```

이 `WITH` 쿼리는 합쳐져서 다음과 같은 실행 플랜을 만듭니다.

```sql
SELECT * FROM big_table WHERE key = 123;
```

특히 `key`에 인덱스가 있으면 `key = 123`인 행만 가져오는 데 그 인덱스를 사용할 것입니다. 반면 다음에서는

```sql
WITH w AS (
    SELECT * FROM big_table
)
SELECT * FROM w AS w1 JOIN w AS w2 ON w1.key = w2.ref
WHERE w2.key = 123;
```

`WITH` 쿼리가 구체화되어 `big_table`의 임시 사본을 만들고, 이 사본이 아무 인덱스의 도움 없이 자기 자신과 조인됩니다. 이 쿼리는 다음과 같이 작성하면 훨씬 더 효율적으로 실행됩니다.

```sql
WITH w AS NOT MATERIALIZED (
    SELECT * FROM big_table
)
SELECT * FROM w AS w1 JOIN w AS w2 ON w1.key = w2.ref
WHERE w2.key = 123;
```

이렇게 하면 부모 쿼리의 제한을 `big_table`의 스캔에 직접 적용할 수 있습니다.

`NOT MATERIALIZED`가 바람직하지 않을 수 있는 예는 다음과 같습니다.

```sql
WITH w AS (
    SELECT key, very_expensive_function(val) AS f FROM some_table
)
SELECT * FROM w AS w1 JOIN w AS w2 ON w1.f = w2.f;
```

여기에서는 `WITH` 쿼리를 구체화하므로 `very_expensive_function`이 테이블 행마다 두 번이 아니라 한 번만 평가되는 것이 보장됩니다.

위의 예제는 `WITH`를 `SELECT`와 함께 사용하는 것만 보여 주지만, `INSERT`, `UPDATE`, `DELETE`, `MERGE`에도 같은 방식으로 붙일 수 있습니다. 각각의 경우 사실상 기본 명령에서 참조할 수 있는 임시 테이블을 제공합니다.

## 7.8.4. `WITH` 안의 데이터 수정 문 {#QUERIES-WITH-MODIFYING}

`WITH`에 데이터 수정 문(`INSERT`, `UPDATE`, `DELETE`, `MERGE`)을 사용할 수 있습니다. 이렇게 하면 같은 쿼리에서 여러 가지 작업을 수행할 수 있습니다. 예를 들면 다음과 같습니다.

```sql
WITH moved_rows AS (
    DELETE FROM products
    WHERE
        "date" >= '2010-10-01' AND
        "date" < '2010-11-01'
    RETURNING *
)
INSERT INTO products_log
SELECT * FROM moved_rows;
```

이 쿼리는 사실상 `products`의 행을 `products_log`로 옮깁니다. `WITH`의 `DELETE`는 `products`에서 지정한 행을 삭제하고 `RETURNING` 절을 통해 그 내용을 반환합니다. 그런 다음 기본 쿼리가 그 출력을 읽어 `products_log`에 삽입합니다.

위 예제의 세부적인 점은 `WITH` 절이 `INSERT` 안의 하위 `SELECT`가 아니라 `INSERT`에 붙어 있다는 것입니다. 데이터 수정 문은 최상위 문에 붙은 `WITH` 절에서만 허용되므로 이렇게 해야 합니다. 하지만 일반적인 `WITH` 가시성 규칙이 적용되므로 하위 `SELECT`에서 `WITH` 문의 출력을 참조할 수 있습니다.

`WITH`의 데이터 수정 문에는 위의 예제처럼 보통 `RETURNING` 절([6.4절](dml-returning.md) 참고)이 있습니다. 쿼리의 나머지 부분이 참조할 수 있는 임시 테이블을 이루는 것은 데이터 수정 문의 대상 테이블이 *아니라* `RETURNING` 절의 출력입니다. `WITH`의 데이터 수정 문에 `RETURNING` 절이 없으면 임시 테이블을 만들지 않으므로 쿼리의 나머지 부분에서 참조할 수 없습니다. 그래도 그런 문은 실행됩니다. 별로 유용하지 않은 예를 들면 다음과 같습니다.

```sql
WITH t AS (
    DELETE FROM foo
)
DELETE FROM bar;
```

이 예제는 `foo`와 `bar` 테이블에서 모든 행을 제거합니다. 클라이언트에 보고되는 영향받은 행의 수에는 `bar`에서 제거된 행만 포함됩니다.

데이터 수정 문에서 재귀적 자기 참조는 허용되지 않습니다. 어떤 경우에는 재귀 `WITH`의 출력을 참조하여 이 제한을 우회할 수 있습니다. 예를 들면 다음과 같습니다.

```sql
WITH RECURSIVE included_parts(sub_part, part) AS (
    SELECT sub_part, part FROM parts WHERE part = 'our_product'
  UNION ALL
    SELECT p.sub_part, p.part
    FROM included_parts pr, parts p
    WHERE p.part = pr.sub_part
)
DELETE FROM parts
  WHERE part IN (SELECT part FROM included_parts);
```

이 쿼리는 제품의 직접 및 간접 하위 부품을 모두 제거합니다.

`WITH`의 데이터 수정 문은 기본 쿼리가 그 출력을 모두 (또는 일부라도) 읽는지와 관계없이 정확히 한 번, 항상 끝까지 실행됩니다. 이는 `WITH` 안의 `SELECT`에 대한 규칙과 다르다는 점에 유의하세요. 앞 절에서 설명한 것처럼 `SELECT`는 기본 쿼리가 그 출력을 요구하는 만큼만 실행됩니다.

`WITH`의 하위 문들은 서로, 그리고 기본 쿼리와 동시에 실행됩니다. 따라서 `WITH`에서 데이터 수정 문을 사용할 때 지정한 갱신이 실제로 일어나는 순서는 예측할 수 없습니다. 모든 문은 같은 *스냅숏*([13장](mvcc.md) 참고)으로 실행되므로 대상 테이블에 대한 서로의 영향을 "볼" 수 없습니다. 이는 행 갱신의 실제 순서를 예측할 수 없는 데에서 오는 영향을 완화하며, `RETURNING` 데이터가 서로 다른 `WITH` 하위 문과 기본 쿼리 사이에 변경 사항을 전달하는 유일한 방법임을 의미합니다. 이에 대한 예로, 다음에서

```sql
WITH t AS (
    UPDATE products SET price = price * 1.05
    RETURNING *
)
SELECT * FROM products;
```

외부 `SELECT`는 `UPDATE`가 작용하기 전의 원래 가격을 반환하지만, 다음에서

```sql
WITH t AS (
    UPDATE products SET price = price * 1.05
    RETURNING *
)
SELECT * FROM t;
```

외부 `SELECT`는 갱신된 데이터를 반환합니다.

하나의 문에서 같은 행을 두 번 갱신하려는 것은 지원되지 않습니다. 수정 가운데 하나만 일어나지만 어느 것인지 확실하게 예측하기는 쉽지 않습니다(때로는 불가능합니다). 같은 문에서 이미 갱신된 행을 삭제하는 경우에도 마찬가지로 갱신만 수행됩니다. 따라서 일반적으로 하나의 문에서 한 행을 두 번 수정하려고 하지 않아야 합니다. 특히 기본 문이나 형제 하위 문이 변경하는 것과 같은 행에 영향을 줄 수 있는 `WITH` 하위 문을 작성하지 마세요. 그런 문의 효과는 예측할 수 없습니다.

현재 `WITH`의 데이터 수정 문의 대상으로 사용하는 테이블에는 조건부 규칙, `ALSO` 규칙, 여러 문으로 확장되는 `INSTEAD` 규칙이 없어야 합니다.
