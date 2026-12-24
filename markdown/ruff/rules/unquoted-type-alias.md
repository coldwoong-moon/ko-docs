<!-- 원문: https://docs.astral.sh/ruff/rules/unquoted-type-alias/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# unquoted-type-alias (TC007)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/0.10.0">0.10.0</a>에서 추가 ·
분류: [correctness](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27unquoted-type-alias%27%20OR%20TC007)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_type_checking%2Frules%2Ftype_alias_quotes.rs#L52" target="_blank">소스 보기</a>
</small>

**[flake8-type-checking](../rules.md#flake8-type-checking-tc)** 린터에서 가져온 규칙입니다.

항상 자동으로 수정할 수 있습니다.

## 하는 일

[PEP 613] 명시적 타입 별칭에 런타임에 사용할 수 없는 심벌에 대한 참조가 포함되어 있는지 검사합니다.

## 왜 나쁜가요?

타입 검사 전용 심벌을 참조하면 런타임에 `NameError`가 발생합니다.

## 예제

```python
from typing import TYPE_CHECKING, TypeAlias

if TYPE_CHECKING:
    from foo import Foo
OptFoo: TypeAlias = Foo | None
```

다음과 같이 고칩니다.

```python
from typing import TYPE_CHECKING, TypeAlias

if TYPE_CHECKING:
    from foo import Foo
OptFoo: TypeAlias = "Foo | None"
```

## 수정 안전성

현재 이 규칙의 수정은 항상 안전하지 않은 것으로 표시됩니다. 런타임 타입 지정 라이브러리가 분석 중에 정적으로 판단할 수 없고 타입 별칭에 전방 참조가 없다는 사실에 의존하는 방식으로 타입 별칭에 접근하거나 이를 해석하려 할 수 있기 때문입니다.

## 참고 자료

- [PEP 613 – Explicit Type Aliases](https://peps.python.org/pep-0613/)

[pep 613]: https://peps.python.org/pep-0613/
