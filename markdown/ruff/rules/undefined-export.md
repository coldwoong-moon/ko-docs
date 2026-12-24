<!-- 원문: https://docs.astral.sh/ruff/rules/undefined-export/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# undefined-export (F822)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.25">v0.0.25</a>에서 추가 ·
분류: [suspicious](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27undefined-export%27%20OR%20F822)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpyflakes%2Frules%2Fundefined_export.rs#L43" target="_blank">소스 보기</a>
</small>

**[Pyflakes](../rules.md#pyflakes-f)** 린터에서 가져온 규칙입니다.

## 하는 일

`__all__`에 있는 정의되지 않은 이름을 검사합니다.

## 왜 나쁜가요?

Python에서 `__all__` 변수는 모듈을 와일드카드로 임포트할 때(예: `from foo import *`) 내보낼 이름을 정의하는 데 사용합니다. `__all__`에 있는 이름은 모듈에 정의되어 있어야 하지만 문자열로 포함됩니다.

`__all__`에 정의되지 않은 이름을 포함하면 런타임에 모듈을 임포트할 때 `NameError`가 발생할 가능성이 높습니다.

[미리 보기][preview]에서 이 규칙은 `__init__.py` 파일에 있는 정의되지 않은 이름이 패키지의 다른 모듈을 암시적으로 가리키더라도 이를 지적합니다. 암시적 내보내기에 의존하는 사용자는 [`lint.per-file-ignores`][lint.per-file-ignores]를 통해 `__init__.py` 파일에서 이 규칙을 비활성화해야 합니다.

## 예제

```python
from foo import bar


__all__ = ["bar", "baz"]  # undefined name `baz` in `__all__`
```

다음과 같이 고칩니다.

```python
from foo import bar, baz


__all__ = ["bar", "baz"]
```

## 참고 자료

- [Python 문서: `__all__`](https://docs.python.org/3/tutorial/modules.html#importing-from-a-package)

[lint.per-file-ignores]: ../settings.md#lint_per-file-ignores
[preview]: https://docs.astral.sh/ruff/preview/
