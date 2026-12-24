<!-- 원문: https://docs.astral.sh/ruff/rules/reimplemented-container-builtin/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# reimplemented-container-builtin (PIE807)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.208">v0.0.208</a>에서 추가 ·
분류: [style](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27reimplemented-container-builtin%27%20OR%20PIE807)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_pie%2Frules%2Freimplemented_container_builtin.rs#L43" target="_blank">소스 보기</a>
</small>

**[flake8-pie](../rules.md#flake8-pie-pie)** 린터에서 가져온 규칙입니다.

경우에 따라 자동으로 수정할 수 있습니다.

## 하는 일

내장 `list` 또는 `dict`로 바꿀 수 있는 람다를 검사합니다.

## 왜 나쁜가요?

내장 컨테이너를 사용하는 것이 리터럴을 람다로 감싸는 것보다 더 간결하고 관용적입니다.

## 예제

```python
from dataclasses import dataclass, field


@dataclass
class Foo:
    bar: list[int] = field(default_factory=lambda: [])
    baz: dict[str, int] = field(default_factory=lambda: {})
```

다음과 같이 고칩니다.

```python
from dataclasses import dataclass, field


@dataclass
class Foo:
    bar: list[int] = field(default_factory=list)
    baz: dict[str, int] = field(default_factory=dict)
```

## 참고 자료

- [Python 문서: `list`](https://docs.python.org/3/builtins/functions.html#func-list)
- [Python 문서: `dict`](https://docs.python.org/3/builtins/functions.html#func-dict)
