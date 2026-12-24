<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.reset_option.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.reset_option

**pandas.reset_option(*pat*)**
  하나 이상의 옵션을 기본값으로 재설정합니다.

  이 메서드는 지정한 pandas 옵션을 기본값으로 재설정합니다. 편의를 위해 문자열의 부분 일치를 허용하지만, 향후 버전에서 옵션 이름이 바뀌어 의도하지 않은 옵션이 재설정되지 않도록 주의해야 합니다.

  **매개변수:**
    **pat : str/regex**
      지정하면 `pat*`와 일치하는 옵션만 재설정됩니다. 모든 옵션을 재설정하려면 인수로 `"all"`을 전달하세요.

      경고

      편의를 위해 부분 일치를 지원하지만, 전체 옵션 이름(예: x.y.z.option_name)을 사용하지 않으면 향후 버전에서 비슷한 이름의 새 옵션이 도입될 때 코드가 동작하지 않을 수 있습니다.

  **반환값:**
    **없음**
      반환값이 없습니다.

  더 보기

  **[`get_option`](pandas.get_option.md#pandas.get_option "pandas.get_option")**
    지정한 옵션의 값을 가져옵니다.

  **[`set_option`](pandas.set_option.md#pandas.set_option "pandas.set_option")**
    지정한 하나 이상의 옵션의 값을 설정합니다.

  **[`describe_option`](https://pandas.pydata.org/docs/reference/api/pandas.describe_option.html#pandas.describe_option "(pandasref에서)")**
    등록된 하나 이상의 옵션에 대한 설명을 출력합니다.

  비고

  사용 가능한 모든 옵션은 [사용자 가이드](../../user_guide/options.md#options-available)를 참고하세요.

  예제

  ```python
  >>> pd.reset_option("display.max_columns")
  ```
