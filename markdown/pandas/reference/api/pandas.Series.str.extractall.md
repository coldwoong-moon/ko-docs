<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.Series.str.extractall.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.Series.str.extractall

**Series.str.extractall(*pat*, *flags=0*)**
  정규식 pat의 캡처 그룹을 DataFrame의 열로 추출합니다.

  Series의 각 대상 문자열에 대해 정규 표현식 pat의 모든 일치에서 그룹을 추출합니다. Series의 각 대상 문자열에 일치가 정확히 하나씩 있으면 extractall(pat).xs(0, level=’match’)는 extract(pat)과 같습니다.

  **매개변수:**
    **pat : str**
      캡처 그룹이 있는 정규 표현식 패턴입니다.

    **flags : int, default 0 (no flags)**
      `re` 모듈 플래그입니다(예: `re.IGNORECASE`). 대소문자, 공백 등에 대한 정규 표현식 일치 방식을 변경할 수 있습니다. 비트 OR 연산자로 여러 플래그를 결합할 수 있습니다(예: `re.IGNORECASE | re.MULTILINE`).

  **반환값:**
    **DataFrame**
      일치마다 행이 하나씩, 그룹마다 열이 하나씩 있는 `DataFrame`입니다. 행에는 `MultiIndex`가 있으며 앞쪽 레벨은 대상 `Series`에서 가져옵니다. 마지막 레벨의 이름은 ‘match’이고 `Series`의 각 항목에 있는 일치를 인덱싱합니다. 정규 표현식 pat에 캡처 그룹 이름이 있으면 열 이름으로 사용하고, 그렇지 않으면 캡처 그룹 번호를 사용합니다.

  더 보기

  **[`extract`](pandas.Series.str.extract.md#pandas.Series.str.extract "pandas.Series.str.extract")**
    모든 일치가 아니라 첫 번째 일치만 반환합니다.

  예제

  그룹이 하나인 패턴은 열이 하나인 DataFrame을 반환합니다. 일치하는 항목이 없는 인덱스는 결과에 나타나지 않습니다.

  ```python
  >>> s = pd.Series(["a1a2", "b1", "c1"], index=["A", "B", "C"])
  >>> s.str.extractall(r"[ab](\d)")
          0
  match
  A 0      1
    1      2
  B 0      1
  ```

  캡처 그룹 이름은 결과의 열 이름으로 사용됩니다.

  ```python
  >>> s.str.extractall(r"[ab](?P<digit>\d)")
          digit
  match
  A 0         1
    1         2
  B 0         1
  ```

  그룹이 두 개인 패턴은 열이 두 개인 DataFrame을 반환합니다.

  ```python
  >>> s.str.extractall(r"(?P<letter>[ab])(?P<digit>\d)")
          letter digit
  match
  A 0          a     1
    1          a     2
  B 0          b     1
  ```

  일치하지 않는 선택적 그룹은 결과에서 NaN입니다.

  ```python
  >>> s.str.extractall(r"(?P<letter>[ab])?(?P<digit>\d)")
          letter digit
  match
  A 0          a     1
    1          a     2
  B 0          b     1
  C 0        NaN     1
  ```
