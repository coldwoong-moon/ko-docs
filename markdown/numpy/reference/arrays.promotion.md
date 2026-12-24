<!-- 원문: https://numpy.org/doc/stable/reference/arrays.promotion.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# NumPy의 데이터 타입 승격

서로 다른 두 데이터 타입을 섞을 때 NumPy는 연산 결과에 적합한 dtype을 결정해야 합니다. 이 단계를 *승격(promotion)* 또는 *공통 dtype 찾기*라고 합니다.

일반적인 경우 승격 단계는 보통 결과의 정밀도가 입력의 정밀도와 같거나 그보다 높도록 보장하므로 사용자는 승격의 세부 사항을 걱정할 필요가 없습니다.

예를 들어 입력의 dtype이 같으면 결과의 dtype은 입력의 dtype과 일치합니다.

```python
>>> np.int8(1) + np.int8(1)
np.int8(2)
```

서로 다른 두 dtype을 섞으면 보통 정밀도가 더 높은 입력의 dtype을 가진 결과가 만들어집니다.

```python
>>> np.int8(4) + np.int64(8)  # 64 > 8
np.int64(12)
>>> np.float32(3) + np.float16(3)  # 32 > 16
np.float32(6.0)
```

일반적인 경우 이는 예상 밖의 결과로 이어지지 않습니다. 그러나 부호 없는 정수나 저정밀도 부동소수점 같은 기본이 아닌 dtype을 다루거나, NumPy 정수, NumPy 부동소수점, Python 스칼라를 섞는 경우에는 NumPy 승격 규칙의 일부 세부 사항이 관련될 수 있습니다. 이러한 세부 규칙이 항상 다른 언어의 규칙과 일치하지는 않습니다 [[1]](#hist-reasons).

수치 dtype에는 자연스러운 계층을 이루는 네 가지 “종류(kind)”가 있습니다.

1. 부호 없는 정수(`uint`)
2. 부호 있는 정수(`int`)
3. 부동소수점(`float`)
4. 복소수(`complex`)

종류 외에 NumPy 수치 dtype에는 비트로 지정되는 정밀도도 연관되어 있습니다. 종류와 정밀도가 함께 dtype을 지정합니다. 예를 들어 `uint8`은 8비트를 사용하여 저장되는 부호 없는 정수입니다.

연산의 결과는 항상 모든 입력과 같거나 더 높은 종류입니다. 또한 결과의 정밀도는 항상 입력의 정밀도보다 크거나 같습니다. 이것만으로도 예상 밖일 수 있는 몇 가지 예가 생깁니다.

1. 부동소수점 수와 정수를 섞을 때 정수의 정밀도 때문에 결과가 더 높은 정밀도의 부동소수점이 될 수 있습니다. 예를 들어 `int64`와 `float16`이 관련된 연산의 결과는 `float64`입니다.
2. 정밀도가 같은 부호 없는 정수와 부호 있는 정수를 섞으면 결과는 두 입력보다 *더 높은* 정밀도를 가집니다. 또한 둘 중 하나가 이미 64비트 정밀도이면 더 높은 정밀도의 정수를 사용할 수 없으므로, 예를 들어 `int64`와 `uint64`가 관련된 연산은 `float64`가 됩니다.

두 경우에 대한 자세한 내용은 아래의 *Numerical promotion* 절과 그림을 참고하세요.

## Python 스칼라의 자세한 동작

NumPy 2.0부터 [[2]](#nep50) 승격 규칙의 중요한 점은, 두 NumPy dtype이 관련된 연산은 절대로 정밀도를 잃지 않지만 NumPy dtype과 Python 스칼라(`int`, `float`, `complex`)가 관련된 연산은 정밀도를 *잃을 수* 있다는 것입니다. 예를 들어 Python 정수와 NumPy 정수 사이의 연산 결과가 NumPy 정수여야 한다는 것은 아마도 직관적일 것입니다. 그러나 Python 정수는 임의 정밀도이고 모든 NumPy dtype은 고정 정밀도이므로 Python 정수의 임의 정밀도는 보존할 수 없습니다.

더 일반적으로, NumPy는 결과 dtype을 결정할 때 Python 스칼라의 “종류”는 고려하지만 정밀도는 무시합니다. 이는 편리한 경우가 많습니다. 예를 들어 저정밀도 dtype의 배열을 다룰 때 Python 스칼라와의 간단한 연산은 보통 dtype을 보존하는 것이 바람직합니다.

```python
>>> arr_float32 = np.array([1, 2.5, 2.1], dtype=np.float32)
>>> arr_float32 + 10.0  # undesirable to promote to float64
array([11. , 12.5, 12.1], dtype=float32)
>>> arr_int16 = np.array([3, 5, 7], dtype=np.int16)
>>> arr_int16 + 10  # undesirable to promote to int64
array([13, 15, 17], dtype=int16)
```

두 경우 모두 결과의 정밀도는 NumPy dtype이 결정합니다. 이 때문에 `arr_float32 + 3.0`은 `arr_float32 + np.float32(3.0)`과 똑같이 동작하고, `arr_int16 + 10`은 `arr_int16 + np.int16(10.)`처럼 동작합니다.

또 다른 예로 NumPy 정수를 Python `float` 또는 `complex`와 섞으면 결과의 타입은 항상 `float64` 또는 `complex128`입니다.

> >> np.int16(1) + 1.0
> np.float64(2.0)

그러나 이러한 규칙은 저정밀도 dtype을 다룰 때 예상 밖의 동작으로 이어질 수도 있습니다.

첫째, 연산을 수행하기 전에 Python 값이 NumPy 값으로 변환되므로, 결과가 명백해 보이는 경우에도 연산이 오류로 실패할 수 있습니다. 예를 들어 `1000`은 `int8`의 최댓값을 초과하므로 `np.int8(1) + 1000`은 계속 진행할 수 없습니다. Python 스칼라를 NumPy dtype으로 강제 변환할 수 없으면 오류가 발생합니다.

```python
>>> np.int8(1) + 1000
Traceback (most recent call last):
  ...
OverflowError: Python integer 1000 out of bounds for int8
>>> np.int64(1) * 10**100
Traceback (most recent call last):
...
OverflowError: Python int too large to convert to C long
>>> np.float32(1) + 1e300
np.float32(inf)
... RuntimeWarning: overflow encountered in cast
```

둘째, Python 부동소수점이나 정수의 정밀도는 항상 무시되므로, 저정밀도 NumPy 스칼라는 (예를 들어 `int()`, `float()` 또는 `scalar.item()`을 통해) 더 높은 정밀도의 NumPy dtype이나 Python 스칼라로 명시적으로 변환하지 않는 한 계속 더 낮은 정밀도를 사용합니다. 이 낮은 정밀도는 일부 계산에 해롭거나, 특히 정수 오버플로의 경우 잘못된 결과로 이어질 수 있습니다.

```python
>>> np.int8(100) + 100  # the result exceeds the capacity of int8
np.int8(-56)
... RuntimeWarning: overflow encountered in scalar add
```

NumPy는 스칼라에서 오버플로가 발생하면 경고하지만 배열에서는 경고하지 않습니다. 예를 들어 `np.array(100, dtype=np.uint8) + 100`은 경고하지 *않습니다*.

## 수치 승격

다음 그림은 종류를 세로축에, 정밀도를 가로축에 놓고 수치 승격 규칙을 보여 줍니다.

![../../../../numpy/_images/nep-0050-promotion-no-fonts.svg](../../../numpy/_images/nep-0050-promotion-no-fonts.svg)

종류가 더 높은 입력 dtype이 결과 dtype의 종류를 결정합니다. 결과 dtype은 도표에서 어느 입력 dtype보다도 왼쪽에 나타나지 않으면서 가능한 한 낮은 정밀도를 가집니다.

다음과 같은 구체적인 규칙과 관찰 사항에 유의하세요.

1. Python `float` 또는 `complex`가 NumPy 정수와 상호 작용하면 결과는 `float64` 또는 `complex128`이 됩니다(노란색 테두리). NumPy 불리언도 기본 정수로 캐스팅됩니다 [[3]](#default-int). NumPy 부동소수점 값이 추가로 관련되어 있을 때는 이 점이 의미가 없습니다.
2. 정밀도는 `float16 < int16 < uint16`이 되도록 그려져 있습니다. 큰 `uint16`은 `int16`에 들어가지 않고 큰 `int16`은 `float16`에 저장하면 정밀도를 잃기 때문입니다. 그러나 NumPy는 항상 `float64`와 `complex128`을 모든 정수 값에 대해 받아들일 수 있는 승격 결과로 간주하므로 이 패턴은 깨집니다.
3. 특수한 경우로, NumPy는 부호 있는 정수와 부호 없는 정수의 많은 조합을 `float64`로 승격합니다. `uint64`를 담을 만큼 충분히 정밀한 부호 있는 정수 dtype이 없으므로 여기서는 더 높은 종류를 사용합니다.

## 일반 승격 규칙의 예외

NumPy에서 승격은 특정 함수가 결과에 대해 하는 일을 가리키며, 경우에 따라 이는 NumPy가 *np.result_type*이 제공하는 것과 다르게 동작할 수 있다는 뜻입니다.

### `sum`과 `prod`의 동작

`np.sum`과 `np.prod`는 정수 값(또는 불리언)을 합산할 때 항상 기본 정수 타입을 반환합니다. 이는 보통 `int64`입니다. 그렇게 하지 않으면 정수 합산에서 오버플로가 발생하여 혼란스러운 결과가 나올 가능성이 매우 높기 때문입니다. 이 규칙은 기반이 되는 `np.add.reduce`와 `np.multiply.reduce`에도 적용됩니다.

### NumPy 또는 Python 정수 스칼라에서 주목할 만한 동작

NumPy 승격은 결과 dtype과 연산 정밀도를 가리키지만, 때로는 연산이 그 결과를 좌우합니다. 나눗셈은 항상 부동소수점 값을 반환하고 비교는 항상 불리언을 반환합니다.

이로 인해 규칙의 “예외”처럼 보일 수 있는 다음과 같은 경우가 생깁니다.

- Python 정수나 혼합 정밀도 정수와의 NumPy 비교는 항상 올바른 결과를 반환합니다. 입력은 정밀도를 잃는 방식으로 캐스팅되지 않습니다.
- 승격할 수 없는 타입 간의 동등 비교는 모두 `False`(같음) 또는 모두 `True`(같지 않음)로 간주됩니다.
- `np.sin`처럼 항상 부동소수점 값을 반환하는 단항 수학 함수는 모든 Python 정수 입력을 `float64`로 변환하여 받아들입니다.
- 나눗셈은 항상 부동소수점 값을 반환하므로, 모든 NumPy 정수와 모든 Python 정수 값 사이의 나눗셈도 둘 다 `float64`로 캐스팅하여 허용합니다.

원칙적으로 이러한 예외 중 일부는 다른 함수에도 의미가 있을 수 있습니다. 그렇다고 생각한다면 이슈를 제기해 주세요.

### Python 내장 타입 클래스에서 주목할 만한 동작

Python의 내장 스칼라 *타입*(즉, 스칼라 *값*이 아니라 `float`, `int`, `complex`)을 결합할 때 승격 규칙이 예상 밖으로 보일 수 있습니다.

```python
>>> np.result_type(7, np.array([1], np.float32))
dtype('float32')  # The scalar value '7' does not impact type promotion
>>> np.result_type(type(7), np.array([1], np.float32))
dtype('float64')  # The *type* of the scalar value '7' does impact promotion
# Similar situations happen with Python's float and complex types
```

이렇게 동작하는 이유는 NumPy가 `int`를 기본 정수 타입으로 변환하고 그 타입을 승격에 사용하기 때문입니다.

```python
>>> np.result_type(int)
dtype('int64')
```

자세한 내용은 [내장 Python 타입](arrays.dtypes.md#dtype-constructing-from-python-types)도 참고하세요.

## 비수치 데이터 타입의 승격

NumPy는 승격을 비수치 타입으로 확장하지만, 많은 경우 승격이 잘 정의되어 있지 않아 단순히 거부됩니다.

다음 규칙이 적용됩니다.

- NumPy 바이트 문자열(`np.bytes_`)은 유니코드 문자열(`np.str_`)로 승격할 수 있습니다. 그러나 ASCII가 아닌 문자의 경우 바이트를 유니코드로 캐스팅하는 데 실패합니다.
- 일부 용도에서 NumPy는 거의 모든 다른 데이터 타입을 문자열로 승격합니다. 이는 배열 생성이나 연결에 적용됩니다.
- `np.array()` 같은 배열 생성자는 실행 가능한 승격이 없을 때 `object` dtype을 사용합니다.
- 구조화된 dtype은 필드 이름과 순서가 일치하면 승격할 수 있습니다. 이 경우 모든 필드가 개별적으로 승격됩니다.
- NumPy `timedelta`는 경우에 따라 정수와 승격할 수 있습니다.

참고

이 규칙 중 일부는 다소 뜻밖이며 향후 변경이 고려되고 있습니다. 그러나 하위 호환되지 않는 모든 변경은 기존 코드를 깨뜨릴 위험과 견주어 평가해야 합니다. 승격이 어떻게 동작해야 하는지에 대한 구체적인 의견이 있으면 이슈를 제기해 주세요.

## 승격된 `dtype` 인스턴스의 세부 사항

위의 설명은 주로 서로 다른 DType 클래스를 섞을 때의 동작을 다루었습니다. 배열에 연결된 `dtype` 인스턴스는 바이트 순서, 메타데이터, 문자열 길이, 정확한 구조화된 dtype 레이아웃과 같은 추가 정보를 담을 수 있습니다.

문자열 길이나 구조화된 dtype의 필드 이름은 중요하지만, NumPy는 바이트 순서, 메타데이터, 구조화된 dtype의 정확한 레이아웃을 저장 세부 사항으로 간주합니다.

승격하는 동안 NumPy는 이러한 저장 세부 사항을 고려하지 *않습니다*.

- 바이트 순서는 네이티브 바이트 순서로 변환됩니다.
- dtype에 첨부된 메타데이터는 보존될 수도 있고 그렇지 않을 수도 있습니다.
- 결과로 나온 구조화된 dtype은 패킹됩니다(단, 입력이 정렬되어 있었다면 정렬됩니다).

저장 세부 사항이 최종 결과와 관련이 없고, 올바르지 않은 바이트 순서를 사용하면 평가가 크게 느려질 수 있는 대부분의 프로그램에서 이 동작이 최선입니다.

[[1](#id1)]

이는 상당 부분 NumPy의 전신에서 초기에 이루어진 선택 때문일 수 있습니다. 자세한 내용은 [NEP 50](https://numpy.org/neps/nep-0050-scalar-promotion.html)을 참고하세요.

[[2](#id2)]

NumPy 2.0의 규칙을 변경한 [NEP 50](https://numpy.org/neps/nep-0050-scalar-promotion.html)도 참고하세요. 이전 버전의 NumPy는 때때로 Python 스칼라의 입력 값에 따라 더 높은 정밀도의 결과를 반환했습니다. 또한 이전 버전의 NumPy는 승격할 때 일반적으로 NumPy 스칼라나 0차원 배열의 더 높은 정밀도를 무시했습니다.

[[3](#id3)]

기본 정수는 도식에서 `int64`로 표시되어 있지만 32비트 플랫폼에서는 `int32`입니다. 그러나 대부분의 현대 시스템은 64비트입니다.
