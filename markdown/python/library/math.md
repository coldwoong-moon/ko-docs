<!-- 원문: https://docs.python.org/3.15/library/math.html | Python 3.15.3 | 라이선스: PSF-2.0 / 0BSD(코드 예제) | 번역 상태: 완료 -->

# `math` — 수학 함수

---

이 모듈은 C 표준에서 정의된 것을 포함하여 일반적인 수학 함수와 상수에 대한 액세스를 제공합니다.

이 함수는 복소수와 함께 사용할 수 없습니다; 복소수를 지원해야 하면 [`cmath`](cmath.md#module-cmath "cmath: Mathematical functions for complex numbers.") 모듈에 있는 같은 이름의 함수를 사용하십시오. 대부분 사용자는 복소수를 이해하는 데 필요한 수준의 수학을 배우고 싶어 하지 않기 때문에 복소수를 지원하는 함수와 그렇지 않은 함수를 구별했습니다. 복소수 결과 대신 예외를 수신하면 매개 변수로 사용된 예상치 못한 복소수를 조기에 감지할 수 있기 때문에, 프로그래머는 처음 위치에서 생성된 경로와 원인을 파악할 수 있습니다.

이 모듈에서 제공하는 함수는 다음과 같습니다. 달리 명시되지 않는 한 모든 반환 값은 float입니다.

|  |  |
| --- | --- |
| **부동 소수점 산술** | |
| [`ceil(x)`](#math.ceil "math.ceil") | *x*의 천장값, *x*보다 크거나 같은 가장 작은 정수 |
| [`fabs(x)`](#math.fabs "math.fabs") | *x*의 절댓값 |
| [`floor(x)`](#math.floor "math.floor") | *x*의 바닥값, *x*보다 작거나 같은 가장 큰 정수 |
| [`fma(x, y, z)`](#math.fma "math.fma") | 융합 곱셈-덧셈 연산: `(x * y) + z` |
| [`fmax(x, y)`](#math.fmax "math.fmax") | 두 부동 소수점 값의 최댓값 |
| [`fmin(x, y)`](#math.fmin "math.fmin") | 두 부동 소수점 값의 최솟값 |
| [`fmod(x, y)`](#math.fmod "math.fmod") | 나누기 `x / y`의 나머지 |
| [`modf(x)`](#math.modf "math.modf") | *x*의 소수와 정수 부분 |
| [`remainder(x, y)`](#math.remainder "math.remainder") | *y*에 대한 *x*의 나머지 |
| [`trunc(x)`](#math.trunc "math.trunc") | *x*의 정수부 |
| **부종 소수점 조작 함수** | |
| [`copysign(x, y)`](#math.copysign "math.copysign") | *x*의 크기(절댓값)와 *y*의 부호를 갖는 값 |
| [`frexp(x)`](#math.frexp "math.frexp") | *x*의 가수(mantissa)와 지수(exponent) |
| [`isclose(a, b, rel_tol, abs_tol)`](#math.isclose "math.isclose") | 값 *a*와 *b*가 서로 가까이 있는지 검사합니다 |
| [`isfinite(x)`](#math.isfinite "math.isfinite") | *x*가 무한대나 NaN이 아닌지 검사합니다 |
| [`isnormal(x)`](#math.isnormal "math.isnormal") | *x*가 정규 수인지 확인합니다 |
| [`issubnormal(x)`](#math.issubnormal "math.issubnormal") | *x*가 비정규 수인지 확인합니다 |
| [`isinf(x)`](#math.isinf "math.isinf") | *x*가 양 또는 음의 무한대인지 검사합니다 |
| [`isnan(x)`](#math.isnan "math.isnan") | *x*가 NaN(not a number)인지 검사합니다 |
| [`ldexp(x, i)`](#math.ldexp "math.ldexp") | `x * (2**i)`, 함수 [`frexp()`](#math.frexp "math.frexp")의 역 |
| [`nextafter(x, y, steps)`](#math.nextafter "math.nextafter") | *x* 에서 *y* 방향으로 *steps* 스텝 다음의 부동 소수점 값 |
| [`signbit(x)`](#math.signbit "math.signbit") | *x*가 음수인지 확인합니다 |
| [`ulp(x)`](#math.ulp "math.ulp") | *x*의 최하위 비트 값 |
| **거듭제곱, 지수 및 로그 함수** | |
| [`cbrt(x)`](#math.cbrt "math.cbrt") | *x*의 세제곱근 |
| [`exp(x)`](#math.exp "math.exp") | *e* 의 *x* 거듭제곱 |
| [`exp2(x)`](#math.exp2 "math.exp2") | *2* 의 *x* 거듭제곱 |
| [`expm1(x)`](#math.expm1 "math.expm1") | *e* 의 *x* 거듭제곱 빼기 1 |
| [`log(x, base)`](#math.log "math.log") | 주어진 밑(기본값 *e*)의 *x* 의 로그 |
| [`log1p(x)`](#math.log1p "math.log1p") | *x*의 자연로그 (밑 *e*) |
| [`log2(x)`](#math.log2 "math.log2") | *x*의 밑이 2인 로그 |
| [`log10(x)`](#math.log10 "math.log10") | *x*의 밑이 10인 로그 |
| [`pow(x, y)`](#math.pow "math.pow") | *x*의 *y* 거듭제곱 |
| [`sqrt(x)`](#math.sqrt "math.sqrt") | *x*의 제곱근 |
| **합과 곱 함수** | |
| [`dist(p, q)`](#math.dist "math.dist") | 좌표의 이터러블로 제공되는, 두 점 *p*와 *q* 사이의 유클리드 거리 |
| [`fsum(iterable)`](#math.fsum "math.fsum") | 입력 *iterable*에 있는 값들의 합 |
| [`hypot(*coordinates)`](#math.hypot "math.hypot") | 좌표 이터러블의 유클리드 크기(norm) |
| [`prod(iterable, start)`](#math.prod "math.prod") | *start* 값으로 시작하는, 입력 *iterable*에 있는 요소들의 곱 |
| [`sumprod(p, q)`](#math.sumprod "math.sumprod") | 두 이터러블 *p*와 *q*의 곱의 합 |
| **각도 변환** | |
| [`degrees(x)`](#math.degrees "math.degrees") | 각도 *x*를 라디안에서 도(degree)로 변환합니다 |
| [`radians(x)`](#math.radians "math.radians") | 각도 *x*를 도(degree)에서 라디안으로 변환합니다 |
| **삼각 함수** | |
| [`acos(x)`](#math.acos "math.acos") | *x*의 아크 코사인(arc cosine) |
| [`asin(x)`](#math.asin "math.asin") | *x*의 아크 사인(arc sine) |
| [`atan(x)`](#math.atan "math.atan") | *x*의 아크 탄젠트(arc tangent) |
| [`atan2(y, x)`](#math.atan2 "math.atan2") | `atan(y / x)` |
| [`cos(x)`](#math.cos "math.cos") | *x*의 코사인 |
| [`sin(x)`](#math.sin "math.sin") | *x*의 사인 |
| [`tan(x)`](#math.tan "math.tan") | *x*의 탄젠트 |
| **쌍곡선 함수** | |
| [`acosh(x)`](#math.acosh "math.acosh") | *x*의 역 쌍곡 코사인(inverse hyperbolic cosine) |
| [`asinh(x)`](#math.asinh "math.asinh") | *x*의 역 쌍곡 사인(inverse hyperbolic sine) |
| [`atanh(x)`](#math.atanh "math.atanh") | *x*의 역 쌍곡 탄젠트(inverse hyperbolic tangent) |
| [`cosh(x)`](#math.cosh "math.cosh") | *x*의 쌍곡 코사인(hyperbolic cosine) |
| [`sinh(x)`](#math.sinh "math.sinh") | *x*의 쌍곡 사인(hyperbolic sine) |
| [`tanh(x)`](#math.tanh "math.tanh") | *x*의 쌍곡 탄젠트(hyperbolic tangent) |
| **특수 함수** | |
| [`erf(x)`](#math.erf "math.erf") | *x*의 [오차 함수(error function)](https://en.wikipedia.org/wiki/Error_function) |
| [`erfc(x)`](#math.erfc "math.erfc") | *x*의 [여오차 함수(complementary error function)](https://en.wikipedia.org/wiki/Error_function) |
| [`gamma(x)`](#math.gamma "math.gamma") | *x*의 [감마 함수(Gamma function)](https://en.wikipedia.org/wiki/Gamma_function) |
| [`lgamma(x)`](#math.lgamma "math.lgamma") | *x*의 [감마 함수(Gamma function)](https://en.wikipedia.org/wiki/Gamma_function)의 절댓값의 자연로그 |
| **상수** | |
| [`pi`](#math.pi "math.pi") | *π* = 3.141592… |
| [`e`](#math.e "math.e") | *e* = 2.718281… |
| [`tau`](#math.tau "math.tau") | *τ* = 2*π* = 6.283185… |
| [`inf`](#math.inf "math.inf") | 양의 무한대 |
| [`nan`](#math.nan "math.nan") | “Not a number” (NaN) |

## 부동 소수점 산술

**math.ceil(*x*)**
  *x*보다 크거나 같은 가장 작은 정수인 *x*의 천장값(ceiling)을 반환합니다. *x*가 float가 아니면, [`x.__ceil__`](../reference/datamodel.md#object.__ceil__ "object.__ceil__")에 위임하고, 이것은 [`Integral`](numbers.md#numbers.Integral "numbers.Integral") 값을 반환해야 합니다.

**math.fabs(*x*)**
  *x*의 절댓값을 반환합니다.

**math.floor(*x*)**
  *x*보다 작거나 같은 가장 큰 정수인 *x*의 바닥값(floor)을 반환합니다. *x*가 float가 아니면, [`x.__floor__`](../reference/datamodel.md#object.__floor__ "object.__floor__")에 위임하고, 이것은 [`Integral`](numbers.md#numbers.Integral "numbers.Integral") 값을 반환해야 합니다.

**math.fma(*x*, *y*, *z*)**
  융합 곱셈-덧셈 연산. 무한한 정밀도와 범위로 계산한 다음 `float` 형식으로 한 번만 자리 올림 한 것처럼 계산된 `\ (x * y) + z`를 반환합니다. 이 연산은 종종 직접적인 표현식 `\ (x * y) + z`보다 더 나은 정확도를 제공합니다.

  이 함수는 IEEE 754 표준에 설명된 fusedMultiplyAdd 연산의 명세를 따릅니다. 이 표준은 한 가지 경우, 즉 `fma(0, inf, nan)`과 `fma(inf, 0, nan)`의 결과를 구현이 정의하도록 남겨둡니다. 이 경우, `math.fma`는 NaN을 반환하고, 예외를 발생시키지 않습니다.

  버전 3.13에 추가.

**math.fmax(*x*, *y*)**
  NaN을 누락된 데이터로 취급하여, 두 부동 소수점 값 중 더 큰 값을 얻습니다.

  두 피연산자가 모두 (부호 있는) NaN이거나 0이면, 각각 `nan`과 `0`을 반환하며 결과의 부호는 구현이 정의합니다. 즉, `fmax()`가 이러한 피연산자의 부호에 민감할 필요는 없습니다 (C11 표준의 부록 F, §F.10.0.3과 §F.10.9.2를 참조하세요).

  버전 3.15에 추가.

**math.fmin(*x*, *y*)**
  NaN을 누락된 데이터로 취급하여, 두 부동 소수점 값 중 더 작은 값을 얻습니다.

  두 피연산자가 모두 (부호 있는) NaN이거나 0이면, 각각 `nan`과 `0`을 반환하며 결과의 부호는 구현이 정의합니다. 즉, `fmin()`이 이러한 피연산자의 부호에 민감할 필요는 없습니다 (C11 표준의 부록 F, §F.10.0.3과 §F.10.9.3을 참조하세요).

  버전 3.15에 추가.

**math.fmod(*x*, *y*)**
  플랫폼 C 라이브러리 함수 `fmod(x, y)`이 정의한 대로, `x / y`의 부동 소수점 나머지를 반환합니다. 파이썬 표현식 `x % y`가 같은 결과를 반환하지 않을 수 있음에 유의하십시오. C 표준의 의도는 어떤 정수 *n*에 대해 `fmod(x, y)`가 `x - n*y`와 정확히 (수학적으로; 무한 정밀도로) 같고, 결과는 *x*와 같은 부호를 가지며 크기(절댓값)는 `abs(y)`보다 작아지도록 하는 것입니다. 파이썬의 `x % y`는 대신 *y*의 부호를 갖는 결과를 반환하며 float 인자에 대해 정확하게 계산할 수 없을 수 있습니다. 예를 들어, `fmod(-1e-100, 1e100)`는 `-1e-100`이지만, 파이썬의 `-1e-100 % 1e100`의 결과는 `1e100-1e-100`이며, 부동 소수점으로 정확하게 표현할 수 없어서, 의외의 `1e100`으로 반올림됩니다. 이러한 이유로, 함수 [`fmod()`](#math.fmod "math.fmod")는 일반적으로 float로 작업할 때 선호되는 반면 파이썬의 `x % y`는 정수로 작업할 때 선호됩니다.

**math.modf(*x*)**
  *x*의 소수와 정수 부분을 반환합니다. 두 결과 모두 *x*의 부호를 가지며 float입니다.

  [`modf()`](#math.modf "math.modf")는 C 대응물과는 다른 호출/반환 패턴을 가지고 있음에 유의하십시오: 두 번째 반환 값을 ‘출력 매개 변수’로 반환하는 대신 (파이썬에는 그러한 것이 없습니다), 단일 인자를 받아서 값의 쌍을 반환합니다.

**math.remainder(*x*, *y*)**
  *y*에 대한 *x*의 IEEE 754 스타일 나머지를 반환합니다. 유한한 *x* 와 0이 아닌 유한한 *y*에 대해, 이것은 차이 `x - n*y`입니다. 여기서 `n`은 몫 `x / y`의 정확한 값에 가장 가까운 정수입니다. `x / y`가 두 개의 인접한 정수 사이의 정확히 중간이면, 가장 가까운 *짝수* 정수가 `n`으로 사용됩니다. 따라서 나머지 `r = remainder(x, y)`는 항상 `abs(r) <= 0.5 * abs(y)`를 만족합니다.

  IEEE 754에 따른 특별한 경우: 특히, `remainder(x, math.inf)`는 모든 유한한 *x*에 대해서는 *x*이고, `remainder(x, 0)`과 `remainder(math.inf, x)`는 모든 NaN이 아닌 *x*에 대해 [`ValueError`](../builtins/exceptions.md#ValueError "ValueError")를 발생시킵니다. 나머지 연산의 결과가 0이면, 해당 0은 *x* 와 같은 부호를 갖습니다.

  IEEE 754 이진 부동 소수점을 사용하는 플랫폼에서, 이 연산의 결과는 항상 정확하게 표현 가능합니다: 자리 올림 오차는 발생하지 않습니다.

  버전 3.7에 추가.

**math.trunc(*x*)**
  소수부를 제거하고 정수부만 남긴 *x*를 반환합니다. 이것은 0을 향해 자리 올림 합니다: `trunc()`는 양의 *x*의 경우 [`floor()`](#math.floor "math.floor")와 동등하고, 음의 *x*의 경우 [`ceil()`](#math.ceil "math.ceil")과 동등합니다. *x*가 float가 아니면, [`Integral`](numbers.md#numbers.Integral "numbers.Integral") 값을 반환해야 하는 [`x.__trunc__`](../reference/datamodel.md#object.__trunc__ "object.__trunc__")에 위임합니다.

[`ceil()`](#math.ceil "math.ceil"), [`floor()`](#math.floor "math.floor") 및 [`modf()`](#math.modf "math.modf") 함수의 경우, 충분히 큰 절댓값을 갖는 *모든* 부동 소수점 숫자는 정확한 정수입니다. 파이썬 float는 일반적으로 53비트 이하의 정밀도를 가지는데 (플랫폼 C double 형과 같습니다), 이때 `abs(x) >= 2**52`를 만족하는 모든 float *x*는 소수 비트를 갖지 않습니다.

## 부동 소수점 조작 함수

**math.copysign(*x*, *y*)**
  *x*의 크기(절댓값)와 *y*의 부호를 갖는 float를 반환합니다. 부호 있는 0을 지원하는 플랫폼에서, `copysign(1.0, -0.0)`은 *-1.0*을 반환합니다.

**math.frexp(*x*)**
  *x*의 가수와 지수를 `(m, e)` 쌍으로 반환합니다. *x*가 유한한 0이 아닌 수이면, *m*은 `0.5 <= abs(m) < 1.0`인 float이고 정수 *e*는 정확히 `x == m * 2**e`를 만족하는 값입니다. 그렇지 않으면, `\ (x, 0)`을 반환합니다. 이것은 float의 내부 표현을 이식성 있는 방식으로 “분리”하는 데 사용됩니다.

  [`frexp()`](#math.frexp "math.frexp")는 C 대응물과는 다른 호출/반환 패턴을 가지고 있음에 유의하십시오: 두 번째 반환 값을 ‘출력 매개 변수’로 반환하는 대신 (파이썬에는 그러한 것이 없습니다), 단일 인자를 받아서 값의 쌍을 반환합니다.

**math.isclose(*a*, *b*, *, *rel_tol=1e-09*, *abs_tol=0.0*)**
  값 *a*와 *b*가 서로 가까이 있으면 `True`를, 그렇지 않으면 `False`를 반환합니다.

  두 값이 근접한 것으로 간주하는지는 주어진 절대와 상대 허용 오차에 따라 결정됩니다. 에러가 발생하지 않으면, 결과는 다음과 같습니다: `abs(a-b) <= max(rel_tol * max(abs(a), abs(b)), abs_tol)`.

  *rel_tol*은 상대 허용 오차입니다 – *a*와 *b* 중 더 큰 절댓값에 대해 상대적으로, *a*와 *b* 간에 허용되는 최대 차이입니다. 예를 들어, 허용 오차를 5%로 설정하려면, `rel_tol=0.05`를 전달하십시오. 기본 허용 오차는 `1e-09`이며, 두 값이 약 9자리 십진 숫자 내에서 같다는 것을 보장합니다. *rel_tol*은 음이 아니고 `1.0`보다 작아야 합니다.

  *abs_tol*은 절대 허용 오차입니다. 기본값은 `0.0`이고 음이 아니어야 합니다. `x`를 `0.0`과 비교할 때, `isclose(x, 0)`은 `abs(x) <= rel_tol  * abs(x)`로 계산되며, 0이 아닌 모든 `x`와 `1.0`보다 작은 *rel_tol*에 대해 `False`입니다. 따라서 호출에 적절한 양의 *abs_tol* 인자를 추가하세요.

  IEEE 754 특수 값 `NaN`, `inf` 및 `-inf`는 IEEE 규칙에 따라 처리됩니다. 특히, `NaN`은 `NaN`을 포함하여 다른 어떤 값과도 근접한 것으로 간주하지 않습니다. `inf`와 `-inf`는 오직 자신과만 가까운 것으로 간주합니다.

  버전 3.5에 추가.

  더 보기

  [**PEP 485**](https://peps.python.org/pep-0485/) – 근사적 동등성을 검사하는 함수

**math.isfinite(*x*)**
  *x*가 무한대나 NaN이 아니면 `True`를, 그렇지 않으면 `False`를 반환합니다. (`0.0`은 *유한*한 것으로 간주합니다.)

  버전 3.2에 추가.

**math.isnormal(*x*)**
  *x*가 정규 수, 즉 비정규 수([`issubnormal()`](#math.issubnormal "math.issubnormal")을 참조하세요)가 아닌 유한한 0이 아닌 수이면 `True`를 반환합니다. 그렇지 않으면 `False`를 반환합니다.

  버전 3.15에 추가.

**math.issubnormal(*x*)**
  *x*가 비정규 수, 즉 크기가 [`sys.float_info.min`](sys.md#sys.float_info.min "sys.float_info.min")보다 작은 유한한 0이 아닌 수이면 `True`를 반환합니다. 그렇지 않으면 `False`를 반환합니다.

  버전 3.15에 추가.

**math.isinf(*x*)**
  *x*가 양 또는 음의 무한대이면 `True`를, 그렇지 않으면 `False`를 반환합니다.

**math.isnan(*x*)**
  *x*가 NaN(not a number)이면 `True`를, 그렇지 않으면 `False`를 반환합니다.

**math.ldexp(*x*, *i*)**
  `x * (2**i)`를 반환합니다. 이것은 본질적으로 함수 [`frexp()`](#math.frexp "math.frexp")의 역입니다.

**math.nextafter(*x*, *y*, *steps=1*)**
  *x*에서 *y* 방향으로 *steps* 스텝 다음의 부동 소수점 값을 반환합니다.

  *x*가 *y*와 같으면, *steps*이 0이 아닌 한 *y*를 반환합니다.

  예:

  - `math.nextafter(x, math.inf)`는 올라갑니다: 양의 무한대를 향해.
  - `math.nextafter(x, -math.inf)`는 내려갑니다: 음의 무한대를 향해.
  - `math.nextafter(x, 0.0)`는 0을 향합니다.
  - `math.nextafter(x, math.copysign(math.inf, x))`는 0에서 멀어집니다.

  [`math.ulp()`](#math.ulp "math.ulp")도 참조하십시오.

  버전 3.9에 추가.

  버전 3.12에서 변경: *steps* 인자를 추가했습니다.

**math.signbit(*x*)**
  *x*의 부호가 음이면 `True`를, 그렇지 않으면 `False`를 반환합니다.

  이것은 0, 무한대, NaN의 부호 비트를 감지하는 데 유용합니다.

  버전 3.15에 추가.

**math.ulp(*x*)**
  float *x*의 최하위 비트 값을 반환합니다:

  - *x*가 NaN(not a number)이면, *x*를 반환합니다.
  - *x*가 음수이면, `ulp(-x)`를 반환합니다.
  - *x*가 양의 무한대이면, *x*를 반환합니다.
  - *x*가 0과 같으면, 가장 작은 양의 *정규화되지 않은(denormalized)* 표현 가능한 float를 반환합니다 (가장 작은 양의 *정규화된* float, [`sys.float_info.min`](sys.md#sys.float_info "sys.float_info")보다 작습니다).
  - *x*가 가장 큰 양의 표현 가능한 float와 같으면, *x*보다 작은 첫 번째 float가 `x - ulp(x)`가 되도록, *x*의 최하위 비트 값을 반환합니다.
  - 그렇지 않으면 (*x*가 양의 유한 수이면), *x*보다 큰 첫 번째 float가 `x + ulp(x)`가 되도록, *x*의 최하위 비트 값을 반환합니다.

  ULP는 “Unit in the Last Place(마지막 자리의 단위)”를 나타냅니다.

  [`math.nextafter()`](#math.nextafter "math.nextafter")와 [`sys.float_info.epsilon`](sys.md#sys.float_info "sys.float_info")도 참조하십시오.

  버전 3.9에 추가.

## 거듭제곱, 지수 및 로그 함수

**math.cbrt(*x*)**
  *x*의 세제곱근을 반환합니다.

  버전 3.11에 추가.

**math.exp(*x*)**
  *e*의 *x* 거듭제곱을 반환합니다. 여기서 *e* = 2.718281… 는 자연로그의 밑(base)입니다. 일반적으로 `math.e ** x`나 `pow(math.e, x)`보다 정확합니다.

**math.exp2(*x*)**
  *2*의 *x* 거듭제곱을 반환합니다.

  버전 3.11에 추가.

**math.expm1(*x*)**
  *e*의 *x* 거듭제곱에서 1을 뺀 값을 반환합니다. 여기서 *e*는 자연로그의 밑(base)입니다. 작은 float *x*의 경우, `exp(x) - 1`의 뺄셈은 [상당한 정밀도 소실](https://en.wikipedia.org/wiki/Loss_of_significance)을 일으킬 수 있습니다; [`expm1()`](#math.expm1 "math.expm1") 함수는 이 양을 최대 정밀도로 계산하는 방법을 제공합니다:

  ```python
  >>> from math import exp, expm1
  >>> exp(1e-5) - 1  # gives result accurate to 11 places
  1.0000050000069649e-05
  >>> expm1(1e-5)    # result accurate to full precision
  1.0000050000166668e-05
  ```

  버전 3.2에 추가.

**math.log(*x*[, *base*])**
  하나의 인자를 제공하면, *x*의 자연로그를 반환합니다 (밑 *e*).

  두 개의 인자를 제공하면, 주어진 *밑(base)*으로 *x*의 로그를 반환합니다, `log(x)/log(base)`로 계산합니다.

**math.log1p(*x*)**
  *1+x*의 자연로그를 반환합니다 (밑 *e*). 결과는 0에 가까운 *x*에 대해 정확한 방식으로 계산됩니다.

**math.log2(*x*)**
  *x*의 밑이 2인 로그를 반환합니다. 이것은 일반적으로 `log(x, 2)`보다 정확합니다.

  버전 3.3에 추가.

  더 보기

  [`int.bit_length()`](../builtins/stdtypes.md#int.bit_length "int.bit_length")는 부호와 선행 0을 제외하고 정수를 이진수로 나타내는 데 필요한 비트 수를 반환합니다.

**math.log10(*x*)**
  *x*의 밑이 10인 로그를 반환합니다. 이것은 일반적으로 `log(x, 10)`보다 정확합니다.

**math.pow(*x*, *y*)**
  *x*의 *y* 거듭제곱을 반환합니다. 예외적인 경우는 최대한 IEEE 754 표준을 따릅니다. 특히, *x*가 0이거나 NaN일 때도 `pow(1.0, x)`와 `pow(x, 0.0)`는 항상 `1.0`을 반환합니다. *x* 와 *y*가 모두 유한하고, *x*가 음수이고, *y*가 정수가 아니면 `pow(x, y)`는 정의되지 않고 [`ValueError`](../builtins/exceptions.md#ValueError "ValueError")를 발생시킵니다.

  내장 `**` 연산자와 달리, [`math.pow()`](#math.pow "math.pow")는 두 인자를 모두 [`float`](../builtins/functions.md#float "float") 형으로 변환합니다. 정확한 정수 거듭제곱을 계산하려면 `**`나 내장 [`pow()`](../builtins/functions.md#pow "pow") 함수를 사용하십시오.

  버전 3.11에서 변경: IEEE 754와의 일관성을 위해, 특수한 경우 `pow(0.0, -inf)`와 `pow(-0.0, -inf)`가 [`ValueError`](../builtins/exceptions.md#ValueError "ValueError")를 발생시키는 대신 `inf`를 반환하도록 변경되었습니다.

**math.sqrt(*x*)**
  *x*의 제곱근을 반환합니다.

## 합과 곱 함수

**math.dist(*p*, *q*)**
  각각 좌표 시퀀스(또는 이터러블)로 제공되는, 두 점 *p*와 *q* 사이의 유클리드 거리를 반환합니다. 두 점의 차원(dimension)은 같아야 합니다.

  대략 다음과 동등합니다:

  ```python
  sqrt(sum((px - qx) ** 2.0 for px, qx in zip(p, q, strict=True)))
  ```

  버전 3.8에 추가.

**math.fsum(*iterable*)**
  이터러블(iterable)에 있는 값의 정확한(accurate) 부동 소수점 합을 반환합니다. 여러 중간 부분 합을 추적하여 정밀도 손실을 방지합니다.

  알고리즘의 정확도는 IEEE-754 산술의 보증과 자리 올림 모드가 짝수로 반올림(half-even)인 일반적인 경우에 의존합니다. 윈도우 이외의 일부 빌드에서, 하부 C 라이브러리는 확장 정밀도 덧셈을 사용하고, 때때로 중간 합을 이중 자리 올림(double-round) 하여 최하위 비트(least significant bit)에서 분리할 수 있습니다.

  자세한 논의와 두 가지 대안은, [ASPN cookbook recipes for accurate floating point summation](https://code.activestate.com/recipes/393090-binary-floating-point-summation-accurate-to-full-p/)을 참조하십시오.

**math.hypot(coordinates*)**
  유클리드 크기(norm) `sqrt(sum(x**2 for x in coordinates))`를 반환합니다. 원점에서 coordinates로 지정된 점까지의 벡터의 길이입니다.

  2차원 점 `(x, y)`의 경우, 피타고라스 정리를 사용하여 직각 삼각형의 빗변(hypotenuse)을 계산하는 것과 동등합니다, `sqrt(x*x + y*y)`.

  버전 3.8에서 변경: n 차원 점에 대한 지원이 추가되었습니다. 이전에는, 2차원인 경우만 지원되었습니다.

  버전 3.10에서 변경: 최대 오차가 1 ulp(마지막 자리의 단위) 미만이 되도록 알고리즘의 정확도를 개선했습니다. 더 일반적으로, 결과는 거의 항상 1/2 ulp 이내로 올바르게 자리 올림 됩니다.

**math.prod(*iterable*, *, *start=1*)**
  입력 *이터러블(iterable)*에 있는 모든 요소의 곱을 계산합니다. 곱의 기본 *start* 값은 `1`입니다.

  iterable이 비어 있으면, start 값을 반환합니다. 이 함수는 숫자 값과 함께 사용하기 위한 것으로, 숫자가 아닌 형을 거부 할 수 있습니다.

  버전 3.8에 추가.

**math.sumprod(*p*, *q*)**
  두 이터러블 *p*와 *q*의 값의 곱의 합을 반환합니다.

  입력의 길이가 같지 않으면 [`ValueError`](../builtins/exceptions.md#ValueError "ValueError")를 발생시킵니다.

  대략 다음과 동등합니다:

  ```python
  sum(map(operator.mul, p, q, strict=True))
  ```

  실수와 정수/실수 혼합 입력의 경우, 중간 곱과 합은 확장 정밀도로 계산됩니다.

  버전 3.12에 추가.

## 각도 변환

**math.degrees(*x*)**
  각도 *x*를 라디안에서 도(degree)로 변환합니다.

**math.radians(*x*)**
  각도 *x*를 도(degree)에서 라디안으로 변환합니다.

## 삼각 함수

**math.acos(*x*)**
  *x*의 아크 코사인(arc cosine)을 라디안으로 반환합니다. 결과는 `0`과 `pi` 사이입니다.

**math.asin(*x*)**
  *x*의 아크 사인(arc sine)을 라디안으로 반환합니다. 결과는 `-pi/2`와 `pi/2` 사이입니다.

**math.atan(*x*)**
  *x*의 아크 탄젠트(arc tangent)를 라디안으로 반환합니다. 결과는 `-pi/2`와 `pi/2` 사이입니다.

**math.atan2(*y*, *x*)**
  `atan(y / x)`를 라디안으로 반환합니다. 결과는 `-pi`와 `pi` 사이입니다. 평면에 있는 원점에서 점 `\ (x, y)`까지의 벡터는 양의 X 축과 이 각도를 이룹니다. [`atan2()`](#math.atan2 "math.atan2")의 요점은 두 입력의 부호가 모두 알려져 있기 때문에 각도에 대한 정확한 사분면을 계산할 수 있다는 것입니다. 예를 들어, `atan(1)`과 `atan2(1, 1)`은 모두 `pi/4`이지만, `atan2(-1, -1)`은 `-3*pi/4`입니다.

**math.cos(*x*)**
  *x* 라디안의 코사인(cosine)을 반환합니다.

**math.sin(*x*)**
  *x* 라디안의 사인(sine)을 반환합니다.

**math.tan(*x*)**
  *x* 라디안의 탄젠트(tangent)를 반환합니다.

## 쌍곡선 함수

[쌍곡선 함수](https://en.wikipedia.org/wiki/Hyperbolic_functions)는 원 대신 쌍곡선을 기반으로 하는 삼각 함수의 동류(analog)입니다.

**math.acosh(*x*)**
  *x*의 역 쌍곡 코사인(inverse hyperbolic cosine)을 반환합니다.

**math.asinh(*x*)**
  *x*의 역 쌍곡 사인(inverse hyperbolic sine)을 반환합니다.

**math.atanh(*x*)**
  *x*의 역 쌍곡 탄젠트(inverse hyperbolic tangent)를 반환합니다.

**math.cosh(*x*)**
  *x*의 쌍곡 코사인(hyperbolic cosine)을 반환합니다.

**math.sinh(*x*)**
  *x*의 쌍곡 사인(hyperbolic sine)을 반환합니다.

**math.tanh(*x*)**
  *x*의 쌍곡 탄젠트(hyperbolic tangent)를 반환합니다.

## 특수 함수

**math.erf(*x*)**
  *x*의 [오차 함수(error function)](https://en.wikipedia.org/wiki/Error_function)를 반환합니다.

  [`erf()`](#math.erf "math.erf") 함수는 [누적 표준 정규 분포](https://en.wikipedia.org/wiki/Cumulative_distribution_function)와 같은 전통적인 통계 함수를 계산하는 데 사용할 수 있습니다:

  ```python
  def phi(x):
      '표준 정규 분포의 누적 분포 함수'
      return (1.0 + erf(x / sqrt(2.0))) / 2.0
  ```

  버전 3.2에 추가.

**math.erfc(*x*)**
  *x*의 여오차 함수를 반환합니다. [여오차 함수(complementary error function)](https://en.wikipedia.org/wiki/Error_function)는 `1.0 - erf(x)`로 정의됩니다. 뺄셈으로 인해 [유효 숫자의 소실](https://en.wikipedia.org/wiki/Loss_of_significance)이 발생하는 *x*의 큰 값에 사용됩니다.

  버전 3.2에 추가.

**math.gamma(*x*)**
  *x*의 [감마 함수(Gamma function)](https://en.wikipedia.org/wiki/Gamma_function)를 반환합니다.

  버전 3.2에 추가.

**math.lgamma(*x*)**
  *x*의 감마 함수의 절댓값의 자연로그를 반환합니다.

  버전 3.2에 추가.

## 수론적 함수

과거 호환성을 위해, `math` 모듈은 [`math.integer`](math.integer.md#module-math.integer "math.integer: Integer-specific mathematics functions.") 모듈에 있는 다음 함수의 별칭도 제공합니다:

|  |  |
| --- | --- |
| [`comb(n, k)`](math.integer.md#math.integer.comb "math.integer.comb") | 반복과 순서 없이 *n* 개의 항목에서 *k* 개의 항목을 선택하는 방법의 수 |
| [`factorial(n)`](math.integer.md#math.integer.factorial "math.integer.factorial") | *n* 계승 |
| [`gcd(*integers)`](math.integer.md#math.integer.gcd "math.integer.gcd") | 정수 인자의 최대 공약수 |
| [`isqrt(n)`](math.integer.md#math.integer.isqrt "math.integer.isqrt") | 음이 아닌 정수 *n*의 정수 제곱근 |
| [`lcm(*integers)`](math.integer.md#math.integer.lcm "math.integer.lcm") | 정수 인자의 최소 공배수 |
| [`perm(n, k)`](math.integer.md#math.integer.perm "math.integer.perm") | 반복 없고 순서 있게 *n* 개의 항목에서 *k* 개의 항목을 선택하는 방법의 수 |

버전 3.5에 추가: [`gcd()`](#math.gcd "math.gcd") 함수.

버전 3.8에 추가: [`comb()`](#math.comb "math.comb"), [`perm()`](#math.perm "math.perm"), [`isqrt()`](#math.isqrt "math.isqrt") 함수.

버전 3.9에 추가: [`lcm()`](#math.lcm "math.lcm") 함수.

버전 3.9에서 변경: [`gcd()`](#math.gcd "math.gcd") 함수에 임의의 개수의 인자에 대한 지원이 추가되었습니다. 이전에는, 두 개의 인자만 지원되었습니다.

버전 3.10에서 변경: 정숫값을 가진 실수(`5.0`과 같은)는 [`factorial()`](#math.factorial "math.factorial") 함수에서 더는 허용되지 않습니다.

[Soft deprecated](../glossary.md#term-soft-deprecated) since version 3.15: 이 별칭 대신 [`math.integer`](math.integer.md#module-math.integer "math.integer: Integer-specific mathematics functions.") 함수를 사용하세요.

## 상수

**math.pi**
  사용 가능한 정밀도로, 수학 상수 *π* = 3.141592…

**math.e**
  사용 가능한 정밀도로, 수학 상수 *e* = 2.718281…

**math.tau**
  사용 가능한 정밀도의 수학 상수 *τ* = 6.283185… 타우(tau)는 원의 둘레와 반지름의 비율인 2*π*와 같은 원 상수입니다. 타우에 대해 더 알아보려면, Vi Hart의 비디오 [Pi is (still) Wrong](https://vimeo.com/147792667)을 확인하고, 두 배의 파이를 먹는 것으로 [타우 데이](https://tauday.com/)를 축하하기 시작하세요!

  버전 3.6에 추가.

**math.inf**
  부동 소수점 양의 무한대. (음의 무한대는 `-math.inf`를 사용하십시오.) `float('inf')`의 출력과 동등합니다.

  버전 3.5에 추가.

**math.nan**
  부동 소수점 “not a number”(NaN) 값. `float('nan')`의 출력과 동등합니다. [IEEE-754 표준](https://en.wikipedia.org/wiki/IEEE_754)의 요구 사항으로 인해, `math.nan`과 `float('nan')`은 자신을 포함하여 다른 어떤 숫자 값과도 같다고 간주하지 않습니다. 숫자가 NaN인지 확인하려면, `is`나 `==` 대신 [`isnan()`](#math.isnan "math.isnan") 함수를 사용하여 NaN인지 검사하세요. 예:

  ```python
  >>> import math
  >>> math.nan == math.nan
  False
  >>> float('nan') == float('nan')
  False
  >>> math.isnan(math.nan)
  True
  >>> math.isnan(float('nan'))
  True
  ```

  버전 3.5에 추가.

  버전 3.11에서 변경: 이제 항상 사용할 수 있습니다.

`math` 모듈은 대부분 플랫폼 C 수학 라이브러리 함수를 감싸는 얇은 래퍼로 구성됩니다. 예외적인 경우의 동작은 적절한 경우 C99 표준의 부록 F를 따릅니다. 현재 구현은 `sqrt(-1.0)`이나 `log(0.0)`과 같은 잘못된 연산의 경우 (C99 부록 F가 잘못된 연산이나 0으로 나누기를 신호로 알리도록 권장하는 경우) [`ValueError`](../builtins/exceptions.md#ValueError "ValueError")를 발생시키고, 오버플로 하는 결과(예를 들어, `exp(1000.0)`)의 경우 [`OverflowError`](../builtins/exceptions.md#OverflowError "OverflowError")를 발생시킵니다. 하나 이상의 입력 인자가 NaN이 아닌 한 위의 어떤 함수에서도 NaN이 반환되지 않습니다. 입력 인자가 NaN인 경우, 대부분의 함수는 NaN을 반환하지만, (다시 한번 C99 부록 F를 따라) 이 규칙에는 몇 가지 예외가 있습니다. 예를 들어 `pow(float('nan'), 0.0)`이나 `hypot(float('nan'), float('inf'))`가 그렇습니다.

파이썬은 신호를 주는 NaN(signaling NaN)을 조용한 NaN(quiet NaN)과 구별하기 위해 노력하지 않으며, 신호를 주는 NaN의 동작은 지정되지 않은 상태로 남아 있습니다. 일반적인 동작은 모든 NaN을 조용한 것으로 취급하는 것입니다.

더 보기

**모듈 [`cmath`](cmath.md#module-cmath "cmath: Mathematical functions for complex numbers.")**
  이 함수 중 많은 것들의 복소수 버전.

**모듈 [`math.integer`](math.integer.md#module-math.integer "math.integer: Integer-specific mathematics functions.")**
  정수 전용 수학 함수.
