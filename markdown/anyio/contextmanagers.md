<!-- 원문: https://anyio.readthedocs.io/en/stable/contextmanagers.html | AnyIO 4.16.0 | 라이선스: MIT | 번역 상태: 완료 -->

# 컨텍스트 매니저 믹스인 클래스

컨텍스트 관리 기능을 제공하려는 Python 클래스는 일반적으로 (동기 컨텍스트 매니저의 경우) `__enter__()`와 `__exit__()`, 또는 (비동기 컨텍스트 매니저의 경우) `__aenter__()`와 `__aexit__()`를 구현합니다. 이는 정밀한 제어와 재진입 지원을 제공하지만, 이 로직에 *다른* 컨텍스트 매니저를 포함하면 오류가 발생하기 매우 쉽습니다. 이를 더 쉽게 하기 위해 AnyIO는 두 개의 컨텍스트 매니저 믹스인 클래스인 [`ContextManagerMixin`](api.md#anyio.ContextManagerMixin "anyio.ContextManagerMixin")과 [`AsyncContextManagerMixin`](api.md#anyio.AsyncContextManagerMixin "anyio.AsyncContextManagerMixin")을 제공합니다. 이 클래스들은 `__enter__()`, `__exit__()` 또는 `__aenter__()`, `__aexit__()`의 구현을 제공하여, [`@contextmanager`](../python/library/contextlib.md#contextlib.contextmanager "(in Python v3.15)") 및 [`@asynccontextmanager`](../python/library/contextlib.md#contextlib.asynccontextmanager "(in Python v3.15)")와 비슷하게 컨텍스트 매니저를 구현하는 또 다른 방법을 제공합니다. 이는 `yield` 문이 컨텍스트에 진입했음을 알리는 제너레이터 기반 접근 방식입니다.

다음은 믹스인 클래스를 사용하는 간단한 예제입니다:

동기

```python
from collections.abc import Generator
from contextlib import contextmanager
from typing import Self

from anyio import ContextManagerMixin

class MyContextManager(ContextManagerMixin):
    @contextmanager
    def __contextmanager__(self) -> Generator[Self]:
        print("entering context")
        yield self
        print("exiting context")
```

비동기

```python
from collections.abc import AsyncGenerator
from contextlib import asynccontextmanager
from typing import Self

from anyio import AsyncContextManagerMixin

class MyAsyncContextManager(AsyncContextManagerMixin):
    @asynccontextmanager
    async def __asynccontextmanager__(self) -> AsyncGenerator[Self]:
        print("entering context")
        yield self
        print("exiting context")
```

## 컨텍스트 매니저 믹스인 클래스는 언제 사용해야 하나요?

다른 컨텍스트 매니저를 포함할 때 흔히 하는 실수는 컨텍스트에 진입할 때의 오류 처리를 잊는 것입니다. 다음 예제를 살펴보세요:

```python
from types import TracebackType
from typing import Self

from anyio import create_task_group

class MyBrokenContextManager:
    async def __aenter__(self) -> Self:
        self._task_group = await create_task_group().__aenter__()
        # BOOM: missing the "arg" argument here to my_background_func!
        self._task_group.start_soon(self.my_background_func)
        return self

    async def __aexit__(
        self,
        exc_type: type[BaseException] | None,
        exc_value: BaseException | None,
        traceback: TracebackType | None,
    ) -> bool | None:
        return await self._task_group.__aexit__(exc_type, exc_value, traceback)

    async def my_background_func(self, arg: int) -> None: ...
```

여기서 `__aexit__()`로 모든 것을 처리했다고 생각하기 쉽지만, `__aenter__()`에서 문제가 발생하면 어떻게 될까요? `__aexit__()` 메서드는 절대 호출되지 않습니다.

믹스인 클래스는 오류를 올바르게 처리하는 `__enter__()`/`__exit__()` 또는 `__aenter__()`/`__aexit__()`의 견고한 구현을 제공하여 이 문제를 해결합니다. 따라서 위의 코드는 다음과 같이 작성해야 합니다:

```python
from collections.abc import AsyncGenerator
from contextlib import asynccontextmanager
from typing import Self

from anyio import AsyncContextManagerMixin, create_task_group

class MyBetterContextManager(AsyncContextManagerMixin):
    @asynccontextmanager
    async def __asynccontextmanager__(self) -> AsyncGenerator[Self]:
        async with create_task_group() as task_group:
            # Still crashes, but at least now the task group is exited
            task_group.start_soon(self.my_background_func)
            yield self

    async def my_background_func(self, arg: int) -> None: ...
```

더 보기

[취소 스코프 스택 손상 방지하기](cancellation.md#cancel-scope-stack-corruption)

## 컨텍스트 매니저 클래스 상속하기

서브클래스에서 슈퍼클래스 구현을 호출하는 방법은 다음과 같습니다:

동기

```python
from collections.abc import Generator
from contextlib import contextmanager
from typing import Self

from anyio import ContextManagerMixin

class SuperclassContextManager(ContextManagerMixin):
    @contextmanager
    def __contextmanager__(self) -> Generator[Self]:
        print("superclass entered")
        try:
            yield self
        finally:
            print("superclass exited")

class SubclassContextManager(SuperclassContextManager):
    @contextmanager
    def __contextmanager__(self) -> Generator[Self]:
        print("subclass entered")
        try:
            with super().__contextmanager__():
                yield self
        finally:
            print("subclass exited")
```

비동기

```python
from collections.abc import AsyncGenerator
from contextlib import asynccontextmanager
from typing import Self

from anyio import AsyncContextManagerMixin

class SuperclassContextManager(AsyncContextManagerMixin):
    @asynccontextmanager
    async def __asynccontextmanager__(self) -> AsyncGenerator[Self]:
        print("superclass entered")
        try:
            yield self
        finally:
            print("superclass exited")

class SubclassContextManager(SuperclassContextManager):
    @asynccontextmanager
    async def __asynccontextmanager__(self) -> AsyncGenerator[Self]:
        print("subclass entered")
        try:
            async with super().__asynccontextmanager__():
                yield self
        finally:
            print("subclass exited")
```
