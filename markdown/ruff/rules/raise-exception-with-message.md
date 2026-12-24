<!-- 원문: https://docs.astral.sh/ruff/rules/raise-exception-with-message/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# raise-exception-with-message (TRY003)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.236">v0.0.236</a>에서 추가 ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27raise-exception-with-message%27%20OR%20TRY003)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Ftryceratops%2Frules%2Fraise_exception_with_message.rs#L47" target="_blank">소스 보기</a>
</small>

**[tryceratops](../rules.md#tryceratops-try)** 린터에서 가져온 규칙입니다.

## 하는 일

예외 클래스 자체에 정의되지 않은 긴 예외 메시지를 검사합니다.

## 왜 나쁜가요?

`raise` 위치에서 예외 메시지를 구성하면 예외 클래스의 재사용성이 떨어지고, 예외가 발생하는 위치에 따라 메시지가 일관되지 않을 수 있습니다.

대신 예외 메시지를 예외 클래스 안에 정의하면 모든 `raise` 호출에서 메시지가 일관됩니다.

이 규칙은 `NotImplementedError`처럼 흔히 메시지와 함께 발생시키고 서브클래스로 만드는 일이 드문 일부 내장 예외에는 적용되지 않습니다.

## 예제

```python
class CantBeNegative(Exception):
    pass


def foo(x):
    if x < 0:
        raise CantBeNegative(f"{x} is negative")
```

다음과 같이 고칩니다.

```python
class CantBeNegative(Exception):
    def __init__(self, number):
        super().__init__(f"{number} is negative")


def foo(x):
    if x < 0:
        raise CantBeNegative(x)
```
