<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.Series.rename.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.Series.rename

**Series.rename(*index=None*, *, *axis=None*, *copy=<no_default>*, *inplace=<no_default>*, *level=None*, *errors='ignore'*)**
  Series의 인덱스 레이블 또는 이름을 변경합니다.

  함수 / dict의 값은 고유해야 합니다(1대1). dict / Series에 없는 레이블은 그대로 둡니다. 추가로 나열된 레이블이 있어도 오류가 발생하지 않습니다.

  또는 스칼라 값으로 `Series.name`을 변경합니다.

  자세한 내용은 [사용자 안내서](../../user_guide/basics.md#basics-rename)를 참고하세요.

  **매개변수:**
    **index : scalar, hashable sequence, dict-like or function optional**
      함수나 딕셔너리형 객체는 인덱스에 적용할 변환입니다. 스칼라나 해시 가능한 시퀀스 유사 객체는 `Series.name` 어트리뷰트를 변경합니다.

    **axis : {0 or ‘index’}**
      사용되지 않습니다. DataFrame과의 호환성을 위해 필요한 매개변수입니다.

    **copy : bool, default False**
      이 키워드는 이제 무시됩니다. 값을 바꾸어도 메서드에 아무런 영향이 없습니다.

      버전 3.0.0부터 폐지됨: 이 키워드는 무시되며 pandas 4.0에서 제거될 예정입니다. pandas 3.0부터 이 메서드는 필요할 때까지 복사를 미루는 지연 복사 메커니즘(Copy-on-Write)을 사용해 항상 새 객체를 반환합니다. 자세한 내용은 [Copy-on-Write 사용자 안내서](https://pandas.pydata.org/docs/dev/user_guide/migration.html)를 참고하세요.

    **inplace : bool, default False**
      새 Series를 반환할지 여부입니다. True이면 copy의 값은 무시됩니다.

      버전 3.1.0부터 폐지됨: 이 키워드는 사용 중단되었으며 pandas 4.0에서 제거될 예정입니다. 자세한 내용은 [PDEP-8에 대한 새 소식 참고 사항](https://pandas.pydata.org/docs/dev/whatsnew/v3.1.0.html#deprecation-inplace)을 참고하세요.

    **level : int or level name, default None**
      MultiIndex인 경우 지정한 레벨의 레이블만 이름을 바꿉니다.

    **errors : {‘ignore’, ‘raise’}, default ‘ignore’**
      ‘raise’이면 dict-like mapper 또는 index에 변환하는 인덱스에 없는 레이블이 있을 때 KeyError를 발생시킵니다. ‘ignore’이면 존재하는 키의 이름은 바꾸고 추가 키는 무시합니다.

  **반환값:**
    **Series**
      인덱스 레이블이나 이름이 변경된 얕은 사본입니다. `inplace=True`이고 index가 dict나 콜러블이 아니면 같은 객체이고, 그 밖의 경우에는 None입니다.

  더 보기

  **[`DataFrame.rename`](pandas.DataFrame.rename.md#pandas.DataFrame.rename "pandas.DataFrame.rename")**
    대응하는 DataFrame 메서드입니다.

  **[`Series.rename_axis`](https://pandas.pydata.org/docs/reference/api/pandas.Series.rename_axis.html)**
    축의 이름을 설정합니다.

  예제

  ```python
  >>> s = pd.Series([1, 2, 3])
  >>> s
  0    1
  1    2
  2    3
  dtype: int64
  >>> s.rename("my_name")  # scalar, changes Series.name
  0    1
  1    2
  2    3
  Name: my_name, dtype: int64
  >>> s.rename(lambda x: x**2)  # function, changes labels
  0    1
  1    2
  4    3
  dtype: int64
  >>> s.rename({1: 3, 2: 5})  # mapping, changes labels
  0    1
  3    2
  5    3
  dtype: int64
  ```
