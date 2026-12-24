<!-- 원문: https://numpy.org/doc/stable/reference/random/generated/numpy.random.Generator.standard_normal.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.random.Generator.standard_normal

**Generator.standard_normal(*size=None*, *dtype=np.float64*, *out=None*)**
  표준 정규 분포(평균=0, 표준편차=1)에서 표본을 추출합니다.

  **매개변수:**
    **size : int or tuple of ints, optional**
      출력 형상입니다. 주어진 형상이 예를 들어 `(m, n, k)`이면 `m * n * k`개의 표본을 추출합니다. 기본값은 None이며, 이 경우 값 하나를 반환합니다.

    **dtype : dtype, 선택 사항**
      원하는 결과의 dtype이며, *float64*와 *float32*만 지원합니다. 바이트 순서는 네이티브여야 합니다. 기본값은 np.float64입니다.

    **out : ndarray, optional**
      결과를 넣을 대체 출력 배열입니다. size가 None이 아니면 제공한 size와 형상이 같아야 하고 출력값의 타입과 일치해야 합니다.

  **반환값:**
    **out : float or ndarray**
      추출한 표본으로 이루어진 형상이 `size`인 부동소수점 배열이며, `size`를 지정하지 않았으면 단일 표본입니다.

  더 보기

  **[`normal`](numpy.random.Generator.normal.md#numpy.random.Generator.normal "numpy.random.Generator.normal")**
    평균과 표준 편차를 설정하는 `loc` 및 `scale` 인수가 추가된 동등한 함수입니다.

  참고 사항

  평균이 `mu`이고 표준 편차가 `sigma`인 정규 분포에서 임의 표본을 얻으려면 다음 중 하나를 사용하십시오:

  ```python
  mu + sigma * rng.standard_normal(size=...)
  rng.normal(mu, sigma, size=...)
  ```

  예제

  ```python
  >>> rng = np.random.default_rng()
  >>> rng.standard_normal()
  2.1923875335537315 # random
  ```

  ```python
  >>> s = rng.standard_normal(8000)
  >>> s
  array([ 0.6888893 ,  0.78096262, -0.89086505, ...,  0.49876311,  # random
         -0.38672696, -0.4685006 ])                                # random
  >>> s.shape
  (8000,)
  >>> s = rng.standard_normal(size=(3, 4, 2))
  >>> s.shape
  (3, 4, 2)
  ```

  평균이 3이고 표준 편차가 2.5인 정규 분포에서 추출한 표본의 2 x 4 배열입니다.

  ```python
  >>> 3 + 2.5 * rng.standard_normal(size=(2, 4))
  array([[-4.49401501,  4.00950034, -1.81814867,  7.29718677],   # random
         [ 0.39924804,  4.68456316,  4.99394529,  4.84057254]])  # random
  ```
