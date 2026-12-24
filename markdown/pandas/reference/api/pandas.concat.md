<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.concat.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.concat

**pandas.concat(*objs*, *, *axis=0*, *join='outer'*, *ignore_index=False*, *keys=None*, *levels=None*, *names=None*, *verify_integrity=False*, *sort=<no_default>*, *copy=<no_default>*, *union_categories=False*)**
  특정 축을 따라 pandas 객체를 연결합니다.

  다른 축을 따라 선택적으로 집합 논리를 적용할 수 있습니다.

  연결 축에 계층적 인덱싱 레벨을 추가할 수도 있습니다. 전달한 축 번호에서 레이블이 같거나 겹칠 때 유용할 수 있습니다.

  **매개변수:**
    **objs : an iterable or mapping of Series or DataFrame objects**
      매핑을 전달하면 매핑의 키를 keys 인수로 사용합니다. 단, 이 인수를 따로 전달한 경우에는 해당 값들이 선택됩니다(아래 참고). None 객체는 조용히 제거되지만, 모두 None이면 ValueError가 발생합니다.

    **axis : {0/’index’, 1/’columns’}, default 0**
      연결할 축입니다.

    **join : {‘inner’, ‘outer’}, default ‘outer’**
      다른 축의 인덱스를 처리하는 방법입니다.

    **ignore_index : bool, default False**
      True이면 연결 축의 인덱스 값을 사용하지 않습니다. 결과 축의 레이블은 0, …, n - 1이 됩니다. 연결 축에 의미 있는 인덱싱 정보가 없는 객체를 연결할 때 유용합니다. 다른 축의 인덱스 값은 조인에서 여전히 반영된다는 점에 유의하세요.

    **keys : sequence, default None**
      여러 레벨을 전달하면 튜플을 담아야 합니다. 전달한 키를 가장 바깥쪽 레벨로 사용해 계층적 인덱스를 구성합니다.

    **levels : 시퀀스의 리스트, default None**
      MultiIndex를 구성하는 데 사용할 특정 레벨(고유값)입니다. 지정하지 않으면 키에서 추론합니다.

    **names : list, default None**
      결과 계층적 인덱스의 레벨 이름입니다.

    **verify_integrity : bool, default False**
      새로 연결된 축에 중복이 있는지 확인합니다. 실제 데이터 연결에 비해 비용이 매우 클 수 있습니다.

    **sort : bool, default False**
      연결 축이 아닌 축을 정렬합니다. 한 가지 예외는 연결 축이 아닌 축이 DatetimeIndex이고 join=’outer’이며 그 축이 아직 맞춰져 있지 않은 경우입니다. 이 경우 연결 축이 아닌 축은 항상 사전순으로 정렬됩니다.

    **copy : bool, default False**
      이 키워드는 이제 무시됩니다. 값을 바꾸어도 메서드에 아무런 영향이 없습니다.

      버전 3.0.0부터 폐지됨: 이 키워드는 무시되며 pandas 4.0에서 제거될 예정입니다. pandas 3.0부터 이 메서드는 필요할 때까지 복사를 미루는 지연 복사 메커니즘(Copy-on-Write)을 사용해 항상 새 객체를 반환합니다. 자세한 내용은 [Copy-on-Write 사용자 안내서](https://pandas.pydata.org/docs/dev/user_guide/migration.html)를 참고하세요.

    **union_categories : bool, default False**
      True이고 주어진 열의 모든 값이 범주형 dtype이면, 결과 열은 기반 dtype으로 변환되지 않고 범주의 합집합을 갖는 범주형 dtype을 보존합니다. dtype이 서로 다른 범주는 공통 dtype으로 변환됩니다. 모든 입력이 (공통 dtype으로 변환한 뒤에) 같은 범주를 같은 순서로 가지며 순서가 있는 경우에만 결과에 순서가 있고, 그렇지 않으면 결과에는 순서가 없습니다. 범주형 데이터와 범주형이 아닌 데이터를 섞어 연결할 때는 아무런 영향이 없습니다.

      버전 3.1.0에 추가.

  **반환값:**
    **객체, objs의 타입**
      모든 `Series`를 인덱스(axis=0)를 따라 연결하면 `Series`를 반환합니다. `objs`에 `DataFrame`이 하나라도 있으면 `DataFrame`을 반환합니다. 열(axis=1)을 따라 연결하면 `DataFrame`을 반환합니다.

  더 보기

  **[`DataFrame.join`](pandas.DataFrame.join.md#pandas.DataFrame.join "pandas.DataFrame.join")**
    인덱스를 사용해 DataFrame을 조인합니다.

  **[`DataFrame.merge`](pandas.DataFrame.merge.md#pandas.DataFrame.merge "pandas.DataFrame.merge")**
    인덱스 또는 열을 기준으로 DataFrame을 병합합니다.

  비고

  keys, levels, names 인수는 모두 선택 사항입니다.

  이 메서드가 pandas 객체를 결합하는 다른 도구와 어떻게 어울리는지에 대한 설명은 [여기](https://pandas.pydata.org/pandas-docs/stable/user_guide/merging.html)에서 볼 수 있습니다.

  for 루프에서 행을 하나씩 추가해 DataFrame을 만드는 것은 권장하지 않습니다. 행의 리스트를 만든 다음 한 번의 concat으로 DataFrame을 만드세요.

  예제

  두 `Series`를 결합합니다.

  ```python
  >>> s1 = pd.Series(["a", "b"])
  >>> s2 = pd.Series(["c", "d"])
  >>> pd.concat([s1, s2])
  0    a
  1    b
  0    c
  1    d
  dtype: str
  ```

  `ignore_index` 옵션을 `True`로 설정해 기존 인덱스를 지우고 결과에서 재설정합니다.

  ```python
  >>> pd.concat([s1, s2], ignore_index=True)
  0    a
  1    b
  2    c
  3    d
  dtype: str
  ```

  `keys` 옵션으로 데이터의 가장 바깥쪽 레벨에 계층적 인덱스를 추가합니다.

  ```python
  >>> pd.concat([s1, s2], keys=["s1", "s2"])
  s1  0    a
      1    b
  s2  0    c
      1    d
  dtype: str
  ```

  `names` 옵션으로 만든 인덱스 키에 레이블을 붙입니다.

  ```python
  >>> pd.concat([s1, s2], keys=["s1", "s2"], names=["Series name", "Row ID"])
  Series name  Row ID
  s1           0         a
               1         b
  s2           0         c
               1         d
  dtype: str
  ```

  열이 동일한 두 `DataFrame` 객체를 결합합니다.

  ```python
  >>> df1 = pd.DataFrame([["a", 1], ["b", 2]], columns=["letter", "number"])
  >>> df1
    letter  number
  0      a       1
  1      b       2
  >>> df2 = pd.DataFrame([["c", 3], ["d", 4]], columns=["letter", "number"])
  >>> df2
    letter  number
  0      c       3
  1      d       4
  >>> pd.concat([df1, df2])
    letter  number
  0      a       1
  1      b       2
  0      c       3
  1      d       4
  ```

  열이 겹치는 `DataFrame` 객체들을 결합하고 모든 것을 반환합니다. 교집합 밖의 열은 `NaN` 값으로 채워집니다.

  ```python
  >>> df3 = pd.DataFrame(
  ...     [["c", 3, "cat"], ["d", 4, "dog"]], columns=["letter", "number", "animal"]
  ... )
  >>> df3
    letter  number animal
  0      c       3    cat
  1      d       4    dog
  >>> pd.concat([df1, df3], sort=False)
    letter  number animal
  0      a       1    NaN
  1      b       2    NaN
  0      c       3    cat
  1      d       4    dog
  ```

  `join` 키워드 인수에 `inner`를 전달해, 열이 겹치는 `DataFrame` 객체들을 결합하고 공유하는 열만 반환합니다.

  ```python
  >>> pd.concat([df1, df3], join="inner")
    letter  number
  0      a       1
  1      b       2
  0      c       3
  1      d       4
  ```

  `axis=1`을 전달해 `DataFrame` 객체들을 x축을 따라 가로로 결합합니다.

  ```python
  >>> df4 = pd.DataFrame(
  ...     [["bird", "polly"], ["monkey", "george"]], columns=["animal", "name"]
  ... )
  >>> pd.concat([df1, df4], axis=1)
    letter  number  animal    name
  0      a       1    bird   polly
  1      b       2  monkey  george
  ```

  `verify_integrity` 옵션으로 결과에 중복된 인덱스 값이 포함되지 않게 합니다.

  ```python
  >>> df5 = pd.DataFrame([1], index=["a"])
  >>> df5
     0
  a  1
  >>> df6 = pd.DataFrame([2], index=["a"])
  >>> df6
     0
  a  2
  >>> pd.concat([df5, df6], verify_integrity=True)
  Traceback (most recent call last):
      ...
  ValueError: Indexes have overlapping values: ['a']
  ```

  `DataFrame` 객체의 끝에 행 하나를 추가합니다.

  ```python
  >>> df7 = pd.DataFrame({"a": 1, "b": 2}, index=[0])
  >>> df7
      a   b
  0   1   2
  >>> new_row = pd.Series({"a": 3, "b": 4})
  >>> new_row
  a    3
  b    4
  dtype: int64
  >>> pd.concat([df7, new_row.to_frame().T], ignore_index=True)
      a   b
  0   1   2
  1   3   4
  ```
