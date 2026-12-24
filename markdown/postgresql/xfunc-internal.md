<!-- 원문: https://www.postgresql.org/docs/19/xfunc-internal.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 36.9. 내부 함수 {#XFUNC-INTERNAL}

내부 함수는 PostgreSQL 서버에 정적으로 링크된, C로 작성된 함수입니다. 함수 정의의 "본문"은 함수의 C 언어 이름을 지정하며, 이 이름은 SQL에서 사용하기 위해 선언하는 이름과 같을 필요가 없습니다. (하위 호환성을 위해 빈 본문은 C 언어 함수 이름이 SQL 이름과 같다는 의미로 허용됩니다.)

보통 서버에 있는 모든 내부 함수는 데이터베이스 클러스터를 초기화하는 동안 선언되지만([18.2절](creating-cluster.md) 참고), 사용자가 `CREATE FUNCTION`을 사용하여 내부 함수에 대한 추가 별칭 이름을 만들 수 있습니다. 내부 함수는 `CREATE FUNCTION`에서 언어 이름 `internal`로 선언합니다. 예를 들어 `sqrt` 함수의 별칭을 만들려면 다음과 같이 합니다.

```sql
CREATE FUNCTION square_root(double precision) RETURNS double precision
    AS 'dsqrt'
    LANGUAGE internal
    STRICT;
```

(대부분의 내부 함수는 "strict"로 선언될 것으로 예상합니다.)

!!! note "Note"

    "미리 정의된" 함수가 모두 위의 의미에서 "내부" 함수인 것은 아닙니다. 일부 미리 정의된 함수는 SQL로 작성되어 있습니다.
