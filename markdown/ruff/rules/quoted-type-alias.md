<!-- 원문: https://docs.astral.sh/ruff/rules/quoted-type-alias/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# quoted-type-alias (TC008)

<small>
미리 보기(<a href="https://github.com/astral-sh/ruff/releases/tag/0.8.1">0.8.1</a>부터) ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27quoted-type-alias%27%20OR%20TC008)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_type_checking%2Frules%2Ftype_alias_quotes.rs#L137" target="_blank">소스 보기</a>
</small>

**[flake8-type-checking](../rules.md#flake8-type-checking-tc)** 린터에서 가져온 규칙입니다.

항상 자동으로 수정할 수 있습니다.

[미리 보기](../preview.md) 단계의 불안정한 규칙입니다. 사용하려면 `--preview` 플래그가 필요합니다.

## 하는 일

[PEP 613] 명시적 타입 별칭과 [PEP 695] type 문에서 불필요한 따옴표를 검사합니다.

## 왜 나쁜가요?

불필요한 문자열 전방 참조는 타입 힌트를 활용하는 런타임 라이브러리에 추가 오버헤드를 일으킬 수 있습니다. 또한 [PEP 604] 타입 유니온 같은 다른 런타임 사용과 잘못 상호작용할 수도 있습니다.

이 규칙은 따옴표가 불필요하다고 Ruff가 높은 확신을 가질 수 있는 경우에만 PEP-613 타입 별칭을 지적합니다. 구체적으로, 오른쪽의 타입 표현식에 첨자나 어트리뷰트 접근이 포함된 PEP-613 타입 별칭은 지적하지 않습니다. 타입 별칭은 예를 들어 스텁 파일에서는 제네릭이지만 런타임에는 제네릭이 아닌 타입을 참조할 수 있기 때문입니다. 이 경우 타입 별칭 값을 따옴표로 감싸지 않으면 런타임에 실패하는데도 타입 검사기는 참조된 타입에 타입 인수가 첨자로 붙기를 기대할 수 있습니다. 마찬가지로 타입 별칭이 스텁 파일에는 있지만 런타임에는 없는 모듈 수준 어트리뷰트를 참조해야 할 수도 있으며, 이때는 런타임 오류를 피하기 위해 타입 별칭 값을 따옴표로 감싸야 합니다.

## 예제

다음 코드가 있다고 합시다.

```python
from typing import TypeAlias

OptInt: TypeAlias = "int | None"
```

다음과 같이 고칩니다.

```python
from typing import TypeAlias

OptInt: TypeAlias = int | None
```

다음 코드가 있다고 합시다.

```python
type OptInt = "int | None"
```

다음과 같이 고칩니다.

```python
type OptInt = int | None
```

## 수정 안전성

타입 어노테이션에 주석이 포함되어 있지 않으면 이 규칙의 수정은 안전한 것으로 표시됩니다.

## 함께 보기

이 규칙은 스텁이 아닌 파일의 타입 별칭에만 적용됩니다. 다른 컨텍스트나 스텁 파일에서 따옴표를 제거하려면 다음을 참고하세요.

- [`quoted-annotation-in-stub`][pyi020]: 스텁 파일에서 따옴표로 감싼 모든 어노테이션의 따옴표를 제거하는 규칙
- [`quoted-annotation`][up037]: 런타임 파일의 *어노테이션*에서 불필요한 따옴표를 제거하는 규칙

## 참고 자료

- [PEP 613 – Explicit Type Aliases](https://peps.python.org/pep-0613/)
- [PEP 695: Generic Type Alias](https://peps.python.org/pep-0695/#generic-type-alias)
- [PEP 604 – Allow writing union types as `X | Y`](https://peps.python.org/pep-0604/)

[pep 604]: https://peps.python.org/pep-0604/
[pep 613]: https://peps.python.org/pep-0613/
[pep 695]: https://peps.python.org/pep-0695/#generic-type-alias
[pyi020]: https://docs.astral.sh/ruff/rules/quoted-annotation-in-stub/
[up037]: https://docs.astral.sh/ruff/rules/quoted-annotation/
