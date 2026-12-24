<!-- 원문: https://numpy.org/doc/stable/reference/generated/numpy.linalg.LinAlgError.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.linalg.LinAlgError

**class numpy.linalg.LinAlgError[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/linalg/_linalg.py)**
  linalg 함수가 발생시키는, Python 예외에서 파생된 일반 객체입니다.

  Python의 ValueError 클래스에서 파생된 범용 예외 클래스로, 선형대수와 관련된 조건 때문에 linalg 함수가 더 이상 올바르게 실행될 수 없을 때 함수 안에서 프로그램적으로 발생합니다.

  **매개변수:**
    **None**

  예제

  ```python
  >>> from numpy import linalg as LA
  >>> LA.inv(np.zeros((2,2)))
  Traceback (most recent call last):
    File "<stdin>", line 1, in <module>
    File "...linalg.py", line 350,
      in inv return wrap(solve(a, identity(a.shape[0], dtype=a.dtype)))
    File "...linalg.py", line 249,
      in solve
      raise LinAlgError('Singular matrix')
  numpy.linalg.LinAlgError: Singular matrix
  ```
