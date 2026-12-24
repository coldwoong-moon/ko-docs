<!-- 원문: https://docs.astral.sh/ruff/rules/expressions-in-star-assignment/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# expressions-in-star-assignment (F621)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.32">v0.0.32</a>에서 추가 ·
분류: [correctness](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27expressions-in-star-assignment%27%20OR%20F621)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpyflakes%2Frules%2Fstarred_expressions.rs#L21" target="_blank">소스 보기</a>
</small>

**[Pyflakes](../rules.md#pyflakes-f)** 린터에서 가져온 규칙입니다.

## 하는 일

별표가 붙은 할당 문에서 너무 많은 표현식을 사용하는지 검사합니다.

## 왜 나쁜가요?

할당 문에서 별표 표현식은 이터러블을 언패킹하는 데 사용할 수 있습니다.

Python 3에서는 별표 표현식 앞에 `1 << 8`개를 초과하는 할당이 허용되지 않으며, 별표 표현식 뒤에 `1 << 24`개를 초과하는 표현식이 허용되지 않습니다.

## 참고 자료

- [PEP 3132 – Extended Iterable Unpacking](https://peps.python.org/pep-3132/)
