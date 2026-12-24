<!-- 원문: https://docs.astral.sh/ruff/rules/cast-with-unquoted-type/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# cast-with-unquoted-type (TC006)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/0.10.0">0.10.0</a>에서 추가 ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27cast-with-unquoted-type%27%20OR%20TC006)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_type_checking%2Frules%2Fcast_with_unquoted_type.rs#L46" target="_blank">소스 보기</a>
</small>

**[flake8-type-checking](../rules.md#flake8-type-checking-tc)** 린터에서 가져온 규칙입니다.

항상 자동으로 수정할 수 있습니다.

## 하는 일

`typing.cast()` 호출에서 따옴표로 묶이지 않은 타입 표현식을 검사합니다.

## 왜 나쁜가요?

이 규칙은 코드베이스 전체에 일관된 스타일을 강제하는 데 도움이 됩니다.

타입 표현식에는 전방 참조나 `typing.TYPE_CHECKING` 블록에서만 임포트되는 심볼에 대한 참조가 포함될 수 있으므로, `cast()`에 전달하는 첫 번째 인수를 따옴표로 묶어야 하는 경우가 많습니다. 그러면 여러 `cast()` 호출에서 어떤 타입 표현식은 따옴표로 묶이고 어떤 것은 묶이지 않아 시각적으로 일관되지 않을 수 있습니다. 이 규칙을 활성화하면 `cast()`에 전달되는 모든 타입 표현식이 따옴표로 묶이게 되어 모든 `cast()` 호출에서 스타일 일관성이 유지됩니다.

`cast()`가 자주 실행되는 루프(hot loop)에서 사용되는 일부 경우에는 이 규칙이 런타임에 복잡한 타입 표현식을 반복해서 평가하는 오버헤드를 피하는 데에도 도움이 될 수 있습니다.

## 예제

```python
from typing import cast

x = cast(dict[str, int], foo)
```

다음과 같이 고칩니다.

```python
from typing import cast

x = cast("dict[str, int]", foo)
```

## 수정 안전성

타입 표현식이 여러 줄에 걸쳐 있고 마지막 줄 이외의 줄에 주석이 포함된 경우가 아니라면 이 수정은 안전합니다.
