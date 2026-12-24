<!-- 원문: https://numpy.org/doc/stable/reference/generated/numpy.pad.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.pad

**numpy.pad(*array*, *pad_width*, *mode='constant'*, *kwargs*)[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/lib/_arraypad_impl.py#L546-L926)**
  배열에 패딩을 추가합니다.

  **매개변수:**
    **array : 랭크 N의 array_like**
      패딩할 배열입니다.

    **pad_width : {sequence, array_like, int, dict}**
      각 축의 가장자리에 패딩할 값의 개수입니다. `((before_1, after_1), ... (before_N, after_N))`은 축마다 고유한 패딩 너비입니다. `(before, after)` 또는 `((before, after),)`는 모든 축에 같은 앞뒤 패딩을 적용합니다. `(pad,)` 또는 `int`는 모든 축에서 before = after = 패딩 너비로 지정하는 축약 표현입니다. `dict`이면 각 키는 축이고, 해당 값은 그 축의 패딩 `(before, after)` 또는 `pad` 너비를 설명하는 `int` 또는 `int` 쌍입니다.

    **mode : str or function, optional**
      다음 문자열 값 중 하나 또는 사용자가 제공한 함수입니다.

      **‘constant’ (default)**
        상수 값으로 패딩합니다.

      **‘edge’**
        배열의 가장자리 값으로 패딩합니다.

      **‘linear_ramp’**
        end_value와 배열 가장자리 값 사이의 선형 램프로 패딩합니다.

      **‘maximum’**
        각 축을 따라 벡터 전체 또는 일부의 최댓값으로 패딩합니다.

      **‘mean’**
        각 축을 따라 벡터 전체 또는 일부의 평균값으로 패딩합니다.

      **‘median’**
        각 축을 따라 벡터 전체 또는 일부의 중앙값으로 패딩합니다.

      **‘minimum’**
        각 축을 따라 벡터 전체 또는 일부의 최솟값으로 패딩합니다.

      **‘reflect’**
        각 축을 따라 벡터의 첫 번째 값과 마지막 값을 기준으로 벡터를 반사한 값으로 패딩합니다.

      **‘symmetric’**
        배열의 가장자리를 따라 벡터를 반사한 값으로 패딩합니다.

      **‘wrap’**
        축을 따라 벡터를 순환시킨 값으로 패딩합니다. 처음 값들은 끝부분을 패딩하는 데 사용하고, 끝 값들은 시작 부분을 패딩하는 데 사용합니다.

      **‘empty’**
        정의되지 않은 값으로 패딩합니다.

      **<function>**
        패딩 함수입니다. 참고 절을 보세요.

    **stat_length : sequence or int, optional**
      ‘maximum’, ‘mean’, ‘median’, ‘minimum’에서 사용합니다. 통계값을 계산하는 데 사용할 각 축 가장자리의 값 개수입니다.

      `((before_1, after_1), ... (before_N, after_N))`은 축마다 고유한 통계 길이입니다.

      `(before, after)` 또는 `((before, after),)`는 모든 축에 같은 앞뒤 통계 길이를 적용합니다.

      `(stat_length,)` 또는 `int`는 모든 축에서 `before = after = statistic` 길이로 지정하는 축약 표현입니다.

      기본값은 `None`이며, 축 전체를 사용합니다.

    **constant_values : sequence or scalar, optional**
      ‘constant’에서 사용합니다. 각 축에서 패딩된 값으로 설정할 값입니다.

      `((before_1, after_1), ... (before_N, after_N))`은 축마다 고유한 패딩 상수입니다.

      `(before, after)` 또는 `((before, after),)`는 모든 축에 같은 앞뒤 상수를 적용합니다.

      `(constant,)` 또는 `constant`는 모든 축에서 `before = after = constant`로 지정하는 축약 표현입니다.

      기본값은 0입니다.

    **end_values : sequence or scalar, optional**
      ‘linear_ramp’에서 사용합니다. linear_ramp의 끝 값으로 사용되며 패딩된 배열의 가장자리를 이룰 값입니다.

      `((before_1, after_1), ... (before_N, after_N))`은 축마다 고유한 끝 값입니다.

      `(before, after)` 또는 `((before, after),)`는 모든 축에 같은 앞뒤 끝 값을 적용합니다.

      `(constant,)` 또는 `constant`는 모든 축에서 `before = after = constant`로 지정하는 축약 표현입니다.

      기본값은 0입니다.

    **reflect_type : {‘even’, ‘odd’}, optional**
      ‘reflect’와 ‘symmetric’에서 사용합니다. 기본값인 ‘even’ 스타일은 가장자리 값을 기준으로 변경 없이 반사합니다. ‘odd’ 스타일에서는 가장자리 값의 두 배에서 반사된 값을 빼서 배열의 확장된 부분을 만듭니다.

  **반환값:**
    **pad : ndarray**
      랭크가 [`array`](numpy.array.md#numpy.array "numpy.array")와 같고 *pad_width*에 따라 형상이 커진 패딩된 배열입니다.

  참고 사항

  랭크가 1보다 큰 배열의 경우 뒤쪽 축의 패딩 일부는 앞쪽 축의 패딩에서 계산됩니다. 패딩된 배열의 모서리를 첫 번째 축의 패딩된 값으로 계산하는 랭크 2 배열을 떠올리면 가장 이해하기 쉽습니다.

  패딩 함수를 사용하는 경우 랭크 1 배열을 제자리에서 수정해야 합니다. 시그니처는 다음과 같습니다:

  ```python
  padding_func(vector, iaxis_pad_width, iaxis, kwargs)
  ```

  여기서

  **vector : ndarray**
    이미 0으로 패딩된 랭크 1 배열입니다. 패딩된 값은 vector[:iaxis_pad_width[0]]과 vector[-iaxis_pad_width[1]:]입니다.

  **iaxis_pad_width : tuple**
    정수 2개의 튜플입니다. iaxis_pad_width[0]은 vector의 시작 부분에 패딩된 값의 개수를, iaxis_pad_width[1]은 vector의 끝부분에 패딩된 값의 개수를 나타냅니다.

  **iaxis : int**
    현재 계산 중인 축입니다.

  **kwargs : dict**
    함수에 필요한 모든 키워드 인수입니다.

  예제

  ```python
  >>> import numpy as np
  >>> a = [1, 2, 3, 4, 5]
  >>> np.pad(a, (2, 3), 'constant', constant_values=(4, 6))
  array([4, 4, 1, ..., 6, 6, 6])
  ```

  ```python
  >>> np.pad(a, (2, 3), 'edge')
  array([1, 1, 1, ..., 5, 5, 5])
  ```

  ```python
  >>> np.pad(a, (2, 3), 'linear_ramp', end_values=(5, -4))
  array([ 5,  3,  1,  2,  3,  4,  5,  2, -1, -4])
  ```

  ```python
  >>> np.pad(a, (2,), 'maximum')
  array([5, 5, 1, 2, 3, 4, 5, 5, 5])
  ```

  ```python
  >>> np.pad(a, (2,), 'mean')
  array([3, 3, 1, 2, 3, 4, 5, 3, 3])
  ```

  ```python
  >>> np.pad(a, (2,), 'median')
  array([3, 3, 1, 2, 3, 4, 5, 3, 3])
  ```

  ```python
  >>> a = [[1, 2], [3, 4]]
  >>> np.pad(a, ((3, 2), (2, 3)), 'minimum')
  array([[1, 1, 1, 2, 1, 1, 1],
         [1, 1, 1, 2, 1, 1, 1],
         [1, 1, 1, 2, 1, 1, 1],
         [1, 1, 1, 2, 1, 1, 1],
         [3, 3, 3, 4, 3, 3, 3],
         [1, 1, 1, 2, 1, 1, 1],
         [1, 1, 1, 2, 1, 1, 1]])
  ```

  ```python
  >>> a = [1, 2, 3, 4, 5]
  >>> np.pad(a, (2, 3), 'reflect')
  array([3, 2, 1, 2, 3, 4, 5, 4, 3, 2])
  ```

  ```python
  >>> np.pad(a, (2, 3), 'reflect', reflect_type='odd')
  array([-1,  0,  1,  2,  3,  4,  5,  6,  7,  8])
  ```

  ```python
  >>> np.pad(a, (2, 3), 'symmetric')
  array([2, 1, 1, 2, 3, 4, 5, 5, 4, 3])
  ```

  ```python
  >>> np.pad(a, (2, 3), 'symmetric', reflect_type='odd')
  array([0, 1, 1, 2, 3, 4, 5, 5, 6, 7])
  ```

  ```python
  >>> np.pad(a, (2, 3), 'wrap')
  array([4, 5, 1, 2, 3, 4, 5, 1, 2, 3])
  ```

  ```python
  >>> def pad_with(vector, pad_width, iaxis, kwargs):
  ...     pad_value = kwargs.get('padder', 10)
  ...     vector[:pad_width[0]] = pad_value
  ...     vector[-pad_width[1]:] = pad_value
  >>> a = np.arange(6)
  >>> a = a.reshape((2, 3))
  >>> np.pad(a, 2, pad_with)
  array([[10, 10, 10, 10, 10, 10, 10],
         [10, 10, 10, 10, 10, 10, 10],
         [10, 10,  0,  1,  2, 10, 10],
         [10, 10,  3,  4,  5, 10, 10],
         [10, 10, 10, 10, 10, 10, 10],
         [10, 10, 10, 10, 10, 10, 10]])
  >>> np.pad(a, 2, pad_with, padder=100)
  array([[100, 100, 100, 100, 100, 100, 100],
         [100, 100, 100, 100, 100, 100, 100],
         [100, 100,   0,   1,   2, 100, 100],
         [100, 100,   3,   4,   5, 100, 100],
         [100, 100, 100, 100, 100, 100, 100],
         [100, 100, 100, 100, 100, 100, 100]])
  ```

  ```python
  >>> a = np.arange(1, 7).reshape(2, 3)
  >>> np.pad(a, {1: (1, 2)})
  array([[0, 1, 2, 3, 0, 0],
         [0, 4, 5, 6, 0, 0]])
  >>> np.pad(a, {-1: 2})
  array([[0, 0, 1, 2, 3, 0, 0],
         [0, 0, 4, 5, 6, 0, 0]])
  >>> np.pad(a, {0: (3, 0)})
  array([[0, 0, 0],
         [0, 0, 0],
         [0, 0, 0],
         [1, 2, 3],
         [4, 5, 6]])
  >>> np.pad(a, {0: (3, 0), 1: 2})
  array([[0, 0, 0, 0, 0, 0, 0],
         [0, 0, 0, 0, 0, 0, 0],
         [0, 0, 0, 0, 0, 0, 0],
         [0, 0, 1, 2, 3, 0, 0],
         [0, 0, 4, 5, 6, 0, 0]])
  ```
