<!-- 원문: https://docs.astral.sh/ruff/rules/direct-logger-instantiation/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# direct-logger-instantiation (LOG001)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.2.0">v0.2.0</a>에서 추가 ·
분류: [correctness](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27direct-logger-instantiation%27%20OR%20LOG001)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_logging%2Frules%2Fdirect_logger_instantiation.rs#L45" target="_blank">소스 보기</a>
</small>

**[flake8-logging](../rules.md#flake8-logging-log)** 린터에서 가져온 규칙입니다.

경우에 따라 자동으로 수정할 수 있습니다.

## 하는 일

`logging.getLogger()`를 사용하지 않고 `logging.Logger`를 직접 인스턴스화하는지 검사합니다.

## 왜 나쁜가요?

[Logger 객체][Logger Objects] 문서에는 다음과 같이 나와 있습니다.

> Logger는 절대로(NEVER) 직접 인스턴스화해서는 안 되며, 항상 모듈 수준 함수
> `logging.getLogger(name)`을 통해 인스턴스화해야 한다는 점에 유의하세요.

로거를 직접 인스턴스화하면 로거 트리에 추가되지 않으며 모든 구성을 우회합니다. 이 로거에 기록된 메시지는 필터링이나 포매팅을 건너뛰고 "최후의 핸들러(handler of last resort)"로만 전송됩니다.

## 예제

```python
import logging

logger = logging.Logger(__name__)
```

다음과 같이 고칩니다.

```python
import logging

logger = logging.getLogger(__name__)
```

## 수정 안전성

`Logger`를 `getLogger`로 변경하면 로거가 로깅 트리에 추가되어 프로그램의 동작이 바뀌므로 이 수정은 항상 안전하지 않습니다.

[logger objects]: https://docs.python.org/3/library/logging.html#logger-objects
