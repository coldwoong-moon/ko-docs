<!-- 원문: https://docs.astral.sh/ruff/rules/invalid-pyproject-toml/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# invalid-pyproject-toml (RUF200)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.271">v0.0.271</a>에서 추가 ·
분류: [correctness](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27invalid-pyproject-toml%27%20OR%20RUF200)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fruff%2Frules%2Finvalid_pyproject_toml.rs#L40" target="_blank">소스 보기</a>
</small>

## 하는 일

관련 PEP의 스키마를 준수하지 않는 pyproject.toml을 검사합니다.

## 왜 나쁜가요?

프로젝트에 유효하지 않은 메타데이터나 구성이 있어도 알아차리지 못할 수 있습니다.

## 예제

```toml
[project]
name = "crab"
version = "1.0.0"
authors = ["Ferris the Crab <ferris@example.org>"]
```

다음과 같이 고칩니다.

```toml
[project]
name = "crab"
version = "1.0.0"
authors = [
  { name = "Ferris the Crab", email = "ferris@example.org" }
]
```

## 참고 자료

- [pyproject.toml의 `[project]` 명세](https://packaging.python.org/en/latest/specifications/declaring-project-metadata/)
- [pyproject.toml의 `[build-system]` 명세](https://peps.python.org/pep-0518/)
- [초안이지만 구현된 라이선스 선언 확장](https://peps.python.org/pep-0639)
