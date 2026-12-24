<!-- 원문: https://docs.astral.sh/ruff/rules/multiple-starred-expressions/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# multiple-starred-expressions (F622)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.32">v0.0.32</a>에서 추가 ·
분류: [correctness](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27multiple-starred-expressions%27%20OR%20F622)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpyflakes%2Frules%2Fstarred_expressions.rs#L48" target="_blank">소스 보기</a>
</small>

**[Pyflakes](../rules.md#pyflakes-f)** 린터에서 가져온 규칙입니다.

## 하는 일

할당문에서 별표 표현식을 여러 개 사용하는 것을 검사합니다.

## 왜 나쁜가요?

할당문에서 별표 표현식을 사용하여 이터러블을 언패킹할 수 있습니다. 할당의 왼쪽 항에 별표 표현식을 두 개 이상 포함하면 어느 표현식이 나머지 값을 받아야 하는지 불분명하므로 `SyntaxError`가 발생합니다.

## 예제

```python
*foo, *bar, baz = (1, 2, 3)
```

## 참고 자료

- [PEP 3132 – Extended Iterable Unpacking](https://peps.python.org/pep-3132/)
