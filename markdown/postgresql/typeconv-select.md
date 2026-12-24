<!-- 원문: https://www.postgresql.org/docs/19/typeconv-select.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 10.6. `SELECT` 출력 열 {#TYPECONV-SELECT}

앞의 절들에 나온 규칙에 따르면 SQL 쿼리의 모든 표현식에 `unknown`이 아닌 데이터 타입이 할당됩니다. 단, `SELECT` 명령의 단순 출력 열로 나타나는, 타입이 지정되지 않은 리터럴은 예외입니다. 예를 들어 다음에는

```text
SELECT 'Hello World';
```

문자열 리터럴을 어떤 타입으로 간주해야 하는지 식별할 수 있는 것이 없습니다. 이 상황에서 PostgreSQL은 리터럴의 타입을 `text`로 결정하는 것으로 대체합니다.

`SELECT`가 `UNION`(또는 `INTERSECT`나 `EXCEPT`) 구성의 한 갈래이거나 `INSERT ... SELECT` 안에 나타나면, 앞의 절들에 나온 규칙이 우선하므로 이 규칙은 적용되지 않습니다. 타입이 지정되지 않은 리터럴의 타입은 첫 번째 경우 다른 `UNION` 갈래에서, 두 번째 경우 대상 열에서 가져올 수 있습니다.

이 목적에서 `RETURNING` 목록은 `SELECT` 출력 목록과 똑같이 취급됩니다.

!!! note "Note"

    PostgreSQL 10 이전에는 이 규칙이 없었으며, `SELECT` 출력 목록에 있는 타입이 지정되지 않은 리터럴은 `unknown` 타입으로 남았습니다. 이는 여러 가지 나쁜 결과를 낳았으므로 변경되었습니다.
