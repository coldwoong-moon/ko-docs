<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.to_numpy.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.DataFrame.to_numpy

**DataFrame.to_numpy(*dtype=None*, *copy=False*, *na_value=<no_default>*)**
  DataFrame을 NumPy 배열로 변환합니다.

  기본적으로 반환되는 배열의 dtype은 DataFrame에 있는 모든 타입의 공통 NumPy dtype입니다. 예를 들어 dtype이 `float16`과 `float32`이면 결과 dtype은 `float32`입니다. 이 과정에서 데이터를 복사하고 값을 강제 변환해야 할 수 있으며, 비용이 클 수 있습니다.

  **매개변수:**
    **dtype : str or numpy.dtype, optional**
      [`numpy.asarray()`](https://numpy.org/doc/stable/reference/generated/numpy.asarray.html)에 전달할 dtype입니다.

    **copy : bool, default False**
      반환 값이 다른 배열의 뷰가 아님을 보장할지 여부입니다. `copy=False`가 `to_numpy()`에서 복사가 일어나지 않음을 *보장*하지는 않는다는 점에 유의하세요. 반대로 `copy=True`는 꼭 필요하지 않더라도 사본을 만들도록 보장합니다.

    **na_value : Any, optional**
      결측값에 사용할 값입니다. 기본값은 dtype과 DataFrame 열의 dtype에 따라 다릅니다.

  **반환값:**
    **numpy.ndarray**
      DataFrame의 값을 나타내는 NumPy 배열입니다.

  더 보기

  **[`Series.to_numpy`](pandas.Series.to_numpy.md#pandas.Series.to_numpy "pandas.Series.to_numpy")**
    Series의 비슷한 메서드입니다.

  예제

  ```python
  >>> pd.DataFrame({"A": [1, 2], "B": [3, 4]}).to_numpy()
  array([[1, 3],
         [2, 4]])
  ```

  이질적인 데이터에서는 가장 낮은 공통 타입을 사용해야 합니다.

  ```python
  >>> df = pd.DataFrame({"A": [1, 2], "B": [3.0, 4.5]})
  >>> df.to_numpy()
  array([[1. , 3. ],
         [2. , 4.5]])
  ```

  숫자 타입과 숫자가 아닌 타입이 섞여 있으면 출력 배열은 object dtype이 됩니다.

  ```python
  >>> df["C"] = pd.date_range("2000", periods=2)
  >>> df.to_numpy()
  array([[1, 3.0, Timestamp('2000-01-01 00:00:00')],
         [2, 4.5, Timestamp('2000-01-02 00:00:00')]], dtype=object)
  ```
