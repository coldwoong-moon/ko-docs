<!-- 원문: https://www.postgresql.org/docs/19/queries-union.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 7.4. 쿼리 결합하기 (`UNION`, `INTERSECT`, `EXCEPT`) {#QUERIES-UNION}

집합 연산인 합집합, 교집합, 차집합을 사용하여 두 쿼리의 결과를 결합할 수 있습니다. 구문은 다음과 같습니다.

```text
query1 UNION [ALL] query2
query1 INTERSECT [ALL] query2
query1 EXCEPT [ALL] query2
```

여기에서 `query1`과 `query2`는 지금까지 설명한 모든 기능을 사용할 수 있는 쿼리입니다.

`UNION`은 사실상 `query2`의 결과를 `query1`의 결과에 덧붙입니다(하지만 행이 실제로 이 순서로 반환된다는 보장은 없습니다). 또한 `UNION ALL`을 사용하지 않는 한 `DISTINCT`와 같은 방식으로 결과에서 중복 행을 제거합니다.

`INTERSECT`는 `query1`의 결과와 `query2`의 결과에 모두 있는 행을 전부 반환합니다. `INTERSECT ALL`을 사용하지 않으면 중복 행은 제거됩니다.

`EXCEPT`는 `query1`의 결과에는 있지만 `query2`의 결과에는 없는 행을 전부 반환합니다. (이를 두 쿼리의 *차집합*이라고도 합니다.) 역시 `EXCEPT ALL`을 사용하지 않으면 중복은 제거됩니다.

두 쿼리의 합집합, 교집합, 차집합을 계산하려면 두 쿼리가 "합집합 호환"이어야 합니다. 이는 [10.5절](typeconv-union-case.md)에서 설명하는 것처럼 두 쿼리가 같은 수의 열을 반환하고 대응하는 열의 데이터 타입이 호환된다는 것을 의미합니다.

집합 연산은 조합할 수 있습니다. 예를 들어 다음은

```text
query1 UNION query2 EXCEPT query3
```

다음과 동등합니다.

```text
(query1 UNION query2) EXCEPT query3
```

여기에 나온 것처럼 괄호를 사용하여 평가 순서를 제어할 수 있습니다. 괄호가 없으면 `UNION`과 `EXCEPT`는 왼쪽에서 오른쪽으로 결합하지만, `INTERSECT`는 이 두 연산자보다 더 강하게 결합합니다. 따라서 다음은

```text
query1 UNION query2 INTERSECT query3
```

다음을 의미합니다.

```text
query1 UNION (query2 INTERSECT query3)
```

개별 `query`를 괄호로 묶을 수도 있습니다. `query`에 `LIMIT`처럼 다음 절들에서 설명하는 절을 사용해야 할 때 중요합니다. 괄호가 없으면 구문 오류가 발생하거나, 그 절이 입력 가운데 하나가 아니라 집합 연산의 출력에 적용되는 것으로 이해됩니다. 예를 들어 다음은

```text
SELECT a FROM b UNION SELECT x FROM y LIMIT 10
```

허용되지만, 다음을 의미하며

```text
(SELECT a FROM b UNION SELECT x FROM y) LIMIT 10
```

다음을 의미하지 않습니다.

```text
SELECT a FROM b UNION (SELECT x FROM y LIMIT 10)
```
