<!-- 원문: https://www.postgresql.org/docs/19/xoper.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 36.14. 사용자 정의 연산자 {#XOPER}

모든 연산자는 실제 작업을 수행하는 기반 함수의 호출에 대한 "문법적 설탕"입니다. 따라서 연산자를 생성하기 전에 먼저 기반 함수를 생성해야 합니다. 하지만 연산자는 *단순한* 문법적 설탕이 아닙니다. 쿼리 플래너가 그 연산자를 사용하는 쿼리를 최적화하는 데 도움이 되는 추가 정보를 담고 있기 때문입니다. 다음 절에서 그 추가 정보를 설명합니다.

PostgreSQL은 전위 연산자와 이항(또는 중위) 연산자를 지원합니다. 연산자는 오버로드될 수 있습니다. 즉 피연산자의 개수와 타입이 다른 서로 다른 연산자에 같은 연산자 이름을 사용할 수 있습니다. 쿼리를 실행할 때 시스템은 제공된 피연산자의 개수와 타입으로 호출할 연산자를 결정합니다.

다음은 두 복소수를 더하는 연산자를 생성하는 예입니다. `complex` 타입의 정의를 이미 생성했다고 가정합니다([36.13절](xtypes.md) 참고). 먼저 작업을 수행하는 함수가 필요하고, 그런 다음 연산자를 정의할 수 있습니다.

```sql
CREATE FUNCTION complex_add(complex, complex)
    RETURNS complex
    AS 'filename', 'complex_add'
    LANGUAGE C IMMUTABLE STRICT;

CREATE OPERATOR + (
    leftarg = complex,
    rightarg = complex,
    function = complex_add,
    commutator = +
);
```

이제 다음과 같은 쿼리를 실행할 수 있습니다.

```text
SELECT (a + b) AS c FROM test_complex;

        c
-----------------
 (5.2,6.05)
 (133.42,144.95)
```

여기에서는 이항 연산자를 생성하는 방법을 보여 주었습니다. 전위 연산자를 생성하려면 `leftarg`만 생략하면 됩니다. `CREATE OPERATOR`에서 필수 항목은 `function` 절과 인수 절뿐입니다. 예에 나온 `commutator` 절은 쿼리 최적화기에 대한 선택적 힌트입니다. `commutator`와 그 밖의 최적화기 힌트에 관한 자세한 내용은 다음 절에 나옵니다.
