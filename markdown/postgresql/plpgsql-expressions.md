<!-- 원문: https://www.postgresql.org/docs/19/plpgsql-expressions.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 41.4. 표현식 {#PLPGSQL-EXPRESSIONS}

PL/pgSQL 문에서 사용하는 모든 표현식은 서버의 메인 SQL 실행기를 사용하여 처리됩니다. 예를 들어 다음과 같은 PL/pgSQL 문을 쓰면

```text
IF expression THEN ...
```

PL/pgSQL은 다음과 같은 질의를

```text
SELECT expression
```

메인 SQL 엔진에 입력하여 표현식을 평가합니다. `SELECT` 명령을 구성하는 동안, [41.11.1절](plpgsql-implementation.md#PLPGSQL-VAR-SUBST)에서 자세히 설명하는 것처럼 PL/pgSQL 변수 이름이 나타나는 모든 곳은 질의 매개변수로 바뀝니다. 이렇게 하면 `SELECT`의 질의 플랜을 한 번만 준비한 다음, 변수 값이 달라지는 이후의 평가에 재사용할 수 있습니다. 따라서 표현식을 처음 사용할 때 실제로 일어나는 일은 본질적으로 `PREPARE` 명령입니다. 예를 들어 두 정수 변수 `x`와 `y`를 선언하고 다음과 같이 쓰면

```text
IF x < y THEN ...
```

내부적으로 일어나는 일은 다음과 동등합니다.

```sql
PREPARE statement_name(integer, integer) AS SELECT $1 < $2;
```

그런 다음 `IF` 문을 실행할 때마다 PL/pgSQL 변수의 현재 값을 매개변수 값으로 제공하여 이 준비된 문을 `EXECUTE`합니다. 보통 이러한 세부 사항은 PL/pgSQL 사용자에게 중요하지 않지만, 문제를 진단하려고 할 때 알아 두면 유용합니다. 자세한 정보는 [41.11.2절](plpgsql-implementation.md#PLPGSQL-PLAN-CACHING)에 있습니다.

`expression`은 `SELECT` 명령으로 변환되므로, 최상위 수준의 `UNION`, `INTERSECT`, `EXCEPT` 절을 포함할 수 없다는 점을 제외하면 일반적인 `SELECT`와 같은 절을 포함할 수 있습니다. 따라서 예를 들어 다음과 같이 테이블이 비어 있지 않은지 검사할 수 있습니다.

```text
IF count(*) > 0 FROM my_table THEN ...
```

`IF`와 `THEN` 사이의 `expression`은 마치 `SELECT count(*) > 0 FROM my_table`인 것처럼 구문 분석되기 때문입니다. `SELECT`는 단일 열과 최대 하나의 행을 만들어야 합니다. (행을 만들지 않으면 결과는 NULL로 간주됩니다.)
