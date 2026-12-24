<!-- 원문: https://docs.astral.sh/ruff/rules/empty-method-without-abstract-decorator/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# empty-method-without-abstract-decorator (B027)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.118">v0.0.118</a>에서 추가 ·
분류: [suspicious](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27empty-method-without-abstract-decorator%27%20OR%20B027)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_bugbear%2Frules%2Fabstract_base_class.rs#L103" target="_blank">소스 보기</a>
</small>

**[flake8-bugbear](../rules.md#flake8-bugbear-b)** 린터에서 가져온 규칙입니다.

## 하는 일

추상 기본 클래스에서 추상 데코레이터가 없는 빈 메서드를 검사합니다.

## 왜 나쁜가요?

추상 기본 클래스에서 추상 데코레이터가 없는 빈 메서드는 실수를 나타낼 수 있습니다. 메서드를 추상으로 의도했다면 메서드에 `@abstractmethod` 데코레이터를 추가하세요.

## 예제

```python
from abc import ABC


class Foo(ABC):
    def method(self): ...
```

다음과 같이 고칩니다.

```python
from abc import ABC, abstractmethod


class Foo(ABC):
    @abstractmethod
    def method(self): ...
```

## 참고 자료

- [Python 문서: `abc`](https://docs.python.org/3/library/abc.html)
