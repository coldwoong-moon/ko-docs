<!-- 원문: https://numpy.org/doc/stable/reference/generated/numpy.piecewise.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.piecewise

**numpy.piecewise(*x*, *condlist*, *funclist*, args*, *kw*)[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/lib/_function_base_impl.py#L697-L816)**
  구간별로 정의된 함수를 평가합니다.

  조건의 집합과 그에 대응하는 함수가 주어지면, 조건이 참인 입력 데이터에 대해 각 함수를 평가합니다.

  **매개변수:**
    **x : ndarray or scalar**
      입력 정의역입니다.

    **condlist : 불리언 배열 또는 불리언 스칼라의 리스트**
      각 불리언 배열은 *funclist*의 함수에 대응합니다. *condlist[i]*가 True인 곳마다 *funclist[i](x)*가 출력값으로 사용됩니다.

      *condlist*의 각 불리언 배열은 *x*의 한 부분을 선택하므로 *x*와 형상이 같아야 합니다.

      *condlist*의 길이는 *funclist*의 길이와 대응해야 합니다. 함수가 하나 더 주어지면, 즉 `len(funclist) == len(condlist) + 1`이면 추가된 그 함수가 기본값이며, 모든 조건이 거짓인 곳에 사용됩니다.

    **funclist : 콜러블 f(x,*args,kw) 또는 스칼라의 리스트**
      각 함수는 대응하는 조건이 True인 곳마다 *x*에 대해 평가됩니다. 함수는 1차원 배열을 입력으로 받아 1차원 배열이나 스칼라 값을 출력해야 합니다. 콜러블 대신 스칼라를 제공하면 상수 함수(`lambda x: scalar`)로 간주합니다.

    **args : tuple, optional**
      [`piecewise`](#numpy.piecewise "numpy.piecewise")에 주어진 추가 인수는 실행할 때 함수에 전달됩니다. 즉, `piecewise(..., ..., 1, 'a')`로 호출하면 각 함수는 `f(x, 1, 'a')`로 호출됩니다.

    **kw : dict, optional**
      [`piecewise`](#numpy.piecewise "numpy.piecewise")를 호출할 때 사용한 키워드 인수는 실행할 때 함수에 전달됩니다. 즉, `piecewise(..., ..., alpha=1)`로 호출하면 각 함수는 `f(x, alpha=1)`로 호출됩니다.

  **반환값:**
    **out : ndarray**
      출력은 x와 형상과 타입이 같으며, *condlist*의 불리언 배열이 정의하는 *x*의 해당 부분에 대해 *funclist*의 함수를 호출하여 구합니다. 어떤 조건에도 해당하지 않는 부분의 기본값은 0입니다.

  더 보기

  **[`choose`](https://numpy.org/doc/2.5/reference/generated/numpy.choose.html#numpy.choose "(numpyref에서)"), [`select`](numpy.select.md#numpy.select "numpy.select"), [`where`](numpy.where.md#numpy.where "numpy.where")**

  참고 사항

  *condlist*의 대응하는 조건을 만족하는 *x*의 요소에 대해 함수를 평가한다는 점을 제외하면 choose나 select와 비슷합니다.

  결과는 다음과 같습니다:

  ```python
        |--
        |funclist[0](x[condlist[0]])
  out = |funclist[1](x[condlist[1]])
        |...
        |funclist[n2](x[condlist[n2]])
        |--
  ```

  예제

  ```python
  >>> import numpy as np
  ```

  `x < 0`이면 -1이고 `x >= 0`이면 +1인 부호 함수를 정의합니다.

  ```python
  >>> x = np.linspace(-2.5, 2.5, 6)
  >>> np.piecewise(x, [x < 0, x >= 0], [-1, 1])
  array([-1., -1., -1.,  1.,  1.,  1.])
  ```

  `x <0`이면 `-x`이고 `x >= 0`이면 `x`인 절댓값을 정의합니다.

  ```python
  >>> np.piecewise(x, [x < 0, x >= 0], [lambda x: -x, lambda x: x])
  array([2.5,  1.5,  0.5,  0.5,  1.5,  2.5])
  ```

  같은 함수를 스칼라 값에 적용합니다.

  ```python
  >>> y = -2
  >>> np.piecewise(y, [y < 0, y >= 0], [lambda x: -x, lambda x: x])
  array(2)
  ```
