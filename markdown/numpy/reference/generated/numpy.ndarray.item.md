<!-- 원문: https://numpy.org/doc/stable/reference/generated/numpy.ndarray.item.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.ndarray.item

**ndarray.item(args*)**
  배열의 요소를 표준 Python 스칼라로 복사해 반환합니다.

  **매개변수:**
    ***args : 인수(개수와 타입이 가변적임)**
      - none: 이 경우 메서드는 요소가 하나인 배열(*a.size == 1*)에만 동작하며, 그 요소가 표준 Python 스칼라 객체로 복사되어 반환됩니다.
      - int_type: 이 인수는 배열에 대한 평탄 인덱스로 해석되며, 복사하여 반환할 요소를 지정합니다.
      - int_type의 튜플: 인수가 배열에 대한 n차원 인덱스로 해석된다는 점을 제외하면 단일 int_type 인수와 똑같이 동작합니다.

  **반환값:**
    **z : 표준 Python 스칼라 객체**
      배열에서 지정한 요소를 적절한 Python 스칼라로 복사한 사본입니다.

  참고 사항

  *a*의 데이터 타입이 longdouble 또는 clongdouble이면, 정보를 잃지 않는 Python 스칼라가 없으므로 item()은 스칼라 배열 객체를 반환합니다. void 배열은 item()에 대해 버퍼 객체를 반환하지만, 필드가 정의되어 있으면 튜플을 반환합니다.

  *item*은 배열 스칼라 대신 표준 Python 스칼라를 반환한다는 점을 제외하면 a[args]와 매우 비슷합니다. 배열 요소에 대한 접근 속도를 높이고 Python의 최적화된 수학 연산으로 배열 요소를 계산하는 데 유용할 수 있습니다.

  예제

  ```python
  >>> import numpy as np
  >>> np.random.seed(123)
  >>> x = np.random.randint(9, size=(3, 3))
  >>> x
  array([[2, 2, 6],
         [1, 3, 6],
         [1, 0, 1]])
  >>> x.item(3)
  1
  >>> x.item(7)
  0
  >>> x.item((0, 1))
  2
  >>> x.item((2, 2))
  1
  ```

  object dtype인 배열의 경우 요소를 있는 그대로 반환합니다.

  ```python
  >>> a = np.array([np.int64(1)], dtype=np.object_)
  >>> a.item() #return np.int64
  np.int64(1)
  ```
