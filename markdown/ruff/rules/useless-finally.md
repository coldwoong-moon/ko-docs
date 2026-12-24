<!-- 원문: https://docs.astral.sh/ruff/rules/useless-finally/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# useless-finally (RUF072)

<small>
미리 보기(<a href="https://github.com/astral-sh/ruff/releases/tag/0.15.8">0.15.8</a>부터) ·
분류: [complexity](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27useless-finally%27%20OR%20RUF072)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fruff%2Frules%2Fuseless_finally.rs#L62" target="_blank">소스 보기</a>
</small>

경우에 따라 자동으로 수정할 수 있습니다.

[미리 보기](../preview.md) 단계의 불안정한 규칙입니다. 사용하려면 `--preview` 플래그가 필요합니다.

## 하는 일

`pass` 또는 `...` 문만 포함하는 `finally` 절을 검사합니다.

## 왜 나쁜가요?

비어 있는 `finally` 절은 아무 일도 하지 않으며 불필요한 잡음만 더합니다. `try` 문에 `except`나 `else` 절이 있으면 `finally` 절을 그냥 제거할 수 있습니다. 단독 `try/finally`이면 `try` 문 전체를 그 본문으로 바꿀 수 있습니다.

## 예제

```python
try:
    foo()
except Exception:
    bar()
finally:
    pass
```

다음과 같이 고칩니다.

```python
try:
    foo()
except Exception:
    bar()
```

## 예제

```python
try:
    foo()
finally:
    pass
```

다음과 같이 고칩니다.

```python
foo()
```

## 함께 보기

- \[`needless-else`\]\[RUF047\]: `try`(및 다른 문)에서 비어 있는 `else` 절을 제거합니다. 두 규칙이 같은 `try` 문에서 모두 발동할 수 있습니다.
- \[`suppressible-exception`\]\[SIM105\]: `try/except: pass`를 `contextlib.suppress()`로 다시 작성합니다. `finally` 절이 있는 동안에는 적용되지 않으므로 RUF072가 먼저 이를 제거해야 합니다.
- \[`useless-try-except`\]\[TRY203\]: 예외를 다시 발생시키기만 하는 `try/except`를 지적합니다.
