<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.copy.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.DataFrame.copy

**DataFrame.copy(*deep=True*)**
  이 객체의 인덱스와 데이터의 사본을 만듭니다.

  `deep=True`(기본값)이면 호출한 객체의 데이터와 인덱스의 사본을 가진 새 객체를 만듭니다. 사본의 데이터나 인덱스를 수정해도 원래 객체에는 반영되지 않습니다(아래 참고 사항을 참고하세요).

  `deep=False`이면 호출한 객체의 데이터나 인덱스를 복사하지 않고 새 객체를 만듭니다(데이터와 인덱스에 대한 참조만 복사합니다). Copy-on-Write에서는 원본을 변경해도 얕은 사본에 반영되지 *않습니다*(그 반대도 마찬가지입니다). 얕은 사본은 원본이나 얕은 사본이 변경될 때만 데이터를 복사하는 지연 복사 메커니즘을 사용하므로, 데이터 무결성을 유지하면서 메모리 효율성을 보장합니다.

  참고

  3.0 이전의 pandas 버전에서는 Copy-on-Write가 없는 기본 동작이 달랐습니다. 원본에 대한 변경 사항이 얕은 사본에 *반영되었습니다*(그 반대도 마찬가지입니다). 자세한 내용은 [Copy-on-Write 사용자 안내서](../../user_guide/migration.md#copy-on-write)를 참고하세요.

  **매개변수:**
    **deep : bool, default True**
      데이터와 인덱스의 사본을 포함하는 깊은 사본을 만듭니다. `deep=False`이면 인덱스와 데이터를 모두 복사하지 않습니다.

  **반환값:**
    **Series 또는 DataFrame**
      객체 타입은 호출한 객체와 같습니다.

  더 보기

  **[`copy.copy`](../../../python/library/copy.md#copy.copy "(in Python v3.15)")**
    객체의 얕은 사본을 반환합니다.

  **[`copy.deepcopy`](../../../python/library/copy.md#copy.deepcopy "(in Python v3.15)")**
    객체의 깊은 사본을 반환합니다.

  비고

  `deep=True`이면 데이터는 복사되지만 실제 Python 객체는 재귀적으로 복사되지 않고 객체에 대한 참조만 복사됩니다. 이는 객체 데이터를 재귀적으로 복사하는 표준 라이브러리의 [`copy.deepcopy()`](../../../python/library/copy.md#copy.deepcopy "(in Python v3.15)")와 대조됩니다(아래 예제를 참고하세요).

  `deep=True`이면 `Index` 객체는 복사되지만, 성능상의 이유로 내부 NumPy 배열은 복사되지 않습니다. `Index`는 불변이므로 내부 데이터를 안전하게 공유할 수 있으며 사본이 필요하지 않습니다.

  pandas는 스레드 안전하지 않으므로, 스레딩 환경에서 복사할 때는 [주의 사항](../../user_guide/gotchas.md#gotchas-thread-safety)을 참고하세요.

  Copy-on-Write는 얕은 사본이 실수로 수정되지 않도록 보호합니다. 즉, 복사된 데이터를 변경하면 쓰는 시점에 데이터의 새 사본이 만들어집니다(그 반대도 마찬가지입니다). 원본 변수나 복사한 변수 중 하나를 변경해도 상대 쪽에는 반영되지 않습니다. 자세한 내용은 [Copy_on_Write](../../user_guide/migration.md#copy-on-write)를 참고하세요.

  예제

  ```python
  >>> s = pd.Series([1, 2], index=["a", "b"])
  >>> s
  a    1
  b    2
  dtype: int64
  ```

  ```python
  >>> s_copy = s.copy(deep=True)
  >>> s_copy
  a    1
  b    2
  dtype: int64
  ```

  Copy-on-Write 덕분에 얕은 사본도 데이터 수정으로부터 보호됩니다. 아래에서 shallow가 수정되지 않는 것을 확인하세요.

  ```python
  >>> s = pd.Series([1, 2], index=["a", "b"])
  >>> shallow = s.copy(deep=False)
  >>> s.iloc[1] = 200
  >>> shallow
  a    1
  b    2
  dtype: int64
  ```

  데이터가 object dtype이면 깊은 사본이라도 내부 Python 객체를 복사하지 않습니다. 중첩된 데이터 객체를 갱신하면 깊은 사본에도 반영됩니다.

  ```python
  >>> s = pd.Series([[1, 2], [3, 4]])
  >>> deep = s.copy()
  >>> s[0][0] = 10
  >>> s
  0    [10, 2]
  1     [3, 4]
  dtype: object
  >>> deep
  0    [10, 2]
  1     [3, 4]
  dtype: object
  ```
