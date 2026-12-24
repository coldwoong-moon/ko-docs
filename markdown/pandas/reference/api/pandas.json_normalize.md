<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.json_normalize.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.json_normalize

**pandas.json_normalize(*data*, *record_path=None*, *meta=None*, *meta_prefix=None*, *record_prefix=None*, *errors='raise'*, *sep='.'*, *max_level=None*)**
  반구조화된 JSON 데이터를 평평한 테이블로 정규화합니다.

  이 메서드는 중첩된 딕셔너리나 리스트 같은 반정형 JSON 데이터를 평평한 테이블로 변환하도록 설계되었습니다. 깊게 중첩된 필드를 포함하는 JSON 유사 자료 구조를 다룰 때 특히 유용합니다.

  **매개변수:**
    **data : dict, list of dicts, or Series of dicts**
      직렬화되지 않은 JSON 객체입니다.

    **record_path : str or list of str, default None**
      각 객체에서 레코드 리스트까지의 경로입니다. 전달하지 않으면 데이터를 레코드의 배열로 간주합니다.

    **meta : 경로의 리스트(str 또는 str의 리스트), default None**
      결과 테이블에서 각 레코드의 메타데이터로 사용할 필드입니다.

    **meta_prefix : str, default None**
      None이 아니면 메타 필드 앞에 이 문자열을 붙입니다.

    **record_prefix : str, default None**
      None이 아니면 레코드 필드 앞에 이 문자열을 붙입니다.

    **errors : {‘raise’, ‘ignore’}, default ‘raise’**
      오류 처리를 설정합니다.

      - ‘ignore’ : meta에 나열된 키가 항상 존재하지는 않을 때 KeyError를 무시합니다.
      - ‘raise’ : meta에 나열된 키가 항상 존재하지는 않을 때 KeyError를 발생시킵니다.

    **sep : str, default ‘.’**
      중첩된 레코드는 sep로 구분된 이름을 생성합니다. 예: sep=’.’일 때 {‘foo’: {‘bar’: 0}} -> foo.bar.

    **max_level : int, default None**
      정규화할 최대 레벨 수(딕셔너리의 깊이)입니다. None이면 모든 레벨을 정규화합니다.

  **반환값:**
    **DataFrame**
      pandas DataFrame으로 표현된 정규화된 데이터입니다.

  더 보기

  **[`DataFrame`](pandas.DataFrame.md#pandas.DataFrame "pandas.DataFrame")**
    크기를 변경할 수 있고 서로 다른 타입을 담을 수 있는 2차원 표 형식 데이터입니다.

  **[`Series`](pandas.Series.md#pandas.Series "pandas.Series")**
    축 레이블이 있는 1차원 ndarray입니다(시계열 포함).

  예제

  ```python
  >>> data = [
  ...     {"id": 1, "name": {"first": "Coleen", "last": "Volk"}},
  ...     {"name": {"given": "Mark", "family": "Regner"}},
  ...     {"id": 2, "name": "Faye Raker"},
  ... ]
  >>> pd.json_normalize(data)
      id name.first name.last name.given name.family        name
  0  1.0     Coleen      Volk        NaN         NaN         NaN
  1  NaN        NaN       NaN       Mark      Regner         NaN
  2  2.0        NaN       NaN        NaN         NaN  Faye Raker
  ```

  ```python
  >>> data = [
  ...     {
  ...         "id": 1,
  ...         "name": "Cole Volk",
  ...         "fitness": {"height": 130, "weight": 60},
  ...     },
  ...     {"name": "Mark Reg", "fitness": {"height": 130, "weight": 60}},
  ...     {
  ...         "id": 2,
  ...         "name": "Faye Raker",
  ...         "fitness": {"height": 130, "weight": 60},
  ...     },
  ... ]
  >>> pd.json_normalize(data, max_level=0)
      id        name                        fitness
  0  1.0   Cole Volk  {'height': 130, 'weight': 60}
  1  NaN    Mark Reg  {'height': 130, 'weight': 60}
  2  2.0  Faye Raker  {'height': 130, 'weight': 60}
  ```

  중첩된 데이터를 레벨 1까지 정규화합니다.

  ```python
  >>> data = [
  ...     {
  ...         "id": 1,
  ...         "name": "Cole Volk",
  ...         "fitness": {"height": 130, "weight": 60},
  ...     },
  ...     {"name": "Mark Reg", "fitness": {"height": 130, "weight": 60}},
  ...     {
  ...         "id": 2,
  ...         "name": "Faye Raker",
  ...         "fitness": {"height": 130, "weight": 60},
  ...     },
  ... ]
  >>> pd.json_normalize(data, max_level=1)
      id        name  fitness.height  fitness.weight
  0  1.0   Cole Volk             130              60
  1  NaN    Mark Reg             130              60
  2  2.0  Faye Raker             130              60
  ```

  ```python
  >>> data = [
  ...     {
  ...         "id": 1,
  ...         "name": "Cole Volk",
  ...         "fitness": {"height": 130, "weight": 60},
  ...     },
  ...     {"name": "Mark Reg", "fitness": {"height": 130, "weight": 60}},
  ...     {
  ...         "id": 2,
  ...         "name": "Faye Raker",
  ...         "fitness": {"height": 130, "weight": 60},
  ...     },
  ... ]
  >>> series = pd.Series(data, index=pd.Index(["a", "b", "c"]))
  >>> pd.json_normalize(series)
      id        name  fitness.height  fitness.weight
  a  1.0   Cole Volk             130              60
  b  NaN    Mark Reg             130              60
  c  2.0  Faye Raker             130              60
  ```

  ```python
  >>> data = [
  ...     {
  ...         "state": "Florida",
  ...         "shortname": "FL",
  ...         "info": {"governor": "Rick Scott"},
  ...         "counties": [
  ...             {"name": "Dade", "population": 12345},
  ...             {"name": "Broward", "population": 40000},
  ...             {"name": "Palm Beach", "population": 60000},
  ...         ],
  ...     },
  ...     {
  ...         "state": "Ohio",
  ...         "shortname": "OH",
  ...         "info": {"governor": "John Kasich"},
  ...         "counties": [
  ...             {"name": "Summit", "population": 1234},
  ...             {"name": "Cuyahoga", "population": 1337},
  ...         ],
  ...     },
  ... ]
  >>> result = pd.json_normalize(
  ...     data, "counties", ["state", "shortname", ["info", "governor"]]
  ... )
  >>> result
           name  population    state shortname info.governor
  0        Dade       12345   Florida    FL    Rick Scott
  1     Broward       40000   Florida    FL    Rick Scott
  2  Palm Beach       60000   Florida    FL    Rick Scott
  3      Summit        1234   Ohio       OH    John Kasich
  4    Cuyahoga        1337   Ohio       OH    John Kasich
  ```

  ```python
  >>> data = {"A": [1, 2]}
  >>> pd.json_normalize(data, "A", record_prefix="Prefix.")
      Prefix.0
  0          1
  1          2
  ```

  열 앞에 주어진 문자열을 붙인 정규화된 데이터를 반환합니다.

  ```python
  >>> data = [
  ...     {
  ...         "state": "Florida",
  ...         "shortname": "FL",
  ...         "info": {"governor": "Rick Scott"},
  ...         "counties": [{"name": "Dade", "population": 12345}],
  ...     },
  ... ]
  >>> pd.json_normalize(
  ...     data,
  ...     "counties",
  ...     ["state", "shortname", ["info", "governor"]],
  ...     meta_prefix="meta.",
  ... )
     name  population meta.state meta.shortname meta.info.governor
  0  Dade       12345    Florida             FL         Rick Scott
  ```

  메타 필드 앞에 주어진 문자열이 붙습니다.
