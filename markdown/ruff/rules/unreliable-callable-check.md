<!-- 원문: https://docs.astral.sh/ruff/rules/unreliable-callable-check/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# unreliable-callable-check (B004)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.106">v0.0.106</a>에서 추가 ·
분류: [suspicious](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27unreliable-callable-check%27%20OR%20B004)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_bugbear%2Frules%2Funreliable_callable_check.rs#L70" target="_blank">소스 보기</a>
</small>

**[flake8-bugbear](../rules.md#flake8-bugbear-b)** 린터에서 가져온 규칙입니다.

경우에 따라 자동으로 수정할 수 있습니다.

## 하는 일

객체가 콜러블인지 테스트하기 위해 `hasattr`을 사용하는지 검사합니다(예: `hasattr(obj, "__call__")`).

## 왜 나쁜가요?

`hasattr`을 사용하는 것은 객체가 콜러블인지 테스트하는 방법으로 신뢰할 수 없습니다. `obj`가 사용자 정의 `__getattr__`을 구현하거나 `__call__` 자체가 콜러블이 아니면 잘못된 결과를 얻을 수 있습니다.

대신 `callable(obj)`를 사용하여 `obj`가 콜러블인지 테스트하세요.

## 예제

```python
hasattr(obj, "__call__")
```

다음과 같이 고칩니다.

```python
callable(obj)
```

## 수정 안전성

대체 표현식이 원래 표현식과 의미상 동등하지 않아 코드의 동작이 바뀔 수 있으므로 이 규칙의 수정은 안전하지 않은 것으로 표시됩니다.

예를 들어 임포트된 모듈에는 `__call__` 어트리뷰트가 있을 수 있지만 콜러블 객체로 간주되지 않습니다.

```python
import operator

assert hasattr(operator, "__call__")
assert callable(operator) is False
```

또한 `__call__`이 인스턴스 메서드로만 정의되어 있을 수도 있습니다.

```python
class A:
    def __init__(self):
        self.__call__ = None


assert hasattr(A(), "__call__")
assert callable(A()) is False
```

또한 `hasattr` 호출 표현식에 주석이 있으면 제거될 수 있습니다.

```python
hasattr(
    # comment 1
    obj,  # comment 2
    # comment 3
    "__call__",  # comment 4
    # comment 5
)
```

## 참고 자료

- [Python 문서: `callable`](https://docs.python.org/3/library/functions.html#callable)
- [Python 문서: `hasattr`](https://docs.python.org/3/library/functions.html#hasattr)
- [Python 문서: `__getattr__`](https://docs.python.org/3/reference/datamodel.html#object.__getattr__)
- [Python 문서: `__call__`](https://docs.python.org/3/reference/datamodel.html#object.__call__)
