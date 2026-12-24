<!-- 원문: https://www.postgresql.org/docs/19/queries-limit.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 7.6. `LIMIT`와 `OFFSET` {#QUERIES-LIMIT}

`LIMIT`와 `OFFSET`을 사용하면 쿼리의 나머지 부분이 생성한 행의 일부만 가져올 수 있습니다.

```text
SELECT select_list
    FROM table_expression
    [ ORDER BY ... ]
    [ LIMIT { count | ALL } ]
    [ OFFSET start ]
```

제한 개수를 지정하면 그 개수보다 많은 행은 반환되지 않습니다(하지만 쿼리 자체가 더 적은 행을 생성하면 더 적을 수 있습니다). `LIMIT ALL`은 `LIMIT` 절을 생략하는 것과 같으며, NULL 인수를 사용한 `LIMIT`도 마찬가지입니다.

`OFFSET`은 행을 반환하기 시작하기 전에 그 개수만큼 행을 건너뛰라는 뜻입니다. `OFFSET 0`은 `OFFSET` 절을 생략하는 것과 같으며, NULL 인수를 사용한 `OFFSET`도 마찬가지입니다.

`OFFSET`과 `LIMIT`가 모두 있으면, 반환할 `LIMIT` 행을 세기 시작하기 전에 `OFFSET` 행을 건너뜁니다.

`LIMIT`를 사용할 때는 결과 행을 고유한 순서로 제한하는 `ORDER BY` 절을 사용하는 것이 중요합니다. 그러지 않으면 쿼리 행의 예측할 수 없는 부분 집합을 얻게 됩니다. 열 번째부터 스무 번째까지의 행을 요청한다고 해도, 어떤 순서에서 열 번째부터 스무 번째일까요? `ORDER BY`를 지정하지 않으면 순서를 알 수 없습니다.

쿼리 최적화기는 쿼리 플랜을 생성할 때 `LIMIT`를 고려하므로, `LIMIT`와 `OFFSET`에 무엇을 지정하는지에 따라 서로 다른 플랜(따라서 서로 다른 행 순서)을 얻을 가능성이 매우 높습니다. 따라서 `ORDER BY`로 예측 가능한 결과 순서를 강제하지 않는 한, 서로 다른 `LIMIT`/`OFFSET` 값을 사용하여 쿼리 결과의 서로 다른 부분 집합을 선택하면 *일관되지 않은 결과가 나옵니다*. 이는 버그가 아니라, 순서를 제한하기 위해 `ORDER BY`를 사용하지 않는 한 SQL이 쿼리 결과를 특정 순서로 전달한다고 약속하지 않는다는 사실의 본질적인 결과입니다.

`OFFSET` 절로 건너뛴 행도 서버 안에서 계산해야 하므로, 큰 `OFFSET`은 비효율적일 수 있습니다.
