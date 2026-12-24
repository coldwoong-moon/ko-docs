<!-- 원문: https://docs.astral.sh/ruff/rules/star-arg-after-keyword/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# star-arg-after-keyword (B026)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.109">v0.0.109</a>에서 추가 ·
분류: [suspicious](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27star-arg-after-keyword%27%20OR%20B026)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_bugbear%2Frules%2Fstar_arg_after_keyword.rs#L49" target="_blank">소스 보기</a>
</small>

**[flake8-bugbear](../rules.md#flake8-bugbear-b)** 린터에서 가져온 규칙입니다.

## 하는 일

키워드 인수를 제공한 뒤 별표 인수 언패킹을 사용하는 함수 호출을 검사합니다.

## 왜 나쁜가요?

Python에서는 별표 인수 언패킹을 사용하여 인수의 리스트나 튜플을 함수에 전달할 수 있습니다.

키워드 인수 뒤에 별표 인수를 제공하면 혼란스러운 동작이 발생할 수 있으며, 이 방식은 하위 호환성을 위해서만 지원됩니다.

## 예제

```python
def foo(x, y, z):
    return x, y, z


foo(1, 2, 3)  # (1, 2, 3)
foo(1, *[2, 3])  # (1, 2, 3)
# foo(x=1, *[2, 3])  # TypeError
# foo(y=2, *[1, 3])  # TypeError
foo(z=3, *[1, 2])  # (1, 2, 3)  # No error, but confusing!
```

다음과 같이 고칩니다.

```python
def foo(x, y, z):
    return x, y, z


foo(1, 2, 3)  # (1, 2, 3)
foo(x=1, y=2, z=3)  # (1, 2, 3)
foo(*[1, 2, 3])  # (1, 2, 3)
foo(*[1, 2], 3)  # (1, 2, 3)
```

## 참고 자료

- [Python 문서: 호출](https://docs.python.org/3/reference/expressions.html#calls)
- [키워드 인수 뒤의 이터러블 인수 언패킹을 금지해야 하는가?](https://github.com/python/cpython/issues/82741)
