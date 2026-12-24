<!-- 원문: https://www.postgresql.org/docs/19/functions-range.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 9.21. 범위/다중 범위 함수와 연산자 {#FUNCTIONS-RANGE}

범위 타입의 개요는 [8.17절](rangetypes.md)을 참고하세요.

[표 9.59](#RANGE-OPERATORS-TABLE)에 범위 타입에 사용할 수 있는 특수 연산자가, [표 9.60](#MULTIRANGE-OPERATORS-TABLE)에 다중 범위 타입에 사용할 수 있는 특수 연산자가 나와 있습니다. 그 외에도 범위와 다중 범위 타입에 [표 9.1](functions-comparison.md#FUNCTIONS-COMPARISON-OP-TABLE)에 나온 일반적인 비교 연산자를 사용할 수 있습니다. 비교 연산자는 먼저 범위의 하한을 기준으로 순서를 정하고, 하한이 같을 때만 상한을 비교합니다. 다중 범위 연산자는 같지 않은 범위가 나올 때까지 각 범위를 비교합니다. 보통 이렇게 해서 유용한 전체 순서가 나오지는 않지만, 범위에 고유 인덱스를 만들 수 있도록 이 연산자들이 제공됩니다.

<a id="RANGE-OPERATORS-TABLE"></a>**표 9.59. 범위 연산자**

| 연산자<br>설명<br>예 |
| --- |
| `anyrange @> anyrange` → `boolean`<br>첫 번째 범위가 두 번째 범위를 포함하는가?<br>`int4range(2,4) @> int4range(2,3)` → `t` |
| `anyrange @> anyelement` → `boolean`<br>범위가 요소를 포함하는가?<br>`'[2011-01-01,2011-03-01)'::tsrange @> '2011-01-10'::timestamp` → `t` |
| `anyrange <@ anyrange` → `boolean`<br>첫 번째 범위가 두 번째 범위에 포함되는가?<br>`int4range(2,4) <@ int4range(1,7)` → `t` |
| `anyelement <@ anyrange` → `boolean`<br>요소가 범위에 포함되는가?<br>`42 <@ int4range(1,7)` → `f` |
| `anyrange && anyrange` → `boolean`<br>범위들이 겹치는가, 즉 공통 요소가 있는가?<br>`int8range(3,7) && int8range(4,12)` → `t` |
| `anyrange << anyrange` → `boolean`<br>첫 번째 범위가 완전히 두 번째 범위의 왼쪽에 있는가?<br>`int8range(1,10) << int8range(100,110)` → `t` |
| `anyrange >> anyrange` → `boolean`<br>첫 번째 범위가 완전히 두 번째 범위의 오른쪽에 있는가?<br>`int8range(50,60) >> int8range(20,30)` → `t` |
| `anyrange &< anyrange` → `boolean`<br>첫 번째 범위가 두 번째 범위의 오른쪽으로 벗어나지 않는가?<br>`int8range(1,20) &< int8range(18,20)` → `t` |
| `anyrange &> anyrange` → `boolean`<br>첫 번째 범위가 두 번째 범위의 왼쪽으로 벗어나지 않는가?<br>`int8range(7,20) &> int8range(5,10)` → `t` |
| `anyrange -|- anyrange` → `boolean`<br>범위들이 인접해 있는가?<br>`numrange(1.1,2.2) -|- numrange(2.2,3.3)` → `t` |
| `anyrange + anyrange` → `anyrange`<br>범위의 합집합을 계산합니다. 합집합이 단일 범위가 되도록 범위들이 겹치거나 인접해야 합니다(하지만 `range_merge()` 참고).<br>`numrange(5,15) + numrange(10,20)` → `[5,20)` |
| `anyrange * anyrange` → `anyrange`<br>범위의 교집합을 계산합니다.<br>`int8range(5,15) * int8range(10,20)` → `[10,15)` |
| `anyrange - anyrange` → `anyrange`<br>범위의 차집합을 계산합니다. 차집합이 단일 범위가 되지 않는 방식으로 두 번째 범위가 첫 번째 범위에 포함되지 않아야 합니다.<br>`int8range(5,15) - int8range(10,20)` → `[5,10)` |

<a id="MULTIRANGE-OPERATORS-TABLE"></a>**표 9.60. 다중 범위 연산자**

| 연산자<br>설명<br>예 |
| --- |
| `anymultirange @> anymultirange` → `boolean`<br>첫 번째 다중 범위가 두 번째 다중 범위를 포함하는가?<br>`'{[2,4)}'::int4multirange @> '{[2,3)}'::int4multirange` → `t` |
| `anymultirange @> anyrange` → `boolean`<br>다중 범위가 범위를 포함하는가?<br>`'{[2,4)}'::int4multirange @> int4range(2,3)` → `t` |
| `anymultirange @> anyelement` → `boolean`<br>다중 범위가 요소를 포함하는가?<br>`'{[2011-01-01,2011-03-01)}'::tsmultirange @> '2011-01-10'::timestamp` → `t` |
| `anyrange @> anymultirange` → `boolean`<br>범위가 다중 범위를 포함하는가?<br>`'[2,4)'::int4range @> '{[2,3)}'::int4multirange` → `t` |
| `anymultirange <@ anymultirange` → `boolean`<br>첫 번째 다중 범위가 두 번째 다중 범위에 포함되는가?<br>`'{[2,4)}'::int4multirange <@ '{[1,7)}'::int4multirange` → `t` |
| `anymultirange <@ anyrange` → `boolean`<br>다중 범위가 범위에 포함되는가?<br>`'{[2,4)}'::int4multirange <@ int4range(1,7)` → `t` |
| `anyrange <@ anymultirange` → `boolean`<br>범위가 다중 범위에 포함되는가?<br>`int4range(2,4) <@ '{[1,7)}'::int4multirange` → `t` |
| `anyelement <@ anymultirange` → `boolean`<br>요소가 다중 범위에 포함되는가?<br>`4 <@ '{[1,7)}'::int4multirange` → `t` |
| `anymultirange && anymultirange` → `boolean`<br>다중 범위들이 겹치는가, 즉 공통 요소가 있는가?<br>`'{[3,7)}'::int8multirange && '{[4,12)}'::int8multirange` → `t` |
| `anymultirange && anyrange` → `boolean`<br>다중 범위가 범위와 겹치는가?<br>`'{[3,7)}'::int8multirange && int8range(4,12)` → `t` |
| `anyrange && anymultirange` → `boolean`<br>범위가 다중 범위와 겹치는가?<br>`int8range(3,7) && '{[4,12)}'::int8multirange` → `t` |
| `anymultirange << anymultirange` → `boolean`<br>첫 번째 다중 범위가 완전히 두 번째 다중 범위의 왼쪽에 있는가?<br>`'{[1,10)}'::int8multirange << '{[100,110)}'::int8multirange` → `t` |
| `anymultirange << anyrange` → `boolean`<br>다중 범위가 완전히 범위의 왼쪽에 있는가?<br>`'{[1,10)}'::int8multirange << int8range(100,110)` → `t` |
| `anyrange << anymultirange` → `boolean`<br>범위가 완전히 다중 범위의 왼쪽에 있는가?<br>`int8range(1,10) << '{[100,110)}'::int8multirange` → `t` |
| `anymultirange >> anymultirange` → `boolean`<br>첫 번째 다중 범위가 완전히 두 번째 다중 범위의 오른쪽에 있는가?<br>`'{[50,60)}'::int8multirange >> '{[20,30)}'::int8multirange` → `t` |
| `anymultirange >> anyrange` → `boolean`<br>다중 범위가 완전히 범위의 오른쪽에 있는가?<br>`'{[50,60)}'::int8multirange >> int8range(20,30)` → `t` |
| `anyrange >> anymultirange` → `boolean`<br>범위가 완전히 다중 범위의 오른쪽에 있는가?<br>`int8range(50,60) >> '{[20,30)}'::int8multirange` → `t` |
| `anymultirange &< anymultirange` → `boolean`<br>첫 번째 다중 범위가 두 번째 다중 범위의 오른쪽으로 벗어나지 않는가?<br>`'{[1,20)}'::int8multirange &< '{[18,20)}'::int8multirange` → `t` |
| `anymultirange &< anyrange` → `boolean`<br>다중 범위가 범위의 오른쪽으로 벗어나지 않는가?<br>`'{[1,20)}'::int8multirange &< int8range(18,20)` → `t` |
| `anyrange &< anymultirange` → `boolean`<br>범위가 다중 범위의 오른쪽으로 벗어나지 않는가?<br>`int8range(1,20) &< '{[18,20)}'::int8multirange` → `t` |
| `anymultirange &> anymultirange` → `boolean`<br>첫 번째 다중 범위가 두 번째 다중 범위의 왼쪽으로 벗어나지 않는가?<br>`'{[7,20)}'::int8multirange &> '{[5,10)}'::int8multirange` → `t` |
| `anymultirange &> anyrange` → `boolean`<br>다중 범위가 범위의 왼쪽으로 벗어나지 않는가?<br>`'{[7,20)}'::int8multirange &> int8range(5,10)` → `t` |
| `anyrange &> anymultirange` → `boolean`<br>범위가 다중 범위의 왼쪽으로 벗어나지 않는가?<br>`int8range(7,20) &> '{[5,10)}'::int8multirange` → `t` |
| `anymultirange -|- anymultirange` → `boolean`<br>다중 범위들이 인접해 있는가?<br>`'{[1.1,2.2)}'::nummultirange -|- '{[2.2,3.3)}'::nummultirange` → `t` |
| `anymultirange -|- anyrange` → `boolean`<br>다중 범위가 범위와 인접해 있는가?<br>`'{[1.1,2.2)}'::nummultirange -|- numrange(2.2,3.3)` → `t` |
| `anyrange -|- anymultirange` → `boolean`<br>범위가 다중 범위와 인접해 있는가?<br>`numrange(1.1,2.2) -|- '{[2.2,3.3)}'::nummultirange` → `t` |
| `anymultirange + anymultirange` → `anymultirange`<br>다중 범위의 합집합을 계산합니다. 다중 범위들이 겹치거나 인접할 필요는 없습니다.<br>`'{[5,10)}'::nummultirange + '{[15,20)}'::nummultirange` → `{[5,10), [15,20)}` |
| `anymultirange * anymultirange` → `anymultirange`<br>다중 범위의 교집합을 계산합니다.<br>`'{[5,15)}'::int8multirange * '{[10,20)}'::int8multirange` → `{[10,15)}` |
| `anymultirange - anymultirange` → `anymultirange`<br>다중 범위의 차집합을 계산합니다.<br>`'{[5,20)}'::int8multirange - '{[10,15)}'::int8multirange` → `{[5,10), [15,20)}` |

왼쪽/오른쪽/인접 연산자는 빈 범위나 빈 다중 범위가 관련되면 항상 거짓을 반환합니다. 즉, 빈 범위는 다른 어떤 범위의 앞이나 뒤에 있는 것으로 간주되지 않습니다.

그 밖의 경우 빈 범위와 빈 다중 범위는 덧셈의 항등원으로 취급됩니다. 무엇이든 빈 값과 합집합하면 자기 자신입니다. 무엇이든 빈 값을 빼면 자기 자신입니다. 빈 다중 범위에는 빈 범위와 정확히 같은 점들이 있습니다. 모든 범위는 빈 범위를 포함합니다. 모든 다중 범위는 원하는 만큼 많은 빈 범위를 포함합니다.

범위 합집합과 차집합 연산자는 결과 범위에 서로 떨어진 두 하위 범위가 들어가야 하면 실패합니다. 그런 범위는 표현할 수 없기 때문입니다. 다중 범위 매개변수를 받아 다중 범위를 반환하는 합집합과 차집합 연산자가 별도로 있으며, 이들은 인수가 서로 떨어져 있어도 실패하지 않습니다. 따라서 서로 떨어져 있을 수 있는 범위에 합집합이나 차집합 연산이 필요하면, 먼저 범위를 다중 범위로 캐스트하여 오류를 피할 수 있습니다.

[표 9.61](#RANGE-FUNCTIONS-TABLE)에 범위 타입에 사용할 수 있는 함수가, [표 9.62](#MULTIRANGE-FUNCTIONS-TABLE)에 다중 범위 타입에 사용할 수 있는 함수가 나와 있습니다.

<a id="RANGE-FUNCTIONS-TABLE"></a>**표 9.61. 범위 함수**

| 함수<br>설명<br>예 |
| --- |
| `lower ( anyrange )` → `anyelement`<br>범위의 하한을 추출합니다(범위가 비어 있거나 하한이 없으면 `NULL`).<br>`lower(numrange(1.1,2.2))` → `1.1` |
| `upper ( anyrange )` → `anyelement`<br>범위의 상한을 추출합니다(범위가 비어 있거나 상한이 없으면 `NULL`).<br>`upper(numrange(1.1,2.2))` → `2.2` |
| `isempty ( anyrange )` → `boolean`<br>범위가 비어 있는가?<br>`isempty(numrange(1.1,2.2))` → `f` |
| `lower_inc ( anyrange )` → `boolean`<br>범위의 하한이 포함 경계인가?<br>`lower_inc(numrange(1.1,2.2))` → `t` |
| `upper_inc ( anyrange )` → `boolean`<br>범위의 상한이 포함 경계인가?<br>`upper_inc(numrange(1.1,2.2))` → `f` |
| `lower_inf ( anyrange )` → `boolean`<br>범위에 하한이 없는가? (하한이 `-Infinity`이면 거짓을 반환합니다.)<br>`lower_inf('(,)'::daterange)` → `t` |
| `upper_inf ( anyrange )` → `boolean`<br>범위에 상한이 없는가? (상한이 `Infinity`이면 거짓을 반환합니다.)<br>`upper_inf('(,)'::daterange)` → `t` |
| `range_merge ( anyrange, anyrange )` → `anyrange`<br>주어진 두 범위를 모두 포함하는 가장 작은 범위를 계산합니다.<br>`range_merge('[1,2)'::int4range, '[3,4)'::int4range)` → `[1,4)` |
| `range_minus_multi ( anyrange, anyrange )` → `setof anyrange`<br>첫 번째 범위에서 두 번째 범위를 뺀 뒤 남는 비어 있지 않은 범위를 반환합니다. 각 범위마다 한 행이 반환되므로, 두 번째 범위가 첫 번째 범위를 두 부분으로 나누면 결과가 두 개입니다. 뺄셈 결과가 빈 범위이면 행이 반환되지 않습니다.<br>`range_minus_multi('[0,10)'::int4range, '[3,4)'::int4range)` →<br>` [0,3)`<br>` [4,10)` |

<a id="MULTIRANGE-FUNCTIONS-TABLE"></a>**표 9.62. 다중 범위 함수**

| 함수<br>설명<br>예 |
| --- |
| `lower ( anymultirange )` → `anyelement`<br>다중 범위의 하한을 추출합니다(다중 범위가 비어 있거나 하한이 없으면 `NULL`).<br>`lower('{[1.1,2.2)}'::nummultirange)` → `1.1` |
| `upper ( anymultirange )` → `anyelement`<br>다중 범위의 상한을 추출합니다(다중 범위가 비어 있거나 상한이 없으면 `NULL`).<br>`upper('{[1.1,2.2)}'::nummultirange)` → `2.2` |
| `isempty ( anymultirange )` → `boolean`<br>다중 범위가 비어 있는가?<br>`isempty('{[1.1,2.2)}'::nummultirange)` → `f` |
| `lower_inc ( anymultirange )` → `boolean`<br>다중 범위의 하한이 포함 경계인가?<br>`lower_inc('{[1.1,2.2)}'::nummultirange)` → `t` |
| `upper_inc ( anymultirange )` → `boolean`<br>다중 범위의 상한이 포함 경계인가?<br>`upper_inc('{[1.1,2.2)}'::nummultirange)` → `f` |
| `lower_inf ( anymultirange )` → `boolean`<br>다중 범위에 하한이 없는가? (하한이 `-Infinity`이면 거짓을 반환합니다.)<br>`lower_inf('{(,)}'::datemultirange)` → `t` |
| `upper_inf ( anymultirange )` → `boolean`<br>다중 범위에 상한이 없는가? (상한이 `Infinity`이면 거짓을 반환합니다.)<br>`upper_inf('{(,)}'::datemultirange)` → `t` |
| `range_merge ( anymultirange )` → `anyrange`<br>전체 다중 범위를 포함하는 가장 작은 범위를 계산합니다.<br>`range_merge('{[1,2), [3,4)}'::int4multirange)` → `[1,4)` |
| `multirange ( anyrange )` → `anymultirange`<br>주어진 범위만 들어 있는 다중 범위를 반환합니다.<br>`multirange('[1,2)'::int4range)` → `{[1,2)}` |
| `unnest ( anymultirange )` → `setof anyrange`<br>다중 범위를 오름차순으로 된 범위의 집합으로 펼칩니다.<br>`unnest('{[1,2), [3,4)}'::int4multirange)` →<br>` [1,2)`<br>` [3,4)` |
| `multirange_minus_multi ( anymultirange, anymultirange )` → `setof anymultirange`<br>첫 번째 다중 범위에서 두 번째 다중 범위를 뺀 뒤 남는 비어 있지 않은 다중 범위를 반환합니다. 뺄셈 결과가 빈 다중 범위이면 행이 반환되지 않습니다. 단일 다중 범위는 항상 어떤 결과든 담을 수 있으므로 두 행이 반환되는 경우는 없습니다.<br>`multirange_minus_multi('{[0,10)}'::int4multirange, '{[3,4)}'::int4multirange)` → `{[0,3), [4,10)}` |

`lower_inc`, `upper_inc`, `lower_inf`, `upper_inf` 함수는 모두 빈 범위나 빈 다중 범위에 대해 거짓을 반환합니다.
