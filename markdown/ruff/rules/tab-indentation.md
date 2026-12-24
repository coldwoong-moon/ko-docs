<!-- 원문: https://docs.astral.sh/ruff/rules/tab-indentation/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# tab-indentation (W191)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.254">v0.0.254</a>에서 추가 ·
분류: [formatting](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27tab-indentation%27%20OR%20W191)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpycodestyle%2Frules%2Ftab_indentation.rs#L27" target="_blank">소스 보기</a>
</small>

**[pycodestyle](../rules.md#pycodestyle-e-w)** 린터에서 가져온 규칙입니다.

## 하는 일

탭을 사용하는 들여쓰기를 검사합니다.

## 왜 나쁜가요?

[PEP 8]에 따르면 탭보다 공백을 사용하는 것이 좋습니다(이미 탭으로 들여쓴 코드와 일관성을 유지하기 위해 사용하는 경우는 예외).

## 포매터 호환성

이 규칙을 [포매터][formatter]와 함께 사용하지 않는 것이 좋습니다. 포매터가 일관된 들여쓰기를 강제하므로 이 규칙은 불필요해집니다.

또한 이 규칙은 `format.indent-style="tab"`을 사용하는 경우 [포매터][formatter]와 호환되지 않습니다.

[formatter]: https://docs.astral.sh/ruff/formatter
[pep 8]: https://peps.python.org/pep-0008/#tabs-or-spaces
