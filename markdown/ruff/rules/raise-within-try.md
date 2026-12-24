<!-- 원문: https://docs.astral.sh/ruff/rules/raise-within-try/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# raise-within-try (TRY301)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.233">v0.0.233</a>에서 추가 ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27raise-within-try%27%20OR%20TRY301)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Ftryceratops%2Frules%2Fraise_within_try.rs#L53" target="_blank">소스 보기</a>
</small>

**[tryceratops](../rules.md#tryceratops-try)** 린터에서 가져온 규칙입니다.

## 하는 일

`try` 블록 안의 `raise` 문을 검사합니다. 해당 `try` 문 자체가 잡는 예외를 던지는 `raise`만 지적합니다.

## 왜 나쁜가요?

같은 `try` 블록 안에서 예외를 발생시키고 잡는 것은 중복입니다. `try` 블록을 아예 쓰지 않도록 코드를 리팩터링할 수 있기 때문입니다.

또는 `raise`를 내부 함수로 옮겨 여러 호출 위치에서 예외를 재사용할 수도 있습니다.

## 예제

```python
def bar():
    pass


def foo():
    try:
        a = bar()
        if not a:
            raise ValueError
    except ValueError:
        raise
```

다음과 같이 고칩니다.

```python
def bar():
    raise ValueError


def foo():
    try:
        a = bar()  # refactored `bar` to raise `ValueError`
    except ValueError:
        raise
```
