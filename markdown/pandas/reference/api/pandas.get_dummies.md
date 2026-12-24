<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.get_dummies.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.get_dummies

**pandas.get_dummies(*data*, *prefix=None*, *prefix_sep='_'*, *dummy_na=False*, *columns=None*, *sparse=False*, *drop_first=False*, *dtype=None*)**
  범주형 변수를 더미/지시 변수로 변환합니다.

  각 변수는 서로 다른 값의 개수만큼의 0/1 변수로 변환됩니다. 출력의 각 열은 값의 이름을 따릅니다. 입력이 DataFrame이면 원래 변수의 이름이 값 앞에 붙습니다.

  **매개변수:**
    **data : array-like, Series, or DataFrame**
      더미 지시자를 구할 데이터입니다.

    **prefix : str, list of str, or dict of str, default None**
      DataFrame 열 이름 앞에 붙일 문자열입니다. DataFrame에 get_dummies를 호출할 때는 열의 개수와 길이가 같은 리스트를 전달하세요. 또는 prefix가 열 이름을 접두사에 매핑하는 딕셔너리일 수 있습니다.

    **prefix_sep : str, list of str, or dict of str, default ‘_’**
      DataFrame 열 이름 앞에 접두사를 붙이기로 했다면, 둘 사이에 사용할 구분자입니다. 또는 prefix_sep이 열의 개수와 길이가 같은 리스트이거나 열 이름을 구분자에 매핑하는 딕셔너리일 수 있습니다.

    **dummy_na : bool, default False**
      True이면 NaN 값이 없더라도 NaN 지시자 열을 추가합니다. False이면 NA 값은 모두 0으로 인코딩됩니다.

    **columns : list-like, default None**
      인코딩할 DataFrame의 열 이름입니다. columns가 None이면 dtype이 object, string, category인 모든 열을 변환합니다.

    **sparse : bool, default False**
      더미 인코딩된 열이 `SparseArray`를 기반으로 할지(True) 일반 NumPy 배열을 기반으로 할지(False) 여부입니다.

    **drop_first : bool, default False**
      첫 번째 수준을 제거해 k개의 범주 수준에서 k-1개의 더미를 얻을지 여부입니다.

    **dtype : dtype, default bool**
      새 열의 데이터 타입입니다. 하나의 dtype만 허용됩니다.

  **반환값:**
    **DataFrame**
      더미 코딩된 데이터입니다. data에 더미 코딩된 열 이외의 열이 있으면, 그 열들은 변경 없이 결과의 앞쪽에 붙습니다.

  더 보기

  **[`Series.str.get_dummies`](pandas.Series.str.get_dummies.md#pandas.Series.str.get_dummies "pandas.Series.str.get_dummies")**
    문자열의 Series를 더미 코드로 변환합니다.

  **[`from_dummies()`](https://pandas.pydata.org/docs/reference/api/pandas.from_dummies.html#pandas.from_dummies "(pandasref에서)")**
    더미 코드를 범주형 `DataFrame`으로 변환합니다.

  비고

  더 많은 예제는 [사용자 안내서](../../user_guide/reshaping.md#reshaping-dummies)를 참고하세요.

  예제

  ```python
  >>> s = pd.Series(list("abca"))
  ```

  ```python
  >>> pd.get_dummies(s)
         a      b      c
  0   True  False  False
  1  False   True  False
  2  False  False   True
  3   True  False  False
  ```

  ```python
  >>> s1 = ["a", "b", np.nan]
  ```

  ```python
  >>> pd.get_dummies(s1)
         a      b
  0   True  False
  1  False   True
  2  False  False
  ```

  ```python
  >>> pd.get_dummies(s1, dummy_na=True)
         a      b    NaN
  0   True  False  False
  1  False   True  False
  2  False  False   True
  ```

  ```python
  >>> df = pd.DataFrame({"A": ["a", "b", "a"], "B": ["b", "a", "c"], "C": [1, 2, 3]})
  ```

  ```python
  >>> pd.get_dummies(df, prefix=["col1", "col2"])
     C  col1_a  col1_b  col2_a  col2_b  col2_c
  0  1    True   False   False    True   False
  1  2   False    True    True   False   False
  2  3    True   False   False   False    True
  ```

  ```python
  >>> pd.get_dummies(pd.Series(list("abcaa")))
         a      b      c
  0   True  False  False
  1  False   True  False
  2  False  False   True
  3   True  False  False
  4   True  False  False
  ```

  ```python
  >>> pd.get_dummies(pd.Series(list("abcaa")), drop_first=True)
         b      c
  0  False  False
  1   True  False
  2  False   True
  3  False  False
  4  False  False
  ```

  ```python
  >>> pd.get_dummies(pd.Series(list("abc")), dtype=float)
       a    b    c
  0  1.0  0.0  0.0
  1  0.0  1.0  0.0
  2  0.0  0.0  1.0
  ```
