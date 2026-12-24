<!-- 원문: https://docs.astral.sh/ruff/rules/post-init-default/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# post-init-default (RUF033)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/0.9.0">0.9.0</a>에서 추가 ·
분류: [suspicious](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27post-init-default%27%20OR%20RUF033)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fruff%2Frules%2Fpost_init_default.rs#L78" target="_blank">소스 보기</a>
</small>

경우에 따라 자동으로 수정할 수 있습니다.

## 하는 일

매개변수 기본값이 있는 데이터클래스의 `__post_init__` 메서드를 검사합니다.

## 왜 나쁜가요?

`__post_init__` 메서드의 매개변수에 기본값을 추가해도, 데이터클래스에서 생성된 `__init__` 메서드에서 그 매개변수가 기본값을 가질지에는 영향을 주지 않습니다. 기본값이 있는 초기화 전용 데이터클래스 매개변수를 만들려면 데이터클래스의 클래스 본문에 `InitVar` 필드를 사용하고 그 `InitVar` 필드에 기본값을 지정해야 합니다.

[문서][documentation]에는 다음과 같이 명시되어 있습니다.

> 초기화 전용 필드는 생성된 `__init__()` 메서드에 매개변수로 추가되고,
> 선택적인 `__post_init__()` 메서드에 전달됩니다. 그 외에는
> 데이터클래스에서 사용되지 않습니다.

## 예제

```python
from dataclasses import InitVar, dataclass


@dataclass
class Foo:
    bar: InitVar[int] = 0

    def __post_init__(self, bar: int = 1, baz: int = 2) -> None:
        print(bar, baz)


foo = Foo()  # Prints '0 2'.
```

다음과 같이 고칩니다.

```python
from dataclasses import InitVar, dataclass


@dataclass
class Foo:
    bar: InitVar[int] = 1
    baz: InitVar[int] = 2

    def __post_init__(self, bar: int, baz: int) -> None:
        print(bar, baz)


foo = Foo()  # Prints '1 2'.
```

## 수정 안전성

`InitVar`로 전환하는 것이 대체로 올바르지만, 매개변수를 공개 API의 일부로 의도하지 않았거나 값을 모든 인스턴스가 공유하도록 의도한 경우에는 올바르지 않으므로 이 수정은 항상 안전하지 않은 것으로 표시됩니다.

## 참고 자료

- [Python 문서: 초기화 후 처리](https://docs.python.org/3/library/dataclasses.html#post-init-processing)
- [Python 문서: 초기화 전용 변수](https://docs.python.org/3/library/dataclasses.html#init-only-variables)

[documentation]: https://docs.python.org/3/library/dataclasses.html#init-only-variables
