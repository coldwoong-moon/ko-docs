<!-- 원문: https://docs.astral.sh/ruff/rules/fallible-context-manager/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# fallible-context-manager (RUF075)

<small>
미리 보기(<a href="https://github.com/astral-sh/ruff/releases/tag/0.15.14">0.15.14</a>부터) ·
분류: [suspicious](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27fallible-context-manager%27%20OR%20RUF075)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fruff%2Frules%2Ffallible_context_manager.rs#L52" target="_blank">소스 보기</a>
</small>

[미리 보기](../preview.md) 단계의 불안정한 규칙입니다. 사용하려면 `--preview` 플래그가 필요합니다.

## 하는 일

`@contextlib.contextmanager`로 데코레이트된 함수 중 예외로부터 보호되지 않은 `yield` 표현식이 있는 함수를 검사합니다.

## 왜 나쁜가요?

컨텍스트 관리자를 사용할 때 `yield` 뒤의 코드는 컨텍스트를 빠져나가며 정리할 때 실행되도록 의도된 것입니다. 그러나 `with` 블록 안에서 예외가 발생하면 보호되지 않은 `yield` 뒤의 코드는 절대 실행되지 않습니다.

`yield`를 `try`/`finally` 또는 `try`/`except` 블록으로 감싸면 예외가 적절히 처리되도록 보장할 수 있습니다.

## 예제

```python
from contextlib import contextmanager


@contextmanager
def my_context():
    print("setup")
    yield
    print("cleanup")  # This won't run if an exception is raised!
```

다음과 같이 고칩니다.

```python
from contextlib import contextmanager


@contextmanager
def my_context():
    print("setup")
    try:
        yield
    finally:
        print("cleanup")  # This always runs
```

## 참고 자료

- [Python 문서: `contextlib.contextmanager`](https://docs.python.org/3/library/contextlib.html#contextlib.contextmanager)
