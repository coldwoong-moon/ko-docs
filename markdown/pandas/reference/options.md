<!-- 원문: https://pandas.pydata.org/docs/reference/options.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 옵션과 설정

전역 동작을 구성하기 위한 API입니다. 자세한 내용은 [사용자 가이드](../user_guide/options.md#options)를 참고하세요.

## 옵션 다루기

|  |  |
| --- | --- |
| [`describe_option`](https://pandas.pydata.org/docs/reference/api/pandas.describe_option.html#pandas.describe_option "(pandasref에서)")([pat, _print_desc]) | 등록된 하나 이상의 옵션에 대한 설명을 출력합니다. |
| [`reset_option`](https://pandas.pydata.org/docs/reference/api/pandas.reset_option.html#pandas.reset_option "(pandasref에서)")(pat) | 하나 이상의 옵션을 기본값으로 재설정합니다. |
| [`get_option`](https://pandas.pydata.org/docs/reference/api/pandas.get_option.html#pandas.get_option "(pandasref에서)")(pat) | 지정한 옵션의 값을 가져옵니다. |
| [`set_option`](https://pandas.pydata.org/docs/reference/api/pandas.set_option.html#pandas.set_option "(pandasref에서)")(*args) | 지정한 하나 이상의 옵션의 값을 설정합니다. |
| [`option_context`](https://pandas.pydata.org/docs/reference/api/pandas.option_context.html#pandas.option_context "(pandasref에서)")(*args) | `with` 문에서 옵션을 일시적으로 설정하는 컨텍스트 관리자입니다. |

## 숫자 서식

|  |  |
| --- | --- |
| [`set_eng_float_format`](https://pandas.pydata.org/docs/reference/api/pandas.set_eng_float_format.html#pandas.set_eng_float_format "(pandasref에서)")([accuracy, use_eng_prefix]) | (사용 중단됨) DataFrame의 부동소수점 표현을 SI 표기법으로 서식화합니다. |
