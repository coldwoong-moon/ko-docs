<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.api.typing.DataFrameGroupBy.transform.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.api.typing.DataFrameGroupBy.transform

**DataFrameGroupBy.transform(*func=None*, args*, *engine=None*, *engine_kwargs=None*, *kwargs*)**
  각 그룹에 대해 인덱스가 같은 DataFrame을 만드는 함수를 호출합니다.

  원래 객체와 인덱스가 같고 변환된 값으로 채워진 DataFrame을 반환합니다.

  `func`가 사용자 정의 함수이면 기본적으로 각 그룹의 각 열에 따로 작용합니다(각 열은 [`Series`](pandas.Series.md)로 전달됩니다). 아래의 참고 사항 절을 확인하세요.

  **매개변수:**
    **func : function, str, list, or dict**
      각 그룹에 적용할 함수입니다. 요구 사항은 아래의 참고 사항 절을 확인하세요.

      허용되는 입력은 다음과 같습니다.

      - 문자열
      - Python 함수
      - `engine='numba'`를 지정한 Numba JIT 함수.
      - 문자열/함수의 리스트: 키가 아닌 모든 열에 적용되며, 열이 MultiIndex `(column, func)`인 DataFrame을 반환합니다.
      - 딕셔너리 `{column: func}` 또는 `{name: NamedFunc(column, func)}`: 지정한 대로 열별로 적용됩니다.

      버전 3.1.0에서 변경: 리스트형 객체, 딕셔너리, `NamedFunc` 인수에 대한 지원을 추가했습니다.

      numba 엔진에서는 단일 함수 전달만 지원합니다. `'numba'` 엔진을 선택하면 함수는 시그니처의 첫 번째와 두 번째 인수로 각각 `values`와 `index`를 갖는 사용자 정의 함수여야 합니다. 각 그룹의 인덱스는 사용자 정의 함수에 전달되며 선택적으로 사용할 수 있습니다.

      문자열을 선택하면 사용하려는 groupby 메서드의 이름이어야 합니다.

    ***args**
      func에 전달할 위치 인수입니다.

    **engine : str, default None**
      - `'cython'` : cython의 C 확장을 통해 함수를 실행합니다.
      - `'numba'` : numba의 JIT 컴파일된 코드를 통해 함수를 실행합니다.
      - `None` : 기본값은 `'cython'` 또는 전역 설정 `compute.use_numba`입니다.

    **engine_kwargs : dict, default None**
      - `'cython'` 엔진에는 허용되는 `engine_kwargs`가 없습니다.
      - `'numba'` 엔진은 `nogil`과 `parallel` 딕셔너리 키를 받을 수 있습니다. 값은 `True` 또는 `False`여야 합니다. `'numba'` 엔진의 기본 `engine_kwargs`는 `{'nogil': False, 'parallel': False}`이며 함수에 적용됩니다.

    **kwargs**
      func에 전달할 키워드 인수입니다. `func=None`이면 `**kwargs`는 `output_name=NamedFunc(column, func)` 쌍이어야 합니다.

  **반환값:**
    **DataFrame**
      원래 객체와 인덱스가 같고 변환된 값으로 채워진 DataFrame입니다.

  더 보기

  **`DataFrame.groupby.apply`**
    함수 `func`를 그룹별로 적용하고 결과를 결합합니다.

  **`DataFrame.groupby.aggregate`**
    하나 이상의 연산으로 집계합니다.

  **[`DataFrame.transform`](pandas.DataFrame.transform.md)**
    자신에게 `func`를 호출하여 자신과 같은 축 형상을 가진 DataFrame을 생성합니다.

  비고

  자세한 내용과 예제는 사용자 안내서의 [변환](../../user_guide/groupby.md#groupby-transform)을 참고하세요.

  어떤 그룹을 다루고 있는지 알아야 할 때를 위해 각 그룹에는 ‘name’ 어트리뷰트가 주어집니다.

  현재 구현은 `func`에 다음 세 가지 요구 사항을 둡니다.

  - `func`는 입력 하위 프레임과 형상이 같거나 입력 하위 프레임의 형상으로 브로드캐스트할 수 있는 값을 반환해야 합니다. 예를 들어 `func`가 스칼라를 반환하면 입력 하위 프레임과 같은 형상으로 브로드캐스트됩니다.
  - `func`는 그룹의 각 열에 따로 적용됩니다(각 열은 [`Series`](pandas.Series.md)로 전달됩니다). `func`가 그룹 [`DataFrame`](pandas.DataFrame.md) 전체에 적용하는 것도 지원하고 같은 결과를 반환하면, 두 번째 그룹부터는 그룹 전체에 작용하는 더 빠른 경로를 사용합니다.
  - `func`는 그룹을 변경해서는 안 됩니다. 변경은 지원되지 않으며 예기치 않은 결과를 낳을 수 있습니다. 자세한 내용은 [사용자 정의 함수(UDF) 메서드에서의 변경](../../user_guide/gotchas.md#gotchas-udf-mutation)을 참고하세요.

  `engine='numba'`를 사용하면 내부적으로 “폴백” 동작이 없습니다. 그룹 데이터와 그룹 인덱스는 JIT 컴파일된 사용자 정의 함수에 numpy 배열로 전달되며, 다른 방식의 실행은 시도하지 않습니다.

  결과 dtype은 전달된 `func`의 반환값을 반영합니다. 아래 예제를 참고하세요.

  버전 2.0.0에서 변경: 그룹화된 DataFrame에 `.transform`을 사용하고 변환 함수가 DataFrame을 반환하면, 이제 pandas는 결과의 인덱스를 입력의 인덱스에 맞춥니다. 정렬(맞춤)을 피하려면 변환 함수의 결과에 `.to_numpy()`를 호출하면 됩니다.

  예제

  ```python
  >>> df = pd.DataFrame(
  ...     {
  ...         "A": ["foo", "bar", "foo", "bar", "foo", "bar"],
  ...         "B": ["one", "one", "two", "three", "two", "two"],
  ...         "C": [1, 5, 5, 2, 5, 5],
  ...         "D": [2.0, 5.0, 8.0, 1.0, 2.0, 9.0],
  ...     }
  ... )
  >>> grouped = df.groupby("A")[["C", "D"]]
  >>> grouped.transform(lambda x: (x - x.mean()) / x.std())
            C         D
  0 -1.154701 -0.577350
  1  0.577350  0.000000
  2  0.577350  1.154701
  3 -1.154701 -1.000000
  4  0.577350 -0.577350
  5  0.577350  1.000000
  ```

  변환 결과 브로드캐스트하기

  ```python
  >>> grouped.transform(lambda x: x.max() - x.min())
       C    D
  0  4.0  6.0
  1  3.0  8.0
  2  4.0  6.0
  3  3.0  8.0
  4  4.0  6.0
  5  3.0  8.0
  ```

  ```python
  >>> grouped.transform("mean")
            C    D
  0  3.666667  4.0
  1  4.000000  5.0
  2  3.666667  4.0
  3  4.000000  5.0
  4  3.666667  4.0
  5  4.000000  5.0
  ```

  결과 dtype은 전달된 `func`의 반환값을 반영합니다. 예를 들면 다음과 같습니다.

  ```python
  >>> grouped.transform(lambda x: x.astype(int).max())
     C  D
  0  5  8
  1  5  9
  2  5  8
  3  5  9
  4  5  8
  5  5  9
  ```

  리스트형 인수

  ```python
  >>> df2 = pd.DataFrame({"col": list("aab"), "val": range(3), "other": range(3)})
  >>> df2.groupby("col").transform(["sum", "min"])
     val       other
     sum min   sum min
  0    1   0     1   0
  1    1   0     1   0
  2    2   2     2   2
  ```

  딕셔너리 인수

  ```python
  >>> df2.groupby("col").transform({"val": "sum", "other": "min"})
     val  other
  0    1      0
  1    1      0
  2    2      2
  ```

  이름 있는 집계

  ```python
  >>> df2.groupby("col").transform(
  ...     val_sum=pd.NamedAgg(column="val", aggfunc="sum"),
  ...     other_min=pd.NamedAgg(column="other", aggfunc="min"),
  ... )
     val_sum  other_min
  0        1          0
  1        1          0
  2        2          2
  ```
