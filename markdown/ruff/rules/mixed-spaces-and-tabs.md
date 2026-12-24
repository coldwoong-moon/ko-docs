<!-- 원문: https://docs.astral.sh/ruff/rules/mixed-spaces-and-tabs/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# mixed-spaces-and-tabs (E101)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.229">v0.0.229</a>에서 추가 ·
분류: [formatting](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27mixed-spaces-and-tabs%27%20OR%20E101)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpycodestyle%2Frules%2Fmixed_spaces_and_tabs.rs#L30" target="_blank">소스 보기</a>
</small>

**[pycodestyle](../rules.md#pycodestyle-e-w)** 린터에서 가져온 규칙입니다.

## 하는 일

들여쓰기에 탭과 공백이 섞여 있는 것을 검사합니다.

## 왜 나쁜가요?

탭과 공백을 절대 섞지 마세요.

Python을 들여쓰는 가장 널리 쓰이는 방법은 공백만 사용하는 것입니다. 두 번째로 널리 쓰이는 방법은 탭만 사용하는 것입니다. 탭과 공백을 섞어 들여쓴 코드는 공백만 사용하도록 변환해야 합니다.

## 예제

```python
if a == 0:\n        a = 1\n\tb = 1
```

다음과 같이 고칩니다.

```python
if a == 0:\n    a = 1\n    b = 1
```
