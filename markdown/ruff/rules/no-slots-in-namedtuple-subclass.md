<!-- 원문: https://docs.astral.sh/ruff/rules/no-slots-in-namedtuple-subclass/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# no-slots-in-namedtuple-subclass (SLOT002)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.273">v0.0.273</a>에서 추가 ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27no-slots-in-namedtuple-subclass%27%20OR%20SLOT002)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_slots%2Frules%2Fno_slots_in_namedtuple_subclass.rs#L50" target="_blank">소스 보기</a>
</small>

**[flake8-slots](../rules.md#flake8-slots-slot)** 린터에서 가져온 규칙입니다.

## 하는 일

`__slots__` 정의가 없는 `collections.namedtuple` 또는 `typing.NamedTuple`의 서브클래스를 검사합니다.

## 왜 나쁜가요?

Python에서 `__slots__` 어트리뷰트를 사용하면 클래스가 가질 수 있는 어트리뷰트(인스턴스 변수)를 명시적으로 정의할 수 있습니다. 기본적으로 Python은 객체의 어트리뷰트를 저장하는 데 딕셔너리를 사용하며, 이는 어느 정도의 메모리 오버헤드를 발생시킵니다. 하지만 `__slots__`가 정의되어 있으면 Python은 더 간결한 내부 구조를 사용하여 객체의 어트리뷰트를 저장하므로 메모리가 절약됩니다.

`namedtuple`의 서브클래스는 내장 `namedtuple` 클래스의 모든 어트리뷰트와 메서드를 상속합니다. 튜플은 보통 불변이므로 `namedtuple` 클래스가 제공하는 것 외에 추가 어트리뷰트가 필요하지 않습니다. `namedtuple`의 서브클래스에 `__slots__`를 정의하면 인스턴스마다 딕셔너리가 생성되지 않아 메모리 사용량이 줄어듭니다.

## 예제

```python
from collections import namedtuple


class Foo(namedtuple("foo", ["str", "int"])):
    pass
```

다음과 같이 고칩니다.

```python
from collections import namedtuple


class Foo(namedtuple("foo", ["str", "int"])):
    __slots__ = ()
```

## 참고 자료

- [Python 문서: `__slots__`](https://docs.python.org/3/reference/datamodel.html#slots)
