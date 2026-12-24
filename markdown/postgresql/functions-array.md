<!-- 원문: https://www.postgresql.org/docs/19/functions-array.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 9.20. 배열 함수와 연산자 {#FUNCTIONS-ARRAY}

[표 9.57](#ARRAY-OPERATORS-TABLE)에 배열 타입에 사용할 수 있는 특수 연산자가 나와 있습니다. 그 외에도 배열에 [표 9.1](functions-comparison.md#FUNCTIONS-COMPARISON-OP-TABLE)에 나온 일반적인 비교 연산자를 사용할 수 있습니다. 비교 연산자는 요소 데이터 타입의 기본 B-tree 비교 함수를 사용하여 배열 내용을 요소별로 비교하고, 첫 번째 차이를 기준으로 정렬합니다. 다차원 배열에서는 요소를 행 우선 순서(마지막 첨자가 가장 빨리 변함)로 방문합니다. 두 배열의 내용이 같지만 차원이 다르면 차원 정보의 첫 번째 차이가 정렬 순서를 결정합니다.

<a id="ARRAY-OPERATORS-TABLE"></a>**표 9.57. 배열 연산자**

| 연산자<br>설명<br>예 |
| --- |
| `anyarray @> anyarray` → `boolean`<br>첫 번째 배열이 두 번째 배열을 포함하는가, 즉 두 번째 배열에 나타나는 각 요소가 첫 번째 배열의 어떤 요소와 같은가? (중복은 특별히 취급하지 않으므로 `ARRAY[1]`과 `ARRAY[1,1]`은 각각 서로를 포함하는 것으로 간주됩니다.)<br>`ARRAY[1,4,3] @> ARRAY[3,1,3]` → `t` |
| `anyarray <@ anyarray` → `boolean`<br>첫 번째 배열이 두 번째 배열에 포함되는가?<br>`ARRAY[2,2,7] <@ ARRAY[1,7,4,2,6]` → `t` |
| `anyarray && anyarray` → `boolean`<br>배열이 겹치는가, 즉 공통 요소가 있는가?<br>`ARRAY[1,4,3] && ARRAY[2,1]` → `t` |
| `anycompatiblearray || anycompatiblearray` → `anycompatiblearray`<br>두 배열을 연결합니다. null이나 빈 배열을 연결하면 아무 일도 하지 않습니다. 그러지 않으면 배열의 차원 수가 같거나(첫 번째 예제) 차원 수가 하나 차이 나야 합니다(두 번째 예제). 배열의 요소 타입이 동일하지 않으면 공통 타입으로 강제 변환됩니다([10.5절](typeconv-union-case.md) 참고).<br>`ARRAY[1,2,3] || ARRAY[4,5,6,7]` → `{1,2,3,4,5,6,7}`<br>`ARRAY[1,2,3] || ARRAY[[4,5,6],[7,8,9.9]]` → `{{1,2,3},{4,5,6},{7,8,9.9}}` |
| `anycompatible || anycompatiblearray` → `anycompatiblearray`<br>배열(비어 있거나 1차원이어야 함)의 앞에 요소를 연결합니다.<br>`3 || ARRAY[4,5,6]` → `{3,4,5,6}` |
| `anycompatiblearray || anycompatible` → `anycompatiblearray`<br>배열(비어 있거나 1차원이어야 함)의 끝에 요소를 연결합니다.<br>`ARRAY[4,5,6] || 7` → `{4,5,6,7}` |

배열 연산자의 동작에 관한 자세한 내용은 [8.15절](arrays.md)을 참고하세요. 어떤 연산자가 인덱스를 사용하는 연산을 지원하는지에 관한 자세한 내용은 [11.2절](indexes-types.md)을 참고하세요.

[표 9.58](#ARRAY-FUNCTIONS-TABLE)에 배열 타입에 사용할 수 있는 함수가 나와 있습니다. 이 함수들에 관한 자세한 정보와 사용 예는 [8.15절](arrays.md)을 참고하세요.

<a id="ARRAY-FUNCTIONS-TABLE"></a>**표 9.58. 배열 함수**

| 함수<br>설명<br>예 |
| --- |
| `array_append ( anycompatiblearray, anycompatible )` → `anycompatiblearray`<br>배열의 끝에 요소를 추가합니다(`anycompatiblearray || anycompatible` 연산자와 같음).<br>`array_append(ARRAY[1,2], 3)` → `{1,2,3}` |
| `array_cat ( anycompatiblearray, anycompatiblearray )` → `anycompatiblearray`<br>두 배열을 연결합니다(`anycompatiblearray || anycompatiblearray` 연산자와 같음).<br>`array_cat(ARRAY[1,2,3], ARRAY[4,5])` → `{1,2,3,4,5}` |
| `array_dims ( anyarray )` → `text`<br>배열 차원의 텍스트 표현을 반환합니다.<br>`array_dims(ARRAY[[1,2,3], [4,5,6]])` → `[1:2][1:3]` |
| `array_fill ( anyelement, integer[] [, integer[] ] )` → `anyarray`<br>주어진 값의 복사본으로 채우고 두 번째 인수가 지정하는 길이의 차원을 가진 배열을 반환합니다. 선택적인 세 번째 인수는 각 차원의 하한 값(기본값은 모두 `1`)을 제공합니다.<br>`array_fill(11, ARRAY[2,3])` → `{{11,11,11},{11,11,11}}`<br>`array_fill(7, ARRAY[3], ARRAY[2])` → `[2:4]={7,7,7}` |
| `array_length ( anyarray, integer )` → `integer`<br>요청한 배열 차원의 길이를 반환합니다. (비어 있거나 없는 배열 차원에 대해서는 0이 아니라 NULL을 생성합니다.)<br>`array_length(array[1,2,3], 1)` → `3`<br>`array_length(array[]::int[], 1)` → `NULL`<br>`array_length(array['text'], 2)` → `NULL` |
| `array_lower ( anyarray, integer )` → `integer`<br>요청한 배열 차원의 하한을 반환합니다.<br>`array_lower('[0:2]={1,2,3}'::integer[], 1)` → `0` |
| `array_ndims ( anyarray )` → `integer`<br>배열의 차원 수를 반환합니다.<br>`array_ndims(ARRAY[[1,2,3], [4,5,6]])` → `2` |
| `array_position ( anycompatiblearray, anycompatible [, integer ] )` → `integer`<br>배열에서 두 번째 인수가 처음 나타나는 곳의 첨자를 반환하고, 없으면 `NULL`을 반환합니다. 세 번째 인수를 주면 그 첨자에서 검색을 시작합니다. 배열은 1차원이어야 합니다. 비교는 `IS NOT DISTINCT FROM` 의미에 따라 수행되므로 `NULL`을 검색할 수 있습니다.<br>`array_position(ARRAY['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'], 'mon')` → `2` |
| `array_positions ( anycompatiblearray, anycompatible )` → `integer[]`<br>첫 번째 인수로 주어진 배열에서 두 번째 인수가 나타나는 모든 곳의 첨자를 배열로 반환합니다. 배열은 1차원이어야 합니다. 비교는 `IS NOT DISTINCT FROM` 의미에 따라 수행되므로 `NULL`을 검색할 수 있습니다. 배열이 `NULL`일 때만 `NULL`이 반환됩니다. 배열에서 값을 찾지 못하면 빈 배열이 반환됩니다.<br>`array_positions(ARRAY['A','A','B','A'], 'A')` → `{1,2,4}` |
| `array_prepend ( anycompatible, anycompatiblearray )` → `anycompatiblearray`<br>배열의 시작 부분에 요소를 추가합니다(`anycompatible || anycompatiblearray` 연산자와 같음).<br>`array_prepend(1, ARRAY[2,3])` → `{1,2,3}` |
| `array_remove ( anycompatiblearray, anycompatible )` → `anycompatiblearray`<br>배열에서 주어진 값과 같은 모든 요소를 제거합니다. 배열은 1차원이어야 합니다. 비교는 `IS NOT DISTINCT FROM` 의미에 따라 수행되므로 `NULL`을 제거할 수 있습니다.<br>`array_remove(ARRAY[1,2,3,2], 2)` → `{1,3}` |
| `array_replace ( anycompatiblearray, anycompatible, anycompatible )` → `anycompatiblearray`<br>두 번째 인수와 같은 각 배열 요소를 세 번째 인수로 바꿉니다.<br>`array_replace(ARRAY[1,2,5,4], 5, 3)` → `{1,2,3,4}` |
| `array_reverse ( anyarray )` → `anyarray`<br>배열의 첫 번째 차원을 뒤집습니다.<br>`array_reverse(ARRAY[[1,2],[3,4],[5,6]])` → `{{5,6},{3,4},{1,2}}` |
| `array_sample ( array anyarray, n integer )` → `anyarray`<br>`array`에서 무작위로 선택한 `n`개 항목의 배열을 반환합니다. `n`은 `array`의 첫 번째 차원의 길이를 초과할 수 없습니다. `array`가 다차원이면 "항목"은 주어진 첫 번째 첨자를 가진 슬라이스입니다.<br>`array_sample(ARRAY[1,2,3,4,5,6], 3)` → `{2,6,1}`<br>`array_sample(ARRAY[[1,2],[3,4],[5,6]], 2)` → `{{5,6},{1,2}}` |
| `array_shuffle ( anyarray )` → `anyarray`<br>배열의 첫 번째 차원을 무작위로 섞습니다.<br>`array_shuffle(ARRAY[[1,2],[3,4],[5,6]])` → `{{5,6},{1,2},{3,4}}` |
| `array_sort ( array anyarray [, descending boolean [, nulls_first boolean ]] )` → `anyarray`<br>배열의 첫 번째 차원을 정렬합니다. 정렬 순서는 배열 요소 타입의 기본 정렬 순서로 결정됩니다. 하지만 요소 타입이 콜레이션을 지원하면 `array` 인수에 `COLLATE` 절을 추가하여 사용할 콜레이션을 지정할 수 있습니다.<br>`descending`이 참이면 내림차순으로, 그러지 않으면 오름차순으로 정렬합니다. 생략하면 기본값은 오름차순입니다. `nulls_first`가 참이면 null이 null이 아닌 값보다 앞에, 그러지 않으면 뒤에 나타납니다. 생략하면 `nulls_first`는 `descending`과 같은 값을 갖는 것으로 간주합니다.<br>`array_sort(ARRAY[[2,4],[2,1],[6,5]])` → `{{2,1},{2,4},{6,5}}` |
| <a id="FUNCTION-ARRAY-TO-STRING"></a>`array_to_string ( array anyarray, delimiter text [, null_string text ] )` → `text`<br>각 배열 요소를 텍스트 표현으로 변환하고 `delimiter` 문자열로 구분하여 연결합니다. `null_string`을 주었고 `NULL`이 아니면 `NULL` 배열 항목은 그 문자열로 표현되고, 그러지 않으면 생략됩니다. [`string_to_array`](functions-string.md#FUNCTION-STRING-TO-ARRAY)도 참고하세요.<br>`array_to_string(ARRAY[1, 2, 3, NULL, 5], ',', '*')` → `1,2,3,*,5` |
| `array_upper ( anyarray, integer )` → `integer`<br>요청한 배열 차원의 상한을 반환합니다.<br>`array_upper(ARRAY[1,8,3,7], 1)` → `4` |
| `cardinality ( anyarray )` → `integer`<br>배열의 전체 요소 개수를 반환하고, 배열이 비어 있으면 0을 반환합니다.<br>`cardinality(ARRAY[[1,2],[3,4]])` → `4` |
| `trim_array ( array anyarray, n integer )` → `anyarray`<br>마지막 `n`개 요소를 제거하여 배열을 줄입니다. 배열이 다차원이면 첫 번째 차원만 줄입니다.<br>`trim_array(ARRAY[1,2,3,4,5,6], 2)` → `{1,2,3,4}` |
| `unnest ( anyarray )` → `setof anyelement`<br>배열을 행의 집합으로 펼칩니다. 배열의 요소는 저장 순서로 읽힙니다.<br>`unnest(ARRAY[1,2])` →<br>` 1`<br>` 2`<br>`unnest(ARRAY[['foo','bar'],['baz','quux']])` →<br>` foo`<br>` bar`<br>` baz`<br>` quux` |
| `unnest ( anyarray, anyarray [, ... ] )` → `setof anyelement, anyelement [, ... ]`<br>(데이터 타입이 다를 수 있는) 여러 배열을 행의 집합으로 펼칩니다. 배열의 길이가 모두 같지 않으면 짧은 배열은 `NULL`로 채웁니다. 이 형식은 쿼리의 FROM 절에서만 허용됩니다. [7.2.1.4절](queries-table-expressions.md#QUERIES-TABLEFUNCTIONS)을 참고하세요.<br>`SELECT * FROM unnest(ARRAY[1, 2], ARRAY['foo', 'bar', 'baz']) AS x(a, b)` →<br>` a |  b`<br>`---+-----`<br>` 1 | foo`<br>` 2 | bar`<br>`   | baz` |

배열과 함께 사용하는 집계 함수 `array_agg`에 관해서는 [9.22절](functions-aggregate.md)도 참고하세요.
