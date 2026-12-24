<!-- 원문: https://docs.astral.sh/ruff/rules/possibly-missing-f-string-prefix/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# possibly-missing-f-string-prefix (RUF027)

<small>
미리 보기(<a href="https://github.com/astral-sh/ruff/releases/tag/v0.2.1">v0.2.1</a>부터) ·
분류: [suspicious](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27possibly-missing-f-string-prefix%27%20OR%20RUF027)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fruff%2Frules%2Fpossibly_missing_f_string_prefix.rs#L69" target="_blank">소스 보기</a>
</small>

항상 자동으로 수정할 수 있습니다.

[미리 보기](../preview.md) 단계의 불안정한 규칙입니다. 사용하려면 `--preview` 플래그가 필요합니다.

## 하는 일

f-string으로 쓰려던 것처럼 보이지만 `f` 접두사가 누락된 문자열을 찾습니다.

## 왜 나쁜가요?

중괄호 안의 표현식은 문자열에 `f` 접두사가 있을 때만 평가됩니다.

## 세부 사항

f-string과 비슷한 문법을 포함하고 있어도 f-string으로 의도된 것이 아닌 문자열 리터럴이 많이 있을 수 있습니다. 따라서 이 린트는 다음 조건 중 하나에 해당하는 문자열을 모두 무시합니다.

1. 문자열이 독립된 표현식입니다. 예를 들어 이 규칙은 모든 docstring을 무시합니다.
1. 문자열이 함수 호출의 일부이고, 그 인수 이름이 적어도 하나의 변수와 일치합니다
    (예: `format("Message: {value}", value="Hello World")`)
1. 문자열(또는 문자열의 부모 표현식)에 직접 메서드 호출이 있습니다
    (예: `"{value}".format(...)`)
1. 문자열에 `{...}` 표현식 부분이 없거나 유효하지 않은 f-string 문법을 사용합니다.
1. 문자열이 스코프에 없는 변수를 참조하거나, 변수를 전혀 캡처하지 않습니다.
1. f-string일 수 있는 문자열의 서식 지정자 중 하나라도 유효하지 않습니다.
1. 문자열이 평가된 f-string이 아니라 템플릿 문자열을 기대하는 것으로 알려진 함수 호출의
    일부입니다. 예를 들어 [`logging`][logging] 호출, [`gettext`][gettext] 호출 또는
    [FastAPI 경로][FastAPI path]가 있습니다.

## 예제

```python
name = "Sarah"
day_of_week = "Tuesday"
print("Hello {name}! It is {day_of_week} today!")
```

다음과 같이 고칩니다.

```python
name = "Sarah"
day_of_week = "Tuesday"
print(f"Hello {name}! It is {day_of_week} today!")
```

## 수정 안전성

이 수정은 항상 프로그램의 동작을 바꾸며, 위에서 설명한 예방 조치에도 불구하고 이는 바람직하지 않을 수 있습니다. 따라서 이 수정은 항상 안전하지 않은 것으로 표시됩니다.

## 옵션

- [`lint.logger-objects`][lint.logger-objects]

[fastapi path]: https://fastapi.tiangolo.com/tutorial/path-params/
[gettext]: https://docs.python.org/3/library/gettext.html
[lint.logger-objects]: ../settings.md#lint_logger-objects
[logging]: https://docs.python.org/3/howto/logging-cookbook.html#using-particular-formatting-styles-throughout-your-application
