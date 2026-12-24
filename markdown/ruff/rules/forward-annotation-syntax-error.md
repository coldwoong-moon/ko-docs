<!-- 원문: https://docs.astral.sh/ruff/rules/forward-annotation-syntax-error/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# forward-annotation-syntax-error (F722)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.39">v0.0.39</a>에서 추가 ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27forward-annotation-syntax-error%27%20OR%20F722)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpyflakes%2Frules%2Fforward_annotation_syntax_error.rs#L27" target="_blank">소스 보기</a>
</small>

**[Pyflakes](../rules.md#pyflakes-f)** 린터에서 가져온 규칙입니다.

## 하는 일

유효하지 않은 문법이 포함된 전방 어노테이션을 검사합니다.

## 왜 나쁜가요?

Python에서는 아직 정의되지 않은 타입을 참조할 수 있도록 타입 어노테이션을 문자열 리터럴로 따옴표에 넣을 수 있으며, 이를 "전방 참조(forward reference)"라고 합니다.

하지만 이렇게 따옴표로 묶은 어노테이션은 유효한 Python 표현식이어야 합니다. 따옴표로 묶은 어노테이션에 유효하지 않은 문법을 사용하면 `SyntaxError`가 발생하지는 않지만, 타입 검사를 수행할 때 오류가 발생합니다.

## 예제

```python
def foo() -> "/": ...
```

## 참고 자료

- [PEP 563 – Postponed Evaluation of Annotations](https://peps.python.org/pep-0563/)
