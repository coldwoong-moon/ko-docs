<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.rename.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.DataFrame.rename

**DataFrame.rename(*mapper=None*, *, *index=None*, *columns=None*, *axis=None*, *copy=<no_default>*, *inplace=<no_default>*, *level=None*, *errors='ignore'*)**
  열이나 인덱스 레이블의 이름을 바꿉니다.

  함수 / dict의 값은 고유해야 합니다(1대1). dict / Series에 없는 레이블은 그대로 둡니다. 추가로 나열된 레이블이 있어도 오류가 발생하지 않습니다.

  자세한 내용은 [사용자 안내서](../../user_guide/basics.md#basics-rename)를 참고하세요.

  **매개변수:**
    **mapper : dict-like or function**
      해당 축의 값에 적용할 dict 유사 변환 또는 함수 변환입니다. `mapper`와 함께 `axis`를 사용해 `mapper`의 대상 축을 지정하거나, `index`와 `columns`를 사용하세요.

    **index : dict-like or function**
      axis를 지정하는 대신 사용할 수 있습니다(`mapper, axis=0`은 `index=mapper`와 동등합니다).

    **columns : dict-like or function**
      axis를 지정하는 대신 사용할 수 있습니다(`mapper, axis=1`은 `columns=mapper`와 동등합니다).

    **axis : {0 or ‘index’, 1 or ‘columns’}, default 0**
      `mapper`의 대상 축입니다. 축 이름(‘index’, ‘columns’) 또는 숫자(0, 1)일 수 있습니다. 기본값은 ‘index’입니다.

    **copy : bool, default False**
      이 키워드는 이제 무시됩니다. 값을 바꾸어도 메서드에 아무런 영향이 없습니다.

      버전 3.0.0부터 폐지됨: 이 키워드는 무시되며 pandas 4.0에서 제거될 예정입니다. pandas 3.0부터 이 메서드는 필요할 때까지 복사를 미루는 지연 복사 메커니즘(Copy-on-Write)을 사용해 항상 새 객체를 반환합니다. 자세한 내용은 [Copy-on-Write 사용자 안내서](https://pandas.pydata.org/docs/dev/user_guide/migration.html)를 참고하세요.

    **inplace : bool, default False**
      새 DataFrame을 만드는 대신 기존 DataFrame을 수정할지 지정합니다. True이면 copy의 값은 무시됩니다.

      버전 3.1.0부터 폐지됨: 이 키워드는 사용 중단되었으며 pandas 4.0에서 제거될 예정입니다. 자세한 내용은 [PDEP-8에 대한 새 소식 참고 사항](https://pandas.pydata.org/docs/dev/whatsnew/v3.1.0.html#deprecation-inplace)을 참고하세요.

    **level : int or level name, default None**
      MultiIndex인 경우 지정한 레벨의 레이블만 이름을 바꿉니다.

    **errors : {‘ignore’, ‘raise’}, default ‘ignore’**
      ‘raise’이면 dict 유사 mapper, index 또는 columns에 변환 대상 Index에 없는 레이블이 있을 때 KeyError를 발생시킵니다. ‘ignore’이면 존재하는 키의 이름을 바꾸고 남는 키는 무시합니다.

  **반환값:**
    **DataFrame or None**
      축 레이블의 이름이 바뀐 DataFrame입니다. `inplace=True`이면 None입니다.

  **예외:**
    **KeyError**
      선택한 축에서 레이블을 하나라도 찾을 수 없고 “errors=’raise‘“인 경우.

  더 보기

  **[`DataFrame.rename_axis`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.rename_axis.html)**
    축의 이름을 설정합니다.

  예제

  `DataFrame.rename`은 두 가지 호출 규약을 지원합니다.

  - `(index=index_mapper, columns=columns_mapper, ...)`
  - `(mapper, axis={'index', 'columns'}, ...)`

  의도를 분명히 하도록 키워드 인수를 사용하기를 *강력히* 권장합니다.

  매핑을 사용해 열 이름을 바꿉니다.

  ```python
  >>> df = pd.DataFrame({"A": [1, 2, 3], "B": [4, 5, 6]})
  >>> df.rename(columns={"A": "a", "B": "c"})
     a  c
  0  1  4
  1  2  5
  2  3  6
  ```

  매핑을 사용해 인덱스 이름을 바꿉니다.

  ```python
  >>> df.rename(index={0: "x", 1: "y", 2: "z"})
     A  B
  x  1  4
  y  2  5
  z  3  6
  ```

  인덱스 레이블을 다른 타입으로 변환합니다.

  ```python
  >>> df.index
  RangeIndex(start=0, stop=3, step=1)
  >>> df.rename(index=str).index
  Index(['0', '1', '2'], dtype='str')
  ```

  ```python
  >>> df.rename(columns={"A": "a", "B": "b", "C": "c"}, errors="raise")
  Traceback (most recent call last):
  KeyError: ['C'] not found in axis
  ```

  축 스타일 매개변수를 사용합니다.

  ```python
  >>> df.rename(str.lower, axis="columns")
     a  b
  0  1  4
  1  2  5
  2  3  6
  ```

  ```python
  >>> df.rename({1: 2, 2: 4}, axis="index")
     A  B
  0  1  4
  2  2  5
  4  3  6
  ```
