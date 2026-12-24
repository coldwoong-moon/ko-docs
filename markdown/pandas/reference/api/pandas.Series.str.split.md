<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.Series.str.split.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.Series.str.split

**Series.str.split(*pat=None*, *, *n=-1*, *expand=False*, *regex=None*)**
  주어진 구분자를 기준으로 문자열을 분할합니다.

  Series/Index의 문자열을 지정한 구분자 문자열에서 앞에서부터 분할합니다.

  **매개변수:**
    **pat : str 또는 컴파일된 정규식, optional**
      분할 기준으로 사용할 문자열 또는 정규 표현식입니다. 지정하지 않으면 공백으로 분할합니다.

    **n : int, default -1 (all)**
      출력의 분할 횟수를 제한합니다. `None`, 0, -1은 모든 분할을 반환하는 것으로 해석합니다.

    **expand : bool, default False**
      분할된 문자열을 별도의 열로 확장합니다.

      - `True`이면 차원을 확장한 DataFrame/MultiIndex를 반환합니다.
      - `False`이면 문자열 리스트를 담은 Series/Index를 반환합니다.

    **regex : bool, default None**
      전달된 패턴이 정규 표현식인지 결정합니다.

      - `True`이면 전달된 패턴을 정규 표현식으로 간주합니다
      - `False`이면 패턴을 리터럴 문자열로 취급합니다.
      - `None`이고 pat의 길이가 1이면 pat을 리터럴 문자열로 취급합니다.
      - `None`이고 pat의 길이가 1이 아니면 pat을 정규 표현식으로 취급합니다.
      - pat이 컴파일된 정규식이면 False로 설정할 수 없습니다

  **반환값:**
    **Series, Index, DataFrame or MultiIndex**
      `expand=True`가 아니면 타입은 호출한 객체와 같습니다(참고 사항을 참고하세요).

  **예외:**
    **ValueError**
      - regex가 False이고 pat이 컴파일된 정규식인 경우

  더 보기

  **[`Series.str.rsplit`](https://pandas.pydata.org/docs/reference/api/pandas.Series.str.rsplit.html)**
    주어진 구분자를 기준으로 오른쪽부터 문자열을 분할합니다.

  **[`Series.str.join`](pandas.Series.str.join.md#pandas.Series.str.join "pandas.Series.str.join")**
    Series/Index에 요소로 들어 있는 리스트를 전달된 구분자로 이어 붙입니다.

  **[`re.split`](../../../python/library/re.md#re.split "(in Python v3.15)")**
    `regex=True`인 split의 표준 라이브러리 버전입니다.

  **[`str.split`](../../../python/builtins/stdtypes.md#str.split "(in Python v3.15)")**
    `regex=False`인 split의 표준 라이브러리 버전입니다.

  **[`str.rsplit`](../../../python/builtins/stdtypes.md#str.rsplit "(in Python v3.15)")**
    rsplit의 표준 라이브러리 버전입니다.

  비고

  n 키워드의 처리는 찾은 분할 수에 따라 달라집니다.

  - 찾은 분할 수 > n이면 처음 n개만 분할합니다
  - 찾은 분할 수 <= n이면 모두 분할합니다
  - 어떤 행에서 찾은 분할 수가 모든 행에서 찾은 최대 분할 수보다 적으면 `expand=True`일 때 빈자리를 채우기 위해 None을 덧붙입니다

  `expand=True`를 사용하면 Series와 Index에서 호출할 때 각각 DataFrame과 MultiIndex 객체를 반환합니다. 열의 수는 데이터에서 찾은 최대 분할 수에 1을 더한 값이며 `n + 1`보다 작을 수 있습니다. n은 분할 수의 상한이지 보장되는 출력 너비가 아닙니다. 열의 수를 고정하려면 결과를 재인덱싱하세요. 예: `.reindex(range(n + 1), axis=1)`.

  pat이 컴파일된 정규식일 때 regex =False를 사용하면 오류가 발생합니다.

  예제

  ```python
  >>> s = pd.Series(
  ...     [
  ...         "this is a regular sentence",
  ...         "https://docs.python.org/3/tutorial/index.html",
  ...         np.nan,
  ...     ]
  ... )
  >>> s
  0                       this is a regular sentence
  1    https://docs.python.org/3/tutorial/index.html
  2                                              NaN
  dtype: str
  ```

  기본 설정에서는 문자열을 공백으로 분할합니다.

  ```python
  >>> s.str.split()
  0                   [this, is, a, regular, sentence]
  1    [https://docs.python.org/3/tutorial/index.html]
  2                                                NaN
  dtype: object
  ```

  n 매개변수가 없으면 rsplit과 split의 출력은 동일합니다.

  ```python
  >>> s.str.rsplit()
  0                   [this, is, a, regular, sentence]
  1    [https://docs.python.org/3/tutorial/index.html]
  2                                                NaN
  dtype: object
  ```

  n 매개변수를 사용해 구분자에서 분할하는 횟수를 제한할 수 있습니다. split과 rsplit의 출력은 서로 다릅니다.

  ```python
  >>> s.str.split(n=2)
  0                     [this, is, a regular sentence]
  1    [https://docs.python.org/3/tutorial/index.html]
  2                                                NaN
  dtype: object
  ```

  ```python
  >>> s.str.rsplit(n=2)
  0                     [this is a, regular, sentence]
  1    [https://docs.python.org/3/tutorial/index.html]
  2                                                NaN
  dtype: object
  ```

  pat 매개변수를 사용해 다른 문자로 분할할 수 있습니다.

  ```python
  >>> s.str.split(pat="/")
  0                         [this is a regular sentence]
  1    [https:, , docs.python.org, 3, tutorial, index...
  2                                                  NaN
  dtype: object
  ```

  `expand=True`를 사용하면 분할된 요소가 별도의 열로 확장됩니다. NaN이 있으면 분할하는 동안 모든 열에 전파됩니다.

  ```python
  >>> s.str.split(expand=True)
                                                 0    1    2        3         4
  0                                           this   is    a  regular  sentence
  1  https://docs.python.org/3/tutorial/index.html  NaN  NaN      NaN       NaN
  2                                            NaN  NaN  NaN      NaN       NaN
  ```

  url에서 html 문서 이름을 분리하는 것과 같은 조금 더 복잡한 사용 사례에는 매개변수 설정을 조합해 사용할 수 있습니다.

  ```python
  >>> s.str.rsplit("/", n=1, expand=True)
                                      0           1
  0          this is a regular sentence         NaN
  1  https://docs.python.org/3/tutorial  index.html
  2                                 NaN         NaN
  ```

  정규 표현식을 명시적으로 사용할 때는 특수 문자를 이스케이프해야 한다는 점을 기억하세요.

  ```python
  >>> s = pd.Series(["foo and bar plus baz"])
  >>> s.str.split(r"and|plus", expand=True)
      0   1   2
  0 foo bar baz
  ```

  정규 표현식을 사용해 url이나 파일 이름을 처리할 수 있습니다. pat이 문자열이고 `regex=None`(기본값)이면 `len(pat) != 1`인 경우에만 주어진 pat을 정규식으로 컴파일합니다.

  ```python
  >>> s = pd.Series(["foojpgbar.jpg"])
  >>> s.str.split(r".", expand=True)
             0    1
  0  foojpgbar  jpg
  ```

  ```python
  >>> s.str.split(r"\.jpg", expand=True)
             0 1
  0  foojpgbar
  ```

  `regex=True`이면 pat을 정규식으로 해석합니다

  ```python
  >>> s.str.split(r"\.jpg", regex=True, expand=True)
             0 1
  0  foojpgbar
  ```

  컴파일된 정규식을 pat으로 전달할 수 있습니다

  ```python
  >>> import re
  >>> s.str.split(re.compile(r"\.jpg"), expand=True)
             0 1
  0  foojpgbar
  ```

  `regex=False`이면 pat을 문자열 자체로 해석합니다

  ```python
  >>> s.str.split(r"\.jpg", regex=False, expand=True)
                 0
  0  foojpgbar.jpg
  ```
