<!-- 원문: https://docs.astral.sh/ruff/rules/bad-exit-annotation/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# bad-exit-annotation (PYI036)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.279">v0.0.279</a>에서 추가 ·
분류: [suspicious](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27bad-exit-annotation%27%20OR%20PYI036)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_pyi%2Frules%2Fexit_annotations.rs#L50" target="_blank">소스 보기</a>
</small>

**[flake8-pyi](../rules.md#flake8-pyi-pyi)** 린터에서 가져온 규칙입니다.

경우에 따라 자동으로 수정할 수 있습니다.

## 하는 일

`__exit__`와 `__aexit__` 메서드의 잘못된 함수 시그니처를 검사합니다.

## 왜 나쁜가요?

`__exit__`와 `__aexit__` 메서드에 어노테이션이 잘못 지정되면 타입 검사기와 상호 작용할 때 예기치 않은 동작이 발생할 수 있습니다.

## 예제

```pyi
from types import TracebackType

class Foo:
    def __exit__(
        self, typ: BaseException, exc: BaseException, tb: TracebackType
    ) -> None: ...
```

다음과 같이 고칩니다.

```pyi
from types import TracebackType

class Foo:
    def __exit__(
        self,
        typ: type[BaseException] | None,
        exc: BaseException | None,
        tb: TracebackType | None,
    ) -> None: ...
```
