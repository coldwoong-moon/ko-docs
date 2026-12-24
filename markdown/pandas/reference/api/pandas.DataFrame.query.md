<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.query.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.DataFrame.query

**DataFrame.query(*expr*, *, *parser='pandas'*, *engine=None*, *local_dict=None*, *global_dict=None*, *resolvers=None*, *level=0*, *inplace=<no_default>*)**
  불리언 표현식으로 DataFrame의 열을 쿼리합니다.

  경고

  이 메서드는 임의의 코드를 실행할 수 있으므로, 사용자 입력을 이 함수에 전달하면 코드 삽입 공격에 취약해질 수 있습니다.

  **매개변수:**
    **expr : str**
      평가할 쿼리 문자열입니다.

      쿼리 문자열에서 지원하는 연산과 함수에 대한 자세한 내용은 [`eval()`](../../../python/builtins/functions.md#eval "(in Python v3.15)") 문서를 참고하세요.

      쿼리 문자열에서 열 이름과 변수를 참조하는 방법에 대한 자세한 내용은 [`DataFrame.eval()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.eval.html) 문서를 참고하세요.

    **parser : {‘pandas’, ‘python’}, default ‘pandas’**
      표현식에서 구문 트리를 구성하는 데 사용할 파서입니다. 기본값인 `'pandas'`는 표준 Python과 약간 다르게 코드를 파싱합니다. 또는 `'python'` 파서로 표현식을 파싱해 엄격한 Python 의미 체계를 유지할 수 있습니다. 자세한 내용은 [성능 향상](../../user_guide/enhancingperf.md#enhancingperf-eval) 문서를 참고하세요.

    **engine : {‘python’, ‘numexpr’}, default ‘numexpr’**
      표현식을 평가하는 데 사용할 엔진입니다. 지원하는 엔진은 다음과 같습니다.

      - None : `numexpr` 사용을 시도하고, 사용할 수 없으면 `python`으로 대체합니다.
      - `'numexpr'` : 이 기본 엔진은 numexpr을 사용해 pandas 객체를 평가하며, 큰 프레임에 대한 복잡한 표현식에서 속도를 크게 높입니다.
      - `'python'` : 최상위 python에서 `eval`을 실행한 것처럼 연산을 수행합니다. 이 엔진은 일반적으로 그다지 유용하지 않습니다.

      향후 더 많은 백엔드를 사용할 수 있게 될 수 있습니다.

    **local_dict : dict or None, optional**
      지역 변수의 딕셔너리이며, 기본적으로 locals()에서 가져옵니다.

    **global_dict : dict or None, optional**
      전역 변수의 딕셔너리이며, 기본적으로 globals()에서 가져옵니다.

    **resolvers : list of dict-like or None, optional**
      특수 메서드 `__getitem__`을 구현하는 객체의 리스트로, 변수 조회에 사용할 추가 네임스페이스 모음을 주입하는 데 사용할 수 있습니다. 예를 들어 [`query()`](#pandas.DataFrame.query "pandas.DataFrame.query") 메서드에서는 각각 대응하는 [`DataFrame`](pandas.DataFrame.md#pandas.DataFrame "pandas.DataFrame") 인스턴스 어트리뷰트를 참조하는 `DataFrame.index`와 `DataFrame.columns` 변수를 주입하는 데 사용합니다.

    **level : int, optional**
      거슬러 올라가 현재 스코프에 추가할 이전 스택 프레임의 수입니다. 대부분의 사용자는 이 매개변수를 변경할 필요가 **없습니다**.

    **inplace : bool**
      새 DataFrame을 만드는 대신 이 DataFrame을 수정할지 여부입니다.

      버전 3.1.0부터 폐지됨: 이 키워드는 사용 중단되었으며 pandas 4.0에서 제거될 예정입니다. 자세한 내용은 [PDEP-8에 대한 새 소식 참고 사항](https://pandas.pydata.org/docs/dev/whatsnew/v3.1.0.html#deprecation-inplace)을 참고하세요.

  **반환값:**
    **DataFrame or None**
      지정한 쿼리 표현식의 결과 DataFrame입니다. `inplace=True`이면 None입니다.

  **예외:**
    **ValueError**
      `expr`이 고유하지 않은 열 레이블을 참조하면서 평가 결과가 여전히 DataFrame인 경우. 이때는 선택에 사용할 행 마스크가 없기 때문입니다. `df.query("a.max(axis=1) > 4")`처럼 그 열들을 다시 1차원으로 축소하는 것은 괜찮습니다.

  더 보기

  **[`eval`](../../../python/builtins/functions.md#eval "(in Python v3.15)")**
    DataFrame 열에 대한 연산을 기술하는 문자열을 평가합니다.

  **[`DataFrame.eval`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.eval.html)**
    DataFrame 열에 대한 연산을 기술하는 문자열을 평가합니다.

  비고

  이 표현식의 평가 결과는 먼저 [`DataFrame.loc`](pandas.DataFrame.loc.md#pandas.DataFrame.loc "pandas.DataFrame.loc")에 전달되며, 다차원 키(예: DataFrame) 때문에 실패하면 결과가 `DataFrame.__getitem__()`에 전달됩니다.

  이 메서드는 최상위 [`eval()`](../../../python/builtins/functions.md#eval "(in Python v3.15)") 함수를 사용해 전달된 쿼리를 평가합니다.

  [`query()`](#pandas.DataFrame.query "pandas.DataFrame.query") 메서드는 기본적으로 약간 수정된 Python 구문을 사용합니다. 예를 들어 `&`와 `|`(비트) 연산자는 대응하는 불리언 연산자인 [`and`](../../../python/reference/expressions.md#and "(in Python v3.15)")와 [`or`](../../../python/reference/expressions.md#or "(in Python v3.15)")의 우선순위를 가집니다. 이는 구문상 *분명히* 유효한 Python이지만 의미 체계는 다릅니다.

  키워드 인수 `parser='python'`을 전달해 표현식의 의미 체계를 변경할 수 있습니다. 이렇게 하면 Python 공간에서의 평가와 같은 의미 체계가 적용됩니다. 마찬가지로 `engine='python'`을 전달해 Python 자체를 백엔드로 사용하여 표현식을 평가할 수 있습니다. 이는 `numexpr`을 엔진으로 사용하는 것에 비해 비효율적이므로 권장하지 않습니다.

  [`DataFrame`](pandas.DataFrame.md#pandas.DataFrame "pandas.DataFrame") 인스턴스의 [`DataFrame.index`](pandas.DataFrame.index.md#pandas.DataFrame.index "pandas.DataFrame.index") 및 [`DataFrame.columns`](pandas.DataFrame.columns.md#pandas.DataFrame.columns "pandas.DataFrame.columns") 어트리뷰트는 기본적으로 쿼리 네임스페이스에 들어가므로, 프레임의 인덱스와 열을 모두 프레임의 열처럼 다룰 수 있습니다. 식별자 `index`는 프레임의 인덱스를 나타내며, 인덱스의 이름을 사용해 쿼리에서 인덱스를 식별할 수도 있습니다. Python 키워드는 식별자로 사용할 수 없다는 점에 유의하세요.

  자세한 내용과 예제는 [인덱싱](../../user_guide/indexing.md#indexing-query)의 `query` 문서를 참고하세요.

  *백틱으로 감싼 변수*

  백틱으로 감싼 변수는 리터럴 Python 코드로 파싱되며 내부적으로 유효한 Python 식별자로 변환됩니다. 이로 인해 다음과 같은 문제가 생길 수 있습니다.

  파싱하는 동안 백틱으로 감싼 문자열 안의 허용되지 않는 여러 문자가 Python 식별자로 허용되는 문자열로 대체됩니다. 이러한 문자에는 Python의 모든 연산자, 공백 문자, 물음표, 느낌표, 달러 기호, 유로 기호가 포함됩니다.

  백틱은 이중 백틱으로 이스케이프할 수 있습니다.

  `pandas.core.computation.parsing`의 소스 코드와 함께 [어휘 분석에 대한 Python 문서](https://docs.python.org/3/reference/lexical_analysis.html)도 참고하세요.

  예제

  ```python
  >>> df = pd.DataFrame(
  ...     {"A": range(1, 6), "B": range(10, 0, -2), "C&C": range(10, 5, -1)}
  ... )
  >>> df
     A   B  C&C
  0  1  10   10
  1  2   8    9
  2  3   6    8
  3  4   4    7
  4  5   2    6
  >>> df.query("A > B")
     A  B  C&C
  4  5  2    6
  ```

  앞의 표현식은 다음과 동등합니다.

  ```python
  >>> df[df.A > df.B]
     A  B  C&C
  4  5  2    6
  ```

  이름에 공백이 있는 열에는 백틱으로 감싸는 방법을 사용할 수 있습니다.

  ```python
  >>> df.query("B == `C&C`")
     A   B  C&C
  0  1  10   10
  ```

  앞의 표현식은 다음과 동등합니다.

  ```python
  >>> df[df.B == df["C&C"]]
     A   B  C&C
  0  1  10   10
  ```

  지역 변수 사용:

  ```python
  >>> local_var = 2
  >>> df.query("A <= @local_var")
  A   B  C&C
  0  1  10   10
  1  2   8    9
  ```
