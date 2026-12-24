<!-- 원문: https://docs.langchain.com/langsmith/nest-traces | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 트레이스 중첩 문제 해결하기

LangSmith SDK, LangGraph, LangChain으로 추적할 때는 올바른 컨텍스트가 자동으로 전파되어, 부모 트레이스 안에서 실행된 코드가 UI의 예상 위치에 렌더링되어야 합니다.

자식 실행이 별도의 트레이스로 가서 최상위에 나타난다면 다음과 같은 알려진 "예외적인 경우" 중 하나 때문일 수 있습니다.

## Python

다음은 Python으로 개발할 때 트레이스가 "분리"되는 일반적인 원인입니다.

### asyncio를 사용한 컨텍스트 전파

3.11 미만의 Python 버전에서 비동기 호출을 사용하면(특히 스트리밍과 함께) 트레이스 중첩에 문제가 생길 수 있습니다. Python의 `asyncio`가 3.11 버전에서야 [컨텍스트 전달을 완전히 지원](https://docs.python.org/3/library/asyncio-task.html#asyncio.create_task)하기 시작했기 때문입니다.

#### 이유

LangChain과 LangSmith SDK는 [contextvars](https://docs.python.org/3/library/contextvars.html)를 사용해 추적 정보를 암묵적으로 전파합니다. Python 3.11 이상에서는 문제없이 동작합니다. 하지만 이전 버전(3.8, 3.9, 3.10)에서는 `asyncio` 태스크에 적절한 `contextvar` 지원이 없어 트레이스가 끊어질 수 있습니다.

#### 해결 방법

1. **Python 버전 업그레이드(권장)** 가능하면 컨텍스트가 자동으로 전파되도록 Python 3.11 이상으로 업그레이드하세요.

2. **수동 컨텍스트 전파** 업그레이드할 수 없다면 추적 컨텍스트를 직접 전파해야 합니다. 방법은 구성에 따라 다릅니다.

    a) **LangGraph나 LangChain 사용** 부모의 `config`를 자식 호출에 전달합니다.

    ```python
    import asyncio
    from langchain_core.runnables import RunnableConfig, RunnableLambda

    @RunnableLambda
    async def my_child_runnable(
        inputs: str,
        # The config arg (present in parent_runnable below) is optional
    ):
        yield "A"
        yield "response"

    @RunnableLambda
    async def parent_runnable(inputs: str, config: RunnableConfig):
        async for chunk in my_child_runnable.astream(inputs, config):
            yield chunk

    async def main():
        return [val async for val in parent_runnable.astream("call")]

    asyncio.run(main())
    ```

    b) **LangSmith 직접 사용** 실행 트리를 직접 전달합니다.

    ```python
    import asyncio
    import langsmith as ls

    @ls.traceable
    async def my_child_function(inputs: str):
        yield "A"
        yield "response"

    @ls.traceable
    async def parent_function(
        inputs: str,
        # The run tree can be auto-populated by the decorator
        run_tree: ls.RunTree,
    ):
        async for chunk in my_child_function(inputs, langsmith_extra={"parent": run_tree}):
            yield chunk

    async def main():
        return [val async for val in parent_function("call")]

    asyncio.run(main())
    ```

    c) **데코레이터가 적용된 코드와 LangGraph/LangChain 결합** 여러 기법을 조합해 직접 넘겨줍니다.

    ```python
    import asyncio
    import langsmith as ls
    from langchain_core.runnables import RunnableConfig, RunnableLambda

    @RunnableLambda
    async def my_child_runnable(inputs: str):
        yield "A"
        yield "response"

    @ls.traceable
    async def my_child_function(inputs: str, run_tree: ls.RunTree):
        with ls.tracing_context(parent=run_tree):
            async for chunk in my_child_runnable.astream(inputs):
                yield chunk

    @RunnableLambda
    async def parent_runnable(inputs: str, config: RunnableConfig):
        # @traceable decorated functions can directly accept a RunnableConfig when passed in via "config"
        async for chunk in my_child_function(inputs, langsmith_extra={"config": config}):
            yield chunk

    @ls.traceable
    async def parent_function(inputs: str, run_tree: ls.RunTree):
        # You can set the tracing context manually
        with ls.tracing_context(parent=run_tree):
            async for chunk in parent_runnable.astream(inputs):
                yield chunk

    async def main():
        return [val async for val in parent_function("call")]

    asyncio.run(main())
    ```

### 스레딩을 사용한 컨텍스트 전파

추적을 시작한 뒤 단일 트레이스 안에서 자식 작업에 병렬 처리를 적용하고 싶은 경우가 흔합니다. Python 표준 라이브러리의 `ThreadPoolExecutor`는 기본적으로 추적을 끊습니다.

#### 이유

Python의 contextvars는 새 스레드에서 빈 상태로 시작합니다. 트레이스의 연속성을 유지하는 두 가지 방법은 다음과 같습니다.

#### 해결 방법

1. **LangSmith의 ContextThreadPoolExecutor 사용하기**

    LangSmith는 컨텍스트 전파를 자동으로 처리하는 `ContextThreadPoolExecutor`를 제공합니다.

    ```python
    from langsmith.utils import ContextThreadPoolExecutor
    from langsmith import traceable

    @traceable
    def outer_func():
        with ContextThreadPoolExecutor() as executor:
            inputs = [1, 2]
            r = list(executor.map(inner_func, inputs))

    @traceable
    def inner_func(x):
        print(x)

    outer_func()
    ```

2. **부모 실행 트리를 직접 제공하기**

    또는 부모 실행 트리를 내부 함수에 직접 전달할 수 있습니다.

    ```python
    from langsmith import traceable, get_current_run_tree
    from concurrent.futures import ThreadPoolExecutor

    @traceable
    def outer_func():
        rt = get_current_run_tree()
        with ThreadPoolExecutor() as executor:
            r = list(
                executor.map(
                    lambda x: inner_func(x, langsmith_extra={"parent": rt}), [1, 2]
                )
            )

    @traceable
    def inner_func(x):
        print(x)

    outer_func()
    ```

이 방법에서는 `get_current_run_tree()`로 현재 실행 트리를 얻고 `langsmith_extra` 매개변수로 내부 함수에 전달합니다.

두 방법 모두 별도 스레드에서 실행되더라도 내부 함수 호출이 최초 트레이스 스택 아래에 올바르게 집계되도록 보장합니다.
