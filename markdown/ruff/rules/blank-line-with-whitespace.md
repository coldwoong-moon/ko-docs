<!-- 원문: https://docs.astral.sh/ruff/rules/blank-line-with-whitespace/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# blank-line-with-whitespace (W293)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.253">v0.0.253</a>에서 추가 ·
분류: [formatting](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27blank-line-with-whitespace%27%20OR%20W293)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpycodestyle%2Frules%2Ftrailing_whitespace.rs#L73" target="_blank">소스 보기</a>
</small>

**[pycodestyle](../rules.md#pycodestyle-e-w)** 린터에서 가져온 규칙입니다.

항상 자동으로 수정할 수 있습니다.

## 하는 일

빈 줄에 있는 불필요한 공백을 검사합니다.

## 왜 나쁜가요?

[PEP 8]에 따르면 "어디에서든 후행 공백을 피하세요. 보통 눈에 보이지 않으므로 혼란을 줄 수 있습니다"

## 예제

```python
class Foo(object):\n    \n    bang = 12
```

다음과 같이 고칩니다.

```python
class Foo(object):\n\n    bang = 12
```

## 수정 안전성

공백이 여러 줄 문자열 안에 있으면 이를 제거할 때 문자열의 내용이 바뀌므로 이 수정은 안전하지 않은 것으로 표시됩니다.

[pep 8]: https://peps.python.org/pep-0008/#other-recommendations
