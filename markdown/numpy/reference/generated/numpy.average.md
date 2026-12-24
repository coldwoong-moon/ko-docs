<!-- 원문: https://numpy.org/doc/stable/reference/generated/numpy.average.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.average

**numpy.average(*a*, *axis=None*, *weights=None*, *returned=False*, *, *keepdims=<no value>*)[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/lib/_function_base_impl.py#L451-L612)**
  지정한 축을 따라 가중 평균을 계산합니다.

  **매개변수:**
    **a : array_like**
      평균을 낼 데이터가 담긴 배열입니다. *a*가 배열이 아니면 변환을 시도합니다.

    **axis : None or int or tuple of ints, optional**
      *a*의 평균을 낼 축입니다. 기본값 *axis=None*은 입력 배열의 모든 요소에 대해 평균을 냅니다. axis가 음수이면 마지막 축부터 첫 번째 축 방향으로 셉니다. axis가 int의 튜플이면 앞에서처럼 하나의 축이나 모든 축이 아니라 튜플에 지정한 모든 축에 대해 평균을 냅니다.

    **weights : array_like, optional**
      *a*의 값에 연결된 가중치의 배열입니다. *a*의 각 값은 연결된 가중치에 따라 평균에 기여합니다. 축을 지정하지 않으면 가중치 배열의 형상은 *a*와 같아야 하고, 축을 지정하면 가중치의 차원과 형상이 지정한 축을 따라 *a*와 일관되어야 합니다. *weights=None*이면 *a*의 모든 데이터의 가중치가 1이라고 가정합니다. 계산은 다음과 같습니다.

      ```python
      avg = sum(a * weights) / sum(weights)
      ```

      여기서 합은 포함된 모든 요소에 대한 것입니다. *weights* 값에 대한 유일한 제약은 *sum(weights)*가 0이 아니어야 한다는 것입니다.

    **returned : bool, 선택 사항**
      기본값은 *False*입니다. *True*이면 튜플 ([`average`](#numpy.average "numpy.average"), *sum_of_weights*)를 반환하고, 그렇지 않으면 평균만 반환합니다. *weights=None*이면 *sum_of_weights*는 평균을 낸 요소의 수와 같습니다.

    **keepdims : bool, 선택 사항**
      True로 설정하면 축소되는 축이 결과에 크기 1인 차원으로 남습니다. 이 옵션을 사용하면 결과가 원래 *a*에 대해 올바르게 브로드캐스트됩니다. *참고:* *keepdims*는 [`numpy.matrix`](https://numpy.org/doc/2.5/reference/generated/numpy.matrix.html#numpy.matrix "(numpyref에서)")의 인스턴스나 메서드가 *keepdims*를 지원하지 않는 다른 클래스의 인스턴스에서는 작동하지 않습니다.

      버전 1.23.0에 추가.

  **반환값:**
    **retval, [sum_of_weights] : array_type or double**
      지정한 축을 따른 평균을 반환합니다. *returned*가 *True*이면 평균을 첫 번째 요소로, 가중치의 합을 두 번째 요소로 갖는 튜플을 반환합니다. *sum_of_weights*의 형은 *retval*과 같습니다. 결과 dtype은 일반적인 패턴을 따릅니다. *weights*가 None이면 결과 dtype은 *a*의 dtype이고, *a*가 정수형이면 `float64`입니다. 그렇지 않고 *weights*가 None이 아니며 *a*가 정수형이 아니면, 결과 형은 *a*와 *weights*의 값을 모두 표현할 수 있는 가장 낮은 정밀도의 형입니다. *a*가 정수형이면 앞의 규칙이 그대로 적용되지만 결과 dtype은 적어도 `float64`입니다.

  **발생하는 예외:**
    **ZeroDivisionError**
      축을 따른 모든 가중치가 0인 경우. 이 종류의 오류에 강건한 버전은 [`numpy.ma.average`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.average.html#numpy.ma.average "(numpyref에서)")를 참고하세요.

    **TypeError**
      *weights*의 형상이 *a*와 같지 않고 *axis=None*인 경우.

    **ValueError**
      *weights*의 차원과 형상이 지정한 *axis*를 따라 *a*와 일관되지 않은 경우.

  더 보기

  **[`mean`](numpy.mean.md#numpy.mean "numpy.mean")**

  **[`ma.average`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.average.html#numpy.ma.average "(numpyref에서)")**
    마스크된 배열의 평균입니다. 데이터에 “누락된” 값이 있을 때 유용합니다.

  **[`numpy.result_type`](numpy.result_type.md#numpy.result_type "numpy.result_type")**
    인수에 numpy 형 승격 규칙을 적용한 결과 형을 반환합니다.

  예제

  ```python
  >>> import numpy as np
  >>> data = np.arange(1, 5)
  >>> data
  array([1, 2, 3, 4])
  >>> np.average(data)
  2.5
  >>> np.average(np.arange(1, 11), weights=np.arange(10, 0, -1))
  4.0
  ```

  ```python
  >>> data = np.arange(6).reshape((3, 2))
  >>> data
  array([[0, 1],
         [2, 3],
         [4, 5]])
  >>> np.average(data, axis=1, weights=[1./4, 3./4])
  array([0.75, 2.75, 4.75])
  >>> np.average(data, weights=[1./4, 3./4])
  Traceback (most recent call last):
      ...
  TypeError: Axis must be specified when shapes of a and weights differ.
  ```

  `keepdims=True`를 사용하면 다음 결과의 형상은 (3, 1)입니다.

  ```python
  >>> np.average(data, axis=1, keepdims=True)
  array([[0.5],
         [2.5],
         [4.5]])
  ```

  ```python
  >>> data = np.arange(8).reshape((2, 2, 2))
  >>> data
  array([[[0, 1],
          [2, 3]],
         [[4, 5],
          [6, 7]]])
  >>> np.average(data, axis=(0, 1), weights=[[1./4, 3./4], [1., 1./2]])
  array([3.4, 4.4])
  >>> np.average(data, axis=0, weights=[[1./4, 3./4], [1., 1./2]])
  Traceback (most recent call last):
      ...
  ValueError: Shape of weights must be consistent
  with shape of a along specified axis.
  ```
