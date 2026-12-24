<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.join.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.DataFrame.join

**DataFrame.join(*other*, *on=None*, *how='left'*, *lsuffix=<no_default>*, *rsuffix=<no_default>*, *sort=False*, *validate=None*, *, *suffixes=<no_default>*)**
  다른 DataFrame의 열을 조인합니다.

  인덱스 또는 키 열을 기준으로 other DataFrame과 열을 조인합니다. 리스트를 전달하면 여러 DataFrame 객체를 인덱스 기준으로 한 번에 효율적으로 조인합니다.

  **매개변수:**
    **other : DataFrame, Series 또는 이들을 임의로 조합해 담은 리스트**
      인덱스는 호출하는 객체의 열 중 하나와 비슷해야 합니다. Series를 전달하는 경우 name 어트리뷰트가 설정되어 있어야 하며, 그 값이 조인 결과 DataFrame의 열 이름으로 사용됩니다.

    **on : str, list of str, or array-like, optional**
      other의 인덱스와 조인할, 호출하는 객체의 열 또는 인덱스 레벨 이름입니다. 지정하지 않으면 인덱스끼리 조인합니다. 값을 여러 개 지정하면 other DataFrame에 MultiIndex가 있어야 합니다. 호출하는 DataFrame에 아직 포함되어 있지 않은 배열을 조인 키로 전달할 수도 있습니다. Excel의 VLOOKUP 연산과 비슷합니다.

    **how : {‘left’, ‘right’, ‘outer’, ‘inner’, ‘cross’, ‘left_anti’, ‘right_anti’},**
      default ‘left’ 두 객체의 연산을 처리하는 방법입니다.

      - left: 호출하는 프레임의 인덱스(on을 지정하면 열)를 사용합니다.
      - right: other의 인덱스를 사용합니다.
      - outer: 호출하는 프레임의 인덱스(on을 지정하면 열)와 other의 인덱스의 합집합을 만들고 사전순으로 정렬합니다.
      - inner: 호출하는 프레임의 인덱스(on을 지정하면 열)와 other의 인덱스의 교집합을 만들고, 호출하는 쪽의 순서를 유지합니다.
      - cross: 두 프레임의 데카르트 곱을 만들고, 왼쪽 키의 순서를 보존합니다.
      - left_anti: 호출하는 프레임의 인덱스에서 other의 인덱스를 뺀 차집합을 사용합니다.
      - right_anti: other의 인덱스에서 호출하는 프레임의 인덱스를 뺀 차집합을 사용합니다.

    **lsuffix : str, default ‘’**
      왼쪽 프레임의 겹치는 열에 사용할 접미사입니다.

      버전 3.1.0부터 폐지됨: 대신 `suffixes`를 사용하세요.

    **rsuffix : str, default ‘’**
      오른쪽 프레임의 겹치는 열에 사용할 접미사입니다.

      버전 3.1.0부터 폐지됨: 대신 `suffixes`를 사용하세요.

    **sort : bool, default False**
      결과 DataFrame을 조인 키의 사전순으로 정렬합니다. False이면 조인 키의 순서는 조인 유형(how 키워드)에 따라 달라집니다.

    **validate : str, 선택 사항**
      지정하면 조인이 지정한 유형인지 검사합니다.

      - “one_to_one” 또는 “1:1”: 왼쪽과 오른쪽 데이터셋 모두에서 조인 키가 고유한지 검사합니다.
      - “one_to_many” 또는 “1:m”: 왼쪽 데이터셋에서 조인 키가 고유한지 검사합니다.
      - “many_to_one” 또는 “m:1”: 오른쪽 데이터셋에서 조인 키가 고유한지 검사합니다.
      - “many_to_many” 또는 “m:m”: 허용되지만 확인은 수행하지 않습니다.

    **suffixes : tuple of (str, str), default (“”, “”)**
      길이가 2인 시퀀스입니다. 각 요소는 선택적으로 호출하는 객체와 `other`의 겹치는 열 이름에 각각 추가할 접미사를 나타내는 문자열입니다. 문자열 대신 `None` 값을 전달하면 호출하는 객체나 `other`의 열 이름을 접미사 없이 그대로 둡니다. 값 중 적어도 하나는 None이 아니어야 합니다.

  **반환값:**
    **DataFrame**
      호출하는 객체와 other의 열을 모두 포함하는 데이터프레임입니다.

  더 보기

  **[`DataFrame.merge`](pandas.DataFrame.merge.md#pandas.DataFrame.merge "pandas.DataFrame.merge")**
    열 대 열 연산에 사용합니다.

  비고

  DataFrame 객체의 리스트를 전달할 때는 on과 suffixes 매개변수를 지원하지 않습니다.

  예제

  ```python
  >>> df = pd.DataFrame(
  ...     {
  ...         "key": ["K0", "K1", "K2", "K3", "K4", "K5"],
  ...         "A": ["A0", "A1", "A2", "A3", "A4", "A5"],
  ...     }
  ... )
  ```

  ```python
  >>> df
    key   A
  0  K0  A0
  1  K1  A1
  2  K2  A2
  3  K3  A3
  4  K4  A4
  5  K5  A5
  ```

  ```python
  >>> other = pd.DataFrame({"key": ["K0", "K1", "K2"], "B": ["B0", "B1", "B2"]})
  ```

  ```python
  >>> other
    key   B
  0  K0  B0
  1  K1  B1
  2  K2  B2
  ```

  인덱스를 사용해 DataFrame을 조인합니다.

  ```python
  >>> df.join(other, suffixes=("_caller", "_other"))
    key_caller   A key_other    B
  0         K0  A0        K0   B0
  1         K1  A1        K1   B1
  2         K2  A2        K2   B2
  3         K3  A3       NaN  NaN
  4         K4  A4       NaN  NaN
  5         K5  A5       NaN  NaN
  ```

  키 열을 사용해 조인하려면 df와 other 모두에서 key를 인덱스로 설정해야 합니다. 조인된 DataFrame은 key를 인덱스로 가집니다.

  ```python
  >>> df.set_index("key").join(other.set_index("key"))
        A    B
  key
  K0   A0   B0
  K1   A1   B1
  K2   A2   B2
  K3   A3  NaN
  K4   A4  NaN
  K5   A5  NaN
  ```

  키 열을 사용해 조인하는 또 다른 방법은 on 매개변수를 사용하는 것입니다. DataFrame.join은 항상 other의 인덱스를 사용하지만 df에서는 어떤 열이든 사용할 수 있습니다. 이 방법은 결과에서 원래 DataFrame의 인덱스를 유지합니다.

  ```python
  >>> df.join(other.set_index("key"), on="key")
    key   A    B
  0  K0  A0   B0
  1  K1  A1   B1
  2  K2  A2   B2
  3  K3  A3  NaN
  4  K4  A4  NaN
  5  K5  A5  NaN
  ```

  고유하지 않은 키 값을 사용하면 값이 어떻게 매칭되는지 볼 수 있습니다.

  ```python
  >>> df = pd.DataFrame(
  ...     {
  ...         "key": ["K0", "K1", "K1", "K3", "K0", "K1"],
  ...         "A": ["A0", "A1", "A2", "A3", "A4", "A5"],
  ...     }
  ... )
  ```

  ```python
  >>> df
    key   A
  0  K0  A0
  1  K1  A1
  2  K1  A2
  3  K3  A3
  4  K0  A4
  5  K1  A5
  ```

  ```python
  >>> df.join(other.set_index("key"), on="key", validate="m:1")
    key   A    B
  0  K0  A0   B0
  1  K1  A1   B1
  2  K1  A2   B1
  3  K3  A3  NaN
  4  K0  A4   B0
  5  K1  A5   B1
  ```
