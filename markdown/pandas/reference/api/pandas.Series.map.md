<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.Series.map.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.Series.map

**Series.map(*func=None*, *na_action=None*, *engine=None*, *kwargs*)**
  입력 매핑 또는 함수에 따라 Series의 값을 매핑합니다.

  Series의 각 값을 다른 값으로 치환하는 데 사용합니다. 다른 값은 함수, `dict` 또는 [`Series`](pandas.Series.md#pandas.Series "pandas.Series")에서 얻을 수 있습니다.

  **매개변수:**
    **func : 함수, collections.abc.Mapping 서브클래스 또는 Series**
      대응 관계를 나타내는 함수 또는 매핑입니다.

    **na_action : {None, ‘ignore’}, default None**
      ‘ignore’이면 NaN 값을 매핑 대응 관계에 전달하지 않고 그대로 전파합니다.

    **engine : 데코레이터, optional**
      함수를 실행하는 데 사용할 실행 엔진을 선택합니다. 함수에만 사용합니다. 매핑이나 `Series`로 `map`을 호출하면 예외가 발생합니다. `engine`을 지정하지 않으면 일반 Python 인터프리터가 함수를 실행합니다.

      선택지에는 Numba, Bodo, Blosc2 같은 JIT 컴파일러가 있으며, 경우에 따라 실행 속도를 높일 수 있습니다. 실행기를 사용하려면 `numba.jit`, `numba.njit`, `bodo.jit`, `blosc2.jit` 데코레이터를 지정하면 됩니다. `numba.jit(nogil=True)`처럼 매개변수가 있는 데코레이터를 지정할 수도 있습니다.

      모든 함수를 모든 실행 엔진으로 실행할 수 있는 것은 아닙니다. 일반적으로 JIT 컴파일러는 함수의 타입 안정성을 요구합니다(실행 중에 변수의 데이터 타입이 바뀌면 안 됩니다). 또한 모든 pandas 및 NumPy API가 지원되는 것도 아닙니다. 제한 사항은 엔진 문서를 확인하세요.

      버전 3.0.0에 추가.

    **kwargs**
      `func`에 키워드 인수로 전달할 추가 키워드 인수입니다.

      버전 3.0.0에 추가.

  **반환값:**
    **Series**
      호출한 객체와 인덱스가 같습니다.

  더 보기

  **[`Series.apply`](pandas.Series.apply.md#pandas.Series.apply "pandas.Series.apply")**
    Series에 더 복잡한 함수를 적용할 때 사용합니다.

  **[`Series.replace`](pandas.Series.replace.md#pandas.Series.replace "pandas.Series.replace")**
    to_replace에 주어진 값을 value로 바꿉니다.

  **[`DataFrame.apply`](pandas.DataFrame.apply.md#pandas.DataFrame.apply "pandas.DataFrame.apply")**
    행/열 단위로 함수를 적용합니다.

  **[`DataFrame.map`](pandas.DataFrame.map.md#pandas.DataFrame.map "pandas.DataFrame.map")**
    DataFrame 전체에 함수를 요소별로 적용합니다.

  비고

  `func`가 딕셔너리이면 Series의 값 중 딕셔너리에 (키로) 없는 값은 `NaN`으로 변환됩니다. 그러나 딕셔너리가 `__missing__`을 정의하는(즉, 기본값을 위한 메서드를 제공하는) `dict` 서브클래스이면 `NaN` 대신 이 기본값을 사용합니다.

  예제

  ```python
  >>> s = pd.Series(["cat", "dog", np.nan, "rabbit"])
  >>> s
  0      cat
  1      dog
  2      NaN
  3   rabbit
  dtype: str
  ```

  `map`은 `dict`나 `Series`를 받습니다. `dict`에서 찾을 수 없는 값은 dict에 기본값이 있는 경우(예: `defaultdict`)를 제외하고 `NaN`으로 변환됩니다.

  ```python
  >>> s.map({"cat": "kitten", "dog": "puppy"})
  0   kitten
  1    puppy
  2      NaN
  3      NaN
  dtype: str
  ```

  함수도 받습니다.

  ```python
  >>> s.map("I am a {}".format)
  0       I am a cat
  1       I am a dog
  2       I am a nan
  3    I am a rabbit
  dtype: str
  ```

  결측값에 함수를 적용하지 않고 `NaN`으로 유지하려면 `na_action='ignore'`를 사용할 수 있습니다.

  ```python
  >>> s.map("I am a {}".format, na_action="ignore")
  0     I am a cat
  1     I am a dog
  2            NaN
  3  I am a rabbit
  dtype: str
  ```

  범주형 데이터에서는 함수가 범주에만 적용됩니다.

  ```python
  >>> s = pd.Series(list("cabaa"))
  >>> s.map(print)
  c
  a
  b
  a
  a
  0    None
  1    None
  2    None
  3    None
  4    None
  dtype: object
  ```

  ```python
  >>> s_cat = s.astype("category")
  >>> s_cat.map(print)  # function called once per unique category
  a
  b
  c
  0    None
  1    None
  2    None
  3    None
  4    None
  dtype: object
  ```
