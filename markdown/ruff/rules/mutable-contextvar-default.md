<!-- 원문: https://docs.astral.sh/ruff/rules/mutable-contextvar-default/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# mutable-contextvar-default (B039)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/0.8.0">0.8.0</a>에서 추가 ·
분류: [suspicious](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27mutable-contextvar-default%27%20OR%20B039)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_bugbear%2Frules%2Fmutable_contextvar_default.rs#L57" target="_blank">소스 보기</a>
</small>

**[flake8-bugbear](../rules.md#flake8-bugbear-b)** 린터에서 가져온 규칙입니다.

## 하는 일

`ContextVar`의 기본값으로 가변 객체를 사용하는 것을 검사합니다.

## 왜 나쁜가요?

`ContextVar`의 기본값은 `ContextVar`가 정의될 때 한 번만 평가됩니다.

그 후 `ContextVar`에 대한 모든 `.get()` 메서드 호출이 같은 가변 객체를 공유합니다. 객체를 수정하면 그 수정 내용이 호출 간에 유지되어 예상치 못한 동작으로 이어질 수 있습니다.

대신 불변 데이터 구조를 사용하세요. 또는 `None`을 기본값으로 받고, 호출할 때마다 `.set()` 메서드를 사용하여 새로운 가변 객체를 초기화하세요.

[`lint.flake8-bugbear.extend-immutable-calls`][lint.flake8-bugbear.extend-immutable-calls] 구성 옵션을 사용하면 표준 라이브러리 밖의 타입을 불변으로 지정할 수 있습니다.

## 예제

```python
from contextvars import ContextVar


cv: ContextVar[list] = ContextVar("cv", default=[])
```

다음과 같이 고칩니다.

```python
from contextvars import ContextVar


cv: ContextVar[list | None] = ContextVar("cv", default=None)

...

if cv.get() is None:
    cv.set([])
```

## 옵션

- [`lint.flake8-bugbear.extend-immutable-calls`][lint.flake8-bugbear.extend-immutable-calls]

## 참고 자료

- [Python 문서: `contextvars` - 컨텍스트 변수](https://docs.python.org/3/library/contextvars.html)

[lint.flake8-bugbear.extend-immutable-calls]: ../settings.md#lint_flake8-bugbear_extend-immutable-calls
