<!-- 원문: https://docs.astral.sh/ruff/rules/abstract-base-class-without-abstract-method/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# abstract-base-class-without-abstract-method (B024)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.118">v0.0.118</a>에서 추가 ·
분류: [suspicious](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27abstract-base-class-without-abstract-method%27%20OR%20B024)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_bugbear%2Frules%2Fabstract_base_class.rs#L57" target="_blank">소스 보기</a>
</small>

**[flake8-bugbear](../rules.md#flake8-bugbear-b)** 린터에서 가져온 규칙입니다.

## 하는 일

추상 메서드나 추상 프로퍼티가 없는 추상 클래스를 검사합니다. 어노테이션은 있지만 값이 할당되지 않은 클래스 변수는 추상으로 간주합니다.

## 왜 나쁜가요?

추상 기본 클래스는 인터페이스를 정의하는 데 사용됩니다. 추상 기본 클래스에 추상 메서드나 추상 프로퍼티가 없다면, 클래스에 추상 메서드나 프로퍼티를 추가하는 것을 잊었거나 `@abstractmethod` 데코레이터를 빠뜨렸을 수 있습니다.

클래스를 인터페이스로 사용할 의도가 *없다면* 클래스 정의에서 `ABC` 기본 클래스를 제거하는 것을 고려하세요.

## 예제

```python
from abc import ABC
from typing import ClassVar


class Foo(ABC):
    class_var: ClassVar[str] = "assigned"

    def method(self):
        bar()
```

다음과 같이 고칩니다.

```python
from abc import ABC, abstractmethod
from typing import ClassVar


class Foo(ABC):
    class_var: ClassVar[str]  # unassigned

    @abstractmethod
    def method(self):
        bar()
```

## 참고 자료

- [Python 문서: `abc`](https://docs.python.org/3/library/abc.html)
- [Python 문서: `typing.ClassVar`](https://docs.python.org/3/library/typing.html#typing.ClassVar)
