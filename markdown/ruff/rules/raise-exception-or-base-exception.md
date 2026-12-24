<!-- 원문: https://docs.astral.sh/ruff/rules/raise-exception-or-base-exception/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# raise-exception-or-base-exception (TRY002)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.236">v0.0.236</a>에서 추가 ·
분류: [style](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27raise-exception-or-base-exception%27%20OR%20TRY002)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Ftryceratops%2Frules%2Fraise_exception_or_base_exception.rs#L56" target="_blank">소스 보기</a>
</small>

**[tryceratops](../rules.md#tryceratops-try)** 린터에서 가져온 규칙입니다.

## 하는 일

`Exception` 또는 `BaseException`을 직접 발생시키는 코드를 검사합니다.

## 왜 나쁜가요?

이러한 예외를 처리하려면 `except Exception` 또는 `except BaseException`을 사용해야 합니다. 이들은 실패한 단언, 0으로 나누기 등 발생한 예외를 *거의 모두* 잡습니다.

처리할 의도가 없는 예외까지 지나치게 잡지 않도록 직접 정의한 예외나 더 구체적인 내장 예외를 발생시키는 것이 좋습니다.

## 예제

```python
def main_function():
    if not cond:
        raise Exception()


def consumer_func():
    try:
        do_step()
        prepare()
        main_function()
    except Exception:
        logger.error("Oops")
```

다음과 같이 고칩니다.

```python
def main_function():
    if not cond:
        raise CustomException()


def consumer_func():
    try:
        do_step()
        prepare()
        main_function()
    except CustomException:
        logger.error("Main function failed")
    except Exception:
        logger.error("Oops")
```
