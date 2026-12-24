<!-- 원문: https://docs.astral.sh/ruff/rules/access-annotations-from-class-dict/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# access-annotations-from-class-dict (RUF063)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/0.16.0">0.16.0</a>에서 추가 ·
분류: [suspicious](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27access-annotations-from-class-dict%27%20OR%20RUF063)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fruff%2Frules%2Faccess_annotations_from_class_dict.rs#L76" target="_blank">소스 보기</a>
</small>

## 하는 일

Python 3.10 이상에서, 그리고 [`lint.typing-extensions`][lint.typing-extensions]가 활성화된 경우 Python 3.10 미만에서도 `foo.__dict__.get("__annotations__")` 또는 `foo.__dict__["__annotations__"]`의 사용을 검사합니다.

## 왜 나쁜가요?

Python 3.14부터 `foo.__dict__.get("__annotations__")`나 `foo.__dict__["__annotations__"]`로 `__annotations__`에 직접 접근하면, 클래스가 `from __future__ import annotations` 아래에 정의된 경우에만 어노테이션을 반환합니다.

따라서 `annotationlib.get_annotations`(Python 3.14 이상), `inspect.get_annotations`(Python 3.10 이상), `typing_extensions.get_annotations`([typing-extensions](https://pypi.org/project/typing-extensions/)를 사용할 수 있는 경우 Python 3.10 미만) 같은 전용 라이브러리 함수를 사용하는 것이 좋습니다.

이러한 함수를 사용하면 다음과 같은 이점이 있습니다.

1. **문서화되지 않은 내부 구현 회피:** 구현 세부 사항에 의존하는 직접적인 `__dict__` 접근과 달리 안정적인 공개 API를 제공합니다.
1. **향후 호환성:** 버전에 따른 Python 어노테이션 시스템의 변경을 처리하도록 설계되어 코드의 견고함을 유지합니다(예: 위에서 언급한 Python 3.14 동작을 올바르게 처리).

대안은 [Python 어노테이션 모범 사례](https://docs.python.org/3.14/howto/annotations.html)를 참고하세요.

## 예제

```python
foo.__dict__.get("__annotations__", {})
# or
foo.__dict__["__annotations__"]
```

Python 3.14 이상에서는 대신 다음을 사용하세요.

```python
import annotationlib

annotationlib.get_annotations(foo)
```

Python 3.10 이상에서는 대신 다음을 사용하세요.

```python
import inspect

inspect.get_annotations(foo)
```

[typing-extensions](https://pypi.org/project/typing-extensions/)가 설치된 Python 3.10 미만에서는 대신 다음을 사용하세요.

```python
import typing_extensions

typing_extensions.get_annotations(foo)
```

## 수정 안전성

현재 이 규칙에는 자동 수정이 제공되지 않습니다.

## 수정 제공 여부

현재 이 규칙에는 자동 수정이 제공되지 않습니다.

## 참고 자료

- [Python 어노테이션 모범 사례](https://docs.python.org/3.14/howto/annotations.html)

[lint.typing-extensions]: ../settings.md#lint_typing-extensions
