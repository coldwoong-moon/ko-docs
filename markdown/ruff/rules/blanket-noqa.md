<!-- 원문: https://docs.astral.sh/ruff/rules/blanket-noqa/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# blanket-noqa (PGH004)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.200">v0.0.200</a>에서 추가 ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27blanket-noqa%27%20OR%20PGH004)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpygrep_hooks%2Frules%2Fblanket_noqa.rs#L42" target="_blank">소스 보기</a>
</small>

**[pygrep-hooks](../rules.md#pygrep-hooks-pgh)** 린터에서 가져온 규칙입니다.

경우에 따라 자동으로 수정할 수 있습니다.

## 하는 일

특정 진단을 대상으로 하지 않고 모든 진단을 억제하는 `noqa` 어노테이션을 검사합니다.

## 왜 나쁜가요?

모든 진단을 억제하면 코드의 문제가 가려질 수 있습니다.

포괄적인 `noqa` 어노테이션은 어떤 진단을 억제하려는 것인지 명확히 하지 않으므로 해석하고 유지 관리하기도 더 어렵습니다.

## 예제

```python
from .base import *  # noqa
```

다음과 같이 고칩니다.

```python
from .base import *  # noqa: F403
```

## 수정 안전성

이 규칙은 의도하지 않은 것으로 보이는 포괄적인 `noqa` 어노테이션을 수정하려고 시도합니다. 예를 들어 `# noqa F401`이 있으면 `# noqa: F401`처럼 콜론을 삽입하도록 제안합니다.

`noqa` 주석을 수정하는 것은 일반적으로 안전하지만, 그렇게 하면 추가 진단이 발생할 수 있습니다.

## 참고 자료

- [Ruff 문서](https://docs.astral.sh/ruff/configuration/#error-suppression)
