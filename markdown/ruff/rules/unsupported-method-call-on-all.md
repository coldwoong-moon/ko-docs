<!-- 원문: https://docs.astral.sh/ruff/rules/unsupported-method-call-on-all/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# unsupported-method-call-on-all (PYI056)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.281">v0.0.281</a>에서 추가 ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27unsupported-method-call-on-all%27%20OR%20PYI056)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_pyi%2Frules%2Funsupported_method_call_on_all.rs#L44" target="_blank">소스 보기</a>
</small>

**[flake8-pyi](../rules.md#flake8-pyi-pyi)** 린터에서 가져온 규칙입니다.

## 하는 일

`__all__`에서 `append`, `extend`, `remove` 메서드를 호출하지 않는지 검사합니다.

## 왜 나쁜가요?

`__all__`에서 이러한 메서드를 호출하는 것에 대한 지원 수준은 타입 검사기마다 다릅니다. 대신 모든 주요 타입 검사기가 지원하는 것으로 알려진 `+=` 연산자를 사용하여 `__all__`에 항목을 추가하세요.

## 예제

```pyi
import sys

__all__ = ["A", "B"]

if sys.version_info >= (3, 10):
    __all__.append("C")

if sys.version_info >= (3, 11):
    __all__.remove("B")
```

다음과 같이 고칩니다.

```pyi
import sys

__all__ = ["A"]

if sys.version_info < (3, 11):
    __all__ += ["B"]

if sys.version_info >= (3, 10):
    __all__ += ["C"]
```
