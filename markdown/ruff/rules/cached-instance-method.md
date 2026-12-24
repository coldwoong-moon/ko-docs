<!-- 원문: https://docs.astral.sh/ruff/rules/cached-instance-method/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# cached-instance-method (B019)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.114">v0.0.114</a>에서 추가 ·
분류: [suspicious](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27cached-instance-method%27%20OR%20B019)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_bugbear%2Frules%2Fcached_instance_method.rs#L74" target="_blank">소스 보기</a>
</small>

**[flake8-bugbear](../rules.md#flake8-bugbear-b)** 린터에서 가져온 규칙입니다.

## 하는 일

메서드에 `functools.lru_cache`와 `functools.cache` 데코레이터를 사용하는지 검사합니다.

## 왜 나쁜가요?

메서드에 `functools.lru_cache`와 `functools.cache` 데코레이터를 사용하면 전역 캐시가 인스턴스에 대한 참조를 유지하여 가비지 컬렉션을 막으므로 메모리 누수로 이어질 수 있습니다.

대신 메서드가 클래스의 인스턴스가 아니라 인수에만 의존하도록 리팩터링하거나, 클래스 밖의 함수에 `@lru_cache` 데코레이터를 사용하세요.

열거형 멤버는 싱글턴이므로 이 규칙은 열거형 클래스의 인스턴스 메서드를 무시합니다.

## 예제

```python
from functools import lru_cache


def square(x: int) -> int:
    return x * x


class Number:
    value: int

    @lru_cache
    def squared(self):
        return square(self.value)
```

다음과 같이 고칩니다.

```python
from functools import lru_cache


@lru_cache
def square(x: int) -> int:
    return x * x


class Number:
    value: int

    def squared(self):
        return square(self.value)
```

## 옵션

이 규칙은 일반 메서드에만 적용되며 정적 메서드나 클래스 메서드에는 적용되지 않습니다. 다음 옵션으로 Ruff가 메서드를 분류하는 방식을 사용자 지정할 수 있습니다.

- [`lint.pep8-naming.classmethod-decorators`][lint.pep8-naming.classmethod-decorators]
- [`lint.pep8-naming.staticmethod-decorators`][lint.pep8-naming.staticmethod-decorators]

## 참고 자료

- [Python 문서: `functools.lru_cache`](https://docs.python.org/3/library/functools.html#functools.lru_cache)
- [Python 문서: `functools.cache`](https://docs.python.org/3/library/functools.html#functools.cache)
- [메서드에 lru_cache를 사용하지 마세요!](https://www.youtube.com/watch?v=sVjtp6tGo0g)

[lint.pep8-naming.classmethod-decorators]: ../settings.md#lint_pep8-naming_classmethod-decorators
[lint.pep8-naming.staticmethod-decorators]: ../settings.md#lint_pep8-naming_staticmethod-decorators
