<!-- 원문: https://docs.astral.sh/ruff/rules/verbose-raise/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# verbose-raise (TRY201)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.231">v0.0.231</a>에서 추가 ·
분류: [complexity](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27verbose-raise%27%20OR%20TRY201)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Ftryceratops%2Frules%2Fverbose_raise.rs#L39" target="_blank">소스 보기</a>
</small>

**[tryceratops](../rules.md#tryceratops-try)** 린터에서 가져온 규칙입니다.

항상 자동으로 수정할 수 있습니다.

## 하는 일

`raise` 문에서 불필요한 예외 이름을 검사합니다.

## 왜 나쁜가요?

예외를 다시 발생시키는 경우 `raise` 문에 예외 이름을 지정하는 것은 중복입니다.

## 예제

```python
def foo():
    try:
        ...
    except ValueError as exc:
        raise exc
```

다음과 같이 고칩니다.

```python
def foo():
    try:
        ...
    except ValueError:
        raise
```

## 수정 안전성

이 규칙의 수정은 `except` 문과 `raise` 문 사이에서 가려진 바인딩된 예외를 제대로 처리하지 못하므로 안전하지 않은 것으로 표시됩니다.
