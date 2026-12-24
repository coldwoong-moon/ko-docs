<!-- 원문: https://docs.astral.sh/ruff/rules/yield-in-context-manager-in-async-generator/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# yield-in-context-manager-in-async-generator (ASYNC119)

<small>
미리 보기(<a href="https://github.com/astral-sh/ruff/releases/tag/0.15.16">0.15.16</a>부터) ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27yield-in-context-manager-in-async-generator%27%20OR%20ASYNC119)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_async%2Frules%2Fyield_in_context_manager_in_async_generator.rs#L69" target="_blank">소스 보기</a>
</small>

**[flake8-async](../rules.md#flake8-async-async)** 린터에서 가져온 규칙입니다.

[미리 보기](../preview.md) 단계의 불안정한 규칙입니다. 사용하려면 `--preview` 플래그가 필요합니다.

## 하는 일

비동기 제너레이터의 컨텍스트 관리자 안에서 `yield`를 사용하는지 검사합니다.

## 왜 나쁜가요?

비동기 제너레이터의 컨텍스트 관리자 안에서 yield하는 것은 안전하지 않습니다. 컨텍스트 관리자의 정리가 제너레이터가 닫힐 때까지 지연될 수 있고, 그 시점에는 `await`가 더 이상 허용되지 않기 때문입니다. 이는 리소스 누수나 다른 버그로 이어질 수 있습니다.

자세한 내용은 [PEP 533](https://peps.python.org/pep-0533/)을 참고하세요.

함수가 한 번만 yield하고 컨텍스트 관리자로 동작하도록 의도된 경우 `@asynccontextmanager`를 사용하세요. 여러 값을 산출하는 진정한 비동기 제너레이터라면, 소비자가 `contextlib.aclosing`을 사용하여 적시에 정리되도록 하거나, yield하는 동안 컨텍스트 관리자를 열어 두지 않도록 제너레이터를 리팩터링해야 합니다.

`@pytest.fixture`, `@pytest_asyncio.fixture`, `@trio.as_safe_channel`은 비동기 제너레이터의 정리를 안전하게 처리하므로, 이 규칙은 이러한 데코레이터로 데코레이트된 함수에 대한 진단도 억제합니다.

## 예제

다음 함수는 컨텍스트 관리자 안에서 한 번 yield하지만, `@asynccontextmanager`가 없으므로 연결의 정리가 지연될 수 있습니다.

```python
async def open_connection():
    async with connect() as conn:
        yield conn
```

함수가 정확히 한 번만 yield하도록 의도된 경우(즉, 컨텍스트 관리자인 경우) `@asynccontextmanager`를 추가하세요.

```python
from contextlib import asynccontextmanager


@asynccontextmanager
async def open_connection():
    async with connect() as conn:
        yield conn
```

여러 값을 산출하는 비동기 제너레이터에는 `@asynccontextmanager`가 적합하지 않습니다. 대신 yield하는 동안 컨텍스트 관리자를 열어 두지 않도록 리팩터링하거나, 소비자가 `contextlib.aclosing`을 사용하여 적시에 정리되도록 하세요.

## 알려진 문제

비동기 제너레이터의 모든 호출 위치를 `contextlib.aclosing`으로 감싸는 것은 적시 정리를 보장하는 유효한 방법이지만, 이 규칙은 모든 호출자가 `aclosing`을 사용하는지 확인할 수 없습니다. 따라서 항상 안전하게 소비되는 제너레이터를 지적할 수도 있습니다.

## 참고 자료

- [PEP 533 – Deterministic cleanup for iterators](https://peps.python.org/pep-0533/)
- [`contextlib.aclosing`](https://docs.python.org/3/library/contextlib.html#contextlib.aclosing)
- [trio.as_safe_channel](https://trio.readthedocs.io/en/latest/reference-core.html#trio.as_safe_channel)
