<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.factorize.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.factorize

**pandas.factorize(*values*, *sort=False*, *use_na_sentinel=True*, *size_hint=None*)**
  객체를 열거형 또는 범주형 변수로 인코딩합니다.

  이 메서드는 서로 다른 값을 식별하는 것만이 중요할 때 배열의 숫자 표현을 얻는 데 유용합니다. factorize는 최상위 함수 [`pandas.factorize()`](#pandas.factorize "pandas.factorize")로도, 메서드 [`Series.factorize()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.factorize.html#pandas.Series.factorize "(pandasref에서)")와 [`Index.factorize()`](https://pandas.pydata.org/docs/reference/api/pandas.Index.factorize.html#pandas.Index.factorize "(pandasref에서)")로도 사용할 수 있습니다.

  **매개변수:**
    **values : sequence**
      1차원 시퀀스입니다. pandas 객체가 아닌 시퀀스는 factorize하기 전에 ndarray로 변환됩니다.

    **sort : bool, default False**
      관계를 유지하면서 uniques를 정렬하고 codes를 재배열합니다.

    **use_na_sentinel : bool, default True**
      True이면 NaN 값에 센티널 -1을 사용합니다. False이면 NaN 값을 음이 아닌 정수로 인코딩하며, 값의 고유값에서 NaN을 제거하지 않습니다.

    **size_hint : int, optional**
      해시 테이블의 크기를 정하는 데 쓰는 힌트입니다.

  **반환값:**
    **codes : ndarray**
      uniques에 대한 인덱서인 정수 ndarray입니다. `uniques.take(codes)`는 values와 같은 값을 갖습니다.

    **uniques : ndarray, Index, or Categorical**
      고유한 유효값입니다. values가 Categorical이면 uniques는 Categorical입니다. values가 다른 pandas 객체이면 Index를 반환합니다. 그 밖의 경우에는 1차원 ndarray를 반환합니다.

      참고

      values에 결측값이 있더라도 uniques에는 그에 대한 항목이 포함되지 *않습니다*.

  더 보기

  **[`cut`](pandas.cut.md#pandas.cut "pandas.cut")**
    연속값 배열을 이산화합니다.

  **[`unique`](pandas.unique.md#pandas.unique "pandas.unique")**
    배열에서 고유한 값을 찾습니다.

  비고

  더 많은 예제는 [사용자 안내서](../../user_guide/reshaping.md#reshaping-factorize)를 참고하세요.

  object dtype 배열을 다룰 때는 Python에서 `True == 1`이고 `False == 0`이므로 불리언 값과 정수 값이 구별되지 않을 수 있습니다.

  ```python
  >>> codes, uniques = pd.factorize(np.array([True, 1, False, 0], dtype=object))
  >>> codes
  array([0, 0, 1, 1])
  >>> uniques
  array([True, False], dtype=object)
  ```

  예제

  이 예제들은 모두 `pd.factorize(values)`처럼 최상위 메서드로 factorize를 사용합니다. [`Series.factorize()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.factorize.html#pandas.Series.factorize "(pandasref에서)") 같은 메서드의 결과도 동일합니다.

  ```python
  >>> codes, uniques = pd.factorize(np.array(["b", "b", "a", "c", "b"], dtype="O"))
  >>> codes
  array([0, 0, 1, 2, 0])
  >>> uniques
  array(['b', 'a', 'c'], dtype=object)
  ```

  `sort=True`이면 uniques가 정렬되고, 관계가 유지되도록 codes가 재배열됩니다.

  ```python
  >>> codes, uniques = pd.factorize(
  ...     np.array(["b", "b", "a", "c", "b"], dtype="O"), sort=True
  ... )
  >>> codes
  array([1, 1, 0, 2, 1])
  >>> uniques
  array(['a', 'b', 'c'], dtype=object)
  ```

  `use_na_sentinel=True`(기본값)이면 결측값은 codes에서 센티널 값 `-1`로 표시되며, uniques에는 결측값이 포함되지 않습니다.

  ```python
  >>> codes, uniques = pd.factorize(np.array(["b", None, "a", "c", "b"], dtype="O"))
  >>> codes
  array([ 0, -1,  1,  2,  0])
  >>> uniques
  array(['b', 'a', 'c'], dtype=object)
  ```

  지금까지는 리스트(내부적으로 NumPy 배열로 변환됨)만 factorize했습니다. pandas 객체를 factorize하면 uniques의 타입이 달라집니다. Categorical의 경우 Categorical을 반환합니다.

  ```python
  >>> cat = pd.Categorical(["a", "a", "c"], categories=["a", "b", "c"])
  >>> codes, uniques = pd.factorize(cat)
  >>> codes
  array([0, 0, 1])
  >>> uniques
  ['a', 'c']
  Categories (3, str): ['a', 'b', 'c']
  ```

  `'b'`는 `cat.values`에 없지만 `uniques.categories`에는 있다는 점에 주목하세요.

  그 밖의 모든 pandas 객체의 경우 적절한 타입의 Index를 반환합니다.

  ```python
  >>> cat = pd.Series(["a", "a", "c"])
  >>> codes, uniques = pd.factorize(cat)
  >>> codes
  array([0, 0, 1])
  >>> uniques
  Index(['a', 'c'], dtype='str')
  ```

  값에 NaN이 있고 값의 고유값에 NaN을 포함하고 싶다면 `use_na_sentinel=False`로 설정하면 됩니다.

  ```python
  >>> values = np.array([1, 2, 1, np.nan])
  >>> codes, uniques = pd.factorize(values)  # default: use_na_sentinel=True
  >>> codes
  array([ 0,  1,  0, -1])
  >>> uniques
  array([1., 2.])
  ```

  ```python
  >>> codes, uniques = pd.factorize(values, use_na_sentinel=False)
  >>> codes
  array([0, 1, 0, 2])
  >>> uniques
  array([ 1.,  2., nan])
  ```
