<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.MultiIndex.get_level_values.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.MultiIndex.get_level_values

**MultiIndex.get_level_values(*level*)**
  요청한 레벨의 레이블 값 벡터를 반환합니다.

  반환되는 벡터의 길이는 인덱스의 길이와 같습니다. get_level_values 메서드는 MultiIndex에서 특정 레벨의 값을 추출하는 데 꼭 필요한 유틸리티입니다. 이 함수는 다중 레벨 데이터를 다룰 때 특히 유용하며, 전체 MultiIndex 구조의 복잡성을 다루지 않고도 개별 레벨을 분리하고 조작할 수 있게 해 줍니다. 정수와 문자열 기반의 레벨 접근을 모두 매끄럽게 처리하여 데이터와 상호작용하는 방식에 유연성을 제공합니다. 또한 이 메서드는 결측값이 있는 경우에도 결과를 적절한 데이터 타입으로 캐스팅하여 반환되는 Index가 원본 데이터의 무결성을 유지하도록 보장합니다.

  **매개변수:**
    **level : int or str**
      `level`은 MultiIndex에서 레벨의 정수 위치이거나 레벨의 이름입니다.

  **반환값:**
    **Index**
      이 MultiIndex의 한 레벨을 단일 [`Index`](pandas.Index.md#pandas.Index "pandas.Index")(또는 그 서브클래스)로 변환한 값입니다.

  더 보기

  **[`MultiIndex`](pandas.MultiIndex.md#pandas.MultiIndex "pandas.MultiIndex")**
    pandas 객체를 위한 다중 레벨 또는 계층적 인덱스 객체입니다.

  **[`Index`](pandas.Index.md#pandas.Index "pandas.Index")**
    인덱싱과 정렬에 사용되는 불변 시퀀스입니다.

  **[`MultiIndex.remove_unused_levels`](https://pandas.pydata.org/docs/reference/api/pandas.MultiIndex.remove_unused_levels.html)**
    현재 MultiIndex에서 사용되지 않는 레벨을 제거한 새 MultiIndex를 만듭니다.

  비고

  레벨에 결측값이 있으면 결과가 `float`로 캐스팅되고 결측값은 `NaN`으로 지정될 수 있습니다. 이는 레벨이 일반 `Index`로 변환되기 때문입니다.

  예제

  MultiIndex를 만듭니다.

  ```python
  >>> mi = pd.MultiIndex.from_arrays((list("abc"), list("def")))
  >>> mi.names = ["level_1", "level_2"]
  ```

  level을 정수나 이름으로 제공하여 레벨 값을 가져옵니다.

  ```python
  >>> mi.get_level_values(0)
  Index(['a', 'b', 'c'], dtype='str', name='level_1')
  >>> mi.get_level_values("level_2")
  Index(['d', 'e', 'f'], dtype='str', name='level_2')
  ```

  레벨에 결측값이 있으면 레벨의 반환 타입이 `float`로 캐스팅될 수 있습니다.

  ```python
  >>> pd.MultiIndex.from_arrays([[1, None, 2], [3, 4, 5]]).dtypes
  level_0    int64
  level_1    int64
  dtype: object
  >>> pd.MultiIndex.from_arrays([[1, None, 2], [3, 4, 5]]).get_level_values(0)
  Index([1.0, nan, 2.0], dtype='float64')
  ```
