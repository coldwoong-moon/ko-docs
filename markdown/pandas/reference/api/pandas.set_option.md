<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.set_option.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.set_option

**pandas.set_option(args*)**
  지정한 하나 이상의 옵션의 값을 설정합니다.

  이 메서드를 사용하면 pandas의 동작과 표시 설정을 세밀하게 제어할 수 있습니다. 옵션은 출력 형식, 표시 제한, 연산 동작 등 다양한 기능에 영향을 줍니다. 전역 구성이나 환경 변수를 변경하지 않고도 런타임에 설정을 수정할 수 있습니다.

  **매개변수:**
    ***args : str | object | dict**
      쌍으로 제공되어 (pattern, value)로 해석되는 인수이거나, 여러 옵션-값 쌍을 담은 단일 딕셔너리입니다. pattern: str 단일 옵션과 일치해야 하는 정규식입니다. value: object 옵션의 새 값입니다.

      경고

      편의를 위해 패턴의 부분 일치를 지원하지만, 전체 옵션 이름(예: x.y.z.option_name)을 사용하지 않으면 향후 버전에서 비슷한 이름의 새 옵션이 도입될 때 코드가 동작하지 않을 수 있습니다.

  **반환값:**
    **없음**
      반환값이 없습니다.

  **예외:**
    **키워드가 아닌 인수를 홀수 개 제공한 경우 ValueError**

    **키워드 인수를 제공한 경우 TypeError**

    **해당 옵션이 존재하지 않는 경우 OptionError**

  더 보기

  **[`get_option`](pandas.get_option.md#pandas.get_option "pandas.get_option")**
    지정한 옵션의 값을 가져옵니다.

  **[`reset_option`](pandas.reset_option.md#pandas.reset_option "pandas.reset_option")**
    하나 이상의 옵션을 기본값으로 재설정합니다.

  **[`describe_option`](https://pandas.pydata.org/docs/reference/api/pandas.describe_option.html#pandas.describe_option "(pandasref에서)")**
    등록된 하나 이상의 옵션에 대한 설명을 출력합니다.

  **[`option_context`](https://pandas.pydata.org/docs/reference/api/pandas.option_context.html#pandas.option_context "(pandasref에서)")**
    `with` 문에서 옵션을 일시적으로 설정하는 컨텍스트 관리자입니다.

  비고

  사용 가능한 모든 옵션은 [사용자 가이드](../../user_guide/options.md#options-available)를 참고하거나 `pandas.describe_option()`을 사용하세요.

  예제

  옵션-값 쌍 입력:

  ```python
  >>> pd.set_option("display.max_columns", 4)
  >>> df = pd.DataFrame([[1, 2, 3, 4, 5], [6, 7, 8, 9, 10]])
  >>> df
  0  1  ...  3   4
  0  1  2  ...  4   5
  1  6  7  ...  9  10
  [2 rows x 5 columns]
  >>> pd.reset_option("display.max_columns")
  ```

  딕셔너리 입력:

  ```python
  >>> pd.set_option({"display.max_columns": 4, "display.precision": 1})
  >>> df = pd.DataFrame([[1, 2, 3, 4, 5], [6, 7, 8, 9, 10]])
  >>> df
  0  1  ...  3   4
  0  1  2  ...  4   5
  1  6  7  ...  9  10
  [2 rows x 5 columns]
  >>> pd.reset_option("display.max_columns")
  >>> pd.reset_option("display.precision")
  ```
