<!-- 원문: https://docs.astral.sh/ruff/rules/bare-except/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# bare-except (E722)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.36">v0.0.36</a>에서 추가 ·
분류: [suspicious](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27bare-except%27%20OR%20E722)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpycodestyle%2Frules%2Fbare_except.rs#L48" target="_blank">소스 보기</a>
</small>

**[pycodestyle](../rules.md#pycodestyle-e-w)** 린터에서 가져온 규칙입니다.

## 하는 일

`try`-`except` 문에서 단독 `except`로 예외를 잡는지 검사합니다.

## 왜 나쁜가요?

단독 `except`는 `KeyboardInterrupt`, `SystemExit`, `Exception` 등을 포함하는 `BaseException`을 잡습니다. `BaseException`을 잡으면 프로그램을 중단하기가(예: Ctrl-C로) 어려워지고 다른 문제가 가려질 수 있습니다.

## 예제

```python
try:
    raise KeyboardInterrupt("You probably don't mean to break CTRL-C.")
except:
    print("But a bare `except` will ignore keyboard interrupts.")
```

다음과 같이 고칩니다.

```python
try:
    do_something_that_might_break()
except MoreSpecificException as e:
    handle_error(e)
```

실제로 알 수 없는 오류를 잡아야 한다면, 일반적인 프로그램 오류는 잡지만 중요한 시스템 예외는 잡지 않는 `Exception`을 사용하세요.

```python
def run_a_function(some_other_fn):
    try:
        some_other_fn()
    except Exception as e:
        print(f"How exceptional! {e}")
```

## 참고 자료

- [Python 문서: 예외 계층 구조](https://docs.python.org/3/library/exceptions.html#exception-hierarchy)
- [Google Python 스타일 가이드: "예외"](https://google.github.io/styleguide/pyguide.html#24-exceptions)
