<!-- 원문: https://docs.astral.sh/ruff/rules/useless-try-except/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# useless-try-except (TRY203)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/0.7.0">0.7.0</a>에서 추가 ·
분류: [complexity](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27useless-try-except%27%20OR%20TRY203)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Ftryceratops%2Frules%2Fuseless_try_except.rs#L32" target="_blank">소스 보기</a>
</small>

**[tryceratops](../rules.md#tryceratops-try)** 린터에서 가져온 규칙입니다.

## 하는 일

예외 처리기 안에서 즉시 `raise`를 사용하는지 검사합니다.

## 왜 나쁜가요?

예외를 잡자마자 다시 발생시키기만 하는 것은 아무런 효과가 없습니다. 대신 오류 처리 코드를 제거하고, 불필요한 `try`-`except` 블록 없이 예외가 위로 전파되게 하세요.

## 예제

```python
def foo():
    try:
        bar()
    except NotImplementedError:
        raise
```

다음과 같이 고칩니다.

```python
def foo():
    bar()
```
