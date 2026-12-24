<!-- 원문: https://numpy.org/doc/stable/reference/ufuncs.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 유니버설 함수([`ufunc`](https://numpy.org/doc/2.5/reference/generated/numpy.ufunc.html#numpy.ufunc "(numpyref에서)"))

더 보기

[유니버설 함수(ufunc) 기초](../user/basics.ufuncs.md#ufuncs-basics)

유니버설 함수(universal function, 줄여서 [ufunc](../glossary.md#term-ufunc))는 [`ndarray`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.html#numpy.ndarray "(numpyref에서)")에 대해 요소별로 연산하며 [배열 브로드캐스팅](../user/basics.ufuncs.md#ufuncs-broadcasting), [타입 캐스팅](../user/basics.ufuncs.md#ufuncs-casting)과 그 밖의 여러 표준 기능을 지원하는 함수입니다. 즉 ufunc는 정해진 수의 특정 입력을 받아 정해진 수의 특정 출력을 만들어 내는 함수에 대한 “[벡터화된](../glossary.md#term-vectorization)” 래퍼입니다. 유니버설 함수에 대한 자세한 내용은 [유니버설 함수(ufunc) 기초](../user/basics.ufuncs.md#ufuncs-basics)를 참고하세요.

단일 요소 스칼라뿐 아니라 벡터(또는 배열)에 대한 함수인 [일반화된 ufunc](c-api/generalized-ufuncs.md#c-api-generalized-ufuncs)도 있습니다.

## [`ufunc`](https://numpy.org/doc/2.5/reference/generated/numpy.ufunc.html#numpy.ufunc "(numpyref에서)")

|  |  |
| --- | --- |
| [`numpy.ufunc`](https://numpy.org/doc/2.5/reference/generated/numpy.ufunc.html#numpy.ufunc "(numpyref에서)")() | 배열 전체에 대해 요소별로 연산하는 함수입니다. |

### 선택적 키워드 인수

모든 ufunc는 선택적 키워드 인수를 받습니다. 이들 대부분은 고급 사용법에 해당하며 일반적으로는 사용되지 않습니다.

*out*

첫 번째 출력은 위치 매개변수나 키워드 매개변수로 제공할 수 있습니다. 키워드 ‘out’ 인수는 위치 인수로 지정한 출력과 함께 사용할 수 없습니다.

‘out’ 키워드 인수는 출력마다 항목이 하나씩 있는 튜플이어야 합니다(ufunc가 할당할 배열의 경우 None일 수 있습니다). 출력이 하나인 ufunc에서는 (단일 배열을 담은 튜플 대신) 단일 배열을 전달하는 것도 유효합니다.

‘out’이 None(기본값)이면 초기화되지 않은 출력 배열이 생성되고 ufunc에서 채워집니다. 마지막에 이 배열이 반환되며, 0차원인 경우에는 스칼라로 변환됩니다. 이 변환은 `out=...`을 전달해 피할 수 있습니다. 더 명확하다고 생각하면 *out=Ellipsis*로 쓸 수도 있습니다.

출력은 브로드캐스트된 ‘where’가 True인 곳에서만 채워집니다. ‘where’가 스칼라 True(기본값)이면 출력의 모든 요소에 해당하지만, 그 밖의 경우 명시적으로 채워지지 않은 요소는 초기화되지 않은 값으로 남습니다.

ufunc의 입력 피연산자와 출력 피연산자의 메모리가 겹치는 연산은, 메모리가 겹치지 않는 동등한 연산과 결과가 같도록 정의되어 있습니다. 영향을 받는 연산은 데이터 의존성을 제거하기 위해 필요에 따라 임시 사본을 만듭니다. 이러한 경우를 감지하는 것은 계산 비용이 크기 때문에 휴리스틱을 사용하며, 드물게 불필요한 임시 사본이 만들어질 수 있습니다. 데이터 의존성이 휴리스틱으로 분석할 수 있을 만큼 단순한 연산에서는, 사본이 필요하지 않다고 추론할 수 있으면 배열이 겹치더라도 임시 사본을 만들지 않습니다. 예를 들어 `np.add(a, b, out=a)`에서는 사본이 만들어지지 않습니다.

*where*

피연산자와 함께 브로드캐스트되는 불리언 배열을 받습니다. True 값은 그 위치에서 ufunc를 계산하라는 뜻이고, False 값은 출력의 값을 그대로 두라는 뜻입니다. 일반화된 ufunc는 스칼라가 아닌 입력을 받으므로 이 인수를 사용할 수 없습니다.

초기화되지 않은 반환 배열이 생성된 경우, False 값인 위치의 값은 **초기화되지 않은** 상태로 남는다는 점에 유의하세요.

*axes*

일반화된 ufunc가 연산할 축의 인덱스를 담은 튜플의 리스트입니다. 예를 들어 행렬 곱셈에 적합한 `(i,j),(j,k)->(i,k)` 시그니처의 경우, 기본 요소는 2차원 행렬이며 각 인수의 마지막 두 축에 저장된 것으로 간주합니다. 이에 해당하는 axes 키워드는 `[(-2, -1), (-2, -1), (-2, -1)]`입니다. 간단히 하기 위해, 1차원 배열(벡터)에 대해 연산하는 일반화된 ufunc에서는 단일 요소 튜플 대신 단일 정수를 사용할 수 있고, 모든 출력이 스칼라인 일반화된 ufunc에서는 출력 튜플을 생략할 수 있습니다.

*axis*

일반화된 ufunc가 연산할 단일 축입니다. 하나의 공유된 코어 차원에 대해 연산하는 ufunc를 위한 단축 표기로, 코어 차원이 하나인 각 인수에는 `(axis,)` 항목을, 나머지 모든 인수에는 `()` 항목을 넣은 `axes`를 전달하는 것과 동등합니다. 예를 들어 `(i),(i)->()` 시그니처의 경우 `axes=[(axis,), (axis,), ()]`를 전달하는 것과 동등합니다.

*keepdims*

이 값을 *True*로 설정하면 축소되는 축이 크기가 1인 차원으로 결과에 남아, 결과가 입력에 대해 올바르게 브로드캐스트됩니다. 이 옵션은 모든 입력의 코어 차원 수가 같고 출력에 코어 차원이 없는 일반화된 ufunc, 즉 `(i),(i)->()`나 `(m,m)->()` 같은 시그니처를 가진 ufunc에만 사용할 수 있습니다. 이 옵션을 사용하면 출력에서 차원의 위치를 `axes`와 `axis`로 제어할 수 있습니다.

*casting*

‘no’, ‘equiv’, ‘safe’, ‘same_kind’, ‘unsafe’ 중 하나일 수 있습니다. 매개변수 값에 대한 설명은 [`can_cast`](https://numpy.org/doc/2.5/reference/generated/numpy.can_cast.html#numpy.can_cast "(numpyref에서)")를 참고하세요.

허용되는 캐스팅의 종류에 대한 정책을 제공합니다. 이전 버전의 NumPy와의 호환성을 위해 numpy < 1.7에서는 기본값이 ‘unsafe’입니다. numpy 1.7에서 ‘same_kind’로의 전환이 시작되어, ‘unsafe’ 규칙에서는 허용되지만 ‘same_kind’ 규칙에서는 허용되지 않는 호출에 대해 ufunc가 DeprecationWarning을 냅니다. numpy 1.10부터 기본값은 ‘same_kind’입니다.

*order*

출력 배열의 계산 반복 순서/메모리 레이아웃을 지정합니다. 기본값은 ‘K’입니다. ‘C’는 출력이 C 연속이어야 한다는 뜻이고, ‘F’는 F 연속이라는 뜻이며, ‘A’는 입력이 F 연속이면서 동시에 C 연속은 아닌 경우 F 연속, 그렇지 않으면 C 연속이라는 뜻이고, ‘K’는 입력의 요소 순서와 가능한 한 가깝게 맞춘다는 뜻입니다.

*dtype*

*signature*와 같은 방식으로 출력 배열의 DType을 재정의합니다. 이렇게 하면 계산의 정밀도가 일치하게 됩니다. 정확히 어떤 계산 DType이 선택되는지는 ufunc에 따라 다를 수 있으며, 계산을 수행하기 위해 입력이 이 DType으로 캐스팅될 수 있습니다.

*subok*

기본값은 true입니다. false로 설정하면 출력은 항상 서브타입이 아닌 엄격한 배열이 됩니다.

*signature*

DType, DType의 튜플, 또는 ufunc의 입력 타입과 출력 타입을 나타내는 특수 시그니처 문자열입니다.

이 인수를 사용하면 계산에 사용할 정확한 DType을 지정할 수 있습니다. 필요에 따라 캐스팅이 사용됩니다. 해당 배열에 대한 `signature`가 `None`인 경우가 아니면 입력 배열의 실제 DType은 고려되지 않습니다.

모든 DType이 고정되면 특정 루프가 선택되거나, 일치하는 루프가 없으면 오류가 발생합니다. 일부 DType을 지정하지 않고 `None`으로 두면 동작은 ufunc에 따라 다를 수 있습니다. 현재 사용 가능한 시그니처 목록은 ufunc의 **types** 어트리뷰트가 제공합니다. (이 목록에는 NumPy가 정의하지 않은 DType이 빠져 있을 수 있습니다.)

`signature`는 DType 클래스/타입만 지정합니다. 예를 들어 연산이 `datetime64` 또는 `float64` 연산이어야 한다고 지정할 수 있습니다. `datetime64`의 시간 단위나 `float64`의 바이트 순서는 지정하지 않습니다.

하위 호환성을 위해 이 인수를 *sig*로 제공할 수도 있지만, 긴 형식을 권장합니다. 이것을 ufunc 객체의 **signature** 어트리뷰트에 저장된 일반화된 ufunc [시그니처](c-api/generalized-ufuncs.md#details-of-signature)와 혼동해서는 안 됩니다.

### 어트리뷰트

유니버설 함수에는 정보를 제공하는 몇 가지 어트리뷰트가 있습니다. 이 어트리뷰트는 모두 설정할 수 없습니다.

|  |  |
| --- | --- |
| **__doc__** | 각 ufunc의 docstring입니다. docstring의 첫 부분은 출력 수, 이름, 입력 수로부터 동적으로 생성됩니다. 두 번째 부분은 생성 시점에 제공되어 ufunc와 함께 저장됩니다. |
| **__name__** | ufunc의 이름입니다. |
| **__signature__** | ufunc의 호출 시그니처로, [`inspect.Signature`](../../python/library/inspect.md#inspect.Signature "(in Python v3.15)") 객체입니다. |

|  |  |
| --- | --- |
| [`ufunc.nin`](https://numpy.org/doc/2.5/reference/generated/numpy.ufunc.nin.html#numpy.ufunc.nin "(numpyref에서)") | 입력 수입니다. |
| [`ufunc.nout`](https://numpy.org/doc/2.5/reference/generated/numpy.ufunc.nout.html#numpy.ufunc.nout "(numpyref에서)") | 출력 수입니다. |
| [`ufunc.nargs`](https://numpy.org/doc/2.5/reference/generated/numpy.ufunc.nargs.html#numpy.ufunc.nargs "(numpyref에서)") | 인수의 수입니다. |
| [`ufunc.ntypes`](https://numpy.org/doc/2.5/reference/generated/numpy.ufunc.ntypes.html#numpy.ufunc.ntypes "(numpyref에서)") | 타입의 수입니다. |
| [`ufunc.types`](https://numpy.org/doc/2.5/reference/generated/numpy.ufunc.types.html#numpy.ufunc.types "(numpyref에서)") | 입력->출력으로 묶은 타입 리스트를 반환합니다. |
| [`ufunc.identity`](https://numpy.org/doc/2.5/reference/generated/numpy.ufunc.identity.html#numpy.ufunc.identity "(numpyref에서)") | 항등원 값입니다. |
| [`ufunc.signature`](https://numpy.org/doc/2.5/reference/generated/numpy.ufunc.signature.html#numpy.ufunc.signature "(numpyref에서)") | 일반화된 ufunc가 연산하는 코어 요소의 정의입니다. |

### 메서드

|  |  |
| --- | --- |
| [`ufunc.reduce`](https://numpy.org/doc/2.5/reference/generated/numpy.ufunc.reduce.html#numpy.ufunc.reduce "(numpyref에서)")(array[, axis, dtype, out, ...]) | 한 축을 따라 ufunc를 적용해 [`array`](../../python/library/array.md#module-array "(in Python v3.15)")의 차원을 하나 줄입니다. |
| [`ufunc.accumulate`](https://numpy.org/doc/2.5/reference/generated/numpy.ufunc.accumulate.html#numpy.ufunc.accumulate "(numpyref에서)")(array[, axis, dtype, out]) | 모든 요소에 연산자를 적용한 결과를 누적합니다. |
| [`ufunc.reduceat`](https://numpy.org/doc/2.5/reference/generated/numpy.ufunc.reduceat.html#numpy.ufunc.reduceat "(numpyref에서)")(array, indices[, axis, ...]) | 단일 축에서 지정한 슬라이스로 (국소적) 축소를 수행합니다. |
| [`ufunc.outer`](https://numpy.org/doc/2.5/reference/generated/numpy.ufunc.outer.html#numpy.ufunc.outer "(numpyref에서)")(A, B, /, **kwargs) | *A*의 a와 *B*의 b로 이루어진 모든 쌍 (a, b)에 ufunc *op*를 적용합니다. |
| [`ufunc.at`](https://numpy.org/doc/2.5/reference/generated/numpy.ufunc.at.html#numpy.ufunc.at "(numpyref에서)")(a, indices[, b]) | 'indices'로 지정한 요소에 대해 피연산자 'a'에 버퍼링 없는 제자리 연산을 수행합니다. |

경고

결과를 담기에는 범위가 “너무 작은” 데이터 타입의 배열에 축소 계열 연산을 하면 경고 없이 조용히 순환(wrap)됩니다. [`dtype`](https://numpy.org/doc/2.5/reference/generated/numpy.dtype.html#numpy.dtype "(numpyref에서)")을 사용해 축소가 수행되는 데이터 타입의 크기를 늘려야 합니다.

## 사용 가능한 ufunc

현재 [`numpy`](index.md#module-numpy "numpy")에는 하나 이상의 타입에 대해 60개가 넘는 유니버설 함수가 정의되어 있으며, 매우 다양한 연산을 다룹니다. 이 ufunc 중 일부는 해당하는 중위 표기를 사용하면 배열에 대해 자동으로 호출됩니다(*예를 들어* `a + b`라고 쓰고 *a*나 *b*가 [`ndarray`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.html#numpy.ndarray "(numpyref에서)")이면 내부적으로 [`add(a, b)`](https://numpy.org/doc/2.5/reference/generated/numpy.add.html#numpy.add "(numpyref에서)")가 호출됩니다). 그렇더라도 선택적 출력 인수를 사용해 원하는 객체에 출력을 넣기 위해 ufunc 호출을 사용하고 싶을 수 있습니다.

각 ufunc는 요소별로 연산한다는 점을 기억하세요. 따라서 각 스칼라 ufunc는 스칼라 입력 집합에 작용해 스칼라 출력 집합을 반환하는 것처럼 설명합니다.

참고

선택적 출력 인수를 사용하더라도 ufunc는 여전히 출력을 반환합니다.

### 수학 연산

|  |  |
| --- | --- |
| [`add`](https://numpy.org/doc/2.5/reference/generated/numpy.add.html#numpy.add "(numpyref에서)") |  |
| [`subtract`](https://numpy.org/doc/2.5/reference/generated/numpy.subtract.html#numpy.subtract "(numpyref에서)") |  |
| [`multiply`](https://numpy.org/doc/2.5/reference/generated/numpy.multiply.html#numpy.multiply "(numpyref에서)") |  |
| [`matmul`](https://numpy.org/doc/2.5/reference/generated/numpy.matmul.html#numpy.matmul "(numpyref에서)") |  |
| [`divide`](https://numpy.org/doc/2.5/reference/generated/numpy.divide.html#numpy.divide "(numpyref에서)") |  |
| [`logaddexp`](https://numpy.org/doc/2.5/reference/generated/numpy.logaddexp.html#numpy.logaddexp "(numpyref에서)") |  |
| [`logaddexp2`](https://numpy.org/doc/2.5/reference/generated/numpy.logaddexp2.html#numpy.logaddexp2 "(numpyref에서)") |  |
| [`true_divide`](https://numpy.org/doc/2.5/reference/generated/numpy.true_divide.html#numpy.true_divide "(numpyref에서)") |  |
| [`floor_divide`](https://numpy.org/doc/2.5/reference/generated/numpy.floor_divide.html#numpy.floor_divide "(numpyref에서)") |  |
| [`negative`](https://numpy.org/doc/2.5/reference/generated/numpy.negative.html#numpy.negative "(numpyref에서)") |  |
| [`positive`](https://numpy.org/doc/2.5/reference/generated/numpy.positive.html#numpy.positive "(numpyref에서)") |  |
| [`power`](https://numpy.org/doc/2.5/reference/generated/numpy.power.html#numpy.power "(numpyref에서)") |  |
| [`float_power`](https://numpy.org/doc/2.5/reference/generated/numpy.float_power.html#numpy.float_power "(numpyref에서)") |  |
| [`remainder`](https://numpy.org/doc/2.5/reference/generated/numpy.remainder.html#numpy.remainder "(numpyref에서)") |  |
| [`mod`](https://numpy.org/doc/2.5/reference/generated/numpy.mod.html#numpy.mod "(numpyref에서)") |  |
| [`fmod`](https://numpy.org/doc/2.5/reference/generated/numpy.fmod.html#numpy.fmod "(numpyref에서)") |  |
| [`divmod`](https://numpy.org/doc/2.5/reference/generated/numpy.divmod.html#numpy.divmod "(numpyref에서)") |  |
| [`absolute`](https://numpy.org/doc/2.5/reference/generated/numpy.absolute.html#numpy.absolute "(numpyref에서)") |  |
| [`fabs`](https://numpy.org/doc/2.5/reference/generated/numpy.fabs.html#numpy.fabs "(numpyref에서)") |  |
| [`rint`](https://numpy.org/doc/2.5/reference/generated/numpy.rint.html#numpy.rint "(numpyref에서)") |  |
| [`sign`](https://numpy.org/doc/2.5/reference/generated/numpy.sign.html#numpy.sign "(numpyref에서)") |  |
| [`heaviside`](https://numpy.org/doc/2.5/reference/generated/numpy.heaviside.html#numpy.heaviside "(numpyref에서)") |  |
| [`conj`](https://numpy.org/doc/2.5/reference/generated/numpy.conj.html#numpy.conj "(numpyref에서)") |  |
| [`conjugate`](https://numpy.org/doc/2.5/reference/generated/numpy.conjugate.html#numpy.conjugate "(numpyref에서)") |  |
| [`exp`](https://numpy.org/doc/2.5/reference/generated/numpy.exp.html#numpy.exp "(numpyref에서)") |  |
| [`exp2`](https://numpy.org/doc/2.5/reference/generated/numpy.exp2.html#numpy.exp2 "(numpyref에서)") |  |
| [`log`](https://numpy.org/doc/2.5/reference/generated/numpy.log.html#numpy.log "(numpyref에서)") |  |
| [`log2`](https://numpy.org/doc/2.5/reference/generated/numpy.log2.html#numpy.log2 "(numpyref에서)") |  |
| [`log10`](https://numpy.org/doc/2.5/reference/generated/numpy.log10.html#numpy.log10 "(numpyref에서)") |  |
| [`expm1`](https://numpy.org/doc/2.5/reference/generated/numpy.expm1.html#numpy.expm1 "(numpyref에서)") |  |
| [`log1p`](https://numpy.org/doc/2.5/reference/generated/numpy.log1p.html#numpy.log1p "(numpyref에서)") |  |
| [`sqrt`](https://numpy.org/doc/2.5/reference/generated/numpy.sqrt.html#numpy.sqrt "(numpyref에서)") |  |
| [`square`](https://numpy.org/doc/2.5/reference/generated/numpy.square.html#numpy.square "(numpyref에서)") |  |
| [`cbrt`](https://numpy.org/doc/2.5/reference/generated/numpy.cbrt.html#numpy.cbrt "(numpyref에서)") |  |
| [`reciprocal`](https://numpy.org/doc/2.5/reference/generated/numpy.reciprocal.html#numpy.reciprocal "(numpyref에서)") |  |
| [`gcd`](https://numpy.org/doc/2.5/reference/generated/numpy.gcd.html#numpy.gcd "(numpyref에서)") |  |
| [`lcm`](https://numpy.org/doc/2.5/reference/generated/numpy.lcm.html#numpy.lcm "(numpyref에서)") |  |

팁

선택적 출력 인수는 큰 계산에서 메모리를 절약하는 데 도움이 될 수 있습니다. 배열이 크면 복잡한 표현식은 임시 계산 공간의 생성과 (이후의) 파괴 때문에 꼭 필요한 것보다 더 오래 걸릴 수 있습니다. 예를 들어 표현식 `G = A * B + C`는 `T1 = A * B; G = T1 + C; del T1`과 동등합니다. `G = A * B; add(G, C, G)`로 하면 더 빠르게 실행되며, 이는 `G = A * B; G += C`와 같습니다.

### 삼각 함수

모든 삼각 함수는 각도가 필요할 때 라디안을 사용합니다. 라디안에 대한 도의 비율은 \(180^{\circ}/\pi.\)입니다.

|  |  |
| --- | --- |
| [`sin`](https://numpy.org/doc/2.5/reference/generated/numpy.sin.html#numpy.sin "(numpyref에서)") |  |
| [`cos`](https://numpy.org/doc/2.5/reference/generated/numpy.cos.html#numpy.cos "(numpyref에서)") |  |
| [`tan`](https://numpy.org/doc/2.5/reference/generated/numpy.tan.html#numpy.tan "(numpyref에서)") |  |
| [`arcsin`](https://numpy.org/doc/2.5/reference/generated/numpy.arcsin.html#numpy.arcsin "(numpyref에서)") |  |
| [`arccos`](https://numpy.org/doc/2.5/reference/generated/numpy.arccos.html#numpy.arccos "(numpyref에서)") |  |
| [`arctan`](https://numpy.org/doc/2.5/reference/generated/numpy.arctan.html#numpy.arctan "(numpyref에서)") |  |
| [`arctan2`](https://numpy.org/doc/2.5/reference/generated/numpy.arctan2.html#numpy.arctan2 "(numpyref에서)") |  |
| [`hypot`](https://numpy.org/doc/2.5/reference/generated/numpy.hypot.html#numpy.hypot "(numpyref에서)") |  |
| [`sinh`](https://numpy.org/doc/2.5/reference/generated/numpy.sinh.html#numpy.sinh "(numpyref에서)") |  |
| [`cosh`](https://numpy.org/doc/2.5/reference/generated/numpy.cosh.html#numpy.cosh "(numpyref에서)") |  |
| [`tanh`](https://numpy.org/doc/2.5/reference/generated/numpy.tanh.html#numpy.tanh "(numpyref에서)") |  |
| [`arcsinh`](https://numpy.org/doc/2.5/reference/generated/numpy.arcsinh.html#numpy.arcsinh "(numpyref에서)") |  |
| [`arccosh`](https://numpy.org/doc/2.5/reference/generated/numpy.arccosh.html#numpy.arccosh "(numpyref에서)") |  |
| [`arctanh`](https://numpy.org/doc/2.5/reference/generated/numpy.arctanh.html#numpy.arctanh "(numpyref에서)") |  |
| [`degrees`](https://numpy.org/doc/2.5/reference/generated/numpy.degrees.html#numpy.degrees "(numpyref에서)") |  |
| [`radians`](https://numpy.org/doc/2.5/reference/generated/numpy.radians.html#numpy.radians "(numpyref에서)") |  |
| [`deg2rad`](https://numpy.org/doc/2.5/reference/generated/numpy.deg2rad.html#numpy.deg2rad "(numpyref에서)") |  |
| [`rad2deg`](https://numpy.org/doc/2.5/reference/generated/numpy.rad2deg.html#numpy.rad2deg "(numpyref에서)") |  |

### 비트 조작 함수

이 함수들은 모두 정수 인수가 필요하며 그 인수의 비트 패턴을 조작합니다.

|  |  |
| --- | --- |
| [`bitwise_and`](https://numpy.org/doc/2.5/reference/generated/numpy.bitwise_and.html#numpy.bitwise_and "(numpyref에서)") |  |
| [`bitwise_or`](https://numpy.org/doc/2.5/reference/generated/numpy.bitwise_or.html#numpy.bitwise_or "(numpyref에서)") |  |
| [`bitwise_xor`](https://numpy.org/doc/2.5/reference/generated/numpy.bitwise_xor.html#numpy.bitwise_xor "(numpyref에서)") |  |
| [`invert`](https://numpy.org/doc/2.5/reference/generated/numpy.invert.html#numpy.invert "(numpyref에서)") |  |
| [`left_shift`](https://numpy.org/doc/2.5/reference/generated/numpy.left_shift.html#numpy.left_shift "(numpyref에서)") |  |
| [`right_shift`](https://numpy.org/doc/2.5/reference/generated/numpy.right_shift.html#numpy.right_shift "(numpyref에서)") |  |

### 비교 함수

|  |  |
| --- | --- |
| [`greater`](https://numpy.org/doc/2.5/reference/generated/numpy.greater.html#numpy.greater "(numpyref에서)") |  |
| [`greater_equal`](https://numpy.org/doc/2.5/reference/generated/numpy.greater_equal.html#numpy.greater_equal "(numpyref에서)") |  |
| [`less`](https://numpy.org/doc/2.5/reference/generated/numpy.less.html#numpy.less "(numpyref에서)") |  |
| [`less_equal`](https://numpy.org/doc/2.5/reference/generated/numpy.less_equal.html#numpy.less_equal "(numpyref에서)") |  |
| [`not_equal`](https://numpy.org/doc/2.5/reference/generated/numpy.not_equal.html#numpy.not_equal "(numpyref에서)") |  |
| [`equal`](https://numpy.org/doc/2.5/reference/generated/numpy.equal.html#numpy.equal "(numpyref에서)") |  |

경고

논리 배열 표현식을 결합하는 데 Python 키워드 `and`와 `or`를 사용하지 마세요. 이 키워드는 (기대할 수 있는 요소별 검사가 아니라) 배열 전체의 진릿값을 검사합니다. 대신 비트 연산자 &와 |를 사용하세요.

|  |  |
| --- | --- |
| [`logical_and`](https://numpy.org/doc/2.5/reference/generated/numpy.logical_and.html#numpy.logical_and "(numpyref에서)") |  |
| [`logical_or`](https://numpy.org/doc/2.5/reference/generated/numpy.logical_or.html#numpy.logical_or "(numpyref에서)") |  |
| [`logical_xor`](https://numpy.org/doc/2.5/reference/generated/numpy.logical_xor.html#numpy.logical_xor "(numpyref에서)") |  |
| [`logical_not`](https://numpy.org/doc/2.5/reference/generated/numpy.logical_not.html#numpy.logical_not "(numpyref에서)") |  |

경고

비트 연산자 &와 |는 배열을 요소별로 비교하는 올바른 방법입니다. 연산자 우선순위를 반드시 이해하세요. `(a > 2) & (a < 5)`가 올바른 구문입니다. `a > 2 & a < 5`는 `2 & a`가 먼저 평가되기 때문에 오류가 발생합니다.

|  |  |
| --- | --- |
| [`maximum`](https://numpy.org/doc/2.5/reference/generated/numpy.maximum.html#numpy.maximum "(numpyref에서)") |  |

팁

Python 함수 `max()`는 1차원 배열에서 최댓값을 찾지만, 더 느린 시퀀스 인터페이스를 사용합니다. maximum ufunc의 reduce 메서드가 훨씬 빠릅니다. 또한 `max()` 메서드는 1차원보다 큰 배열에서 기대와 다른 결과를 낼 수 있습니다. minimum의 reduce 메서드로도 배열 전체의 최솟값을 계산할 수 있습니다.

|  |  |
| --- | --- |
| [`minimum`](https://numpy.org/doc/2.5/reference/generated/numpy.minimum.html#numpy.minimum "(numpyref에서)") |  |

경고

`maximum(a, b)`의 동작은 `max(a, b)`의 동작과 다릅니다. ufunc인 `maximum(a, b)`는 *a*와 *b*를 요소별로 비교하고, 두 배열에서 어느 요소가 더 큰지에 따라 결과의 각 요소를 선택합니다. 반면 `max(a, b)`는 객체 *a*와 *b*를 전체로 취급해 `a > b`의 (전체) 진릿값을 보고, 이를 사용해 *a* 또는 *b*를 (전체로) 반환합니다. `minimum(a, b)`와 `min(a, b)` 사이에도 비슷한 차이가 있습니다.

|  |  |
| --- | --- |
| [`fmax`](https://numpy.org/doc/2.5/reference/generated/numpy.fmax.html#numpy.fmax "(numpyref에서)") |  |
| [`fmin`](https://numpy.org/doc/2.5/reference/generated/numpy.fmin.html#numpy.fmin "(numpyref에서)") |  |

### 부동소수점 함수

이 함수들은 모두 배열에 대해 요소별로 동작하여 배열 출력을 반환한다는 점을 기억하세요. 설명에서는 단일 연산만 다룹니다.

|  |  |
| --- | --- |
| [`isfinite`](https://numpy.org/doc/2.5/reference/generated/numpy.isfinite.html#numpy.isfinite "(numpyref에서)") |  |
| [`isinf`](https://numpy.org/doc/2.5/reference/generated/numpy.isinf.html#numpy.isinf "(numpyref에서)") |  |
| [`isnan`](https://numpy.org/doc/2.5/reference/generated/numpy.isnan.html#numpy.isnan "(numpyref에서)") |  |
| [`isnat`](https://numpy.org/doc/2.5/reference/generated/numpy.isnat.html#numpy.isnat "(numpyref에서)") |  |
| [`fabs`](https://numpy.org/doc/2.5/reference/generated/numpy.fabs.html#numpy.fabs "(numpyref에서)") |  |
| [`signbit`](https://numpy.org/doc/2.5/reference/generated/numpy.signbit.html#numpy.signbit "(numpyref에서)") |  |
| [`copysign`](https://numpy.org/doc/2.5/reference/generated/numpy.copysign.html#numpy.copysign "(numpyref에서)") |  |
| [`nextafter`](https://numpy.org/doc/2.5/reference/generated/numpy.nextafter.html#numpy.nextafter "(numpyref에서)") |  |
| [`spacing`](https://numpy.org/doc/2.5/reference/generated/numpy.spacing.html#numpy.spacing "(numpyref에서)") |  |
| [`modf`](https://numpy.org/doc/2.5/reference/generated/numpy.modf.html#numpy.modf "(numpyref에서)") |  |
| [`ldexp`](https://numpy.org/doc/2.5/reference/generated/numpy.ldexp.html#numpy.ldexp "(numpyref에서)") |  |
| [`frexp`](https://numpy.org/doc/2.5/reference/generated/numpy.frexp.html#numpy.frexp "(numpyref에서)") |  |
| [`fmod`](https://numpy.org/doc/2.5/reference/generated/numpy.fmod.html#numpy.fmod "(numpyref에서)") |  |
| [`floor`](https://numpy.org/doc/2.5/reference/generated/numpy.floor.html#numpy.floor "(numpyref에서)") |  |
| [`ceil`](https://numpy.org/doc/2.5/reference/generated/numpy.ceil.html#numpy.ceil "(numpyref에서)") |  |
| [`trunc`](https://numpy.org/doc/2.5/reference/generated/numpy.trunc.html#numpy.trunc "(numpyref에서)") |  |
