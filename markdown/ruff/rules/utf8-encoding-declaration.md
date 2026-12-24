<!-- 원문: https://docs.astral.sh/ruff/rules/utf8-encoding-declaration/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# utf8-encoding-declaration (UP009)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.155">v0.0.155</a>에서 추가 ·
분류: [complexity](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27utf8-encoding-declaration%27%20OR%20UP009)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpyupgrade%2Frules%2Funnecessary_coding_comment.rs#L32" target="_blank">소스 보기</a>
</small>

**[pyupgrade](../rules.md#pyupgrade-up)** 린터에서 가져온 규칙입니다.

항상 자동으로 수정할 수 있습니다.

## 하는 일

불필요한 UTF-8 인코딩 선언을 검사합니다.

## 왜 나쁜가요?

[PEP 3120]에 따라 UTF-8이 기본 인코딩이므로 UTF-8 인코딩 선언은 불필요합니다.

## 예제

```python
# -*- coding: utf-8 -*-
print("Hello, world!")
```

다음과 같이 고칩니다.

```python
print("Hello, world!")
```

[pep 3120]: https://peps.python.org/pep-3120/
