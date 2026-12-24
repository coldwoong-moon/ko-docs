<!-- 원문: https://numpy.org/doc/stable/reference/routines.rec.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 레코드 배열([`numpy.rec`](#module-numpy.rec "numpy.rec"))

레코드 배열은 구조화된 배열의 필드를 프로퍼티로 노출합니다.

대부분의 경우 ndarray는 부동소수점, 정수, 불리언 등 단일 타입의 요소를 담습니다. 그러나 다음과 같이 구조화된 타입을 사용하면 요소가 이러한 타입의 조합이 될 수도 있습니다.

```python
>>> import numpy as np
>>> a = np.array([(1, 2.0), (1, 2.0)],
...     dtype=[('x', np.int64), ('y', np.float64)])
>>> a
array([(1, 2.), (1, 2.)], dtype=[('x', '<i8'), ('y', '<f8')])
```

여기서 각 요소는 x(정수)와 y(부동소수점) 두 필드로 구성됩니다. 이를 구조화된 배열이라고 합니다. 각 필드는 스프레드시트의 열과 비슷합니다. 각 필드에는 딕셔너리처럼 접근할 수 있습니다:

```python
>>> a['x']
array([1, 1])
```

```python
>>> a['y']
array([2., 2.])
```

레코드 배열을 사용하면 필드에 속성으로 접근할 수 있습니다:

```python
>>> ar = np.rec.array(a)
>>> ar.x
array([1, 1])
>>> ar.y
array([2., 2.])
```

## 함수

|  |  |
| --- | --- |
| [`array`](https://numpy.org/doc/2.5/reference/generated/numpy.rec.array.html#numpy.rec.array "(numpyref에서)")(obj[, dtype, shape, offset, strides, ...]) | 매우 다양한 객체에서 레코드 배열을 구성합니다. |
| [`find_duplicate`](https://numpy.org/doc/2.5/reference/generated/numpy.rec.find_duplicate.html#numpy.rec.find_duplicate "(numpyref에서)")(list) | 리스트에서 중복을 찾아 중복된 요소의 리스트를 반환합니다 |
| [`format_parser`](https://numpy.org/doc/2.5/reference/generated/numpy.rec.format_parser.html#numpy.rec.format_parser "(numpyref에서)")(formats, names, titles[, ...]) | 형식, 이름, 제목 기술을 dtype으로 변환하는 클래스입니다. |
| [`fromarrays`](https://numpy.org/doc/2.5/reference/generated/numpy.rec.fromarrays.html#numpy.rec.fromarrays "(numpyref에서)")(arrayList[, dtype, shape, ...]) | 배열의 (평탄한) 리스트에서 레코드 배열을 생성합니다 |
| [`fromfile`](https://numpy.org/doc/2.5/reference/generated/numpy.rec.fromfile.html#numpy.rec.fromfile "(numpyref에서)")(fd[, dtype, shape, offset, ...]) | 바이너리 파일 데이터에서 배열을 생성합니다 |
| [`fromrecords`](https://numpy.org/doc/2.5/reference/generated/numpy.rec.fromrecords.html#numpy.rec.fromrecords "(numpyref에서)")(recList[, dtype, shape, ...]) | 텍스트 형식의 레코드 리스트에서 recarray를 생성합니다. |
| [`fromstring`](https://numpy.org/doc/2.5/reference/generated/numpy.rec.fromstring.html#numpy.rec.fromstring "(numpyref에서)")(datastring[, dtype, shape, ...]) | 바이너리 데이터에서 레코드 배열을 생성합니다 |

또한 [`numpy.recarray`](https://numpy.org/doc/2.5/reference/generated/numpy.recarray.html#numpy.recarray "(numpyref에서)") 클래스와 [`numpy.record`](https://numpy.org/doc/2.5/reference/generated/numpy.record.html#numpy.record "(numpyref에서)") 스칼라 dtype도 이 네임스페이스에 있습니다.
