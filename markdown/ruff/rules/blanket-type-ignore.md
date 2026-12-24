<!-- 원문: https://docs.astral.sh/ruff/rules/blanket-type-ignore/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# blanket-type-ignore (PGH003)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.187">v0.0.187</a>에서 추가 ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27blanket-type-ignore%27%20OR%20PGH003)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpygrep_hooks%2Frules%2Fblanket_type_ignore.rs#L45" target="_blank">소스 보기</a>
</small>

**[pygrep-hooks](../rules.md#pygrep-hooks-pgh)** 린터에서 가져온 규칙입니다.

## 하는 일

특정 타입 경고를 대상으로 하지 않고 모든 타입 경고를 억제하는 `type: ignore` 어노테이션을 검사합니다.

## 왜 나쁜가요?

모든 경고를 억제하면 코드의 문제가 가려질 수 있습니다.

포괄적인 `type: ignore` 어노테이션은 어떤 경고를 억제하려는 것인지 명확히 하지 않으므로 해석하고 유지 관리하기도 더 어렵습니다.

## 예제

```python
from foo import secrets  # type: ignore
```

다음과 같이 고칩니다.

```python
from foo import secrets  # type: ignore[attr-defined]
```

## 참고 자료

Mypy는 이 규칙을 활성화하는 것과 비슷하게 모든 `type: ignore` 어노테이션에 오류 코드를 포함하도록 강제하는 [내장 설정](https://mypy.readthedocs.io/en/stable/error_code_list2.html#check-that-type-ignore-include-an-error-code-ignore-without-code)을 지원합니다.

```toml
[tool.mypy]
enable_error_code = ["ignore-without-code"]
```
