<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.Series.to_numpy.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.Series.to_numpy

**Series.to_numpy(*dtype=None*, *copy=False*, *na_value=<no_default>*, *kwargs*)**
  이 Series 또는 Index의 값을 나타내는 NumPy ndarray입니다.

  이 메서드는 내부 데이터를 NumPy 배열로 변환하며, 원하는 dtype과 결측값 처리 방식을 선택적으로 지정할 수 있습니다. 확장 타입에서는 데이터를 복사하고 NumPy 타입으로 강제 변환해야 할 수 있습니다.

  **매개변수:**
    **dtype : str or numpy.dtype, optional**
      [`numpy.asarray()`](https://numpy.org/doc/stable/reference/generated/numpy.asarray.html)에 전달할 dtype입니다.

    **copy : bool, default False**
      반환 값이 다른 배열의 뷰가 아님을 보장할지 여부입니다. `copy=False`가 `to_numpy()`에서 복사가 일어나지 않음을 *보장*하지는 않는다는 점에 유의하세요. 반대로 `copy=True`는 꼭 필요하지 않더라도 사본을 만들도록 보장합니다.

    **na_value : Any, optional**
      결측값에 사용할 값입니다. 기본값은 dtype과 배열의 타입에 따라 달라집니다.

    **kwargs**
      내부 배열의 `to_numpy` 메서드에 전달되는 추가 키워드입니다(확장 배열의 경우).

  **반환값:**
    **numpy.ndarray**
      이 Series 또는 Index의 값을 담은 NumPy ndarray입니다. 배열의 dtype은 다를 수 있습니다. 참고 사항을 참고하세요.

  더 보기

  **[`Series.array`](https://pandas.pydata.org/docs/reference/api/pandas.Series.array.html)**
    내부에 저장된 실제 데이터를 가져옵니다.

  **[`Index.array`](https://pandas.pydata.org/docs/reference/api/pandas.Index.array.html)**
    내부에 저장된 실제 데이터를 가져옵니다.

  **[`DataFrame.to_numpy`](pandas.DataFrame.to_numpy.md#pandas.DataFrame.to_numpy "pandas.DataFrame.to_numpy")**
    DataFrame의 비슷한 메서드입니다.

  비고

  반환되는 배열은 동등성 측면에서 같습니다(self에서 같은 값은 반환된 배열에서도 같으며, 같지 않은 값도 마찬가지입니다). self가 ExtensionArray를 담고 있으면 dtype이 다를 수 있습니다. 예를 들어 category dtype인 Series에서 `to_numpy()`는 NumPy 배열을 반환하며 범주형 dtype은 사라집니다.

  NumPy dtype에서는 (`copy=False`라고 가정하면) 이 Series 또는 Index에 저장된 실제 데이터에 대한 참조입니다. 결과를 제자리에서 수정하면 Series 또는 Index에 저장된 데이터가 수정됩니다(그렇게 하기를 권장하지는 않습니다).

  확장 타입에서 `to_numpy()`는 데이터를 복사하고 결과를 NumPy 타입(object일 수도 있음)으로 강제 변환해야 할 *수도 있으며*, 이는 비용이 클 수 있습니다. 내부 데이터에 대한 복사 없는 참조가 필요하면 대신 [`Series.array`](https://pandas.pydata.org/docs/reference/api/pandas.Series.array.html)를 사용해야 합니다.

  이 표는 pandas의 여러 dtype과 각 dtype에 대한 `to_numpy()`의 기본 반환 타입을 보여 줍니다.

  | dtype | array type |
  | --- | --- |
  | category[T] | ndarray[T] (입력과 같은 dtype) |
  | period | ndarray[object] (Periods) |
  | interval | ndarray[object] (Intervals) |
  | IntegerNA | ndarray[object] |
  | datetime64[ns] | datetime64[ns] |
  | datetime64[ns, tz] | ndarray[object] (Timestamps) |

  시간대 정보가 있는 datetime 데이터에서 `dtype`을 지정하지 않고 `to_numpy()`를 호출하면 [`Timestamp`](pandas.Timestamp.md#pandas.Timestamp "pandas.Timestamp") 객체로 이루어진 object dtype 배열이 만들어집니다. 이는 네이티브 `datetime64` 배열보다 훨씬 느리고 메모리를 더 많이 사용합니다. 이를 피하려면 `dtype`을 명시적으로 전달하세요.

  - `dtype="datetime64[ns]"`는 UTC로 변환하고 시간대를 제거해 네이티브 `datetime64[ns]` 배열을 반환합니다.
  - `dtype=object`는 요소별 시간대 정보를 보존해야 할 때 Timestamp 객체를 명시적으로 요청합니다.

  예제

  ```python
  >>> ser = pd.Series(pd.Categorical(["a", "b", "a"]))
  >>> ser.to_numpy()
  array(['a', 'b', 'a'], dtype=object)
  ```

  시간대 정보가 있는 datetime 데이터를 표현하는 방식을 제어하려면 dtype을 지정하세요. 각각 올바른 `tz`를 가진 pandas [`Timestamp`](pandas.Timestamp.md#pandas.Timestamp "pandas.Timestamp") 객체의 ndarray를 반환하려면 `dtype=object`를 사용합니다.

  ```python
  >>> ser = pd.Series(pd.date_range("2000", periods=2, tz="CET"))
  >>> ser.to_numpy(dtype=object)
  array([Timestamp('2000-01-01 00:00:00+0100', tz='CET'),
         Timestamp('2000-01-02 00:00:00+0100', tz='CET')],
        dtype=object)
  ```

  또는 네이티브 datetime64 값의 ndarray를 반환하려면 `dtype='datetime64[ns]'`를 사용합니다. 값은 UTC로 변환되고 시간대 정보는 제거됩니다.

  ```python
  >>> ser.to_numpy(dtype="datetime64[ns]")
  ...
  array(['1999-12-31T23:00:00.000000000', '2000-01-01T23:00:00...'],
        dtype='datetime64[ns]')
  ```
