<!-- 원문: https://docs.astral.sh/ruff/rules/misplaced-bare-raise/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# misplaced-bare-raise (PLE0704)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/0.5.0">0.5.0</a>에서 추가 ·
분류: [suspicious](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27misplaced-bare-raise%27%20OR%20PLE0704)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpylint%2Frules%2Fmisplaced_bare_raise.rs#L44" target="_blank">소스 보기</a>
</small>

**[Pylint](../rules.md#pylint-pl)** 린터에서 가져온 규칙입니다.

## 하는 일

예외 처리기 밖에 있는, 예외를 지정하지 않은 `raise` 문을 검사합니다.

## 왜 나쁜가요?

예외 객체를 지정하지 않은 `raise` 문은 현재 스코프에서 마지막으로 활성화된 예외를 다시 발생시키며, 보통 예외 처리기 안에서 잡은 예외를 다시 발생시키는 데 사용합니다.

예외를 지정하지 않은 `raise`를 예외 처리기 밖에서 사용하면 활성 예외가 없으므로 오류가 발생합니다.

`finally` 블록 안에서 예외를 지정하지 않은 `raise`는 일부 경우(즉 `try` 블록 안에서 예외가 발생한 경우)에는 작동하지만, 혼란스러운 동작으로 이어질 수 있으므로 피해야 합니다.

## 예제

```python
from typing import Any


def is_some(obj: Any) -> bool:
    if obj is None:
        raise
```

다음과 같이 고칩니다.

```python
from typing import Any


def is_some(obj: Any) -> bool:
    if obj is None:
        raise ValueError("`obj` cannot be `None`")
```
