<!-- 원문: https://docs.astral.sh/ruff/rules/function-call-in-dataclass-field-default/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# function-call-in-dataclass-field-default (RUF009)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.262">v0.0.262</a>에서 추가 ·
분류: [suspicious](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27function-call-in-dataclass-field-default%27%20OR%20RUF009)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fruff%2Frules%2Ffunction_call_in_dataclass_field_default.rs#L64" target="_blank">소스 보기</a>
</small>

## 하는 일

데이터클래스 어트리뷰트의 기본값에 있는 함수 호출을 검사합니다.

## 왜 나쁜가요?

함수 호출은 정의 시점에 한 번만 수행됩니다. 그런 다음 반환된 값은 데이터클래스의 모든 인스턴스에서 재사용됩니다. 함수 호출이 가변 객체를 반환하면 객체에 대한 변경이 모든 인스턴스에 공유되므로 예상치 못한 동작으로 이어질 수 있습니다.

필드를 가변 객체로 초기화해야 한다면 `field(default_factory=...)` 패턴을 사용하세요.

기본값이 `NewType` 호출이고 원래 타입이 불변인 어트리뷰트는 무시됩니다.

## 예제

```python
from dataclasses import dataclass


def simple_list() -> list[int]:
    return [1, 2, 3, 4]


@dataclass
class A:
    mutable_default: list[int] = simple_list()
```

다음과 같이 고칩니다.

```python
from dataclasses import dataclass, field


def creating_list() -> list[int]:
    return [1, 2, 3, 4]


@dataclass
class A:
    mutable_default: list[int] = field(default_factory=creating_list)
```

## 옵션

- [`lint.flake8-bugbear.extend-immutable-calls`][lint.flake8-bugbear.extend-immutable-calls]

[lint.flake8-bugbear.extend-immutable-calls]: ../settings.md#lint_flake8-bugbear_extend-immutable-calls
