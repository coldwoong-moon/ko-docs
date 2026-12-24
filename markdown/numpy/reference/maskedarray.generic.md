<!-- 원문: https://numpy.org/doc/stable/reference/maskedarray.generic.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# [`numpy.ma`](#module-numpy.ma "numpy.ma") 모듈

## 배경

마스크드 배열은 누락되거나 유효하지 않은 항목이 있을 수 있는 배열입니다. [`numpy.ma`](#module-numpy.ma "numpy.ma") 모듈은 마스크가 있는 데이터 배열을 지원하는, numpy와 거의 똑같이 동작하는 대체품을 제공합니다.

## 마스크드 배열이란?

많은 상황에서 데이터세트는 불완전하거나 유효하지 않은 데이터로 오염되어 있을 수 있습니다. 예를 들어 센서가 데이터 포인트를 기록하지 못했거나 유효하지 않은 값을 기록했을 수 있습니다. [`numpy.ma`](#module-numpy.ma "numpy.ma") 모듈은 마스크드 배열을 도입해 이 문제를 편리하게 해결하는 방법을 제공합니다.

마스크드 배열은 표준 [`numpy.ndarray`](generated/numpy.ndarray.md#numpy.ndarray "numpy.ndarray")와 마스크의 조합입니다. 마스크는 연결된 배열에 유효하지 않은 값이 없음을 나타내는 [`nomask`](maskedarray.baseclass.md#numpy.ma.nomask "numpy.ma.nomask")이거나, 연결된 배열의 각 요소에 대해 값이 유효한지를 결정하는 불리언 배열입니다. 마스크의 요소가 `False`이면 연결된 배열의 해당 요소는 유효하며 마스킹되지 않았다(unmasked)고 합니다. 마스크의 요소가 `True`이면 연결된 배열의 해당 요소는 마스킹되었다(masked, 유효하지 않다)고 합니다.

이 패키지는 마스킹된 항목이 계산에 사용되지 않도록 보장합니다.

예시로 다음 데이터셋을 살펴보겠습니다:

```python
>>> import numpy as np
>>> import numpy.ma as ma
>>> x = np.array([1, 2, 3, -1, 5])
```

네 번째 항목을 유효하지 않은 것으로 표시하려고 합니다. 가장 쉬운 방법은 마스크 배열을 생성하는 것입니다:

```python
>>> mx = ma.masked_array(x, mask=[0, 0, 0, 1, 0])
```

이제 유효하지 않은 데이터를 고려하지 않고 데이터셋의 평균을 계산할 수 있습니다:

```python
>>> mx.mean()
2.75
```

## [`numpy.ma`](#module-numpy.ma "numpy.ma") 모듈

[`numpy.ma`](#module-numpy.ma "numpy.ma") 모듈의 주요 기능은 [`numpy.ndarray`](generated/numpy.ndarray.md#numpy.ndarray "numpy.ndarray")의 서브클래스인 [`MaskedArray`](maskedarray.baseclass.md#numpy.ma.MaskedArray "numpy.ma.MaskedArray") 클래스입니다. 이 클래스와 어트리뷰트, 메서드는 [MaskedArray 클래스](maskedarray.baseclass.md#maskedarray-baseclass) 절에서 더 자세히 설명합니다.

[`numpy.ma`](#module-numpy.ma "numpy.ma") 모듈은 [`numpy`](index.md#module-numpy "numpy")에 더해 사용할 수 있습니다:

```python
>>> import numpy as np
>>> import numpy.ma as ma
```

두 번째 요소가 유효하지 않은 배열을 생성하려면 다음과 같이 합니다:

```python
>>> y = ma.array([1, 2, 3], mask = [0, 1, 0])
```

1.e20에 가까운 모든 값이 유효하지 않은 마스크 배열을 생성하려면 다음과 같이 합니다:

```python
>>> z = ma.masked_values([1.0, 1.e20, 3.0, 4.0], 1.e20)
```

마스크드 배열을 생성하는 방법에 대한 전체 설명은 [마스크드 배열 구성하기](#maskedarray-generic-constructing) 절을 참고하세요.

# numpy.ma 사용하기

## 마스크드 배열 구성하기

마스크드 배열을 구성하는 방법은 여러 가지입니다.

- 첫 번째 방법은 [`MaskedArray`](maskedarray.baseclass.md#numpy.ma.MaskedArray "numpy.ma.MaskedArray") 클래스를 직접 호출하는 것입니다.
- 두 번째 방법은 두 가지 마스크드 배열 생성자인 [`array`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.array.html#numpy.ma.array "(numpyref에서)")와 [`masked_array`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.masked_array.html)를 사용하는 것입니다.

  |  |  |
  | --- | --- |
  | [`array`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.array.html#numpy.ma.array "(numpyref에서)")(data[, dtype, copy, order, mask, ...]) | 마스킹된 값이 있을 수 있는 배열 클래스입니다. |
  | [`masked_array`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.masked_array.html#numpy.ma.masked_array "(numpyref에서)") |  |
- 세 번째 방법은 기존 배열의 뷰를 취하는 것입니다. 이 경우 배열에 이름 있는 필드가 없으면 뷰의 마스크는 [`nomask`](maskedarray.baseclass.md#numpy.ma.nomask "numpy.ma.nomask")로 설정되고, 그렇지 않으면 배열과 같은 구조를 가진 불리언 배열로 설정됩니다.

```python
>>> import numpy as np
>>> x = np.array([1, 2, 3])
>>> x.view(ma.MaskedArray)
masked_array(data=[1, 2, 3],
            mask=False,
      fill_value=999999)
>>> x = np.array([(1, 1.), (2, 2.)], dtype=[('a',int), ('b', float)])
>>> x.view(ma.MaskedArray)
masked_array(data=[(1, 1.0), (2, 2.0)],
            mask=[(False, False), (False, False)],
      fill_value=(999999, 1e+20),
            dtype=[('a', '<i8'), ('b', '<f8')])
```

- 또 다른 방법은 다음 함수 중 하나를 사용하는 것입니다.

  |  |  |
  | --- | --- |
  | [`asarray`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.asarray.html#numpy.ma.asarray "(numpyref에서)")(a[, dtype, order]) | 입력을 주어진 데이터 타입의 마스크드 배열로 변환합니다. |
  | [`asanyarray`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.asanyarray.html#numpy.ma.asanyarray "(numpyref에서)")(a[, dtype, order]) | 서브클래스를 보존하면서 입력을 마스크드 배열로 변환합니다. |
  | [`fix_invalid`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.fix_invalid.html#numpy.ma.fix_invalid "(numpyref에서)")(a[, mask, copy, fill_value]) | 유효하지 않은 데이터를 마스킹하고 채움 값으로 바꾼 입력을 반환합니다. |
  | [`masked_equal`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.masked_equal.html#numpy.ma.masked_equal "(numpyref에서)")(x, value[, copy]) | 배열에서 주어진 값과 같은 곳을 마스킹합니다. |
  | [`masked_greater`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.masked_greater.html#numpy.ma.masked_greater "(numpyref에서)")(x, value[, copy]) | 배열에서 주어진 값보다 큰 곳을 마스킹합니다. |
  | [`masked_greater_equal`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.masked_greater_equal.html#numpy.ma.masked_greater_equal "(numpyref에서)")(x, value[, copy]) | 배열에서 주어진 값보다 크거나 같은 곳을 마스킹합니다. |
  | [`masked_inside`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.masked_inside.html#numpy.ma.masked_inside "(numpyref에서)")(x, v1, v2[, copy]) | 배열에서 주어진 구간 안의 값을 마스킹합니다. |
  | [`masked_invalid`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.masked_invalid.html#numpy.ma.masked_invalid "(numpyref에서)")(a[, copy]) | 배열에서 유효하지 않은 값(NaN 또는 inf)이 있는 곳을 마스킹합니다. |
  | [`masked_less`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.masked_less.html#numpy.ma.masked_less "(numpyref에서)")(x, value[, copy]) | 배열에서 주어진 값보다 작은 곳을 마스킹합니다. |
  | [`masked_less_equal`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.masked_less_equal.html#numpy.ma.masked_less_equal "(numpyref에서)")(x, value[, copy]) | 배열에서 주어진 값보다 작거나 같은 곳을 마스킹합니다. |
  | [`masked_not_equal`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.masked_not_equal.html#numpy.ma.masked_not_equal "(numpyref에서)")(x, value[, copy]) | 배열에서 주어진 값과 같지 *않은* 곳을 마스킹합니다. |
  | [`masked_object`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.masked_object.html#numpy.ma.masked_object "(numpyref에서)")(x, value[, copy, shrink]) | 배열 *x*에서 데이터가 value와 정확히 같은 곳을 마스킹합니다. |
  | [`masked_outside`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.masked_outside.html#numpy.ma.masked_outside "(numpyref에서)")(x, v1, v2[, copy]) | 배열에서 주어진 구간 밖의 값을 마스킹합니다. |
  | [`masked_values`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.masked_values.html#numpy.ma.masked_values "(numpyref에서)")(x, value[, rtol, atol, copy, ...]) | 부동소수점 동등 비교를 사용하여 마스킹합니다. |
  | [`masked_where`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.masked_where.html#numpy.ma.masked_where "(numpyref에서)")(condition, a[, copy]) | 배열에서 조건이 충족되는 곳을 마스킹합니다. |

## 데이터에 접근하기

마스크드 배열의 기반 데이터에는 여러 가지 방법으로 접근할 수 있습니다.

- [`data`](maskedarray.baseclass.md#numpy.ma.MaskedArray.data "numpy.ma.MaskedArray.data") 어트리뷰트를 사용합니다. 출력은 마스크드 배열을 생성할 때의 기반 데이터 타입에 따라 [`numpy.ndarray`](generated/numpy.ndarray.md#numpy.ndarray "numpy.ndarray") 또는 그 서브클래스 중 하나인 배열의 뷰입니다.
- [`__array__`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.__array__.html#numpy.ma.MaskedArray.__array__ "(numpyref에서)") 메서드를 사용합니다. 이때 출력은 [`numpy.ndarray`](generated/numpy.ndarray.md#numpy.ndarray "numpy.ndarray")입니다.
- 마스크드 배열의 뷰를 [`numpy.ndarray`](generated/numpy.ndarray.md#numpy.ndarray "numpy.ndarray") 또는 그 서브클래스 중 하나로 직접 취합니다(실제로 [`data`](maskedarray.baseclass.md#numpy.ma.MaskedArray.data "numpy.ma.MaskedArray.data") 어트리뷰트를 사용할 때 하는 일이 바로 이것입니다).
- [`getdata`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.getdata.html#numpy.ma.getdata "(numpyref에서)") 함수를 사용합니다.

일부 항목이 유효하지 않은 것으로 표시되어 있다면 이 방법들 중 어느 것도 완전히 만족스럽지 않습니다. 일반적으로, 마스킹된 항목이 없는 배열 표현이 필요한 곳에서는 [`filled`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.filled.html) 메서드로 배열을 채우는 것이 좋습니다.

## 마스크에 접근하기

마스크드 배열의 마스크는 [`mask`](maskedarray.baseclass.md#numpy.ma.MaskedArray.mask "numpy.ma.MaskedArray.mask") 어트리뷰트로 접근할 수 있습니다. 마스크의 `True` 항목은 *유효하지 않은* 데이터를 나타낸다는 점을 기억해야 합니다.

또 다른 방법은 [`getmask`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.getmask.html#numpy.ma.getmask "(numpyref에서)")와 [`getmaskarray`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.getmaskarray.html#numpy.ma.getmaskarray "(numpyref에서)") 함수를 사용하는 것입니다. `getmask(x)`는 `x`가 마스크드 배열이면 `x`의 마스크를 출력하고, 그렇지 않으면 특수 값 [`nomask`](maskedarray.baseclass.md#numpy.ma.nomask "numpy.ma.nomask")를 출력합니다. `getmaskarray(x)`는 `x`가 마스크드 배열이면 `x`의 마스크를 출력합니다. `x`에 유효하지 않은 항목이 없거나 마스크드 배열이 아니면, 이 함수는 `x`와 요소 수가 같은 `False` 불리언 배열을 출력합니다.

## 유효한 항목에만 접근하기

유효한 항목만 가져오려면 마스크의 역을 인덱스로 사용할 수 있습니다. 마스크의 역은 [`numpy.logical_not`](generated/numpy.logical_not.md#numpy.logical_not "numpy.logical_not") 함수나 간단히 `~` 연산자로 계산할 수 있습니다.

```python
>>> import numpy as np
>>> x = ma.array([[1, 2], [3, 4]], mask=[[0, 1], [1, 0]])
>>> x[~x.mask]
masked_array(data=[1, 4],
               mask=[False, False],
         fill_value=999999)
```

유효한 데이터를 가져오는 또 다른 방법은 [`compressed`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.compressed.html) 메서드를 사용하는 것으로, 이 메서드는 1차원 [`ndarray`](generated/numpy.ndarray.md#numpy.ndarray "numpy.ndarray")(또는 [`baseclass`](maskedarray.baseclass.md#numpy.ma.MaskedArray.baseclass "numpy.ma.MaskedArray.baseclass") 속성의 값에 따라 그 서브클래스 중 하나)를 반환합니다:

```python
>>> x.compressed()
array([1, 4])
```

[`compressed`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.compressed.html)의 출력은 항상 1차원입니다.

## 마스크 수정하기

### 항목 마스킹하기

마스크드 배열에서 하나 이상의 특정 항목을 유효하지 않은 것으로 표시하는 권장 방법은 특수 값 [`masked`](maskedarray.baseclass.md#numpy.ma.masked "numpy.ma.masked")를 그 항목에 대입하는 것입니다.

```python
>>> x = ma.array([1, 2, 3])
>>> x[0] = ma.masked
>>> x
masked_array(data=[--, 2, 3],
             mask=[ True, False, False],
       fill_value=999999)
>>> y = ma.array([[1, 2, 3], [4, 5, 6], [7, 8, 9]])
>>> y[(0, 1, 2), (1, 2, 0)] = ma.masked
>>> y
masked_array(
  data=[[1, --, 3],
        [4, 5, --],
        [--, 8, 9]],
  mask=[[False,  True, False],
        [False, False,  True],
        [ True, False, False]],
  fill_value=999999)
>>> z = ma.array([1, 2, 3, 4])
>>> z[:-2] = ma.masked
>>> z
masked_array(data=[--, --, 3, 4],
             mask=[ True,  True, False, False],
       fill_value=999999)
```

두 번째 방법은 [`mask`](maskedarray.baseclass.md#numpy.ma.MaskedArray.mask "numpy.ma.MaskedArray.mask")를 직접 수정하는 것이지만, 이 사용법은 권장하지 않습니다.

참고

구조화되지 않은 단순한 데이터 타입으로 새 마스크드 배열을 생성하면, 마스크는 처음에 불리언 `False`에 대략 해당하는 특수 값 [`nomask`](maskedarray.baseclass.md#numpy.ma.nomask "numpy.ma.nomask")로 설정됩니다. 불리언은 항목 대입을 지원하지 않으므로 [`nomask`](maskedarray.baseclass.md#numpy.ma.nomask "numpy.ma.nomask")의 요소를 설정하려고 하면 [`TypeError`](../../python/builtins/exceptions.md#TypeError "(in Python v3.15)") 예외가 발생하며 실패합니다.

마스크에 `True`를 대입하면 배열의 모든 항목을 한꺼번에 마스킹할 수 있습니다.

```python
>>> import numpy.ma as ma
>>> x = ma.array([1, 2, 3], mask=[0, 0, 1])
>>> x.mask = True
>>> x
masked_array(data=[--, --, --],
             mask=[ True,  True,  True],
       fill_value=999999,
            dtype=int64)
```

마지막으로, 불리언 시퀀스를 마스크에 할당해 특정 항목을 마스킹하거나 마스킹을 해제할 수 있습니다:

```python
>>> x = ma.array([1, 2, 3])
>>> x.mask = [0, 1, 0]
>>> x
masked_array(data=[1, --, 3],
             mask=[False,  True, False],
       fill_value=999999)
```

### 항목의 마스킹 해제하기

하나 이상의 특정 항목의 마스킹을 해제하려면 새 유효한 값을 그 항목에 대입하기만 하면 됩니다.

```python
>>> import numpy.ma as ma
>>> x = ma.array([1, 2, 3], mask=[0, 0, 1])
>>> x
masked_array(data=[1, 2, --],
             mask=[False, False,  True],
       fill_value=999999)
>>> x[-1] = 5
>>> x
masked_array(data=[1, 2, 5],
             mask=[False, False, False],
       fill_value=999999)
```

참고

마스크드 배열이 [`hardmask`](maskedarray.baseclass.md#numpy.ma.MaskedArray.hardmask "numpy.ma.MaskedArray.hardmask") 어트리뷰트로 나타나는 *하드* 마스크를 가지고 있으면, 직접 대입으로 항목의 마스킹을 해제하려는 시도는 오류 없이 조용히 실패합니다. 이 기능은 마스크를 덮어쓰지 못하게 하려고 도입되었습니다. 배열이 하드 마스크를 가진 상태에서 항목의 마스킹을 강제로 해제하려면, 대입하기 전에 먼저 [`soften_mask`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.soften_mask.html) 메서드로 마스크를 소프트 마스크로 바꾸어야 합니다. 다음과 같이 [`harden_mask`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.harden_mask.html)로 다시 하드 마스크로 만들 수 있습니다.

```python
>>> import numpy.ma as ma
>>> x = ma.array([1, 2, 3], mask=[0, 0, 1], hard_mask=True)
>>> x
masked_array(data=[1, 2, --],
               mask=[False, False,  True],
         fill_value=999999)
>>> x[-1] = 5
>>> x
masked_array(data=[1, 2, --],
               mask=[False, False,  True],
         fill_value=999999)
>>> x.soften_mask()
masked_array(data=[1, 2, --],
               mask=[False, False,  True],
         fill_value=999999)
>>> x[-1] = 5
>>> x
masked_array(data=[1, 2, 5],
               mask=[False, False, False],
         fill_value=999999)
>>> x.harden_mask()
masked_array(data=[1, 2, 5],
               mask=[False, False, False],
         fill_value=999999)
```

마스크드 배열에서 마스킹된 모든 항목의 마스킹을 해제하려면(마스크가 하드 마스크가 아닌 경우), 가장 간단한 방법은 마스크에 상수 [`nomask`](maskedarray.baseclass.md#numpy.ma.nomask "numpy.ma.nomask")를 대입하는 것입니다.

```python
>>> import numpy.ma as ma
>>> x = ma.array([1, 2, 3], mask=[0, 0, 1])
>>> x
masked_array(data=[1, 2, --],
             mask=[False, False,  True],
       fill_value=999999)
>>> x.mask = ma.nomask
>>> x
masked_array(data=[1, 2, 3],
             mask=[False, False, False],
       fill_value=999999)
```

## 인덱싱과 슬라이싱

[`MaskedArray`](maskedarray.baseclass.md#numpy.ma.MaskedArray "numpy.ma.MaskedArray")는 [`numpy.ndarray`](generated/numpy.ndarray.md#numpy.ndarray "numpy.ndarray")의 서브클래스이므로 인덱싱과 슬라이싱 메커니즘을 상속합니다.

이름 있는 필드가 없는 마스크드 배열의 단일 항목에 접근하면, 출력은 스칼라(마스크의 해당 항목이 `False`인 경우)이거나 특수 값 [`masked`](maskedarray.baseclass.md#numpy.ma.masked "numpy.ma.masked")(마스크의 해당 항목이 `True`인 경우)입니다.

```python
>>> import numpy.ma as ma
>>> x = ma.array([1, 2, 3], mask=[0, 0, 1])
>>> x[0]
1
>>> x[-1]
masked
>>> x[-1] is ma.masked
True
```

마스크드 배열에 이름 있는 필드가 있으면, 단일 항목에 접근할 때 마스킹된 필드가 하나도 없으면 [`numpy.void`](arrays.scalars.md#numpy.void "numpy.void") 객체를 반환하고, 필드 중 하나라도 마스킹되어 있으면 원래 배열과 dtype이 같은 0차원 마스크드 배열을 반환합니다.

```python
>>> import numpy.ma as ma
>>> y = ma.masked_array([(1,2), (3, 4)],
...                mask=[(0, 0), (0, 1)],
...               dtype=[('a', int), ('b', int)])
>>> y[0]
(1, 2)
>>> y[-1]
(3, --)
```

슬라이스에 접근하면 출력은 마스크드 배열입니다. 그 [`data`](maskedarray.baseclass.md#numpy.ma.MaskedArray.data "numpy.ma.MaskedArray.data") 어트리뷰트는 원본 데이터의 뷰이고, 마스크는 [`nomask`](maskedarray.baseclass.md#numpy.ma.nomask "numpy.ma.nomask")(원래 배열에 유효하지 않은 항목이 없었던 경우)이거나 원래 마스크의 해당 슬라이스에 대한 뷰입니다. 마스크에 대한 수정이 원본에 전파되도록 보장하려면 뷰가 필요합니다.

```python
>>> import numpy.ma as ma
>>> x = ma.array([1, 2, 3, 4, 5], mask=[0, 1, 0, 0, 1])
>>> mx = x[:3]
>>> mx
masked_array(data=[1, --, 3],
             mask=[False,  True, False],
       fill_value=999999)
>>> mx[1] = -1
>>> mx
masked_array(data=[1, -1, 3],
             mask=[False, False, False],
       fill_value=999999)
>>> x.mask
array([False, False, False, False,  True])
>>> x.data
array([ 1, -1,  3,  4,  5])
```

구조화된 데이터 타입을 가진 마스크드 배열의 필드에 접근하면 [`MaskedArray`](maskedarray.baseclass.md#numpy.ma.MaskedArray "numpy.ma.MaskedArray")가 반환됩니다.

## 마스크드 배열에 대한 연산

마스크드 배열은 산술 연산과 비교 연산을 지원합니다. 마스크드 배열의 유효하지 않은 항목은 가능한 한 처리되지 않습니다. 즉 해당하는 [`data`](maskedarray.baseclass.md#numpy.ma.MaskedArray.data "numpy.ma.MaskedArray.data") 항목은 연산 전후에 *같아야* 합니다.

경고

이 동작이 체계적으로 지켜지지 않을 수 있고, 경우에 따라 마스킹된 데이터가 연산의 영향을 받을 수 있으므로, 이 데이터가 바뀌지 않고 남아 있을 것이라고 의존해서는 안 된다는 점을 강조합니다.

[`numpy.ma`](#module-numpy.ma "numpy.ma") 모듈에는 대부분의 ufunc에 대한 전용 구현이 들어 있습니다. 유효 정의역이 있는 단항 함수와 이항 함수(예: [`log`](generated/numpy.log.md#numpy.log "numpy.log"), [`divide`](generated/numpy.divide.md#numpy.divide "numpy.divide"))는 입력이 마스킹되어 있거나 유효 정의역을 벗어나면 [`masked`](maskedarray.baseclass.md#numpy.ma.masked "numpy.ma.masked") 상수를 반환합니다.

```python
>>> import numpy.ma as ma
>>> ma.log([-1, 0, 1, 2])
masked_array(data=[--, --, 0.0, 0.6931471805599453],
             mask=[ True,  True, False, False],
       fill_value=1e+20)
```

마스크드 배열은 표준 numpy ufunc도 지원합니다. 이때 출력은 마스크드 배열입니다. 단항 ufunc의 결과는 입력이 마스킹된 곳마다 마스킹됩니다. 이항 ufunc의 결과는 입력 중 하나라도 마스킹된 곳마다 마스킹됩니다. ufunc가 선택적 컨텍스트 출력(ufunc의 이름, 인수, 정의역을 담은 3요소 튜플)도 반환하면, 이 컨텍스트가 처리되어 해당 입력이 유효 정의역을 벗어난 곳마다 출력 마스크드 배열의 항목이 마스킹됩니다.

```python
>>> import numpy.ma as ma
>>> x = ma.array([-1, 1, 0, 2, 3], mask=[0, 0, 0, 0, 1])
>>> np.log(x)
masked_array(data=[--, 0.0, --, 0.6931471805599453, --],
             mask=[ True, False,  True, False,  True],
       fill_value=1e+20)
```

# 예제

## 누락된 데이터를 나타내는 특정 값이 있는 데이터

값 -9999.가 누락된 데이터를 나타내는 요소들의 리스트 `x`를 생각해 봅시다. 데이터의 평균값과 편차(평균으로부터의 차이) 벡터를 계산하려고 합니다.

```python
>>> import numpy.ma as ma
>>> x = [0.,1.,-9999.,3.,4.]
>>> mx = ma.masked_values (x, -9999.)
>>> print(mx.mean())
2.0
>>> print(mx - mx.mean())
[-2.0 -1.0 -- 1.0 2.0]
>>> print(mx.anom())
[-2.0 -1.0 -- 1.0 2.0]
```

## 누락된 데이터 채우기

이제 같은 데이터를 출력하되, 누락된 값을 평균값으로 대체하려 한다고 가정해 봅시다.

```python
>>> import numpy.ma as ma
>>> mx = ma.masked_values (x, -9999.)
>>> print(mx.filled(mx.mean()))
[0.  1.  2.  3.  4.]
```

## 수치 연산

누락된 값, 0으로 나누기, 음수의 제곱근 등을 걱정하지 않고 수치 연산을 쉽게 수행할 수 있습니다.

```python
>>> import numpy.ma as ma
>>> x = ma.array([1., -1., 3., 4., 5., 6.], mask=[0,0,0,0,1,0])
>>> y = ma.array([1., 2., 0., 4., 5., 6.], mask=[0,0,0,0,0,1])
>>> print(ma.sqrt(x/y))
[1.0 -- -- 1.0 -- --]
```

출력의 값 네 개는 유효하지 않습니다. 첫 번째는 음수의 제곱근을 구해서, 두 번째는 0으로 나누어서 생긴 것이고, 마지막 두 개는 입력이 마스킹된 곳입니다.

## 극단값 무시하기

0과 1 사이의 부동소수점 수로 된 배열 `d`를 생각해 봅시다. 범위 `[0.2, 0.9]` 밖의 데이터를 무시하면서 `d` 값의 평균을 계산하려고 합니다.

```python
>>> import numpy as np
>>> import numpy.ma as ma
>>> d = np.linspace(0, 1, 20)
>>> print(d.mean() - ma.masked_outside(d, 0.2, 0.9).mean())
-0.05263157894736836
```
