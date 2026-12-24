<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.api.typing.DataFrameGroupBy.aggregate.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.api.typing.DataFrameGroupBy.aggregate

**DataFrameGroupBy.aggregate(*func=None*, args*, *engine=None*, *engine_kwargs=None*, *kwargs*)**
  하나 이상의 연산으로 집계합니다.

  `aggregate` 함수는 DataFrameGroupBy 객체 안의 데이터 그룹에 하나 이상의 집계 연산을 적용할 수 있게 해 줍니다. 사용자 정의 함수와 ‘sum’, ‘mean’ 등의 미리 정의된 함수를 비롯한 다양한 집계 방법을 지원합니다.

  **매개변수:**
    **func : function, str, list, dict or None**
      데이터를 집계하는 데 사용할 함수입니다. 함수라면 DataFrame을 전달받거나 DataFrame.apply에 전달되었을 때 동작해야 합니다.

      허용되는 조합은 다음과 같습니다.

      - function
      - string function name
      - 함수 및/또는 함수 이름의 리스트. 예: `[np.sum, 'mean']`
      - 인덱스 레이블 -> 함수, 함수 이름 또는 이들의 리스트로 이루어진 딕셔너리.
      - None. 이 경우 `**kwargs`를 이름 있는 집계(Named Aggregation)와 함께 사용합니다. 이때 출력에는 `**kwargs`의 각 요소마다 열이 하나씩 있습니다. 열의 이름은 키워드이고, 값은 열의 값을 계산하는 데 사용할 집계를 결정합니다.

        `engine='numba'`를 지정하면 Numba JIT 함수도 받을 수 있습니다. 이 엔진에서는 단일 함수 전달만 지원합니다.

        `'numba'` 엔진을 선택하면 함수는 시그니처의 첫 번째와 두 번째 인수로 각각 `values`와 `index`를 갖는 사용자 정의 함수여야 합니다. 각 그룹의 인덱스는 사용자 정의 함수에 전달되며 선택적으로 사용할 수 있습니다.

    ***args**
      func에 전달할 위치 인수입니다.

    **engine : str, default None**
      - `'cython'` : cython의 C 확장을 통해 함수를 실행합니다.
      - `'numba'` : numba의 JIT 컴파일된 코드를 통해 함수를 실행합니다.
      - **`None` : 기본값은 `'cython'` 또는 전역 설정입니다. : 기본값은 `'cython'` 또는 전역 설정입니다.**
          `compute.use_numba`

    **engine_kwargs : dict, default None**
      - `'cython'` 엔진에는 허용되는 `engine_kwargs`가 없습니다.
      - `'numba'` 엔진은 `nogil`과 `parallel` 딕셔너리 키를 받을 수 있습니다. 값은 `True` 또는 `False`여야 합니다. `'numba'` 엔진의 기본 `engine_kwargs`는 `{'nogil': False, 'parallel': False}`이며 함수에 적용됩니다.

    **kwargs**
      - `func`가 None이면 `**kwargs`를 사용해 이름 있는 집계로 출력 이름과 집계를 정의합니다. `func` 항목을 참고하세요.
      - 그렇지 않으면 func에 전달할 키워드 인수입니다.

  **반환값:**
    **DataFrame**
      그룹화와 적용된 집계 함수에 따라 집계된 DataFrame입니다.

  더 보기

  **`DataFrame.groupby.apply`**
    함수 func를 그룹별로 적용하고 결과를 합칩니다.

  **`DataFrame.groupby.transform`**
    주어진 함수를 바탕으로 각 그룹의 Series를 변환합니다.

  **[`DataFrame.aggregate`](pandas.DataFrame.aggregate.md)**
    하나 이상의 연산으로 집계합니다.

  비고

  자세한 내용과 예제는 사용자 안내서의 [집계](../../user_guide/groupby.md#groupby-aggregate)를 참고하세요.

  `engine='numba'`를 사용하면 내부적으로 “폴백” 동작이 없습니다. 그룹 데이터와 그룹 인덱스는 JIT 컴파일된 사용자 정의 함수에 numpy 배열로 전달되며, 다른 방식의 실행은 시도하지 않습니다.

  전달된 객체를 변경하는 함수는 예기치 않은 동작이나 오류를 일으킬 수 있으며 지원되지 않습니다. 자세한 내용은 [사용자 정의 함수(UDF) 메서드에서의 변경](../../user_guide/gotchas.md#gotchas-udf-mutation)을 참고하세요.

  결과 dtype은 전달된 `func`의 반환값을 반영합니다. 아래 예제를 참고하세요.

  예제

  ```python
  >>> data = {
  ...     "A": [1, 1, 2, 2],
  ...     "B": [1, 2, 3, 4],
  ...     "C": [0.362838, 0.227877, 1.267767, -0.562860],
  ... }
  >>> df = pd.DataFrame(data)
  >>> df
     A  B         C
  0  1  1  0.362838
  1  1  2  0.227877
  2  2  3  1.267767
  3  2  4 -0.562860
  ```

  집계는 각 열에 대해 수행됩니다.

  ```python
  >>> df.groupby("A").agg("min")
     B         C
  A
  1  1  0.227877
  2  3 -0.562860
  ```

  여러 집계

  ```python
  >>> df.groupby("A").agg(["min", "max"])
      B             C
    min max       min       max
  A
  1   1   2  0.227877  0.362838
  2   3   4 -0.562860  1.267767
  ```

  집계할 열 선택하기

  ```python
  >>> df.groupby("A").B.agg(["min", "max"])
     min  max
  A
  1    1    2
  2    3    4
  ```

  집계를 위한 사용자 정의 함수

  ```python
  >>> df.groupby("A").agg(lambda x: sum(x) + 2)
      B          C
  A
  1       5       2.590715
  2       9       2.704907
  ```

  열마다 다른 집계

  ```python
  >>> df.groupby("A").agg({"B": ["min", "max"], "C": "sum"})
      B             C
    min max       sum
  A
  1   1   2  0.590715
  2   3   4  0.704907
  ```

  열마다 다른 집계를 사용하면서 출력 이름을 제어할 수 있도록 pandas는 “이름 있는 집계”를 지원합니다.

  ```python
  >>> df.groupby("A").agg(
  ...     b_min=pd.NamedAgg(column="B", aggfunc="min"),
  ...     c_sum=pd.NamedAgg(column="C", aggfunc="sum"),
  ... )
     b_min     c_sum
  A
  1      1  0.590715
  2      3  0.704907
  ```

  - 키워드는 *출력* 열 이름입니다
  - 값은 튜플이며, 첫 번째 요소는 선택할 열이고 두 번째 요소는 그 열에 적용할 집계입니다. pandas는 인수가 무엇인지 더 명확하게 하기 위해 `['column', 'aggfunc']` 필드를 갖는 네임드 튜플 `pandas.NamedAgg`를 제공합니다. 평소처럼 집계는 콜러블이거나 문자열 별칭일 수 있습니다.

  자세한 내용은 [이름 있는 집계](../../user_guide/groupby.md#groupby-aggregate-named)를 참고하세요.

  결과 dtype은 집계 함수의 반환값을 반영합니다.

  ```python
  >>> df.groupby("A")[["B"]].agg(lambda x: x.astype(float).min())
        B
  A
  1   1.0
  2   3.0
  ```
