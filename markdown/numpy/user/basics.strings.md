<!-- 원문: https://numpy.org/doc/stable/user/basics.strings.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 문자열과 바이트 배열 다루기

NumPy는 주로 수치 라이브러리이지만, 문자열이나 바이트의 NumPy 배열로 작업하는 것이 편리할 때가 많습니다. 가장 흔한 두 가지 사용 사례는 다음과 같습니다.

- 데이터 파일에서 로드하거나 메모리 매핑한 데이터로 작업하는 경우. 데이터의 필드 중 하나 이상이 문자열이나 바이트 문자열이고 필드의 최대 길이를 미리 알고 있습니다. 이는 이름이나 레이블 필드에 자주 사용됩니다.
- 길이를 알 수 없고 모든 값에 데이터가 정의되어 있을 수도 있고 아닐 수도 있는 Python 문자열의 배열에 NumPy 인덱싱과 브로드캐스팅을 사용하는 경우.

첫 번째 사용 사례를 위해 NumPy는 고정 폭 데이터 타입인 [`numpy.void`](https://numpy.org/doc/2.5/reference/arrays.scalars.html#numpy.void "(numpyref에서)"), [`numpy.str_`](https://numpy.org/doc/2.5/reference/arrays.scalars.html#numpy.str_ "(numpyref에서)"), [`numpy.bytes_`](https://numpy.org/doc/2.5/reference/arrays.scalars.html#numpy.bytes_ "(numpyref에서)")를 제공합니다. 두 번째 사용 사례를 위해 numpy는 `numpy.dtypes.StringDType`을 제공합니다. 아래에서는 고정 폭 문자열 배열과 가변 폭 문자열 배열을 모두 다루는 방법, 두 표현 간에 변환하는 방법을 설명하고, NumPy에서 문자열 데이터를 가장 효율적으로 다루기 위한 몇 가지 조언을 제공합니다.

## 고정 폭 데이터 타입

NumPy 2.0 이전에는 고정 폭 데이터 타입인 [`numpy.str_`](https://numpy.org/doc/2.5/reference/arrays.scalars.html#numpy.str_ "(numpyref에서)"), [`numpy.bytes_`](https://numpy.org/doc/2.5/reference/arrays.scalars.html#numpy.bytes_ "(numpyref에서)"), [`numpy.void`](https://numpy.org/doc/2.5/reference/arrays.scalars.html#numpy.void "(numpyref에서)")가 NumPy에서 문자열과 바이트 문자열을 다루는 데 사용할 수 있는 유일한 타입이었습니다. 이러한 이유로 이들은 각각 문자열과 바이트 문자열의 기본 dtype으로 사용됩니다.

```python
>>> np.array(["hello", "world"])
array(['hello', 'world'], dtype='<U5')
```

여기서 감지된 데이터 타입은 `'<U5'`, 즉 최대 길이가 유니코드 코드 포인트 5개인 리틀 엔디언 유니코드 문자열 데이터입니다.

바이트 문자열도 비슷합니다.

```python
>>> np.array([b"hello", b"world"])
array([b'hello', b'world'], dtype='|S5')
```

이는 1바이트 인코딩이므로 바이트 순서는 *‘|’*(해당 없음)이고, 감지된 데이터 타입은 최대 5문자의 바이트 문자열입니다.

[`numpy.void`](https://numpy.org/doc/2.5/reference/arrays.scalars.html#numpy.void "(numpyref에서)")를 사용해 바이트 문자열을 나타낼 수도 있습니다.

```python
>>> np.array([b"hello", b"world"]).astype(np.void)
array([b'\x68\x65\x6C\x6C\x6F', b'\x77\x6F\x72\x6C\x64'], dtype='|V5')
```

이는 바이트 문자열로 잘 표현되지 않고 8비트 정수의 모음으로 생각하는 것이 더 나은 바이트 스트림을 다룰 때 가장 유용합니다.

## 가변 폭 문자열

버전 2.0에 추가.

참고

`numpy.dtypes.StringDType`은 NumPy에 새로 추가된 것으로, 유연한 사용자 정의 데이터 타입에 대한 NumPy의 새로운 지원을 사용해 구현되었으며, 오래된 NumPy 데이터 타입만큼 프로덕션 워크플로에서 광범위하게 테스트되지는 않았습니다.

실제 문자열 데이터는 길이를 예측할 수 없는 경우가 많습니다. 이런 경우 고정 폭 문자열을 사용하는 것은 불편합니다. 잘라 내지 않고 모든 데이터를 저장하려면 배열을 만들기 전에 배열에 저장할 가장 긴 문자열의 길이를 알아야 하기 때문입니다.

이런 상황을 지원하기 위해 NumPy는 가변 폭 문자열 데이터를 UTF-8 인코딩으로 NumPy 배열에 저장하는 `numpy.dtypes.StringDType`을 제공합니다.

```python
>>> from numpy.dtypes import StringDType
>>> data = ["this is a longer string", "short string"]
>>> arr = np.array(data, dtype=StringDType())
>>> arr
array(['this is a longer string', 'short string'], dtype=StringDType())
```

고정 폭 문자열과 달리 `StringDType`은 배열 요소의 최대 길이를 매개변수로 갖지 않는다는 점에 유의하세요. 짧은 문자열에 채우기용 바이트의 저장 공간을 예약할 필요 없이, 임의로 길거나 짧은 문자열이 같은 배열에 공존할 수 있습니다.

또한 고정 폭 문자열이나 대부분의 다른 NumPy 데이터 타입과 달리 `StringDType`은 문자열 데이터를 “주” `ndarray` 데이터 버퍼에 저장하지 않는다는 점에 유의하세요. 대신 배열 버퍼는 문자열 데이터가 메모리의 어디에 저장되어 있는지에 대한 메타데이터를 저장하는 데 사용됩니다. 이 차이는 배열 버퍼에 문자열 데이터가 들어 있을 것으로 기대하는 코드가 올바르게 동작하지 않으며, `StringDType`을 지원하도록 수정해야 한다는 뜻입니다.

### 누락된 데이터 지원

문자열 데이터셋은 완전하지 않은 경우가 많으며, 값이 누락되었음을 나타내는 특별한 레이블이 필요합니다. 기본적으로 `StringDType`에는 빈 배열을 채우는 데 빈 문자열을 사용한다는 점 외에 누락된 값에 대한 특별한 지원이 없습니다.

```python
>>> np.empty(3, dtype=StringDType())
array(['', '', ''], dtype=StringDType())
```

필요하면 초기화 메서드의 키워드 인수로 `na_object`를 전달하여 누락된 값을 지원하는 `StringDType` 인스턴스를 만들 수 있습니다.

```python
>>> dt = StringDType(na_object=None)
>>> arr = np.array(["this array has", None, "as an entry"], dtype=dt)
>>> arr
array(['this array has', None, 'as an entry'],
      dtype=StringDType(na_object=None))
>>> arr[1] is None
True
```

`na_object`는 어떤 임의의 python 객체든 될 수 있습니다. 흔히 선택하는 것은 [`numpy.nan`](https://numpy.org/doc/2.5/reference/constants.html#numpy.nan "(numpyref에서)"), `float('nan')`, `None`, `pandas.NA`처럼 누락된 데이터를 나타내기 위해 특별히 만든 객체, 또는 `"__placeholder__"`처럼 (아마도) 고유한 문자열입니다.

NumPy는 NaN과 유사한 센티널과 문자열 센티널을 특별히 처리합니다.

#### NaN과 유사한 누락 데이터 센티널

NaN과 유사한 센티널은 산술 연산의 결과로 자기 자신을 반환합니다. 여기에는 python `nan` 부동소수점과 Pandas의 누락 데이터 센티널 `pd.NA`가 포함됩니다. NaN과 유사한 센티널은 문자열 연산에서도 이러한 동작을 이어받습니다. 이는 예를 들어 다른 어떤 문자열과 더하더라도 결과가 센티널이라는 뜻입니다.

```python
>>> dt = StringDType(na_object=np.nan)
>>> arr = np.array(["hello", np.nan, "world"], dtype=dt)
>>> arr + arr
array(['hellohello', nan, 'worldworld'], dtype=StringDType(na_object=nan))
```

부동소수점 배열에서 `nan`의 동작에 따라, NaN과 유사한 센티널은 정렬하면 배열의 끝에 옵니다.

```python
>>> np.sort(arr)
array(['hello', 'world', nan], dtype=StringDType(na_object=nan))
```

#### 문자열 누락 데이터 센티널

문자열 누락 데이터 값은 `str`또는 `str`의 하위 타입의 인스턴스입니다. 이러한 배열을 문자열 연산이나 캐스트에 전달하면 “누락된” 항목은 문자열 센티널이 지정하는 값을 가진 것처럼 취급됩니다. 비교 연산도 마찬가지로 누락된 항목에 센티널 값을 직접 사용합니다.

#### 기타 센티널

`None` 같은 다른 객체도 누락 데이터 센티널로 지원됩니다. 이러한 센티널을 사용하는 배열에 누락된 데이터가 있으면 문자열 연산은 오류를 발생시킵니다.

```python
>>> dt = StringDType(na_object=None)
>>> arr = np.array(["this array has", None, "as an entry"])
>>> np.sort(arr)
Traceback (most recent call last):
...
TypeError: '<' not supported between instances of 'NoneType' and 'str'
```

### 문자열이 아닌 값의 강제 변환

기본적으로 문자열이 아닌 데이터는 문자열로 강제 변환됩니다.

```python
>>> np.array([1, object(), 3.4], dtype=StringDType())
array(['1', '<object object at 0x7faa2497dde0>', '3.4'], dtype=StringDType())
```

이 동작을 원하지 않으면 초기화 메서드에서 `coerce=False`를 설정하여 문자열 강제 변환을 비활성화한 DType 인스턴스를 만들 수 있습니다.

```python
>>> np.array([1, object(), 3.4], dtype=StringDType(coerce=False))
Traceback (most recent call last):
...
ValueError: StringDType only allows string data when string coercion is disabled.
```

이렇게 하면 NumPy가 배열을 만들기 위해 데이터를 한 번 순회하는 동안 엄격한 데이터 유효성 검사를 할 수 있습니다. `coerce=True`를 설정하면 문자열로의 강제 변환을 허용하는 기본 동작으로 돌아갑니다.

### 고정 폭 문자열과의 상호 캐스팅

`StringDType`은 [`numpy.str_`](https://numpy.org/doc/2.5/reference/arrays.scalars.html#numpy.str_ "(numpyref에서)"), [`numpy.bytes_`](https://numpy.org/doc/2.5/reference/arrays.scalars.html#numpy.bytes_ "(numpyref에서)"), [`numpy.void`](https://numpy.org/doc/2.5/reference/arrays.scalars.html#numpy.void "(numpyref에서)")와의 왕복 캐스트를 지원합니다. 고정 폭 문자열로 캐스팅하는 것은 문자열을 ndarray에 메모리 매핑해야 하거나, 최대 문자열 길이를 아는 열 기반 데이터 형식을 읽고 쓰기 위해 고정 폭 문자열이 필요할 때 가장 유용합니다.

모든 경우에 고정 폭 문자열로 캐스팅하려면 허용되는 최대 문자열 길이를 지정해야 합니다:

```python
>>> arr = np.array(["hello", "world"], dtype=StringDType())
>>> arr.astype(np.str_)
Traceback (most recent call last):
...
TypeError: Casting from StringDType to a fixed-width dtype with an
unspecified size is not currently supported, specify an explicit
size for the output dtype instead.

The above exception was the direct cause of the following
exception:

TypeError: cannot cast dtype StringDType() to <class 'numpy.dtypes.StrDType'>.
>>> arr.astype("U5")
array(['hello', 'world'], dtype='<U5')
```

[`numpy.bytes_`](https://numpy.org/doc/2.5/reference/arrays.scalars.html#numpy.bytes_ "(numpyref에서)") 캐스트는 ASCII 문자만 포함하는 것으로 알려진 문자열 데이터에 가장 유용합니다. 이 범위를 벗어난 문자는 UTF-8 인코딩에서 단일 바이트로 표현할 수 없어 거부되기 때문입니다.

유효한 모든 유니코드 문자열은 [`numpy.str_`](https://numpy.org/doc/2.5/reference/arrays.scalars.html#numpy.str_ "(numpyref에서)")로 캐스팅할 수 있습니다. 다만 [`numpy.str_`](https://numpy.org/doc/2.5/reference/arrays.scalars.html#numpy.str_ "(numpyref에서)")는 모든 문자에 32비트 UCS4 인코딩을 사용하므로, 메모리 효율이 더 높은 인코딩으로 잘 표현할 수 있는 실제 텍스트 데이터에서는 메모리를 낭비하는 경우가 많습니다.

또한 유효한 모든 유니코드 문자열은 [`numpy.void`](https://numpy.org/doc/2.5/reference/arrays.scalars.html#numpy.void "(numpyref에서)")로 캐스팅하여 UTF-8 바이트를 출력 배열에 직접 저장할 수 있습니다.

```python
>>> arr = np.array(["hello", "world"], dtype=StringDType())
>>> arr.astype("V5")
array([b'\x68\x65\x6C\x6C\x6F', b'\x77\x6F\x72\x6C\x64'], dtype='|V5')
```

UTF-8 바이트 스트림의 바이트 크기가 문자열의 문자 수와 반드시 같지는 않으므로, 출력 배열에 문자열의 UTF-8 바이트를 담을 충분한 공간이 있는지 주의해야 합니다.
