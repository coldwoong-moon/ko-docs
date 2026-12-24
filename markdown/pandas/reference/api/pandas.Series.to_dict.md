<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.Series.to_dict.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.Series.to_dict

**Series.to_dict(*, *into=<class 'dict'>*)**
  Series를 {레이블 -> 값} 딕셔너리 또는 딕셔너리와 유사한 객체로 변환합니다.

  결과로 나오는 dict 유사 객체는 각 인덱스 레이블을 대응하는 값에 매핑합니다. `into` 매개변수로 사용자 정의 `MutableMapping` 서브클래스를 지정할 수 있습니다.

  **매개변수:**
    **into : 클래스, default dict**
      반환 객체로 사용할 collections.abc.MutableMapping 서브클래스입니다. 원하는 매핑 타입의 실제 클래스이거나 빈 인스턴스일 수 있습니다. collections.defaultdict를 원하면 초기화해서 전달해야 합니다.

  **반환값:**
    **collections.abc.MutableMapping**
      Series의 키-값 표현입니다.

  더 보기

  **[`Series.to_list`](pandas.Series.to_list.md#pandas.Series.to_list "pandas.Series.to_list")**
    Series를 값의 리스트로 변환합니다.

  **[`Series.to_numpy`](pandas.Series.to_numpy.md#pandas.Series.to_numpy "pandas.Series.to_numpy")**
    Series를 NumPy ndarray로 변환합니다.

  **[`Series.array`](https://pandas.pydata.org/docs/reference/api/pandas.Series.array.html)**
    이 Series를 뒷받침하는 데이터의 ExtensionArray입니다.

  예제

  ```python
  >>> s = pd.Series([1, 2, 3, 4])
  >>> s.to_dict()
  {0: 1, 1: 2, 2: 3, 3: 4}
  >>> from collections import OrderedDict, defaultdict
  >>> s.to_dict(into=OrderedDict)
  OrderedDict({0: 1, 1: 2, 2: 3, 3: 4})
  >>> dd = defaultdict(list)
  >>> s.to_dict(into=dd)
  defaultdict(<class 'list'>, {0: 1, 1: 2, 2: 3, 3: 4})
  ```
