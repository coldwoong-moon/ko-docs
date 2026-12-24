<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.get_option.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.get_option

**pandas.get_option(*pat*)**
  지정한 옵션의 값을 가져옵니다.

  이 메서드는 pandas 설정 시스템에서 주어진 옵션의 현재 값을 조회할 수 있게 해 줍니다. 옵션은 pandas의 표시, 성능, 동작과 관련된 다양한 설정을 제어합니다.

  **매개변수:**
    **pat : str**
      하나의 옵션과 일치해야 하는 정규식입니다.

      경고

      편의를 위해 부분 일치를 지원하지만, 전체 옵션 이름(예: x.y.z.option_name)을 사용하지 않으면 향후 버전에서 비슷한 이름의 새 옵션이 도입될 때 코드가 동작하지 않을 수 있습니다.

  **반환값:**
    **Any**
      옵션의 값입니다.

  **예외:**
    **OptionError : 그런 옵션이 없는 경우.**

  더 보기

  **[`set_option`](pandas.set_option.md#pandas.set_option "pandas.set_option")**
    지정한 하나 이상의 옵션의 값을 설정합니다.

  **[`reset_option`](pandas.reset_option.md#pandas.reset_option "pandas.reset_option")**
    하나 이상의 옵션을 기본값으로 재설정합니다.

  **[`describe_option`](https://pandas.pydata.org/docs/reference/api/pandas.describe_option.html#pandas.describe_option "(pandasref에서)")**
    등록된 하나 이상의 옵션에 대한 설명을 출력합니다.

  비고

  사용 가능한 모든 옵션은 [사용자 가이드](../../user_guide/options.md#options-available)를 참고하거나 `pandas.describe_option()`을 사용하세요.

  예제

  ```python
  >>> pd.get_option("display.max_columns")
  4
  ```
