<!-- 원문: https://docs.astral.sh/ruff/rules/implicit-class-var-in-dataclass/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# implicit-class-var-in-dataclass (RUF045)

<small>
미리 보기(<a href="https://github.com/astral-sh/ruff/releases/tag/0.9.7">0.9.7</a>부터) ·
분류: [suspicious](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27implicit-class-var-in-dataclass%27%20OR%20RUF045)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fruff%2Frules%2Fimplicit_classvar_in_dataclass.rs#L59" target="_blank">소스 보기</a>
</small>

[미리 보기](../preview.md) 단계의 불안정한 규칙입니다. 사용하려면 `--preview` 플래그가 필요합니다.

## 하는 일

데이터클래스에 있는 암시적 클래스 변수를 검사합니다.

[`lint.dummy-variable-rgx`][lint.dummy-variable-rgx]와 일치하는 변수는 이 규칙에서 제외됩니다.

## 왜 나쁜가요?

클래스 변수는 해당 클래스의 모든 인스턴스가 공유합니다. 데이터클래스에서 어노테이션이 전혀 없는 필드는 암시적으로 클래스 변수로 간주되며, 사용자가 이 필드로 클래스의 인스턴스를 초기화하려고 하면 `TypeError`가 발생합니다.

```python
@dataclass
class C:
    a = 1
    b: str = ""

C(a = 42)  # TypeError: C.__init__() got an unexpected keyword argument 'a'
```

## 예제

```python
from dataclasses import dataclass


@dataclass
class C:
    a = 1
```

다음과 같이 고칩니다.

```python
from dataclasses import dataclass
from typing import ClassVar


@dataclass
class C:
    a: ClassVar[int] = 1
```

## 옵션

- [`lint.dummy-variable-rgx`][lint.dummy-variable-rgx]

[lint.dummy-variable-rgx]: ../settings.md#lint_dummy-variable-rgx
