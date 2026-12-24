<!-- 원문: https://docs.astral.sh/ruff/rules/file-path-as-logger-name/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# file-path-as-logger-name (LOG002)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.2.0">v0.2.0</a>에서 추가 ·
분류: [suspicious](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27file-path-as-logger-name%27%20OR%20LOG002)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_logging%2Frules%2Ffile_path_as_logger_name.rs#L48" target="_blank">소스 보기</a>
</small>

**[flake8-logging](../rules.md#flake8-logging-log)** 린터에서 가져온 규칙입니다.

경우에 따라 자동으로 수정할 수 있습니다.

## 하는 일

`logging.getLogger()`의 인수로 `__cached__`와 `__file__`을 사용하는 것을 검사합니다.

## 왜 나쁜가요?

[로깅 문서][logging documentation]는 다음 패턴을 권장합니다.

```python
logging.getLogger(__name__)
```

여기서 `__name__`은 `foo.bar`와 같은 정규화된 전체 모듈 이름이며, 이것이 로거 이름에 의도된 형식입니다.

이 규칙은 비슷한 모듈 수준 던더 상수를 실수로 사용했을 가능성이 있는 경우를 탐지합니다.

- `__cached__` - `foo/__pycache__/bar.cpython-311.pyc`와 같은, 모듈의 컴파일된 버전의 경로 이름.
- `__file__` - `foo/bar.py`와 같은, 모듈의 경로 이름.

## 예제

```python
import logging

logger = logging.getLogger(__file__)
```

다음과 같이 고칩니다.

```python
import logging

logger = logging.getLogger(__name__)
```

## 수정 안전성

`getLogger`의 인수를 변경하면 받게 되는 로거 객체가 바뀌고 그에 따라 프로그램의 동작도 바뀔 수 있으므로 이 수정은 항상 안전하지 않습니다.

[logging documentation]: https://docs.python.org/3/library/logging.html#logger-objects
