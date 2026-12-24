<!-- 원문: https://docs.astral.sh/ruff/rules/complex-structure/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# complex-structure (C901)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.127">v0.0.127</a>에서 추가 ·
분류: [restriction](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27complex-structure%27%20OR%20C901)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fmccabe%2Frules%2Ffunction_is_too_complex.rs#L59" target="_blank">소스 보기</a>
</small>

**[mccabe](../rules.md#mccabe-c90)** 린터에서 가져온 규칙입니다.

## 하는 일

`McCabe` 복잡도가 높은 함수를 검사합니다.

## 왜 나쁜가요?

함수의 `McCabe` 복잡도는 함수의 제어 흐름 그래프가 얼마나 복잡한지를 나타내는 척도입니다. 함수의 결정 지점 수에 1을 더하여 계산합니다. 결정 지점은 프로그램이 둘 이상의 경로 중 하나를 선택하는 코드의 위치입니다.

복잡도가 높은 함수는 이해하고 유지 관리하기 어렵습니다.

## 예제

```python
def normalize_status(status):
    if status == "new":
        return "queued"
    if status == "queued":
        return "running"
    if status == "running":
        return "done"
    if status == "failed":
        return "retry"
    if status == "cancelled":
        return "closed"
    return "unknown"
```

다음과 같이 고칩니다.

```python
STATUS_TRANSITIONS = {
    "new": "queued",
    "queued": "running",
    "running": "done",
    "failed": "retry",
    "cancelled": "closed",
}


def normalize_status(status):
    return STATUS_TRANSITIONS.get(status, "unknown")
```

이 예제에서 처음 코드의 복잡도는 6에 불과하므로, 진단을 발생시키려면 `lint.mccabe.max-complexity`가 5 이하라고 가정한다는 점에 유의하세요.

## 옵션

- [`lint.mccabe.max-complexity`][lint.mccabe.max-complexity]

[lint.mccabe.max-complexity]: ../settings.md#lint_mccabe_max-complexity
