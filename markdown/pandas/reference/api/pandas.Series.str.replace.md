<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.Series.str.replace.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.Series.str.replace

**Series.str.replace(*pat*, *repl=None*, *n=-1*, *case=None*, *flags=0*, *regex=False*)**
  Series/Index에서 패턴/정규식이 나타나는 곳을 각각 바꿉니다.

  regex 값에 따라 [`str.replace()`](../../../python/builtins/stdtypes.md#str.replace "(in Python v3.15)") 또는 [`re.sub()`](../../../python/library/re.md#re.sub "(in Python v3.15)")와 동등합니다.

  **매개변수:**
    **pat : str, 컴파일된 정규식 또는 dict**
      문자열은 문자 시퀀스 또는 정규 표현식일 수 있습니다. 딕셔너리에는 대체할 문자열과 갱신할 값의 <key : value> 쌍이 들어 있습니다.

    **repl : str or callable**
      대체 문자열 또는 콜러블입니다. 콜러블에는 정규식 일치 객체가 전달되며, 사용할 대체 문자열을 반환해야 합니다. pat이 dict이면 값이 None이어야 합니다. [`re.sub()`](../../../python/library/re.md#re.sub "(in Python v3.15)")를 참고하세요.

    **n : int, default -1 (all)**
      시작부터 수행할 대체 횟수입니다.

    **case : bool, default None**
      대체할 때 대소문자를 구분할지 결정합니다.

      - True이면 대소문자를 구분합니다(pat이 문자열일 때의 기본값)
      - 대소문자를 구분하지 않으려면 False로 설정합니다
      - pat이 컴파일된 정규식이면 설정할 수 없습니다.

    **flags : int, default 0 (no flags)**
      정규식 모듈 플래그입니다. 예: re.IGNORECASE. pat이 컴파일된 정규식이면 설정할 수 없습니다.

    **regex : bool, default False**
      전달된 패턴이 정규 표현식인지 결정합니다.

      - True이면 전달된 패턴을 정규 표현식으로 간주합니다.
      - False이면 패턴을 리터럴 문자열로 취급합니다
      - pat이 컴파일된 정규식이거나 repl이 콜러블이면 False로 설정할 수 없습니다.

  **반환값:**
    **Series or Index of object**
      pat과 일치하는 모든 항목을 repl로 대체한 객체의 사본입니다.

  **예외:**
    **ValueError**
      - regex가 False이고 repl이 콜러블이거나 pat이 컴파일된 정규식인 경우
      - pat이 컴파일된 정규식이고 case 또는 flags가 설정된 경우
      - pat이 딕셔너리이고 repl이 None이 아닌 경우.

  더 보기

  **[`Series.str.replace`](#pandas.Series.str.replace "pandas.Series.str.replace")**
    부분 문자열이 나타나는 곳을 다른 부분 문자열로 대체하는 메서드입니다.

  **[`Series.str.extract`](pandas.Series.str.extract.md#pandas.Series.str.extract "pandas.Series.str.extract")**
    정규 표현식을 사용해 부분 문자열을 추출합니다.

  **[`Series.str.findall`](pandas.Series.str.findall.md#pandas.Series.str.findall "pandas.Series.str.findall")**
    각 문자열에서 패턴 또는 정규식이 나타나는 모든 항목을 찾습니다.

  **[`Series.str.split`](pandas.Series.str.split.md#pandas.Series.str.split "pandas.Series.str.split")**
    지정한 구분자 또는 패턴으로 각 문자열을 분할합니다.

  비고

  pat이 컴파일된 정규식이면 모든 플래그를 컴파일된 정규식에 포함해야 합니다. 컴파일된 정규식과 함께 case, flags 또는 regex=False를 사용하면 오류가 발생합니다.

  예제

  pat이 딕셔너리이면 pat의 모든 키를 대응하는 값으로 대체합니다.

  ```python
  >>> pd.Series(["A", "B", np.nan]).str.replace(pat={"A": "a", "B": "b"})
  0    a
  1    b
  2    NaN
  dtype: str
  ```

  pat이 문자열이고 regex가 True이면 주어진 pat을 정규식으로 컴파일합니다. repl이 문자열이면 `re.sub()`와 마찬가지로 일치하는 정규식 패턴을 대체합니다. Series의 NaN 값은 그대로 둡니다.

  ```python
  >>> pd.Series(["foo", "fuz", np.nan]).str.replace("f.", "ba", regex=True)
  0    bao
  1    baz
  2    NaN
  dtype: str
  ```

  pat이 문자열이고 regex가 False이면 [`str.replace()`](../../../python/builtins/stdtypes.md#str.replace "(in Python v3.15)")와 마찬가지로 모든 pat을 repl로 대체합니다.

  ```python
  >>> pd.Series(["f.o", "fuz", np.nan]).str.replace("f.", "ba", regex=False)
  0    bao
  1    fuz
  2    NaN
  dtype: str
  ```

  repl이 콜러블이면 [`re.sub()`](../../../python/library/re.md#re.sub "(in Python v3.15)")를 사용해 모든 pat에 대해 호출합니다. 콜러블은 위치 인수 하나(정규식 객체)를 받아 문자열을 반환해야 합니다.

  동작 방식을 이해하기 위한 예입니다.

  ```python
  >>> pd.Series(["foo", "fuz", np.nan]).str.replace("f", repr, regex=True)
  0    <re.Match object; span=(0, 1), match='f'>oo
  1    <re.Match object; span=(0, 1), match='f'>uz
  2                                            NaN
  dtype: str
  ```

  소문자 알파벳 단어를 모두 뒤집습니다.

  ```python
  >>> repl = lambda m: m.group(0)[::-1]
  >>> ser = pd.Series(["foo 123", "bar baz", np.nan])
  >>> ser.str.replace(r"[a-z]+", repl, regex=True)
  0    oof 123
  1    rab zab
  2        NaN
  dtype: str
  ```

  정규식 그룹을 사용합니다(두 번째 그룹을 추출하고 대소문자를 바꿉니다).

  ```python
  >>> pat = r"(?P<one>\w+) (?P<two>\w+) (?P<three>\w+)"
  >>> repl = lambda m: m.group("two").swapcase()
  >>> ser = pd.Series(["One Two Three", "Foo Bar Baz"])
  >>> ser.str.replace(pat, repl, regex=True)
  0    tWO
  1    bAR
  dtype: str
  ```

  플래그가 있는 컴파일된 정규식 사용하기

  ```python
  >>> import re
  >>> regex_pat = re.compile(r"FUZ", flags=re.IGNORECASE)
  >>> pd.Series(["foo", "fuz", np.nan]).str.replace(regex_pat, "bar", regex=True)
  0    foo
  1    bar
  2    NaN
  dtype: str
  ```
