<!-- 원문: https://docs.astral.sh/ruff/rules/unknown-rule-in-suppression-comment/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# unknown-rule-in-suppression-comment (RUF102)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/0.15.0">0.15.0</a>에서 추가 ·
분류: [suspicious](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27unknown-rule-in-suppression-comment%27%20OR%20RUF102)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fruff%2Frules%2Funknown_rule_in_suppression_comment.rs#L67" target="_blank">소스 보기</a>
</small>

항상 자동으로 수정할 수 있습니다.

## 하는 일

억제 주석에서 알 수 없는 규칙 이름과 코드를 검사합니다.

## 왜 나쁜가요?

억제 주석에 있는 알 수 없는 규칙은 아무런 쓸모가 없으며 오래된 억제임을 나타낼 수 있습니다.

## 예제

```python
import os  # noqa: XYZ999
import sys  # ruff: ignore[unknown-rule]
```

다음과 같이 고칩니다.

```python
import os
import sys
```

또는 여전히 필요한 유효한 코드가 있으면 다음과 같이 사용하세요.

```python
import os  # noqa: E402
import sys  # ruff: ignore[E402]
```

## 수정 안전성

억제 주석 전체가 제거되고 같은 줄에 다른 중첩된 주석이 있는 경우 이 규칙의 수정은 안전하지 않은 것으로 표시됩니다. 이러한 주석을 제거하면 제거된 주석의 앞뒤에 있는 다른 억제 주석의 동작이 바뀔 수 있습니다.

## 옵션

이 규칙은 다른 도구에서 유효한 코드라도 Ruff가 알지 못하는 규칙 코드이면 지적합니다. 다음 옵션으로 알려진 "외부" 규칙 코드의 목록을 구성하면 Ruff가 이러한 코드를 무시하게 할 수 있습니다.

- [`lint.external`][lint.external]

[lint.external]: ../settings.md#lint_external
