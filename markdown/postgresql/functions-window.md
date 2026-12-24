<!-- 원문: https://www.postgresql.org/docs/19/functions-window.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 9.23. 윈도 함수 {#FUNCTIONS-WINDOW}

*윈도 함수*는 현재 쿼리 행과 관련된 행 집합에 걸쳐 계산을 수행하는 기능을 제공합니다. 이 기능의 소개는 [3.5절](tutorial-window.md)을, 구문에 관한 자세한 내용은 [4.2.8절](sql-expressions.md#SYNTAX-WINDOW-FUNCTIONS)을 참고하세요.

내장 윈도 함수는 [표 9.68](#FUNCTIONS-WINDOW-TABLE)에 나열되어 있습니다. 이 함수들은 *반드시* 윈도 함수 구문을 사용하여 호출해야 한다는 점, 즉 `OVER` 절이 필수라는 점에 유의하세요.

이 함수들 외에도 모든 내장 또는 사용자 정의 일반 집계(즉, 순서 집합 집계나 가상 집합 집계가 아닌 것)를 윈도 함수로 사용할 수 있습니다. 내장 집계의 목록은 [9.22절](functions-aggregate.md)을 참고하세요. 집계 함수는 호출 뒤에 `OVER` 절이 올 때만 윈도 함수로 작용합니다. 그러지 않으면 일반 집계로 작용하여 전체 집합에 대해 단일 행을 반환합니다.

<a id="FUNCTIONS-WINDOW-TABLE"></a>**표 9.68. 범용 윈도 함수**

| 함수<br>설명 |
| --- |
| `row_number ()` → `bigint`<br>파티션 안에서 현재 행의 번호를 1부터 세어 반환합니다. |
| `rank ()` → `bigint`<br>빈틈이 있는 현재 행의 순위, 즉 그 피어 그룹의 첫 번째 행의 `row_number`를 반환합니다. |
| `dense_rank ()` → `bigint`<br>빈틈이 없는 현재 행의 순위를 반환합니다. 이 함수는 사실상 피어 그룹을 셉니다. |
| `percent_rank ()` → `double precision`<br>현재 행의 상대 순위, 즉 (`rank` - 1) / (파티션의 전체 행 수 - 1)을 반환합니다. 따라서 값의 범위는 0부터 1까지(양 끝 포함)입니다. |
| `cume_dist ()` → `double precision`<br>누적 분포, 즉 (현재 행보다 앞에 있거나 피어인 파티션 행의 수) / (파티션의 전체 행 수)를 반환합니다. 따라서 값의 범위는 1/`N`부터 1까지입니다. |
| `ntile ( num_buckets integer )` → `integer`<br>파티션을 가능한 한 균등하게 나누어 1부터 인수 값까지의 정수를 반환합니다. |
| `lag ( value anycompatible [, offset integer [, default anycompatible ]] ) [ null treatment ]` → `anycompatible`<br>파티션 안에서 현재 행보다 `offset`행 앞에 있는 행에서 평가한 `value`를 반환합니다. 그런 행이 없으면 대신 `default`(`value`와 호환되는 타입이어야 함)를 반환합니다. `offset`과 `default`는 모두 현재 행을 기준으로 평가됩니다. 생략하면 `offset`의 기본값은 1이고 `default`의 기본값은 `NULL`입니다. |
| `lead ( value anycompatible [, offset integer [, default anycompatible ]] ) [ null treatment ]` → `anycompatible`<br>파티션 안에서 현재 행보다 `offset`행 뒤에 있는 행에서 평가한 `value`를 반환합니다. 그런 행이 없으면 대신 `default`(`value`와 호환되는 타입이어야 함)를 반환합니다. `offset`과 `default`는 모두 현재 행을 기준으로 평가됩니다. 생략하면 `offset`의 기본값은 1이고 `default`의 기본값은 `NULL`입니다. |
| `first_value ( value anyelement ) [ null treatment ]` → `anyelement`<br>윈도 프레임의 첫 번째 행에서 평가한 `value`를 반환합니다. |
| `last_value ( value anyelement ) [ null treatment ]` → `anyelement`<br>윈도 프레임의 마지막 행에서 평가한 `value`를 반환합니다. |
| `nth_value ( value anyelement, n integer ) [ null treatment ]` → `anyelement`<br>윈도 프레임의 (1부터 세어) `n`번째 행에서 평가한 `value`를 반환합니다. 그런 행이 없으면 `NULL`을 반환합니다. |

[표 9.68](#FUNCTIONS-WINDOW-TABLE)에 나열된 모든 함수는 연결된 윈도 정의의 `ORDER BY` 절이 지정하는 정렬 순서에 의존합니다. `ORDER BY` 열만 고려했을 때 구별되지 않는 행들을 *피어*라고 합니다. (`cume_dist`를 포함한) 네 가지 순위 함수는 피어 그룹의 모든 행에 대해 같은 답을 내도록 정의되어 있습니다.

`first_value`, `last_value`, `nth_value`는 "윈도 프레임" 안의 행만 고려한다는 점에 유의하세요. 윈도 프레임에는 기본적으로 파티션의 시작부터 현재 행의 마지막 피어까지의 행이 들어 있습니다. 이 때문에 `last_value`와 때로는 `nth_value`에서도 도움이 되지 않는 결과가 나오기 쉽습니다. `OVER` 절에 적절한 프레임 지정(`RANGE`, `ROWS` 또는 `GROUPS`)을 추가하여 프레임을 재정의할 수 있습니다. 프레임 지정에 관한 자세한 정보는 [4.2.8절](sql-expressions.md#SYNTAX-WINDOW-FUNCTIONS)을 참고하세요.

집계 함수를 윈도 함수로 사용하면 현재 행의 윈도 프레임 안에 있는 행들을 집계합니다. `ORDER BY`와 기본 윈도 프레임 정의를 함께 사용한 집계는 "누계" 유형의 동작을 생성하며, 이는 원하는 것일 수도 아닐 수도 있습니다. 전체 파티션에 대한 집계를 얻으려면 `ORDER BY`를 생략하거나 `ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING`을 사용하세요. 다른 프레임 지정을 사용하여 다른 효과를 얻을 수 있습니다.

`null treatment` 옵션은 다음 가운데 하나여야 합니다.

```text
RESPECT NULLS
IGNORE NULLS
```

지정하지 않으면 기본값은 모든 결과 계산에 NULL 값을 포함하는 `RESPECT NULLS`입니다. `IGNORE NULLS`는 NULL 값을 무시합니다. 이 옵션은 `lag`, `lead`, `first_value`, `last_value`, `nth_value` 함수에만 허용됩니다.

!!! note "Note"

    SQL 표준은 `nth_value`에 대해 `FROM FIRST`나 `FROM LAST` 옵션을 정의합니다. 이는 PostgreSQL에 구현되어 있지 않으며, 기본 동작인 `FROM FIRST`만 지원합니다. (`ORDER BY` 순서를 뒤집으면 `FROM LAST`의 결과를 얻을 수 있습니다.)
