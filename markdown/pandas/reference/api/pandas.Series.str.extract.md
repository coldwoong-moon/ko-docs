<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.Series.str.extract.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.Series.str.extract

**Series.str.extract(*pat*, *flags=0*, *expand=True*)**
  정규식 pat의 캡처 그룹을 DataFrame의 열로 추출합니다.

  Series의 각 대상 문자열에 대해 정규 표현식 pat의 첫 번째 일치에서 그룹을 추출합니다.

  **매개변수:**
    **pat : str**
      캡처 그룹이 있는 정규 표현식 패턴입니다.

    **flags : int, default 0 (no flags)**
      대소문자, 공백 등에 대한 정규 표현식 일치 방식을 변경하는 `re` 모듈의 플래그입니다(예: `re.IGNORECASE`). 자세한 내용은 [`re`](../../../python/library/re.md#module-re "(in Python v3.15)")를 참고하세요.

    **expand : bool, default True**
      True이면 캡처 그룹마다 열이 하나씩 있는 DataFrame을 반환합니다. False이면 캡처 그룹이 하나일 때 Series/Index를, 여러 개일 때 DataFrame을 반환합니다.

  **반환값:**
    **DataFrame or Series or Index**
      대상 문자열마다 행이 하나씩, 그룹마다 열이 하나씩 있는 DataFrame입니다. 정규 표현식 pat에 캡처 그룹 이름이 있으면 열 이름으로 사용하고, 그렇지 않으면 캡처 그룹 번호를 사용합니다. 일치하는 항목이 없더라도 각 결과 열의 dtype은 항상 object입니다. `expand=False`이고 pat에 캡처 그룹이 하나뿐이면 Series(대상이 Series인 경우) 또는 Index(대상이 Index인 경우)를 반환합니다.

  더 보기

  **[`extractall`](pandas.Series.str.extractall.md#pandas.Series.str.extractall "pandas.Series.str.extractall")**
    첫 번째 일치뿐 아니라 모든 일치를 반환합니다.

  예제

  그룹이 두 개인 패턴은 열이 두 개인 DataFrame을 반환합니다. 일치하지 않는 항목은 NaN입니다.

  ```python
  >>> s = pd.Series(["a1", "b2", "c3"])
  >>> s.str.extract(r"([ab])(\d)")
      0    1
  0    a    1
  1    b    2
  2  NaN  NaN
  ```

  패턴에는 선택적 그룹이 포함될 수 있습니다.

  ```python
  >>> s.str.extract(r"([ab])?(\d)")
      0  1
  0    a  1
  1    b  2
  2  NaN  3
  ```

  이름 있는 그룹은 결과의 열 이름이 됩니다.

  ```python
  >>> s.str.extract(r"(?P<letter>[ab])(?P<digit>\d)")
  letter digit
  0      a     1
  1      b     2
  2    NaN   NaN
  ```

  그룹이 하나인 패턴은 expand=True이면 열이 하나인 DataFrame을 반환합니다.

  ```python
  >>> s.str.extract(r"[ab](\d)", expand=True)
       0
  0    1
  1    2
  2  NaN
  ```

  그룹이 하나인 패턴은 expand=False이면 Series를 반환합니다.

  ```python
  >>> s.str.extract(r"[ab](\d)", expand=False)
  0      1
  1      2
  2    NaN
  dtype: str
  ```
