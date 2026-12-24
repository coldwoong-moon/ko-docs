<!-- 원문: https://docs.astral.sh/ruff/rules/context-manager-iterator/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# context-manager-iterator (UP052)

<small>
미리 보기(<a href="https://github.com/astral-sh/ruff/releases/tag/0.16.10">0.16.10</a>부터) ·
분류: [suspicious](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27context-manager-iterator%27%20OR%20UP052)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpyupgrade%2Frules%2Fcontext_manager_iterator.rs#L65" target="_blank">소스 보기</a>
</small>

**[pyupgrade](../rules.md#pyupgrade-up)** 린터에서 가져온 규칙입니다.

경우에 따라 자동으로 수정할 수 있습니다.

[미리 보기](../preview.md) 단계의 불안정한 규칙입니다. 사용하려면 `--preview` 플래그가 필요합니다.

## 하는 일

`Generator`나 `AsyncGenerator` 대신 `Iterator`나 `AsyncIterator`로 어노테이션이 지정된 제너레이터 기반 컨텍스트 관리자를 검사합니다.

## 왜 나쁜가요?

`contextlib.contextmanager`와 `contextlib.asynccontextmanager`에는 제너레이터가 필요합니다. 제너레이터는 이터레이터 프로토콜이 보장하지 않는 `throw` 같은 메서드를 지원합니다. 이 데코레이터들의 이터레이터 오버로드는 [typeshed](https://github.com/python/typeshed/blob/main/stdlib/contextlib.pyi)에서 사용 중단되었습니다.

## 예제

```python
from collections.abc import Iterator
from contextlib import contextmanager


@contextmanager
def example() -> Iterator[int]:
    yield 1
```

다음과 같이 고칩니다.

```python
from collections.abc import Generator
from contextlib import contextmanager


@contextmanager
def example() -> Generator[int, None, None]:
    yield 1
```

Python 3.13 이상에서는 수정이 기본 타입 인수를 생략하고 `Generator[int]`나 `AsyncGenerator[int]`를 사용합니다.

## 수정 안전성

이 수정은 함수의 런타임 어노테이션을 변경하고, 임포트를 추가하여 모듈에 새로운 이름을 도입할 수 있으므로 안전하지 않습니다. 값을 반환하는 제너레이터의 경우 모든 반환값을 수용하기 위해 수정이 반환 타입으로 `object`를 사용합니다.

## 알려진 제한 사항

이 규칙은 가장 안쪽 데코레이터가 contextlib 컨텍스트 관리자이고 본문에 `yield`나 `yield from`이 있는 함수를 검사합니다.

## 옵션

- [`target-version`][target-version]

## 참고 자료

- [Python 문서: `contextlib.contextmanager`](https://docs.python.org/3/library/contextlib.html#contextlib.contextmanager)
- [Python 문서: `contextlib.asynccontextmanager`](https://docs.python.org/3/library/contextlib.html#contextlib.asynccontextmanager)

[target-version]: ../settings.md#target-version
