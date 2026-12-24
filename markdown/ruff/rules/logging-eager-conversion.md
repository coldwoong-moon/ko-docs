<!-- 원문: https://docs.astral.sh/ruff/rules/logging-eager-conversion/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# logging-eager-conversion (RUF065)

<small>
미리 보기(<a href="https://github.com/astral-sh/ruff/releases/tag/0.13.2">0.13.2</a>부터) ·
분류: [performance](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27logging-eager-conversion%27%20OR%20RUF065)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fruff%2Frules%2Flogging_eager_conversion.rs#L65" target="_blank">소스 보기</a>
</small>

[미리 보기](../preview.md) 단계의 불안정한 규칙입니다. 사용하려면 `--preview` 플래그가 필요합니다.

## 하는 일

`logging` 호출의 인수를 미리 문자열로 변환하는 것을 검사합니다.

## 왜 나쁜가요?

`logging` 호출의 인수는 자동으로 문자열로 서식화되므로, 인수를 전달하기 전에 미리 서식화하는 것은 불필요하고 효율도 떨어집니다.

## 알려진 문제

이 규칙은 휴리스틱을 사용하여 `logging` 모듈의 사용을 탐지합니다. 구체적으로 다음과 일치하는지 확인합니다.

- `logging` 모듈 자체의 사용(예: `import logging; logging.info(...)`).
- `flask.current_app.logger`의 사용(예: `from flask import current_app; current_app.logger.info(...)`).
- 이름이 `log`로 시작하거나 `logger` 또는 `logging`으로 끝나는 객체를
    정의된 파일과 같은 파일에서 사용하는 경우(예: `logger = logging.getLogger(); logger.info(...)`).
- [`lint.logger-objects`][lint.logger-objects] 설정을 통해 로거로 표시된 임포트된 객체. 이 설정을
    사용하면 공유 로거 객체에도 이러한 규칙을 강제할 수 있습니다(예: [`lint.logger-objects`][lint.logger-objects]가
    `["module.logger"]`로 설정된 경우 `from module import logger; logger.info(...)`).

## 예제

```python
import logging

logging.basicConfig(format="%(message)s", level=logging.INFO)

user = "Maria"

logging.info("%s - Something happened", str(user))
```

다음과 같이 고칩니다.

```python
import logging

logging.basicConfig(format="%(message)s", level=logging.INFO)

user = "Maria"

logging.info("%s - Something happened", user)
```

## 옵션

- [`lint.logger-objects`][lint.logger-objects]

## 참고 자료

- [Python 문서: `logging`](https://docs.python.org/3/library/logging.html)
- [Python 문서: 최적화](https://docs.python.org/3/howto/logging.html#optimization)

[lint.logger-objects]: ../settings.md#lint_logger-objects
