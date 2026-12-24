<!-- 원문: https://numpy.org/doc/stable/reference/routines.emath.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 정의역을 자동으로 처리하는 수학 함수

참고

`numpy.emath`는 `numpy.lib.scimath`의 권장 별칭이며, [`numpy`](index.md#module-numpy "numpy")를 임포트하면 사용할 수 있습니다.

입력의 특정 정의역에서 출력 데이터 타입이 입력 데이터 타입과 달라지는 일부 수학 함수를 더 사용자 친화적으로 호출하기 위한 래퍼 함수입니다.

예를 들어 [`log`](https://numpy.org/doc/2.5/reference/generated/numpy.emath.log.html#numpy.emath.log "(numpyref에서)")처럼 분지 절단(branch cut)이 있는 함수의 경우, 이 모듈의 버전은 복소평면에서 수학적으로 유효한 답을 제공합니다:

```python
>>> import numpy as np
>>> import math
>>> np.emath.log(-math.exp(1)) == (1+1j*math.pi)
True
```

마찬가지로 [`sqrt`](https://numpy.org/doc/2.5/reference/generated/numpy.emath.sqrt.html#numpy.emath.sqrt "(numpyref에서)"), 밑이 다른 로그, [`power`](https://numpy.org/doc/2.5/reference/generated/numpy.emath.power.html#numpy.emath.power "(numpyref에서)"), 삼각 함수도 올바르게 처리됩니다. 구체적인 예제는 각각의 독스트링을 참고하세요.

## 함수

|  |  |
| --- | --- |
| [`arccos`](https://numpy.org/doc/2.5/reference/generated/numpy.emath.arccos.html#numpy.emath.arccos "(numpyref에서)")(x) | x의 역코사인을 계산합니다. |
| [`arcsin`](https://numpy.org/doc/2.5/reference/generated/numpy.emath.arcsin.html#numpy.emath.arcsin "(numpyref에서)")(x) | x의 역사인을 계산합니다. |
| [`arctanh`](https://numpy.org/doc/2.5/reference/generated/numpy.emath.arctanh.html#numpy.emath.arctanh "(numpyref에서)")(x) | *x*의 역쌍곡탄젠트를 계산합니다. |
| [`log`](https://numpy.org/doc/2.5/reference/generated/numpy.emath.log.html#numpy.emath.log "(numpyref에서)")(x) | *x*의 자연로그를 계산합니다. |
| [`log2`](https://numpy.org/doc/2.5/reference/generated/numpy.emath.log2.html#numpy.emath.log2 "(numpyref에서)")(x) | *x*의 밑이 2인 로그를 계산합니다. |
| [`logn`](https://numpy.org/doc/2.5/reference/generated/numpy.emath.logn.html#numpy.emath.logn "(numpyref에서)")(n, x) | x의 밑이 n인 로그를 구합니다. |
| [`log10`](https://numpy.org/doc/2.5/reference/generated/numpy.emath.log10.html#numpy.emath.log10 "(numpyref에서)")(x) | *x*의 밑이 10인 로그를 계산합니다. |
| [`power`](https://numpy.org/doc/2.5/reference/generated/numpy.emath.power.html#numpy.emath.power "(numpyref에서)")(x, p) | x의 p제곱(x**p)을 반환합니다. |
| [`sqrt`](https://numpy.org/doc/2.5/reference/generated/numpy.emath.sqrt.html#numpy.emath.sqrt "(numpyref에서)")(x) | x의 제곱근을 계산합니다. |
