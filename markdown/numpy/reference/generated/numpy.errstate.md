<!-- 원문: https://numpy.org/doc/stable/reference/generated/numpy.errstate.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.errstate

**class numpy.errstate(*kwargs*)[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/_core/_ufunc_config.py)**
  부동소수점 오류 처리를 위한 컨텍스트 관리자입니다.

  [`errstate`](#numpy.errstate "numpy.errstate")의 인스턴스를 컨텍스트 관리자로 사용하면 그 컨텍스트 안의 문장을 정해진 오류 처리 동작으로 실행할 수 있습니다. 컨텍스트에 들어갈 때 [`seterr`](https://numpy.org/doc/2.5/reference/generated/numpy.seterr.html)와 [`seterrcall`](https://numpy.org/doc/2.5/reference/generated/numpy.seterrcall.html)로 오류 처리가 설정되고, 나올 때 이전 상태로 재설정됩니다.

  버전 1.17.0에서 변경: [`errstate`](#numpy.errstate "numpy.errstate")는 함수 데코레이터로도 사용할 수 있으며, 함수 전체를 감쌀 때 들여쓰기 한 단계를 줄여 줍니다.

  버전 2.0에서 변경: [`errstate`](#numpy.errstate "numpy.errstate")는 이제 스레드와 asyncio에 대해 완전히 안전하지만, 두 번 이상 들어갈 수는 없습니다. `errstate`로 비동기 함수를 데코레이트하는 것은 안전하지 않습니다.

  **매개변수:**
    **kwargs : {divide, over, under, invalid}**
      키워드 인수입니다. 유효한 키워드는 발생할 수 있는 부동소수점 예외들입니다. 각 키워드는 해당 오류의 처리 방식을 정의하는 문자열 값을 가져야 합니다. 가능한 값은 {‘ignore’, ‘warn’, ‘raise’, ‘call’, ‘print’, ‘log’}입니다.

  더 보기

  **[`seterr`](https://numpy.org/doc/2.5/reference/generated/numpy.seterr.html), [`geterr`](https://numpy.org/doc/2.5/reference/generated/numpy.geterr.html), [`seterrcall`](https://numpy.org/doc/2.5/reference/generated/numpy.seterrcall.html), [`geterrcall`](https://numpy.org/doc/2.5/reference/generated/numpy.geterrcall.html)**

  참고 사항

  부동소수점 예외의 종류와 처리 옵션에 대한 전체 문서는 [`seterr`](https://numpy.org/doc/2.5/reference/generated/numpy.seterr.html)를 참고하세요.

  **동시성 참고 사항:** [부동소수점 오류 처리](../routines.err.md#fp-error-handling)을 참고하세요

  예제

  ```python
  >>> import numpy as np
  >>> olderr = np.seterr(all='ignore')  # Set error handling to known state.
  ```

  ```python
  >>> np.arange(3) / 0.
  array([nan, inf, inf])
  >>> with np.errstate(divide='ignore'):
  ...     np.arange(3) / 0.
  array([nan, inf, inf])
  ```

  ```python
  >>> np.sqrt(-1)
  np.float64(nan)
  >>> with np.errstate(invalid='raise'):
  ...     np.sqrt(-1)
  Traceback (most recent call last):
    File "<stdin>", line 2, in <module>
  FloatingPointError: invalid value encountered in sqrt
  ```

  컨텍스트 밖에서는 오류 처리 동작이 바뀌지 않았습니다.

  ```python
  >>> np.geterr()
  {'divide': 'ignore', 'over': 'ignore', 'under': 'ignore', 'invalid': 'ignore'}
  >>> olderr = np.seterr(**olderr)  # restore original state
  ```
