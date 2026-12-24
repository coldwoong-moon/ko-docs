<!-- 원문: https://docs.langchain.com/langsmith/annotate-code | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 사용자 지정 계측

코드를 직접 계측해 어떤 함수를 추적하고 LangSmith에 어떻게 표시할지 제어합니다.

코드에 직접 [계측](observability-concepts.md#manual-instrumentation)을 추가하면 에이전트가 추적할 함수, 기록할 입력과 출력, [트레이스](observability-concepts.md#traces) 계층의 구조를 정밀하게 제어할 수 있습니다. 핵심 계측 방법은 세 가지입니다.

- [`@traceable` 데코레이터](#use-traceable-traceable): 대부분의 경우에 권장
- [`trace` 컨텍스트 관리자](#use-the-trace-context-manager-python-only): Python 전용
- [`RunTree` API](#use-the-runtree-api): 명시적인 저수준 제어

이 페이지에서는 다음 내용도 다룹니다.

- [사용자 지정 실행 ID 지정하기](#specify-a-custom-run-id): 실행 직후 피드백을 붙이거나 외부 시스템과 연관 지을 때 유용합니다.
- 프로세스가 종료되기 전에 [모든 트레이스가 제출되도록 보장하기](#ensure-all-traces-are-submitted-before-exiting).

LangChain(Python 또는 JS/TS)은 [LangChain 전용 안내](trace-with-langchain.md)를 참고하세요.

!!! info

    LangSmith 통합이 내장된 LLM 제공자나 에이전트 프레임워크를 사용한다면 대신 [통합 개요](integrations.md)를 참고하세요.

## 사전 준비

추적하기 전에 다음 환경 변수를 설정합니다.

- `LANGSMITH_TRACING=true`: 추적을 켭니다. 코드를 바꾸지 않고 추적을 켜고 끄려면 이 변수를 설정하세요.

    !!! note

        `LANGSMITH_TRACING`은 `@traceable` 데코레이터와 `trace` 컨텍스트 관리자를 제어합니다. 환경 변수를 바꾸지 않고 런타임에 `@traceable`에 대해 이 설정을 재정의하려면 [`tracing_context(enabled=True/False)`](#use-the-trace-context-manager-python-only)(Python)를 사용하거나 `traceable`에 `tracingEnabled`를 직접 전달하세요(JS/TS). [`RunTree` 객체](#use-the-runtree-api)는 이러한 제어의 영향을 받지 않으며, 게시되면 항상 LangSmith로 데이터를 보냅니다.

- `LANGSMITH_API_KEY`: [LangSmith API 키](create-account-api-key.md).
- 추적하기 전에 [에이전트를 만들고](create-an-agent.md) [`LANGSMITH_AGENT_ID`와 `LANGSMITH_AGENT_ENVIRONMENT`를 설정](log-traces-to-agent.md)하세요.

## `@traceable` / `traceable` 사용하기

어떤 함수든 [`@traceable`](https://reference.langchain.com/python/langsmith/run_helpers/traceable)(Python), [`traceable`](https://reference.langchain.com/javascript/langsmith/traceable)(TypeScript), `traceable`(Kotlin) 또는 `Tracing.traceFunction`(Java)을 적용하면 추적되는 실행이 됩니다. 중첩된 호출 사이의 컨텍스트 전파는 LangSmith가 자동으로 처리합니다.

다음 예제는 간단한 파이프라인을 추적합니다. `run_pipeline`은 `format_prompt`를 호출해 메시지를 만들고, `invoke_llm`을 호출해 모델을 부르고, `parse_output`을 호출해 결과를 추출합니다.

각 함수는 개별적으로 추적되며, 역시 추적되는 `run_pipeline` 안에서 호출되므로 LangSmith가 자동으로 하위 실행으로 중첩합니다. `invoke_llm`은 `run_type="llm"`으로 LLM 호출임을 표시하므로 LangSmith가 토큰 수와 지연 시간을 올바르게 표시할 수 있습니다.

=== "Python"

    ```python
    from langsmith import traceable
    from openai import Client

    openai = Client()

    @traceable
    def format_prompt(subject):
      return [
          {
              "role": "system",
              "content": "You are a helpful assistant.",
          },
          {
              "role": "user",
              "content": f"What's a good name for a store that sells {subject}?"
          }
      ]

    @traceable(run_type="llm")
    def invoke_llm(messages):
      return openai.chat.completions.create(
          messages=messages, model="gpt-5.4-mini", temperature=0
      )

    @traceable
    def parse_output(response):
      return response.choices[0].message.content

    @traceable
    def run_pipeline():
      messages = format_prompt("colorful socks")
      response = invoke_llm(messages)
      return parse_output(response)

    run_pipeline()
    ```

[UI](https://smith.langchain.com)에서 `format_prompt`, `invoke_llm`, `parse_output`이 하위 실행으로 중첩된 `run_pipeline` 트레이스를 볼 수 있습니다.

!!! note

    동기 함수를 `traceable`로 감쌌다면(예: 앞 예제의 `formatPrompt`) 트레이스가 올바르게 기록되도록 호출할 때 `await` 키워드를 사용하세요.

## `trace` 컨텍스트 관리자 사용하기(Python 전용)

Python에서는 `trace` 컨텍스트 관리자를 사용해 LangSmith에 트레이스를 기록할 수 있습니다. 다음과 같은 상황에 유용합니다.

1. 특정 코드 블록의 트레이스를 기록하고 싶을 때.
1. 트레이스의 입력, 출력, 기타 어트리뷰트를 제어하고 싶을 때.
1. 데코레이터나 래퍼를 사용하기 어려울 때.
1. 위의 일부 또는 전부에 해당할 때.

이 컨텍스트 관리자는 `traceable` 데코레이터 및 `wrap_openai` 래퍼와 매끄럽게 통합되므로 같은 에이전트에서 함께 사용할 수 있습니다.

다음 예제는 세 가지를 함께 사용하는 모습을 보여 줍니다. `wrap_openai`는 OpenAI 클라이언트를 감싸 호출이 자동으로 추적되게 합니다. `my_tool`은 `run_type="tool"`과 사용자 지정 `name`을 지정한 `@traceable`을 사용해 트레이스에 올바르게 나타납니다. `chat_pipeline` 자체에는 데코레이터가 없습니다. 대신 `ls.trace`가 호출을 감싸므로 에이전트 주소와 입력을 명시적으로 전달하고 `rt.end()`로 출력을 직접 설정할 수 있습니다.

```python
import openai
import langsmith as ls
from langsmith.wrappers import wrap_openai

client = wrap_openai(openai.Client())

@ls.traceable(run_type="tool", name="Retrieve Context")
def my_tool(question: str) -> str:
    return "During this morning's meeting, we solved all world conflict."

def chat_pipeline(question: str):
    context = my_tool(question)
    messages = [
        { "role": "system", "content": "You are a helpful assistant. Please respond to the user's request only based on the given context." },
        { "role": "user", "content": f"Question: {question}\nContext: {context}"}
    ]
    chat_completion = client.chat.completions.create(
        model="gpt-5.4-mini", messages=messages
    )
    return chat_completion.choices[0].message.content

app_inputs = {"input": "Can you summarize this morning's meetings?"}

with ls.trace("Chat Pipeline", "chain", address=ls.agent_address("<your-agent-id>", "production"), inputs=app_inputs) as rt:
    output = chat_pipeline("Can you summarize this morning's meetings?")
    rt.end(outputs={"output": output})
```

## `RunTree` API 사용하기

LangSmith에 트레이스를 기록하는 더 명시적인 방법으로 `RunTree` API가 있습니다. 이 API를 사용하면 추적을 더 세밀하게 제어할 수 있습니다. 실행과 하위 실행을 직접 만들어 트레이스를 조립할 수 있습니다. `LANGSMITH_API_KEY`는 여전히 설정해야 하지만, 이 방법에는 `LANGSMITH_TRACING`이 필요하지 않습니다.

이 방법은 대부분의 경우 권장하지 않습니다. 컨텍스트 전파를 자동으로 처리하는 `@traceable`에 비해 추적 컨텍스트를 직접 관리하면 실수하기 쉽습니다.

=== "Python"

    ```python
    import openai
    from langsmith.run_trees import RunTree

    # This can be a user input to your app
    question = "Can you summarize this morning's meetings?"

    # Create a top-level run
    pipeline = RunTree(
      name="Chat Pipeline",
      run_type="chain",
      inputs={"question": question}
    )
    pipeline.post()

    # This can be retrieved in a retrieval step
    context = "During this morning's meeting, we solved all world conflict."
    messages = [
      { "role": "system", "content": "You are a helpful assistant. Please respond to the user's request only based on the given context." },
      { "role": "user", "content": f"Question: {question}\nContext: {context}"}
    ]

    # Create a child run
    child_llm_run = pipeline.create_child(
      name="OpenAI Call",
      run_type="llm",
      inputs={"messages": messages},
    )
    child_llm_run.post()

    # Generate a completion
    client = openai.Client()
    chat_completion = client.chat.completions.create(
      model="gpt-5.4-mini", messages=messages
    )

    # End the runs and log them
    child_llm_run.end(outputs=chat_completion)
    child_llm_run.patch()
    pipeline.end(outputs={"answer": chat_completion.choices[0].message.content})
    pipeline.patch()
    ```

Java와 Kotlin 예제는 사용자 지정 루트 실행 ID와 전용 실행기(executor)를 사용합니다. 실행기를 종료하고 종료 완료를 기다리면 프로세스가 끝나기 전에 백그라운드 실행 제출이 완료됩니다.

## 사용 예

앞 절에서 설명한 유틸리티를 확장해 어떤 코드든 추적할 수 있습니다. 다음 코드는 몇 가지 확장 예를 보여 줍니다.

클래스의 모든 공개 메서드 추적하기:

```python
from typing import Any, Callable, Type, TypeVar

T = TypeVar("T")

def traceable_cls(cls: Type[T]) -> Type[T]:
    """Instrument all public methods in a class."""
    def wrap_method(name: str, method: Any) -> Any:
        if callable(method) and not name.startswith("__"):
            return traceable(name=f"{cls.__name__}.{name}")(method)
        return method

    # Handle __dict__ case
    for name in dir(cls):
        if not name.startswith("_"):
            try:
                method = getattr(cls, name)
                setattr(cls, name, wrap_method(name, method))
            except AttributeError:
                # Skip attributes that can't be set (e.g., some descriptors)
                pass

    # Handle __slots__ case
    if hasattr(cls, "__slots__"):
        for slot in cls.__slots__:  # type: ignore[attr-defined]
            if not slot.startswith("__"):
                try:
                    method = getattr(cls, slot)
                    setattr(cls, slot, wrap_method(slot, method))
                except AttributeError:
                    # Skip slots that don't have a value yet
                    pass

    return cls

@traceable_cls
class MyClass:
    def __init__(self, some_val: int):
        self.some_val = some_val

    def combine(self, other_val: int):
        return self.some_val + other_val

# See trace: https://smith.langchain.com/public/882f9ecf-5057-426a-ae98-0edf84fdcaf9/r
MyClass(13).combine(29)
```

## 사용자 지정 실행 ID 지정하기

기본적으로 LangSmith는 각 실행에 무작위 ID를 할당합니다. 실행 ID를 미리 알아야 할 때(예: 실행 직후 [피드백](attach-user-feedback.md)을 붙일 때), LangSmith 실행을 외부 시스템의 ID와 연관 지을 때, 또는 결정적 ID로 실행을 멱등하게 만들 때 이를 재정의할 수 있습니다.

!!! note

    사용자 지정 실행 ID에는 **UUID v7**을 사용하세요. UUIDv7에는 타임스탬프가 들어 있어 트레이스 안에서 실행의 시간 순서가 올바르게 유지됩니다. LangSmith SDK는 `uuid7` 도우미를 내보냅니다(Python v0.4.43+, JS v0.3.80+).

    - **Python**: `from langsmith import uuid7`
    - **JS/TS**: `import { uuid7 } from 'langsmith'`

    어떤 UUID v7 문자열이든 사용할 수 있습니다. SDK 도우미를 사용해도 되고, 시스템에서 이미 UUID v7 식별자를 사용한다면 그것을 사용해도 됩니다.

다음 중 하나를 사용하세요.

- `@traceable`: `@traceable` 함수를 호출할 때 `langsmith_extra` 안에 `run_id`를 전달하거나(Python), `traceable`에 전달하는 설정 객체에 `id`를 전달합니다(TypeScript).

    === "Python"

        ```python
        from langsmith import traceable, uuid7

        @traceable
        def my_pipeline(question: str) -> str:
            return "answer"

        run_id = uuid7()
        my_pipeline("What is the capital of France?", langsmith_extra={"run_id": run_id})

        # run_id can now be used to attach feedback, query the run, etc.
        ```

- `trace` 컨텍스트 관리자(Python 전용): [trace](https://reference.langchain.com/python/langsmith/run_helpers/trace) 컨텍스트 관리자 생성자에 `run_id`를 직접 전달합니다.

    ```python title="Python"
    from langsmith import trace, uuid7

    run_id = uuid7()

    with trace("my-pipeline", run_id=run_id) as run:
        result = "answer"
        run.end(outputs={"result": result})

    # run_id can now be used to attach feedback, query the run, etc.
    ```

## 종료 전에 모든 트레이스가 제출되도록 보장하기

LangSmith는 프로덕션 에이전트를 방해하지 않도록 백그라운드 스레드에서 추적을 수행합니다. 따라서 모든 트레이스가 LangSmith에 게시되기 전에 프로세스가 끝날 수 있습니다. 다음 방법을 참고하세요.

- LangChain을 사용한다면 [LangChain 추적 안내](trace-with-langchain.md#ensure-all-traces-are-submitted-before-exiting)를 참고하세요.
- [LangSmith SDK](reference.md)를 단독으로 사용한다면 종료 전에 `flush` 메서드를 사용할 수 있습니다.

    === "Python"

        ```python
        from langsmith import Client, traceable

        client = Client()

        @traceable(client=client)
        async def my_traced_func():
            # Your code here...
            pass

        try:
            await my_traced_func()
        finally:
            client.flush()
        ```

## 관련 문서

- [관측 개념](observability-concepts.md): 실행, 트레이스, LangSmith 데이터 모델에 대한 배경 설명
- [실행(스팬) 데이터 형식](run-data-format.md): `dotted_order`, `trace_id`, `parent_run_id`를 포함한 실행 필드의 스키마 레퍼런스
- [SDK로 사용자 피드백 기록하기](attach-user-feedback.md): 실행 ID를 미리 지정하는 일반적인 사용 사례
- [추적되는 함수 안에서 현재 실행(스팬)에 접근하기](access-current-span.md): 트레이스 안에서 활성 실행을 읽거나 수정하기
- [이전 방식의 통합 설정하기](create-an-agent.md#use-an-environment-project): `project_name`이 필요한 통합 설정하기
- [API로 추적하기](trace-with-api.md): SDK 대신 사용할 수 있는 저수준 REST API
- LangSmith 입문 강좌의 [추적 기초 동영상](https://academy.langchain.com/pages/intro-to-langsmith-preview)
