<!-- 원문: https://docs.astral.sh/ruff/rules/mutable-dataclass-field-default/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# mutable-dataclass-field-default (RUF008)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.262">v0.0.262</a>에서 추가 ·
분류: [suspicious](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27mutable-dataclass-field-default%27%20OR%20RUF008)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fruff%2Frules%2Fmutable_dataclass_field_default.rs#L63" target="_blank">소스 보기</a>
</small>

## 하는 일

데이터클래스 어트리뷰트의 가변 기본값을 검사합니다.

## 왜 나쁜가요?

가변 기본값은 데이터클래스의 모든 인스턴스에서 상태를 공유합니다. 한 인스턴스에서 어트리뷰트를 변경하면 그 변경이 예상치 못하게 다른 모든 인스턴스에 영향을 미치므로 버그로 이어질 수 있습니다.

가변 기본값을 공유하는 대신 `field(default_factory=...)` 패턴을 사용하세요.

기본값이 가변이도록 의도한 것이라면 `typing.ClassVar`로 어노테이션해야 합니다. 그렇지 않으면 `ValueError`가 발생합니다.

[미리 보기](https://docs.astral.sh/ruff/preview/)에서 이 규칙은 (표준 라이브러리 데이터클래스의) `field()`, `attrs.field()`, `attr.ib()`, `attr.attrib()` 호출에 `default` 키워드 인수로 전달된 가변 기본값도 탐지합니다.

## 예제

```python
from dataclasses import dataclass


@dataclass
class A:
    # A list without a `default_factory` or `ClassVar` annotation
    # will raise a `ValueError`.
    mutable_default: list[int] = []
```

다음과 같이 고칩니다.

```python
from dataclasses import dataclass, field


@dataclass
class A:
    mutable_default: list[int] = field(default_factory=list)
```

또는:

```python
from dataclasses import dataclass
from typing import ClassVar


@dataclass
class A:
    mutable_default: ClassVar[list[int]] = []
```
