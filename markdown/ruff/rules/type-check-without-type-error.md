<!-- 원문: https://docs.astral.sh/ruff/rules/type-check-without-type-error/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# type-check-without-type-error (TRY004)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.230">v0.0.230</a>에서 추가 ·
분류: [style](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27type-check-without-type-error%27%20OR%20TRY004)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Ftryceratops%2Frules%2Ftype_check_without_type_error.rs#L39" target="_blank">소스 보기</a>
</small>

**[tryceratops](../rules.md#tryceratops-try)** 린터에서 가져온 규칙입니다.

## 하는 일

`TypeError`를 발생시키지 않는 타입 검사를 검사합니다.

## 왜 나쁜가요?

Python 문서에서는 부적절한 타입을 만나면 `TypeError`를 발생시켜야 한다고 명시합니다.

## 예제

```python
def foo(n: int):
    if isinstance(n, int):
        pass
    else:
        raise ValueError("n must be an integer")
```

다음과 같이 고칩니다.

```python
def foo(n: int):
    if isinstance(n, int):
        pass
    else:
        raise TypeError("n must be an integer")
```

## 참고 자료

- [Python 문서: `TypeError`](https://docs.python.org/3/library/exceptions.html#TypeError)
