<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.apply.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.DataFrame.apply

**DataFrame.apply(*func*, *axis=0*, *raw=False*, *result_type=None*, *args=()*, *by_row='compat'*, *engine=None*, *engine_kwargs=None*, *kwargs*)**
  DataFrame의 축을 따라 함수를 적용합니다.

  함수에 전달되는 객체는 인덱스가 DataFrame의 인덱스(`axis=0`)이거나 DataFrame의 열(`axis=1`)인 Series 객체입니다. 전달되는 각 Series의 `name` 어트리뷰트는 현재 처리 중인 열(`axis=0`) 또는 행(`axis=1`)의 레이블입니다. 그러나 기본적으로(`by_row="compat"`) `func`가 함수의 리스트형 또는 딕셔너리형이면 각 함수를 먼저 Series 자체가 아니라 Series의 개별 값에 적용합니다. 이것이 실패하면 pandas는 Series 전체를 전달해 다시 시도합니다. 기본적으로(`result_type=None`) 최종 반환 타입은 적용한 함수의 반환 타입에서 추론됩니다. 그렇지 않으면 result_type 인수에 따라 달라집니다. 적용한 함수의 반환 타입은 함수를 Series 객체에 적용한 뒤 얻은 첫 번째 계산 결과를 바탕으로 추론됩니다.

  **매개변수:**
    **func : function**
      각 열 또는 행에 적용할 함수입니다.

    **axis : {0 or ‘index’, 1 or ‘columns’}, default 0**
      함수를 적용할 축입니다.

      - 0 또는 ‘index’: 각 열에 함수를 적용합니다.
      - 1 또는 ‘columns’: 각 행에 함수를 적용합니다.

    **raw : bool, default False**
      > 행이나 열을 Series 객체로 전달할지 ndarray 객체로 전달할지 결정합니다.
      >
      > - `False` : 각 행 또는 열을 함수에 Series로 전달합니다.
      > - `True` : 전달된 함수가 대신 ndarray 객체를 받습니다. NumPy 축소 함수만 적용하는 경우 성능이 훨씬 좋아집니다.

      참고

      `raw=True`이면 결과 dtype은 **첫 번째** 반환값에서 추론됩니다.

    **result_type : {‘expand’, ‘reduce’, ‘broadcast’, None}, default None**
      func의 리스트형 결과를 해석하는 방법입니다.

      - ‘expand’ : 리스트형 결과를 열로 바꿉니다. 결과가 리스트형인지는 첫 번째 계산 결과에서 추론합니다. 그 결과가 리스트형이 아니면 `'expand'`는 효과가 없으며 Series가 반환됩니다.
      - ‘reduce’ : 리스트형 결과를 확장하지 않고 가능하면 Series를 반환합니다. ‘expand’의 반대입니다.
      - ‘broadcast’ : 결과를 DataFrame의 원래 형상으로 브로드캐스트하며, 원래 인덱스와 열이 유지됩니다.

      기본 동작(None)은 적용한 함수의 반환값에 따라 달라집니다. 리스트형 결과는 그 결과들의 Series로 반환됩니다. 그러나 적용한 함수가 Series를 반환하면 열로 확장됩니다.

      참고

      `func`가 NumPy 유니버설 함수(예: `np.sqrt`)이면 `result_type`은 효과가 없습니다. 이 경우 ufunc은 내부 값에 직접 적용되며, `axis`나 `result_type`과 관계없이 결과의 형상은 입력과 같습니다. ufunc과 함께 `result_type`을 사용하려면 Python 함수로 감싸세요(예: `lambda x: np.sqrt(x)`).

    **args : tuple**
      배열/시리즈에 더해 func에 전달할 위치 인수입니다.

    **by_row : False or “compat”, default “compat”**
      `func`가 함수의 리스트형 또는 딕셔너리형이고 함수가 문자열이 아닐 때만 효과가 있습니다. “compat”이면 가능한 경우 먼저 함수를 pandas 메서드로 변환합니다(예: `Series().apply(np.sum)`은 `Series().sum()`으로 변환됩니다). 이것이 동작하지 않으면 `by_row=True`로 apply를 다시 호출해 보고, 그것도 실패하면 `by_row=False`로 apply를 다시 호출합니다(이전 버전과 호환). False이면 함수에 Series 전체가 한 번에 전달됩니다.

      버전 2.1.0에 추가.

    **engine : 데코레이터 또는 {‘python’, ‘numba’}, optional**
      사용할 실행 엔진을 선택합니다. 지정하지 않으면 일반 Python 인터프리터가 함수를 실행합니다.

      다른 선택지로는 경우에 따라 실행 속도를 높일 수 있는 Numba와 Bodo 같은 JIT 컴파일러가 있습니다. 실행기를 사용하려면 데코레이터 `numba.jit`, `numba.njit` 또는 `bodo.jit`을 제공하면 됩니다. `numba.jit(nogil=True)`처럼 매개변수가 있는 데코레이터를 제공할 수도 있습니다.

      모든 함수를 모든 실행 엔진으로 실행할 수 있는 것은 아닙니다. 일반적으로 JIT 컴파일러는 함수의 타입 안정성을 요구합니다(실행 중에 변수의 데이터 타입이 바뀌지 않아야 합니다). 또한 모든 pandas 및 NumPy API가 지원되는 것도 아닙니다. 제한 사항은 엔진 문서 [[1]](#reb2e83c5f5c8-1) 및 [[2]](#reb2e83c5f5c8-2)를 확인하세요.

      경고

      문자열 매개변수는 향후 pandas 버전에서 지원이 중단될 예정입니다.

      버전 2.2.0에 추가.

    **engine_kwargs : dict**
      엔진에 키워드 인수를 전달합니다. 현재는 numba 엔진에서만 사용됩니다. 자세한 내용은 engine 인수의 설명을 참고하세요.

    **kwargs**
      func에 키워드 인수로 전달할 추가 키워드 인수입니다.

  **반환값:**
    **Series 또는 DataFrame**
      DataFrame의 주어진 축을 따라 `func`를 적용한 결과입니다.

  더 보기

  **[`DataFrame.map`](pandas.DataFrame.map.md#pandas.DataFrame.map "pandas.DataFrame.map")**
    요소별 연산에 사용합니다.

  **[`DataFrame.aggregate`](pandas.DataFrame.aggregate.md#pandas.DataFrame.aggregate "pandas.DataFrame.aggregate")**
    집계 유형의 연산만 수행합니다.

  **[`DataFrame.transform`](pandas.DataFrame.transform.md#pandas.DataFrame.transform "pandas.DataFrame.transform")**
    변환 유형의 연산만 수행합니다.

  비고

  전달된 객체를 변경하는 함수는 예기치 않은 동작이나 오류를 일으킬 수 있으며 지원되지 않습니다. 자세한 내용은 [사용자 정의 함수(UDF) 메서드에서의 변경](../../user_guide/gotchas.md#gotchas-udf-mutation)을 참고하세요.

  참고 문헌

  [[1](#id1)]

  [Numba 문서](https://numba.readthedocs.io/en/stable/index.html)

  [[2](#id2)]

  Bodo documentation
  <https://docs.bodo.ai/latest/>/

  예제

  ```python
  >>> df = pd.DataFrame([[4, 9]] * 3, columns=["A", "B"])
  >>> df
     A  B
  0  4  9
  1  4  9
  2  4  9
  ```

  numpy 유니버설 함수를 사용합니다(이 경우 `np.sqrt(df)`와 같습니다).

  ```python
  >>> df.apply(np.sqrt)
       A    B
  0  2.0  3.0
  1  2.0  3.0
  2  2.0  3.0
  ```

  어느 한 축에 축소 함수를 사용합니다.

  ```python
  >>> df.apply(np.sum, axis=0)
  A    12
  B    27
  dtype: int64
  ```

  ```python
  >>> df.apply(np.sum, axis=1)
  0    13
  1    13
  2    13
  dtype: int64
  ```

  리스트형을 반환하면 결과는 Series가 됩니다.

  ```python
  >>> df.apply(lambda x: [1, 2], axis=1)
  0    [1, 2]
  1    [1, 2]
  2    [1, 2]
  dtype: object
  ```

  `result_type='expand'`를 전달하면 리스트형 결과가 Dataframe의 열로 확장됩니다.

  ```python
  >>> df.apply(lambda x: [1, 2], axis=1, result_type="expand")
     0  1
  0  1  2
  1  1  2
  2  1  2
  ```

  함수 안에서 Series를 반환하는 것은 `result_type='expand'`를 전달하는 것과 비슷합니다. 결과 열 이름은 Series의 인덱스가 됩니다.

  ```python
  >>> df.apply(lambda x: pd.Series([1, 2], index=["foo", "bar"]), axis=1)
     foo  bar
  0    1    2
  1    1    2
  2    1    2
  ```

  `result_type='broadcast'`를 전달하면 함수가 리스트형을 반환하든 스칼라를 반환하든 같은 형상의 결과가 보장되며, 결과를 축을 따라 브로드캐스트합니다. 결과 열 이름은 원래 이름이 됩니다.

  ```python
  >>> df.apply(lambda x: [1, 2], axis=1, result_type="broadcast")
     A  B
  0  1  2
  1  1  2
  2  1  2
  ```

  고급 사용자는 `apply`에 JIT(Just-in-time) 컴파일러를 사용해 코드 속도를 높일 수 있습니다. pandas에서 사용할 수 있는 주요 JIT 컴파일러는 Numba와 Bodo입니다. 일반적으로 JIT 컴파일은 `apply`에 전달한 함수에 타입 안정성이 있을 때만(함수 안의 변수가 실행 중에 타입을 바꾸지 않을 때만) 가능합니다.

  ```python
  >>> import bodo
  >>> df.apply(lambda x: x.A + x.B, axis=1, engine=bodo.jit)
  ```

  JIT 컴파일은 실행에 상당한 시간이 걸리는 함수에만 권장됩니다. 빠른 함수는 JIT 컴파일을 해도 더 빨리 실행될 가능성이 낮습니다.
