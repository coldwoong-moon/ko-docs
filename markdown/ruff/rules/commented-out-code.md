<!-- 원문: https://docs.astral.sh/ruff/rules/commented-out-code/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# commented-out-code (ERA001)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.145">v0.0.145</a>에서 추가 ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27commented-out-code%27%20OR%20ERA001)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Feradicate%2Frules%2Fcommented_out_code.rs#L33" target="_blank">소스 보기</a>
</small>

**[eradicate](../rules.md#eradicate-era)** 린터에서 가져온 규칙입니다.

## 하는 일

주석 처리된 Python 코드를 검사합니다.

## 왜 나쁜가요?

주석 처리된 코드는 죽은 코드이며 실수로 포함되는 경우가 많습니다. 제거해야 합니다.

## 알려진 문제

Python 코드처럼 보이지만 실제로는 Python 코드가 아닌 주석을 검사할 때 거짓 양성이 나오기 쉽습니다([#4845]).

## 예제

```python
# print("Hello, world!")
```

## 옵션

- [`lint.task-tags`][lint.task-tags]

[#4845]: https://github.com/astral-sh/ruff/issues/4845
[lint.task-tags]: ../settings.md#lint_task-tags
