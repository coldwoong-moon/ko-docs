<!-- 원문: https://numpy.org/doc/stable/reference/constants.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 상수

NumPy에는 여러 상수가 포함되어 있습니다.

**numpy.e**
  오일러 수, 자연로그의 밑, 네이피어 상수입니다.

  `e = 2.71828182845904523536028747135266249775724709369995...`

  함께 보기

  exp : 지수 함수 log : 자연로그

  참고 문헌

  <https://en.wikipedia.org/wiki/E_%28mathematical_constant%29>

**numpy.euler_gamma**
  `γ = 0.5772156649015328606065120900824024310421...`

  참고 문헌

  <https://en.wikipedia.org/wiki/Euler%27s_constant>

**numpy.inf**
  IEEE 754 부동소수점 표현의 (양의) 무한대입니다.

  반환값

  **y : float**
    양의 무한대의 부동소수점 표현입니다.

  함께 보기

  isinf : 어떤 요소가 양의 무한대 또는 음의 무한대인지 보여 줍니다.

  isposinf : 어떤 요소가 양의 무한대인지 보여 줍니다.

  isneginf : 어떤 요소가 음의 무한대인지 보여 줍니다.

  isnan : 어떤 요소가 숫자가 아닌지(Not a Number) 보여 줍니다.

  isfinite : 어떤 요소가 유한한지(Not a Number, 양의 무한대, 음의 무한대 중 어느 것도 아닌지) 보여 줍니다.

  참고 사항

  NumPy는 이진 부동소수점 산술에 관한 IEEE 표준(IEEE 754)을 사용합니다. 이는 Not a Number가 무한대와 동등하지 않다는 뜻입니다. 또한 양의 무한대는 음의 무한대와 동등하지 않습니다. 그러나 무한대는 양의 무한대와 동등합니다.

  예제

```python
>>> import numpy as np
>>> np.inf
inf
>>> np.array([1]) / 0.
array([inf])
```

**numpy.nan**
  IEEE 754 부동소수점 표현의 Not a Number(NaN)입니다.

  반환값

  y : Not a Number의 부동소수점 표현입니다.

  함께 보기

  isnan : 어떤 요소가 숫자가 아닌지(Not a Number) 보여 줍니다.

  isfinite : 어떤 요소가 유한한지(Not a Number, 양의 무한대, 음의 무한대 중 어느 것도 아닌지) 보여 줍니다.

  참고 사항

  NumPy는 이진 부동소수점 산술에 관한 IEEE 표준(IEEE 754)을 사용합니다. 이는 Not a Number가 무한대와 동등하지 않다는 뜻입니다.

  예제

```python
>>> import numpy as np
>>> np.nan
nan
>>> np.log(-1)
np.float64(nan)
>>> np.log([-1, 1, 2])
array([       nan, 0.        , 0.69314718])
```

**numpy.newaxis**
  None의 편리한 별칭으로, 배열을 인덱싱할 때 유용합니다.

  예제

```python
>>> import numpy as np
>>> np.newaxis is None
True
>>> x = np.arange(3)
>>> x
array([0, 1, 2])
>>> x[:, np.newaxis]
array([[0],
[1],
[2]])
>>> x[:, np.newaxis, np.newaxis]
array([[[0]],
[[1]],
[[2]]])
>>> x[:, np.newaxis] * x
array([[0, 0, 0],
    [0, 1, 2],
    [0, 2, 4]])
```

외적, `outer(x, y)`와 같음:

```python
>>> y = np.arange(3, 6)
>>> x[:, np.newaxis] * y
array([[ 0,  0,  0],
    [ 3,  4,  5],
    [ 6,  8, 10]])
```

`x[np.newaxis, :]`는 `x[np.newaxis]` 및 `x[None]`과 동등합니다:

```python
>>> x[np.newaxis, :].shape
(1, 3)
>>> x[np.newaxis].shape
(1, 3)
>>> x[None].shape
(1, 3)
>>> x[:, np.newaxis].shape
(3, 1)
```

**numpy.pi**
  `pi = 3.1415926535897932384626433...`

  참고 문헌

  <https://en.wikipedia.org/wiki/Pi>
