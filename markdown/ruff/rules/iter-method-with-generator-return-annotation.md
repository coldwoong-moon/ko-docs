<!-- 원문: https://docs.astral.sh/ruff/rules/iter-method-with-generator-return-annotation/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# iter-method-with-generator-return-annotation (PYI058)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.2.0">v0.2.0</a>에서 추가 ·
분류: [style](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27iter-method-with-generator-return-annotation%27%20OR%20PYI058)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_pyi%2Frules%2Fiter_method_with_generator_return_annotation.rs#L62" target="_blank">소스 보기</a>
</small>

**[flake8-pyi](../rules.md#flake8-pyi-pyi)** 린터에서 가져온 규칙입니다.

경우에 따라 자동으로 수정할 수 있습니다.

## 하는 일

`Generator`를 반환하는 단순한 `__iter__` 메서드와 `AsyncGenerator`를 반환하는 단순한 `__aiter__` 메서드를 검사합니다.

## 왜 나쁜가요?

이런 메서드에는 `(Async)Iterator`를 사용하는 것이 더 단순하고 우아합니다. 더 중요한 것은, `__iter__` 메서드가 반환하는 이터레이터의 정확한 종류는 보통 언제든 바뀔 수 있는 구현 세부 사항이라는 사실도 반영한다는 점입니다. 타입 어노테이션은 함수의 계약을 정의하는 데 도움이 되며, 구현 세부 사항이 그 계약에 새어 들어가서는 안 됩니다.

예를 들면 다음과 같습니다.

```python
from collections.abc import AsyncGenerator, Generator
from typing import Any


class CustomIterator:
    def __iter__(self) -> Generator:
        yield from range(42)


class CustomIterator2:
    def __iter__(self) -> Generator[str, Any, None]:
        yield from "abcdefg"
```

다음과 같이 고칩니다.

```python
from collections.abc import Iterator


class CustomIterator:
    def __iter__(self) -> Iterator:
        yield from range(42)


class CustomIterator2:
    def __iter__(self) -> Iterator[str]:
        yield from "abdefg"
```

## 수정 안전성

이 규칙은 거짓 양성 오류를 피하기 위해 많은 노력을 기울이며, `.pyi` 스텁 파일에서는 이 규칙의 수정이 항상 안전할 것입니다. 하지만 런타임 Python(`.py` 파일)에 적용할 때는 이 규칙이 거짓 양성을 내보낼 가능성이 약간 더 높습니다. 따라서 `.py` 파일에서 본문에 (docstring을 포함하여) 문이 세 개 이상 있는 `__iter__` 또는 `__aiter__` 메서드에 대한 수정은 안전하지 않은 것으로 표시됩니다.
