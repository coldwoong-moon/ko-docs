<!-- 원문: https://docs.astral.sh/ruff/rules/class-as-data-structure/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# class-as-data-structure (B903)

<small>
미리 보기(<a href="https://github.com/astral-sh/ruff/releases/tag/0.9.0">0.9.0</a>부터) ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27class-as-data-structure%27%20OR%20B903)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_bugbear%2Frules%2Fclass_as_data_structure.rs#L37" target="_blank">소스 보기</a>
</small>

**[flake8-bugbear](../rules.md#flake8-bugbear-b)** 린터에서 가져온 규칙입니다.

[미리 보기](../preview.md) 단계의 불안정한 규칙입니다. 사용하려면 `--preview` 플래그가 필요합니다.

## 하는 일

기본 클래스와 데코레이터 없이 공개 `__init__` 메서드만 있는 클래스를 검사합니다.

## 왜 나쁜가요?

`__init__`만 있는 클래스는 상용구 코드가 더 적은 dataclass나 namedtuple로 만드는 편이 나을 수 있습니다.

## 예제

```python
class Point:
    def __init__(self, x: float, y: float):
        self.x = x
        self.y = y
```

다음과 같이 고칩니다.

```python
from dataclasses import dataclass


@dataclass
class Point:
    x: float
    y: float
```
