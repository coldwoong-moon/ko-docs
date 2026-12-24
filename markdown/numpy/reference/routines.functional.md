<!-- 원문: https://numpy.org/doc/stable/reference/routines.functional.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 함수형 프로그래밍

|  |  |
| --- | --- |
| [`apply_along_axis`](https://numpy.org/doc/2.5/reference/generated/numpy.apply_along_axis.html#numpy.apply_along_axis "(numpyref에서)")(func1d, axis, arr, *args, ...) | 주어진 축을 따라 1차원 슬라이스에 함수를 적용합니다. |
| [`apply_over_axes`](https://numpy.org/doc/2.5/reference/generated/numpy.apply_over_axes.html#numpy.apply_over_axes "(numpyref에서)")(func, a, axes) | 여러 축에 걸쳐 함수를 반복해서 적용합니다. |
| [`vectorize`](https://numpy.org/doc/2.5/reference/generated/numpy.vectorize.html#numpy.vectorize "(numpyref에서)")([pyfunc, otypes, doc, excluded, ...]) | pyfunc처럼 동작하지만 배열을 입력으로 받는 객체를 반환합니다. |
| [`frompyfunc`](https://numpy.org/doc/2.5/reference/generated/numpy.frompyfunc.html#numpy.frompyfunc "(numpyref에서)")(func, /, nin, nout, *[, identity]) | 임의의 Python 함수를 받아 NumPy ufunc를 반환합니다. |
| [`piecewise`](https://numpy.org/doc/2.5/reference/generated/numpy.piecewise.html#numpy.piecewise "(numpyref에서)")(x, condlist, funclist, *args, **kw) | 구간별로 정의된 함수를 평가합니다. |
