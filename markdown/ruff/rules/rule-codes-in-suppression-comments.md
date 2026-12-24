<!-- 원문: https://docs.astral.sh/ruff/rules/rule-codes-in-suppression-comments/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# rule-codes-in-suppression-comments (RUF106)

<small>
미리 보기(<a href="https://github.com/astral-sh/ruff/releases/tag/0.15.22">0.15.22</a>부터) ·
분류: [style](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27rule-codes-in-suppression-comments%27%20OR%20RUF106)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fruff%2Frules%2Frule_codes_in_suppression_comments.rs#L28" target="_blank">소스 보기</a>
</small>

항상 자동으로 수정할 수 있습니다.

[미리 보기](../preview.md) 단계의 불안정한 규칙입니다. 사용하려면 `--preview` 플래그가 필요합니다.

## 하는 일

Ruff 전용 억제 주석에 있는 규칙 코드를 검사합니다.

## 왜 나쁜가요?

사람이 읽을 수 있는 규칙 이름은 규칙 코드보다 이해하기 쉽습니다. 이름을 사용하면 읽는 사람이 각 코드의 의미를 찾아볼 필요도 없습니다.

이 규칙은 `ruff: ignore`, `ruff: file-ignore`, `ruff: disable`, `ruff: enable` 주석에 적용됩니다.

## 예제

```python
import os  # ruff: ignore[F401]
```

다음과 같이 고칩니다.

```python
import os  # ruff: ignore[unused-import]
```
