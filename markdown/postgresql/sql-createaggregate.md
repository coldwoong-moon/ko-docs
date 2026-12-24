<!-- 원문: https://www.postgresql.org/docs/19/sql-createaggregate.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# CREATE AGGREGATE {#SQL-CREATEAGGREGATE}

CREATE AGGREGATE: 새 집계 함수를 정의합니다

## 개요

```text
CREATE [ OR REPLACE ] AGGREGATE name ( [ argmode ] [ argname ] arg_data_type [ , ... ] ) (
    SFUNC = sfunc,
    STYPE = state_data_type
    [ , SSPACE = state_data_size ]
    [ , FINALFUNC = ffunc ]
    [ , FINALFUNC_EXTRA ]
    [ , FINALFUNC_MODIFY = { READ_ONLY | SHAREABLE | READ_WRITE } ]
    [ , COMBINEFUNC = combinefunc ]
    [ , SERIALFUNC = serialfunc ]
    [ , DESERIALFUNC = deserialfunc ]
    [ , INITCOND = initial_condition ]
    [ , MSFUNC = msfunc ]
    [ , MINVFUNC = minvfunc ]
    [ , MSTYPE = mstate_data_type ]
    [ , MSSPACE = mstate_data_size ]
    [ , MFINALFUNC = mffunc ]
    [ , MFINALFUNC_EXTRA ]
    [ , MFINALFUNC_MODIFY = { READ_ONLY | SHAREABLE | READ_WRITE } ]
    [ , MINITCOND = minitial_condition ]
    [ , SORTOP = sort_operator ]
    [ , SUPPORT = support_function ]
    [ , PARALLEL = { SAFE | RESTRICTED | UNSAFE } ]
)

CREATE [ OR REPLACE ] AGGREGATE name ( [ [ argmode ] [ argname ] arg_data_type [ , ... ] ]
                        ORDER BY [ argmode ] [ argname ] arg_data_type [ , ... ] ) (
    SFUNC = sfunc,
    STYPE = state_data_type
    [ , SSPACE = state_data_size ]
    [ , FINALFUNC = ffunc ]
    [ , FINALFUNC_EXTRA ]
    [ , FINALFUNC_MODIFY = { READ_ONLY | SHAREABLE | READ_WRITE } ]
    [ , INITCOND = initial_condition ]
    [ , SUPPORT = support_function ]
    [ , PARALLEL = { SAFE | RESTRICTED | UNSAFE } ]
    [ , HYPOTHETICAL ]
)

or the old syntax

CREATE [ OR REPLACE ] AGGREGATE name (
    BASETYPE = base_type,
    SFUNC = sfunc,
    STYPE = state_data_type
    [ , SSPACE = state_data_size ]
    [ , FINALFUNC = ffunc ]
    [ , FINALFUNC_EXTRA ]
    [ , FINALFUNC_MODIFY = { READ_ONLY | SHAREABLE | READ_WRITE } ]
    [ , COMBINEFUNC = combinefunc ]
    [ , SERIALFUNC = serialfunc ]
    [ , DESERIALFUNC = deserialfunc ]
    [ , INITCOND = initial_condition ]
    [ , MSFUNC = msfunc ]
    [ , MINVFUNC = minvfunc ]
    [ , MSTYPE = mstate_data_type ]
    [ , MSSPACE = mstate_data_size ]
    [ , MFINALFUNC = mffunc ]
    [ , MFINALFUNC_EXTRA ]
    [ , MFINALFUNC_MODIFY = { READ_ONLY | SHAREABLE | READ_WRITE } ]
    [ , MINITCOND = minitial_condition ]
    [ , SORTOP = sort_operator ]
    [ , SUPPORT = support_function ]
)
```

## 설명

`CREATE AGGREGATE`는 새 집계 함수를 정의합니다. `CREATE OR REPLACE AGGREGATE`는 새 집계 함수를 정의하거나 기존 정의를 대체합니다. 기본적이고 흔히 사용하는 집계 함수 몇 가지가 배포판에 포함되어 있으며 [9.22절](functions-aggregate.md)에 문서화되어 있습니다. 새 타입을 정의하거나 아직 제공되지 않는 집계 함수가 필요하면 `CREATE AGGREGATE`를 사용하여 원하는 기능을 제공할 수 있습니다.

기존 정의를 대체할 때 인수 타입, 결과 타입, 직접 인수의 개수는 변경할 수 없습니다. 또한 새 정의는 이전 정의와 같은 종류(일반 집계, 순서 집합 집계, 가상 집합 집계)여야 합니다.

스키마 이름을 지정하면(예: `CREATE AGGREGATE myschema.myagg ...`) 집계 함수가 지정한 스키마에 만들어집니다. 그렇지 않으면 현재 스키마에 만들어집니다.

집계 함수는 이름과 입력 데이터 타입으로 식별됩니다. 서로 다른 입력 타입에 대해 동작하면 같은 스키마의 두 집계가 같은 이름을 가질 수 있습니다. 집계의 이름과 입력 데이터 타입은 같은 스키마에 있는 모든 일반 함수의 이름 및 입력 데이터 타입과도 달라야 합니다. 이 동작은 일반 함수 이름의 오버로딩과 똑같습니다([CREATE FUNCTION](sql-createfunction.md) 참고).

단순한 집계 함수는 하나 또는 두 개의 일반 함수, 즉 상태 전이 함수 `sfunc`와 선택적인 최종 계산 함수 `ffunc`로 만들어집니다. 이 함수들은 다음과 같이 사용됩니다.

```text
sfunc( internal-state, next-data-values ) ---> next-internal-state
ffunc( internal-state ) ---> aggregate-value
```

PostgreSQL은 집계의 현재 내부 상태를 담기 위해 데이터 타입이 `stype`인 임시 변수를 만듭니다. 각 입력 행마다 집계 인수 값을 계산하고, 현재 상태 값과 새 인수 값으로 상태 전이 함수를 호출하여 새 내부 상태 값을 계산합니다. 모든 행을 처리한 후에는 최종 함수를 한 번 호출하여 집계의 반환 값을 계산합니다. 최종 함수가 없으면 마지막 상태 값이 그대로 반환됩니다.

집계 함수는 초기 조건, 즉 내부 상태 값의 초깃값을 제공할 수 있습니다. 초깃값은 `text` 타입의 값으로 지정되고 데이터베이스에 저장되지만, 상태 값 데이터 타입의 상수에 대한 유효한 외부 표현이어야 합니다. 제공하지 않으면 상태 값은 null에서 시작합니다.

상태 전이 함수가 "엄격(strict)"으로 선언되면 null 입력으로 호출할 수 없습니다. 그러한 전이 함수를 사용하면 집계는 다음과 같이 실행됩니다. null 입력 값이 하나라도 있는 행은 무시됩니다(함수를 호출하지 않고 이전 상태 값을 유지합니다). 초기 상태 값이 null이면, 입력 값이 모두 null이 아닌 첫 번째 행에서 첫 번째 인수 값이 상태 값을 대체하고, 입력 값이 모두 null이 아닌 이후의 각 행에서 전이 함수가 호출됩니다. 이는 `max`와 같은 집계를 구현하는 데 편리합니다. 이 동작은 `state_data_type`이 첫 번째 `arg_data_type`과 같을 때만 사용할 수 있다는 점에 유의하세요. 이 타입들이 다르면 null이 아닌 초기 조건을 제공하거나 엄격하지 않은 전이 함수를 사용해야 합니다.

상태 전이 함수가 엄격하지 않으면 각 입력 행마다 무조건 호출되며, null 입력과 null 상태 값을 스스로 처리해야 합니다. 이렇게 하면 집계 작성자가 집계의 null 값 처리를 완전히 제어할 수 있습니다.

최종 함수가 "엄격(strict)"으로 선언되면 마지막 상태 값이 null일 때 호출되지 않으며, 대신 null 결과가 자동으로 반환됩니다. (물론 이것은 엄격한 함수의 일반적인 동작일 뿐입니다.) 어떤 경우든 최종 함수는 null 값을 반환할 수 있습니다. 예를 들어 `avg`의 최종 함수는 입력 행이 0개였음을 확인하면 null을 반환합니다.

최종 함수가 상태 값뿐만 아니라 집계의 입력 값에 대응하는 추가 매개변수도 받도록 선언하는 것이 유용할 때가 있습니다. 이렇게 하는 주된 이유는 최종 함수가 다형적이고 상태 값의 데이터 타입만으로는 결과 타입을 확정하기에 충분하지 않은 경우입니다. 이 추가 매개변수는 항상 NULL로 전달되지만(따라서 `FINALFUNC_EXTRA` 옵션을 사용할 때 최종 함수는 엄격하면 안 됩니다), 그럼에도 유효한 매개변수입니다. 예를 들어 최종 함수는 `get_fn_expr_argtype`을 사용하여 현재 호출의 실제 인수 타입을 알아낼 수 있습니다.

집계는 [36.12.1절](xaggr.md#XAGGR-MOVING-AGGREGATES)에 설명된 *이동 집계 모드(moving-aggregate mode)*를 선택적으로 지원할 수 있습니다. 이를 위해서는 `MSFUNC`, `MINVFUNC`, `MSTYPE` 매개변수를 지정해야 하며, 선택적으로 `MSSPACE`, `MFINALFUNC`, `MFINALFUNC_EXTRA`, `MFINALFUNC_MODIFY`, `MINITCOND` 매개변수를 지정할 수 있습니다. `MINVFUNC`를 제외하면 이 매개변수들은 `M`이 없는 대응하는 단순 집계 매개변수처럼 동작하며, 역전이 함수를 포함하는 별도의 집계 구현을 정의합니다.

매개변수 목록에 `ORDER BY`가 있는 구문은 *순서 집합 집계(ordered-set aggregate)*라고 하는 특수한 유형의 집계를 만듭니다. `HYPOTHETICAL`을 지정하면 *가상 집합 집계(hypothetical-set aggregate)*가 만들어집니다. 이 집계들은 정렬된 값의 그룹에 대해 순서에 의존하는 방식으로 동작하므로, 입력 정렬 순서의 지정이 호출의 필수적인 부분입니다. 또한 *직접* 인수를 가질 수 있는데, 이는 입력 행마다 한 번이 아니라 집계마다 한 번만 평가되는 인수입니다. 가상 집합 집계는 순서 집합 집계의 하위 클래스로, 직접 인수 가운데 일부가 집계되는 인수 열과 개수 및 데이터 타입이 일치해야 합니다. 이렇게 하면 그 직접 인수의 값을 추가적인 "가상" 행으로 집계 입력 행의 모음에 더할 수 있습니다.

집계는 [36.12.4절](xaggr.md#XAGGR-PARTIAL-AGGREGATES)에 설명된 *부분 집계(partial aggregation)*를 선택적으로 지원할 수 있습니다. 이를 위해서는 `COMBINEFUNC` 매개변수를 지정해야 합니다. `state_data_type`이 `internal`이면, 병렬 집계가 가능하도록 보통 `SERIALFUNC`와 `DESERIALFUNC` 매개변수도 제공하는 것이 적절합니다. 병렬 집계를 활성화하려면 집계를 `PARALLEL SAFE`로도 표시해야 한다는 점에 유의하세요.

`MIN`이나 `MAX`처럼 동작하는 집계는 모든 입력 행을 스캔하는 대신 인덱스를 살펴보아 최적화할 수 있는 경우가 있습니다. 이 집계를 그렇게 최적화할 수 있으면 *정렬 연산자*를 지정하여 이를 나타내세요. 기본 요구 사항은 집계가 그 연산자가 유도하는 정렬 순서에서 첫 번째 요소를 내야 한다는 것입니다. 다시 말해 다음은

```sql
SELECT agg(col) FROM tab;
```

다음과 동등해야 합니다.

```sql
SELECT col FROM tab ORDER BY col USING sortop LIMIT 1;
```

추가로 집계가 null 입력을 무시하며, null이 아닌 입력이 없었던 경우에만 null 결과를 낸다고 가정합니다. 보통 데이터 타입의 `<` 연산자는 `MIN`에 적합한 정렬 연산자이고, `>`는 `MAX`에 적합한 정렬 연산자입니다. 지정한 연산자가 B-tree 인덱스 연산자 클래스의 "보다 작음"이나 "보다 큼" 전략 구성원이 아니면 최적화가 실제로 적용되는 일은 없다는 점에 유의하세요.

집계 함수를 만들 수 있으려면 인수 타입, 상태 타입, 반환 타입에 대한 `USAGE` 권한과 지원 함수에 대한 `EXECUTE` 권한이 있어야 합니다.

## 매개변수

`name`
:   만들 집계 함수의 이름(선택적으로 스키마로 한정)입니다.

`argmode`
:   인수의 모드로 `IN`이나 `VARIADIC`입니다. (집계 함수는 `OUT` 인수를 지원하지 않습니다.) 생략하면 기본값은 `IN`입니다. 마지막 인수만 `VARIADIC`으로 표시할 수 있습니다.

`argname`
:   인수의 이름입니다. 현재는 문서화 목적으로만 유용합니다. 생략하면 인수에 이름이 없습니다.

`arg_data_type`
:   이 집계 함수가 처리하는 입력 데이터 타입입니다. 인수가 없는 집계 함수를 만들려면 인수 지정 목록 자리에 `*`를 쓰세요. (그러한 집계의 예로 `count(*)`가 있습니다.)

`base_type`
:   `CREATE AGGREGATE`의 이전 구문에서는 입력 데이터 타입을 집계 이름 옆에 쓰는 대신 `basetype` 매개변수로 지정합니다. 이 구문에서는 입력 매개변수를 하나만 사용할 수 있다는 점에 유의하세요. 이 구문으로 인수가 없는 집계 함수를 정의하려면 `basetype`을 (`*`가 아니라) `"ANY"`로 지정하세요. 순서 집합 집계는 이전 구문으로 정의할 수 없습니다.

`sfunc`
:   각 입력 행마다 호출할 상태 전이 함수의 이름입니다. 일반적인 `N`개 인수 집계 함수의 경우 `sfunc`는 `N`+1개의 인수를 받아야 하며, 첫 번째 인수는 `state_data_type` 타입이고 나머지는 집계에 선언된 입력 데이터 타입과 일치해야 합니다. 함수는 `state_data_type` 타입의 값을 반환해야 합니다. 이 함수는 현재 상태 값과 현재 입력 데이터 값을 받아 다음 상태 값을 반환합니다.

    순서 집합 집계(가상 집합 집계 포함)의 경우 상태 전이 함수는 현재 상태 값과 집계되는 인수만 받고 직접 인수는 받지 않습니다. 그 외에는 같습니다.

`state_data_type`
:   집계의 상태 값에 대한 데이터 타입입니다.

`state_data_size`
:   집계 상태 값의 대략적인 평균 크기(바이트)입니다. 이 매개변수를 생략하거나 0으로 설정하면 `state_data_type`을 바탕으로 한 기본 추정치를 사용합니다. 음수 값으로 설정하면 집계가 입력 행을 축적하는 경우(예: array_agg, string_agg)처럼 상태 데이터의 크기가 제한 없이 커질 수 있음을 나타냅니다. 플래너는 이 값을 사용하여 그룹화된 집계 쿼리에 필요한 메모리를 추정하고, 메모리를 지나치게 많이 사용할 수 있는 최적화를 피합니다.

`ffunc`
:   모든 입력 행을 순회한 후 집계의 결과를 계산하기 위해 호출할 최종 함수의 이름입니다. 일반 집계의 경우 이 함수는 `state_data_type` 타입의 인수 하나를 받아야 합니다. 집계의 반환 데이터 타입은 이 함수의 반환 타입으로 정의됩니다. `ffunc`를 지정하지 않으면 마지막 상태 값이 집계의 결과로 사용되며 반환 타입은 `state_data_type`입니다.

    순서 집합 집계(가상 집합 집계 포함)의 경우 최종 함수는 최종 상태 값뿐만 아니라 모든 직접 인수의 값도 받습니다.

    `FINALFUNC_EXTRA`를 지정하면 최종 함수는 최종 상태 값과 직접 인수 외에, 집계의 일반(집계되는) 인수에 대응하는 추가 NULL 값을 받습니다. 이는 주로 다형 집계를 정의할 때 집계 결과 타입을 올바르게 결정할 수 있게 하는 데 유용합니다.

`FINALFUNC_MODIFY` = { `READ_ONLY` | `SHAREABLE` | `READ_WRITE` }
:   이 옵션은 최종 함수가 인수를 수정하지 않는 순수 함수인지를 지정합니다. `READ_ONLY`는 수정하지 않음을 나타내고, 나머지 두 값은 전이 상태 값을 변경할 수 있음을 나타냅니다. 자세한 내용은 아래의 [참고](#SQL-CREATEAGGREGATE-NOTES)를 참고하세요. 기본값은 `READ_ONLY`이며, 순서 집합 집계의 경우에만 기본값이 `READ_WRITE`입니다.

`combinefunc`
:   집계 함수가 부분 집계를 지원하도록 `combinefunc` 함수를 선택적으로 지정할 수 있습니다. 제공하는 경우 `combinefunc`는 각각 입력 값의 어떤 부분 집합에 대한 집계 결과가 들어 있는 두 `state_data_type` 값을 결합하여, 두 입력 집합 모두에 대해 집계한 결과를 나타내는 새 `state_data_type`을 만들어야 합니다. 이 함수는 개별 입력 행을 처리하여 진행 중인 집계 상태에 더하는 대신, 다른 집계 상태를 진행 중인 상태에 더하는 `sfunc`로 생각할 수 있습니다.

    `combinefunc`는 `state_data_type` 인수 두 개를 받고 `state_data_type` 값을 반환하는 것으로 선언해야 합니다. 선택적으로 이 함수는 "엄격(strict)"할 수 있습니다. 이 경우 입력 상태 가운데 하나라도 null이면 함수가 호출되지 않으며, 다른 상태가 올바른 결과로 간주됩니다.

    `state_data_type`이 `internal`인 집계 함수의 경우 `combinefunc`는 엄격하면 안 됩니다. 이 경우 `combinefunc`는 null 상태가 올바르게 처리되고 반환되는 상태가 집계 메모리 컨텍스트에 제대로 저장되도록 해야 합니다.

`serialfunc`
:   `state_data_type`이 `internal`인 집계 함수는 `serialfunc` 함수가 있는 경우에만 병렬 집계에 참여할 수 있으며, 이 함수는 다른 프로세스로 전송하기 위해 집계 상태를 `bytea` 값으로 직렬화해야 합니다. 이 함수는 `internal` 타입의 인수 하나를 받고 `bytea` 타입을 반환해야 합니다. 대응하는 `deserialfunc`도 필요합니다.

`deserialfunc`
:   이전에 직렬화한 집계 상태를 다시 `state_data_type`으로 역직렬화합니다. 이 함수는 `bytea`와 `internal` 타입의 인수 두 개를 받아 `internal` 타입의 결과를 만들어야 합니다. (참고: 두 번째 `internal` 인수는 사용되지 않지만 타입 안전성 때문에 필요합니다.)

`initial_condition`
:   상태 값의 초기 설정입니다. 데이터 타입 `state_data_type`이 받아들이는 형식의 문자열 상수여야 합니다. 지정하지 않으면 상태 값은 null에서 시작합니다.

`msfunc`
:   이동 집계 모드에서 각 입력 행마다 호출할 순방향 상태 전이 함수의 이름입니다. 첫 번째 인수와 결과가 `state_data_type`과 다를 수 있는 `mstate_data_type` 타입이라는 점을 제외하면 일반 전이 함수와 똑같습니다.

`minvfunc`
:   이동 집계 모드에서 사용할 역방향 상태 전이 함수의 이름입니다. 이 함수는 `msfunc`와 인수 및 결과 타입이 같지만, 현재 집계 상태에 값을 더하는 것이 아니라 현재 집계 상태에서 값을 제거하는 데 사용됩니다. 역전이 함수의 엄격성 속성은 순방향 상태 전이 함수와 같아야 합니다.

`mstate_data_type`
:   이동 집계 모드를 사용할 때 집계의 상태 값에 대한 데이터 타입입니다.

`mstate_data_size`
:   이동 집계 모드를 사용할 때 집계 상태 값의 대략적인 평균 크기(바이트)입니다. 음수 값을 제한 없는 상태 크기를 나타내는 데 사용하지 않는다는 점을 제외하면 `state_data_size`와 똑같이 동작합니다.

`mffunc`
:   이동 집계 모드를 사용할 때, 모든 입력 행을 순회한 후 집계의 결과를 계산하기 위해 호출할 최종 함수의 이름입니다. 첫 번째 인수의 타입이 `mstate_data_type`이고 추가 더미 인수를 `MFINALFUNC_EXTRA`를 써서 지정한다는 점을 제외하면 `ffunc`와 똑같이 동작합니다. `mffunc`나 `mstate_data_type`으로 결정되는 집계 결과 타입은 집계의 일반 구현으로 결정되는 결과 타입과 일치해야 합니다.

`MFINALFUNC_MODIFY` = { `READ_ONLY` | `SHAREABLE` | `READ_WRITE` }
:   이 옵션은 `FINALFUNC_MODIFY`와 같지만, 이동 집계 최종 함수의 동작을 설명합니다.

`minitial_condition`
:   이동 집계 모드를 사용할 때 상태 값의 초기 설정입니다. `initial_condition`과 똑같이 동작합니다.

`sort_operator`
:   `MIN`이나 `MAX`와 비슷한 집계에 연관된 정렬 연산자입니다. 이것은 연산자 이름(스키마로 한정할 수 있음)일 뿐입니다. 연산자의 입력 데이터 타입은 집계(인수가 하나인 일반 집계여야 함)와 같다고 가정합니다.

`support_function`
:   이 집계에 사용할 *플래너 지원 함수*의 이름(선택적으로 스키마로 한정)입니다. 자세한 내용은 [36.11절](xfunc-optimization.md)을 참고하세요. 이 옵션을 사용하려면 슈퍼유저여야 합니다.

`PARALLEL =` { `SAFE` | `RESTRICTED` | `UNSAFE` }
:   `PARALLEL SAFE`, `PARALLEL RESTRICTED`, `PARALLEL UNSAFE`의 의미는 [`CREATE FUNCTION`](sql-createfunction.md)에서와 같습니다. 집계가 `PARALLEL UNSAFE`(이것이 기본값입니다!)나 `PARALLEL RESTRICTED`로 표시되어 있으면 병렬화 대상으로 고려되지 않습니다. 플래너는 집계 지원 함수의 병렬 안전성 표시를 참조하지 않고 집계 자체의 표시만 참조한다는 점에 유의하세요.

`HYPOTHETICAL`
:   순서 집합 집계에만 해당하는 이 플래그는 집계 인수를 가상 집합 집계의 요구 사항에 따라 처리하도록 지정합니다. 즉, 마지막 몇 개의 직접 인수가 집계되는(`WITHIN GROUP`) 인수의 데이터 타입과 일치해야 합니다. `HYPOTHETICAL` 플래그는 런타임 동작에는 영향을 주지 않으며, 파싱할 때 집계 인수의 데이터 타입과 콜레이션을 결정하는 데만 영향을 줍니다.

`CREATE AGGREGATE`의 매개변수는 위에 나온 순서뿐만 아니라 어떤 순서로든 쓸 수 있습니다.

## 참고 {#SQL-CREATEAGGREGATE-NOTES}

지원 함수 이름을 지정하는 매개변수에는 필요하면 스키마 이름을 쓸 수 있습니다. 예를 들면 `SFUNC = public.sum`과 같습니다. 하지만 거기에 인수 타입을 쓰지는 마세요. 지원 함수의 인수 타입은 다른 매개변수로부터 결정됩니다.

보통 PostgreSQL 함수는 입력 값을 수정하지 않는 진정한 함수일 것으로 기대됩니다. 하지만 집계 전이 함수는 *집계의 컨텍스트에서 사용될 때* 규칙을 어기고 전이 상태 인수를 제자리에서 수정하는 것이 허용됩니다. 이렇게 하면 매번 전이 상태의 새 사본을 만드는 것에 비해 상당한 성능상 이점을 얻을 수 있습니다.

마찬가지로 집계 최종 함수도 보통 입력 값을 수정하지 않을 것으로 기대되지만, 전이 상태 인수를 수정하지 않는 것이 현실적이지 않을 때가 있습니다. 그러한 동작은 `FINALFUNC_MODIFY` 매개변수를 사용하여 선언해야 합니다. `READ_WRITE` 값은 최종 함수가 전이 상태를 명시되지 않은 방식으로 수정함을 나타냅니다. 이 값은 집계를 윈도 함수로 사용하지 못하게 하며, 같은 입력 값과 전이 함수를 공유하는 집계 호출의 전이 상태를 병합하는 것도 막습니다. `SHAREABLE` 값은 최종 함수를 적용한 후에는 전이 함수를 적용할 수 없지만, 마지막 전이 상태 값에 최종 함수를 여러 번 호출할 수 있음을 나타냅니다. 이 값은 집계를 윈도 함수로 사용하지 못하게 하지만 전이 상태의 병합은 허용합니다. (즉, 여기서 관심 있는 최적화는 같은 최종 함수를 반복해서 적용하는 것이 아니라 같은 마지막 전이 상태 값에 서로 다른 최종 함수를 적용하는 것입니다. 최종 함수 가운데 `READ_WRITE`로 표시된 것이 없으면 이것이 허용됩니다.)

집계가 이동 집계 모드를 지원하면, 프레임 시작이 이동하는 윈도(즉 `UNBOUNDED PRECEDING`이 아닌 프레임 시작 모드)의 윈도 함수로 집계를 사용할 때 계산 효율이 향상됩니다. 개념적으로 순방향 전이 함수는 입력 값이 아래쪽에서 윈도 프레임으로 들어올 때 그 값을 집계의 상태에 더하고, 역전이 함수는 입력 값이 위쪽에서 프레임을 떠날 때 그 값을 다시 제거합니다. 따라서 값이 제거될 때는 항상 더해진 순서와 같은 순서로 제거됩니다. 그러므로 역전이 함수가 호출될 때마다 가장 먼저 더해졌지만 아직 제거되지 않은 인수 값을 받게 됩니다. 역전이 함수는 가장 오래된 행을 제거한 후에도 현재 상태에 적어도 하나의 행이 남아 있다고 가정할 수 있습니다. (그렇지 않은 경우 윈도 함수 메커니즘은 역전이 함수를 사용하지 않고 단순히 새로 집계를 시작합니다.)

이동 집계 모드의 순방향 전이 함수는 새 상태 값으로 NULL을 반환할 수 없습니다. 역전이 함수가 NULL을 반환하면, 이 특정 입력에 대해 역함수가 상태 계산을 되돌릴 수 없다는 표시로 간주되어 현재 프레임 시작 위치에 대해 집계 계산을 처음부터 다시 수행합니다. 이 규약 덕분에, 진행 중인 상태 값에서 되돌리는 것이 현실적이지 않은 드문 경우가 있는 상황에서도 이동 집계 모드를 사용할 수 있습니다.

이동 집계 구현을 제공하지 않아도 집계를 이동하는 프레임과 함께 사용할 수 있지만, PostgreSQL은 프레임의 시작이 이동할 때마다 전체 집계를 다시 계산합니다. 집계가 이동 집계 모드를 지원하는지와 관계없이, PostgreSQL은 재계산 없이 프레임 끝의 이동을 처리할 수 있다는 점에 유의하세요. 이는 집계의 상태에 새 값을 계속 더하는 방식으로 이루어집니다. 집계를 윈도 함수로 사용하려면 최종 함수가 읽기 전용이어야 하는 이유가 이것입니다. 한 프레임 경계 집합에 대한 집계 결과 값을 얻은 후에도 집계를 계속할 수 있도록 최종 함수는 집계의 상태 값을 손상시켜서는 안 됩니다.

순서 집합 집계의 구문에서는 마지막 직접 매개변수와 마지막 집계되는(`WITHIN GROUP`) 매개변수 모두에 `VARIADIC`을 지정할 수 있습니다. 하지만 현재 구현은 `VARIADIC`의 사용을 두 가지 방식으로 제한합니다. 첫째, 순서 집합 집계는 `VARIADIC "any"`만 사용할 수 있고 다른 가변 인수 배열 타입은 사용할 수 없습니다. 둘째, 마지막 직접 매개변수가 `VARIADIC "any"`이면 집계되는 매개변수는 하나만 있을 수 있으며 그것도 `VARIADIC "any"`여야 합니다. (`pg_proc`은 `VARIADIC` 매개변수가 둘 이상인 함수를 표현할 수 없으므로, 시스템 카탈로그에서 사용하는 표현에서는 이 두 매개변수가 하나의 `VARIADIC "any"` 항목으로 병합됩니다.) 집계가 가상 집합 집계이면 `VARIADIC "any"` 매개변수와 일치하는 직접 인수가 가상 인수이며, 앞에 있는 매개변수는 집계되는 인수와 일치하도록 제한되지 않는 추가 직접 인수를 나타냅니다.

현재 순서 집합 집계는 윈도 함수로 사용할 수 없으므로 이동 집계 모드를 지원할 필요가 없습니다.

부분 집계(병렬 집계 포함)는 현재 순서 집합 집계에 대해 지원되지 않습니다. 또한 `DISTINCT`나 `ORDER BY` 절이 포함된 집계 호출에는 결코 사용되지 않습니다. 부분 집계 중에는 그 의미 체계를 지원할 수 없기 때문입니다.

## 예제

[36.12절](xaggr.md)을 참고하세요.

## 호환성

`CREATE AGGREGATE`는 PostgreSQL 언어 확장입니다. SQL 표준은 사용자 정의 집계 함수에 대해 규정하지 않습니다.

## 함께 보기

-   [ALTER AGGREGATE](sql-alteraggregate.md)
-   [DROP AGGREGATE](sql-dropaggregate.md)
