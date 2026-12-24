<!-- 원문: https://www.postgresql.org/docs/19/functions-math.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 9.3. 수학 함수와 연산자 {#FUNCTIONS-MATH}

많은 PostgreSQL 타입에 수학 연산자가 제공됩니다. 표준적인 수학 규칙이 없는 타입(예: 날짜/시간 타입)의 실제 동작은 다음 절들에서 설명합니다.

[표 9.4](#FUNCTIONS-MATH-OP-TABLE)에 표준 숫자 타입에 사용할 수 있는 수학 연산자가 나와 있습니다. 달리 언급하지 않는 한, `numeric_type`을 받는 것으로 표시된 연산자는 `smallint`, `integer`, `bigint`, `numeric`, `real`, `double precision` 타입 모두에 사용할 수 있습니다. `integral_type`을 받는 것으로 표시된 연산자는 `smallint`, `integer`, `bigint` 타입에 사용할 수 있습니다. 언급한 경우를 제외하고 연산자의 각 형식은 인수와 같은 데이터 타입을 반환합니다. `integer + numeric`처럼 인수의 데이터 타입이 여러 가지인 호출은 이 목록에서 뒤에 나오는 타입을 사용하여 해석됩니다.

왼쪽과 오른쪽 비트 시프트의 동작은, 부호 있는 오버플로가 발생하는 왼쪽 시프트의 경우와, 타입에 존재하는 것보다 많은 비트만큼 시프트하거나 음수 값만큼 시프트한 결과의 경우 플랫폼에 따라 다릅니다.

<a id="FUNCTIONS-MATH-OP-TABLE"></a>**표 9.4. 수학 연산자**

| 연산자<br>설명<br>예 |
| --- |
| `numeric_type + numeric_type` → `numeric_type`<br>덧셈<br>`2 + 3` → `5` |
| `+ numeric_type` → `numeric_type`<br>단항 플러스(아무 연산도 하지 않음)<br>`+ 3.5` → `3.5` |
| `numeric_type - numeric_type` → `numeric_type`<br>뺄셈<br>`2 - 3` → `-1` |
| `- numeric_type` → `numeric_type`<br>부호 반전<br>`- (-4)` → `4` |
| `numeric_type * numeric_type` → `numeric_type`<br>곱셈<br>`2 * 3` → `6` |
| `numeric_type / numeric_type` → `numeric_type`<br>나눗셈(정수 타입의 경우 나눗셈은 결과를 0 쪽으로 자름)<br>`5.0 / 2` → `2.5000000000000000`<br>`5 / 2` → `2`<br>`(-5) / 2` → `-2` |
| `numeric_type % numeric_type` → `numeric_type`<br>모듈로(나머지). `smallint`, `integer`, `bigint`, `numeric`에 사용할 수 있음<br>`5 % 4` → `1` |
| `numeric ^ numeric` → `numeric`<br>`double precision ^ double precision` → `double precision`<br>거듭제곱<br>`2 ^ 3` → `8`<br>일반적인 수학 관례와 달리, `^`를 여러 번 사용하면 기본적으로 왼쪽에서 오른쪽으로 결합합니다.<br>`2 ^ 3 ^ 3` → `512`<br>`2 ^ (3 ^ 3)` → `134217728` |
| `|/ double precision` → `double precision`<br>제곱근<br>`|/ 25.0` → `5` |
| `||/ double precision` → `double precision`<br>세제곱근<br>`||/ 64.0` → `4` |
| `@ numeric_type` → `numeric_type`<br>절댓값<br>`@ -5.0` → `5.0` |
| `integral_type & integral_type` → `integral_type`<br>비트 AND<br>`91 & 15` → `11` |
| `integral_type | integral_type` → `integral_type`<br>비트 OR<br>`32 | 3` → `35` |
| `integral_type # integral_type` → `integral_type`<br>비트 배타적 OR<br>`17 # 5` → `20` |
| `~ integral_type` → `integral_type`<br>비트 NOT<br>`~1` → `-2` |
| `integral_type << integer` → `integral_type`<br>비트 왼쪽 시프트<br>`1 << 4` → `16` |
| `integral_type >> integer` → `integral_type`<br>비트 오른쪽 시프트<br>`8 >> 2` → `2` |

[표 9.5](#FUNCTIONS-MATH-FUNC-TABLE)에 사용 가능한 수학 함수가 나와 있습니다. 이 함수들 가운데 다수는 인수 타입이 다른 여러 형식으로 제공됩니다. 언급한 경우를 제외하고 함수의 어떤 형식이든 인수와 같은 데이터 타입을 반환합니다. 교차 타입의 경우는 위에서 연산자에 대해 설명한 것과 같은 방식으로 해석됩니다. `double precision` 데이터를 다루는 함수는 대부분 호스트 시스템의 C 라이브러리 위에 구현되어 있으므로, 정확도와 경계 사례에서의 동작은 호스트 시스템에 따라 다를 수 있습니다.

<a id="FUNCTIONS-MATH-FUNC-TABLE"></a>**표 9.5. 수학 함수**

| 함수<br>설명<br>예 |
| --- |
| `abs ( numeric_type )` → `numeric_type`<br>절댓값<br>`abs(-17.4)` → `17.4` |
| `cbrt ( double precision )` → `double precision`<br>세제곱근<br>`cbrt(64.0)` → `4` |
| `ceil ( numeric )` → `numeric`<br>`ceil ( double precision )` → `double precision`<br>인수보다 크거나 같은 가장 가까운 정수<br>`ceil(42.2)` → `43`<br>`ceil(-42.8)` → `-42` |
| `ceiling ( numeric )` → `numeric`<br>`ceiling ( double precision )` → `double precision`<br>인수보다 크거나 같은 가장 가까운 정수(`ceil`과 같음)<br>`ceiling(95.3)` → `96` |
| `degrees ( double precision )` → `double precision`<br>라디안을 도로 변환합니다<br>`degrees(0.5)` → `28.64788975654116` |
| `div ( y numeric, x numeric )` → `numeric`<br>`y`/`x`의 정수 몫(0 쪽으로 자름)<br>`div(9, 4)` → `2` |
| `erf ( double precision )` → `double precision`<br>오차 함수<br>`erf(1.0)` → `0.8427007929497149` |
| `erfc ( double precision )` → `double precision`<br>여오차 함수(`1 - erf(x)`, 큰 입력에서도 정밀도를 잃지 않음)<br>`erfc(1.0)` → `0.15729920705028513` |
| `exp ( numeric )` → `numeric`<br>`exp ( double precision )` → `double precision`<br>지수(`e`를 주어진 거듭제곱으로 올림)<br>`exp(1.0)` → `2.7182818284590452` |
| <a id="FUNCTION-FACTORIAL"></a>`factorial ( bigint )` → `numeric`<br>팩토리얼<br>`factorial(5)` → `120` |
| `floor ( numeric )` → `numeric`<br>`floor ( double precision )` → `double precision`<br>인수보다 작거나 같은 가장 가까운 정수<br>`floor(42.8)` → `42`<br>`floor(-42.8)` → `-43` |
| `gamma ( double precision )` → `double precision`<br>감마 함수<br>`gamma(0.5)` → `1.772453850905516`<br>`gamma(6)` → `120` |
| `gcd ( numeric_type, numeric_type )` → `numeric_type`<br>최대공약수(두 입력을 나머지 없이 나누는 가장 큰 양수). 두 입력이 모두 0이면 `0`을 반환합니다. `integer`, `bigint`, `numeric`에 사용할 수 있습니다<br>`gcd(1071, 462)` → `21` |
| `lcm ( numeric_type, numeric_type )` → `numeric_type`<br>최소공배수(두 입력의 정수배인 가장 작은 양수). 어느 한 입력이 0이면 `0`을 반환합니다. `integer`, `bigint`, `numeric`에 사용할 수 있습니다<br>`lcm(1071, 462)` → `23562` |
| `lgamma ( double precision )` → `double precision`<br>감마 함수의 절댓값의 자연로그<br>`lgamma(1000)` → `5905.220423209181` |
| `ln ( numeric )` → `numeric`<br>`ln ( double precision )` → `double precision`<br>자연로그<br>`ln(2.0)` → `0.6931471805599453` |
| `log ( numeric )` → `numeric`<br>`log ( double precision )` → `double precision`<br>밑이 10인 로그<br>`log(100)` → `2` |
| `log10 ( numeric )` → `numeric`<br>`log10 ( double precision )` → `double precision`<br>밑이 10인 로그(`log`와 같음)<br>`log10(1000)` → `3` |
| `log ( b numeric, x numeric )` → `numeric`<br>밑이 `b`인 `x`의 로그<br>`log(2.0, 64.0)` → `6.0000000000000000` |
| `min_scale ( numeric )` → `integer`<br>제공된 값을 정확하게 표현하는 데 필요한 최소 스케일(10진수 소수 자릿수)<br>`min_scale(8.4100)` → `2` |
| `mod ( y numeric_type, x numeric_type )` → `numeric_type`<br>`y`/`x`의 나머지. `smallint`, `integer`, `bigint`, `numeric`에 사용할 수 있습니다<br>`mod(9, 4)` → `1` |
| `pi ( )` → `double precision`<br>π의 근삿값<br>`pi()` → `3.141592653589793` |
| `power ( a numeric, b numeric )` → `numeric`<br>`power ( a double precision, b double precision )` → `double precision`<br>`a`의 `b`제곱<br>`power(9, 3)` → `729` |
| `radians ( double precision )` → `double precision`<br>도를 라디안으로 변환합니다<br>`radians(45.0)` → `0.7853981633974483` |
| `round ( numeric )` → `numeric`<br>`round ( double precision )` → `double precision`<br>가장 가까운 정수로 반올림합니다. `numeric`의 경우 정확히 중간인 값은 0에서 먼 쪽으로 반올림합니다. `double precision`의 경우 중간인 값의 처리는 플랫폼에 따라 다르지만, "가장 가까운 짝수로 반올림"이 가장 일반적인 규칙입니다.<br>`round(42.4)` → `42` |
| `round ( v numeric, s integer )` → `numeric`<br>`v`를 소수점 이하 `s`자리로 반올림합니다. 정확히 중간인 값은 0에서 먼 쪽으로 반올림합니다.<br>`round(42.4382, 2)` → `42.44`<br>`round(1234.56, -1)` → `1230` |
| `scale ( numeric )` → `integer`<br>인수의 스케일(소수 부분의 10진수 자릿수)<br>`scale(8.4100)` → `4` |
| `sign ( numeric )` → `numeric`<br>`sign ( double precision )` → `double precision`<br>인수의 부호(-1, 0 또는 +1)<br>`sign(-8.4)` → `-1` |
| `sqrt ( numeric )` → `numeric`<br>`sqrt ( double precision )` → `double precision`<br>제곱근<br>`sqrt(2)` → `1.4142135623730951` |
| `trim_scale ( numeric )` → `numeric`<br>뒤쪽의 0을 제거하여 값의 스케일(10진수 소수 자릿수)을 줄입니다<br>`trim_scale(8.4100)` → `8.41` |
| `trunc ( numeric )` → `numeric`<br>`trunc ( double precision )` → `double precision`<br>정수로 자릅니다(0 쪽으로)<br>`trunc(42.8)` → `42`<br>`trunc(-42.8)` → `-42` |
| `trunc ( v numeric, s integer )` → `numeric`<br>`v`를 소수점 이하 `s`자리로 자릅니다<br>`trunc(42.4382, 2)` → `42.43` |
| `width_bucket ( operand numeric, low numeric, high numeric, count integer )` → `integer`<br>`width_bucket ( operand double precision, low double precision, high double precision, count integer )` → `integer`<br>`low`부터 `high`까지의 범위에 걸쳐 너비가 같은 `count`개의 버킷이 있는 히스토그램에서 `operand`가 속하는 버킷의 번호를 반환합니다. 버킷은 하한을 포함하고 상한을 제외합니다. 입력이 `low`보다 작으면 `0`을, `high`보다 크거나 같으면 `count+1`을 반환합니다. `low` > `high`이면 동작이 거울처럼 뒤집힙니다. 이제 버킷 `1`이 `low` 바로 아래의 버킷이 되고, 포함되는 경계가 위쪽이 됩니다.<br>`width_bucket(5.35, 0.024, 10.06, 5)` → `3`<br>`width_bucket(9, 10, 0, 10)` → `2` |
| `width_bucket ( operand anycompatible, thresholds anycompatiblearray )` → `integer`<br>버킷의 포함 하한을 나열한 배열이 주어졌을 때 `operand`가 속하는 버킷의 번호를 반환합니다. 입력이 첫 번째 하한보다 작으면 `0`을 반환합니다. `operand`와 배열 요소는 표준 비교 연산자가 있는 어떤 타입이든 될 수 있습니다. `thresholds` 배열은 가장 작은 값부터 *정렬되어 있어야 하며*, 그러지 않으면 예상하지 못한 결과가 나옵니다.<br>`width_bucket(now(), array['yesterday', 'today', 'tomorrow']::timestamptz[])` → `2` |

[표 9.6](#FUNCTIONS-MATH-RANDOM-TABLE)에 난수를 생성하는 함수가 나와 있습니다.

<a id="FUNCTIONS-MATH-RANDOM-TABLE"></a>**표 9.6. 난수 함수**

| 함수<br>설명<br>예 |
| --- |
| `random ( )` → `double precision`<br>0.0 &lt;= x &lt; 1.0 범위의 난수 값을 반환합니다<br>`random()` → `0.897124072839091` |
| `random ( min integer, max integer )` → `integer`<br>`random ( min bigint, max bigint )` → `bigint`<br>`random ( min numeric, max numeric )` → `numeric`<br>`min` &lt;= x &lt;= `max` 범위의 난수 값을 반환합니다. `numeric` 타입의 경우 결과의 10진수 소수 자릿수는 `min`과 `max` 가운데 더 많은 쪽과 같습니다.<br>`random(1, 10)` → `7`<br>`random(-0.499, 0.499)` → `0.347` |
| `random_normal ( [ mean double precision [, stddev double precision ]] )` → `double precision`<br>주어진 매개변수를 가진 정규 분포에서 난수 값을 반환합니다. `mean`의 기본값은 0.0이고 `stddev`의 기본값은 1.0입니다<br>`random_normal(0.0, 1.0)` → `0.051285419` |
| <a id="FUNCTION-SETSEED"></a>`setseed ( double precision )` → `void`<br>이후의 `random()`과 `random_normal()` 호출에 사용할 시드를 설정합니다. 인수는 -1.0 이상 1.0 이하여야 합니다<br>`setseed(0.12345)` |

[표 9.6](#FUNCTIONS-MATH-RANDOM-TABLE)과 [표 9.33](functions-datetime.md#FUNCTIONS-DATETIME-TABLE)에 나열된 `random()`과 `random_normal()` 함수는 결정적 의사 난수 생성기를 사용합니다. 이 생성기는 빠르지만 암호화 애플리케이션에는 적합하지 않습니다. 더 안전한 대안은 [pgcrypto](pgcrypto.md) 모듈을 참고하세요. `setseed()`를 호출했다면, 같은 인수로 `setseed()`를 다시 실행하여 현재 세션에서 이후 이 함수들을 호출한 결과의 순서를 그대로 반복할 수 있습니다. 같은 세션에서 앞서 `setseed()`를 호출하지 않았다면, 이 함수들 가운데 하나를 처음 호출할 때 플랫폼에 따라 다른 무작위 비트 소스에서 시드를 얻습니다.

[표 9.7](#FUNCTIONS-MATH-TRIG-TABLE)에 사용 가능한 삼각 함수가 나와 있습니다. 각 함수에는 각도를 라디안으로 측정하는 것과 도로 측정하는 것의 두 가지 변형이 있습니다.

<a id="FUNCTIONS-MATH-TRIG-TABLE"></a>**표 9.7. 삼각 함수**

| 함수<br>설명<br>예 |
| --- |
| `acos ( double precision )` → `double precision`<br>역코사인, 결과는 라디안<br>`acos(1)` → `0` |
| `acosd ( double precision )` → `double precision`<br>역코사인, 결과는 도<br>`acosd(0.5)` → `60` |
| `asin ( double precision )` → `double precision`<br>역사인, 결과는 라디안<br>`asin(1)` → `1.5707963267948966` |
| `asind ( double precision )` → `double precision`<br>역사인, 결과는 도<br>`asind(0.5)` → `30` |
| `atan ( double precision )` → `double precision`<br>역탄젠트, 결과는 라디안<br>`atan(1)` → `0.7853981633974483` |
| `atand ( double precision )` → `double precision`<br>역탄젠트, 결과는 도<br>`atand(1)` → `45` |
| `atan2 ( y double precision, x double precision )` → `double precision`<br>`y`/`x`의 역탄젠트, 결과는 라디안<br>`atan2(1, 0)` → `1.5707963267948966` |
| `atan2d ( y double precision, x double precision )` → `double precision`<br>`y`/`x`의 역탄젠트, 결과는 도<br>`atan2d(1, 0)` → `90` |
| `cos ( double precision )` → `double precision`<br>코사인, 인수는 라디안<br>`cos(0)` → `1` |
| `cosd ( double precision )` → `double precision`<br>코사인, 인수는 도<br>`cosd(60)` → `0.5` |
| `cot ( double precision )` → `double precision`<br>코탄젠트, 인수는 라디안<br>`cot(0.5)` → `1.830487721712452` |
| `cotd ( double precision )` → `double precision`<br>코탄젠트, 인수는 도<br>`cotd(45)` → `1` |
| `sin ( double precision )` → `double precision`<br>사인, 인수는 라디안<br>`sin(1)` → `0.8414709848078965` |
| `sind ( double precision )` → `double precision`<br>사인, 인수는 도<br>`sind(30)` → `0.5` |
| `tan ( double precision )` → `double precision`<br>탄젠트, 인수는 라디안<br>`tan(1)` → `1.5574077246549023` |
| `tand ( double precision )` → `double precision`<br>탄젠트, 인수는 도<br>`tand(45)` → `1` |

!!! note "Note"

    도로 측정한 각도를 다루는 또 다른 방법은 앞에 나온 단위 변환 함수 `radians()`와 `degrees()`를 사용하는 것입니다. 하지만 도 기반의 삼각 함수를 사용하면 `sind(30)` 같은 특수한 경우의 반올림 오차를 피할 수 있으므로 이 방법이 좋습니다.

[표 9.8](#FUNCTIONS-MATH-HYP-TABLE)에 사용 가능한 쌍곡선 함수가 나와 있습니다.

<a id="FUNCTIONS-MATH-HYP-TABLE"></a>**표 9.8. 쌍곡선 함수**

| 함수<br>설명<br>예 |
| --- |
| `sinh ( double precision )` → `double precision`<br>쌍곡 사인<br>`sinh(1)` → `1.1752011936438014` |
| `cosh ( double precision )` → `double precision`<br>쌍곡 코사인<br>`cosh(0)` → `1` |
| `tanh ( double precision )` → `double precision`<br>쌍곡 탄젠트<br>`tanh(1)` → `0.7615941559557649` |
| `asinh ( double precision )` → `double precision`<br>역쌍곡 사인<br>`asinh(1)` → `0.881373587019543` |
| `acosh ( double precision )` → `double precision`<br>역쌍곡 코사인<br>`acosh(1)` → `0` |
| `atanh ( double precision )` → `double precision`<br>역쌍곡 탄젠트<br>`atanh(0.5)` → `0.5493061443340548` |
