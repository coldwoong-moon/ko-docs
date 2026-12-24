<!-- 원문: https://arize.com/docs/phoenix/tracing/how-to-tracing/setup-tracing/instrument | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 추적 도우미 사용하기

OpenInference 패키지는 에이전트의 수동 계측을 단순하게 만드는 유용한 추상화를 제공합니다.

# OpenInference OTEL 추적

자동 계측은 라이브러리가 수행하는 호출을 기록합니다. 에이전트 루프, 도구, 이들을 연결하는 단계처럼 자체 함수에서 하는 작업에는 직접 만든 스팬이 필요합니다. OpenInference 추적 도우미는 데코레이터, 컨텍스트 관리자, 래퍼로 이러한 스팬을 만듭니다. 데코레이터와 래퍼는 스팬 종류, 입력, 출력도 대신 기록합니다.

도우미는 OpenTelemetry 계측 코드와 함께 사용하거나 그 대신 사용할 수 있습니다.

## 설치

Phoenix OTEL이 설치되어 있는지 확인하세요.

=== "Python"

    ```bash
    pip install arize-phoenix-otel
    ```

    !!! note

        `phoenix.otel`은 OpenInference 컨텍스트 관리자(`using_session`, `using_user`, `using_metadata`, `using_tags`, `using_attributes`, `using_prompt_template`, `suppress_tracing`)와 시맨틱 컨벤션(`SpanAttributes`, `OpenInferenceSpanKindValues`, `OpenInferenceMimeTypeValues`)을 다시 내보내므로 `openinference-instrumentation`이나 `openinference-semantic-conventions`를 따로 설치할 필요가 없습니다.

## 추적 설정하기

=== "Python"

    ```python
    from phoenix.otel import register

    tracer_provider = register(protocol="http/protobuf", project_name="your project name")
    tracer = tracer_provider.get_tracer(__name__)
    ```

***

# 도우미 사용하기

이제 tracer 객체를 크게 두 가지 방법으로 사용할 수 있습니다.

## 1. 함수 추적하기

=== "Python"

    ```python
    @tracer.chain
    def my_func(input: str) -> str:
        return "output"
    ```

이 함수 전체가 Phoenix에 스팬으로 나타납니다. Phoenix의 입력과 출력 어트리뷰트는 `my_func`의 매개변수와 반환값에 따라 자동으로 설정됩니다. 상태 어트리뷰트도 자동으로 설정됩니다.

## 2. with 절로 특정 코드 블록 추적하기

=== "Python"

    ```python
    with tracer.start_as_current_span(
        "my-span-name",
        openinference_span_kind="chain",
    ) as span:
        span.set_input("input")
        span.set_output("output")
        span.set_status(Status(StatusCode.OK))
    ```

이 절 안의 코드는 Phoenix에 스팬으로 캡처됩니다. 여기서는 입력, 출력, 상태를 직접 설정해야 합니다.

이 방법은 메서드의 일부만 스팬으로 캡처해야 할 때 유용합니다.

# OpenInference 스팬 종류

직접 만드는 모든 스팬에는 `openinference.span.kind` 어트리뷰트가 필요합니다. Phoenix는 이 값으로 스팬의 아이콘과 세부 정보 보기를 선택하며, 도우미가 이를 대신 설정합니다. 자체 코드에서 가장 자주 만드는 에이전트 스팬 종류는 다음과 같습니다.

- `CHAIN`: 애플리케이션의 한 단계 또는 단계를 잇는 연결 코드.
- `AGENT`: 에이전트 실행을 감싸는 스팬. LLM 호출과 도구 호출이 하위 스팬이 됩니다.
- `TOOL`: LLM이나 에이전트가 호출하는 도구 또는 함수의 실행.
- `LLM`: 대규모 언어 모델 호출.

[스팬 종류](../../concepts-tracing/otel-openinference/span-kinds.md)에서 모든 에이전트 스팬 종류의 어트리뷰트, 예제 스팬, 스팬을 만드는 코드를 확인할 수 있습니다.

# 체인

=== "Python"

    #### 컨텍스트 관리자 사용하기

    ```python
    with tracer.start_as_current_span(
        "chain-span-with-plain-text-io",
        openinference_span_kind="chain",
    ) as span:
        span.set_input("input")
        span.set_output("output")
        span.set_status(Status(StatusCode.OK))
    ```

    #### 데코레이터 사용하기

    ```python
    @tracer.chain
    def decorated_chain_with_plain_text_output(input: str) -> str:
        return "output"

    decorated_chain_with_plain_text_output("input")
    ```

    **JSON 출력 사용하기**

    ```python
    @tracer.chain
    def decorated_chain_with_json_output(input: str) -> Dict[str, Any]:
        return {"output": "output"}

    decorated_chain_with_json_output("input")
    ```

    **스팬 이름 재정의하기**

    ```python
    @tracer.chain(name="decorated-chain-with-overridden-name")
    def this_name_should_be_overridden(input: str) -> Dict[str, Any]:
        return {"output": "output"}

    this_name_should_be_overridden("input")
    ```

***

# 에이전트

=== "Python"

    #### 컨텍스트 관리자 사용하기

    ```python
    with tracer.start_as_current_span(
        "agent-span-with-plain-text-io",
        openinference_span_kind="agent",
    ) as span:
        span.set_input("input")
        span.set_output("output")
        span.set_status(Status(StatusCode.OK))
    ```

    #### 데코레이터 사용하기

    ```python
    @tracer.agent
    def decorated_agent(input: str) -> str:
        return "output"

    decorated_agent("input")
    ```

***

# 도구

=== "Python"

    #### 컨텍스트 관리자 사용하기

    ```python
    with tracer.start_as_current_span(
        "tool-span",
        openinference_span_kind="tool",
    ) as span:
        span.set_input("input")
        span.set_output("output")
        span.set_tool(
            name="tool-name",
            description="tool-description",
            parameters={"input": "input"},
        )
        span.set_status(Status(StatusCode.OK))
    ```

    #### 데코레이터 사용하기

    ```python
    @tracer.tool
    def decorated_tool(input1: str, input2: int) -> None:
        """
        tool-description
        """

    decorated_tool("input1", 1)
    ```

    **도구 이름 재정의하기**

    ```python
    @tracer.tool(
        name="decorated-tool-with-overridden-name",
        description="overridden-tool-description",
    )
    def this_tool_name_should_be_overridden(input1: str, input2: int) -> None:
        """
        this tool description should be overridden
        """

    this_tool_name_should_be_overridden("input1", 1)
    ```

## LLM

다른 스팬 종류와 마찬가지로 LLM 스팬은 컨텍스트 관리자나 데코레이터 패턴으로 계측할 수 있습니다. 클라이언트 메서드를 직접 패치할 수도 있습니다.

예제는 OpenAI Python 클라이언트를 사용합니다. 실제 OpenAI 클라이언트에는 OpenAI용 OpenInference 자동 계측기를 사용하세요. LLM 스팬은 계측기가 없는 클라이언트에 대해서만 직접 만드세요.

LLM 예제를 실행하려면 `OPENAI_API_KEY` 환경 변수를 설정하세요.

=== "Python"

    #### 컨텍스트 관리자

    ```python
    from openai import OpenAI
    from opentelemetry.trace import Status, StatusCode

    openai_client = OpenAI()

    messages = [{"role": "user", "content": "Hello, world!"}]
    with tracer.start_as_current_span("llm_span", openinference_span_kind="llm") as span:
        span.set_input(messages)
        try:
            response = openai_client.chat.completions.create(
                model="gpt-5.6-luna",
                messages=messages,
            )
        except Exception as error:
            span.record_exception(error)
            span.set_status(Status(StatusCode.ERROR))
        else:
            span.set_output(response)
            span.set_status(Status(StatusCode.OK))
    ```

    #### 데코레이터

    ```python
    from typing import List

    from openai import OpenAI
    from openai.types.chat import ChatCompletionMessageParam

    openai_client = OpenAI()

    @tracer.llm
    def invoke_llm(
        messages: List[ChatCompletionMessageParam],
    ) -> str:
        response = openai_client.chat.completions.create(
            model="gpt-4o",
            messages=messages,
        )
        message = response.choices[0].message
        return message.content or ""

    invoke_llm([{"role": "user", "content": "Hello, world!"}])
    ```

    위 데코레이터 패턴은 동기 함수, 비동기 코루틴 함수, 동기 제너레이터 함수, 비동기 제너레이터 함수에서 동작합니다. 다음은 비동기 제너레이터를 사용하는 예제입니다.

    ```python
    from typing import AsyncGenerator, List

    from openai import AsyncOpenAI
    from openai.types.chat import ChatCompletionMessageParam

    openai_async_client = AsyncOpenAI()

    @tracer.llm
    async def stream_llm_responses(
        messages: List[ChatCompletionMessageParam],
    ) -> AsyncGenerator[str, None]:
        stream = await openai_async_client.chat.completions.create(
            model="gpt-4o",
            messages=messages,
            stream=True,
        )
        async for chunk in stream:
            if chunk.choices[0].delta.content:
                yield chunk.choices[0].delta.content

    # invoke inside of an async context
    async for token in stream_llm_responses([{"role": "user", "content": "Hello, world!"}]):
        print(token, end="")
    ```

    #### 메서드 패치

    클라이언트의 메서드를 직접 패치할 수도 있습니다. 계측 로직을 한곳에 모아 두고 애플리케이션에서 클라이언트를 투명하게 사용하고 싶을 때 유용합니다.

    ```python
    from openai import OpenAI

    openai_client = OpenAI()

    # patch the create method
    wrapper = tracer.llm
    openai_client.chat.completions.create = wrapper(openai_client.chat.completions.create)

    # invoke the patched method normally
    openai_client.chat.completions.create(
        model="gpt-4o",
        messages=[{"role": "user", "content": "Hello, world!"}],
    )
    ```

    위 코드 조각은 입력과 출력 값이 있는 LLM 스팬을 만들지만 메시지, 도구, 호출 매개변수 등을 위한 풍부한 UI는 제공하지 않습니다. 이러한 기능이 있는 LLM 스팬을 수동으로 계측하려면 LLM 호출의 입력과 출력을 OpenInference 형식으로 가공하는 함수를 직접 정의할 수 있습니다. 이러한 더 풍부한 LLM 어트리뷰트 도우미는 `phoenix.otel`에서 다시 내보내지 않으므로 `openinference-instrumentation`을 설치해 사용하세요.

    * `get_llm_attributes`
    * `get_input_attributes`
    * `get_output_attributes`

    ```bash
    pip install openinference-instrumentation
    ```

    OpenAI의 경우 이 함수는 다음과 같은 모습일 수 있습니다.

    ```python
    from typing import Any, Dict, List, Optional, Union

    from openai.types.chat import (
        ChatCompletion,
        ChatCompletionMessage,
        ChatCompletionMessageParam,
        ChatCompletionToolParam,
    )
    from opentelemetry.util.types import AttributeValue

    import openinference.instrumentation as oi
    from openinference.instrumentation import (
        get_input_attributes,
        get_llm_attributes,
        get_output_attributes,
    )

    def process_input(
        messages: List[ChatCompletionMessageParam],
        model: str,
        temperature: Optional[float] = None,
        tools: Optional[List[ChatCompletionToolParam]] = None,
        **kwargs: Any,
    ) -> Dict[str, AttributeValue]:
        oi_messages = [convert_openai_message_to_oi_message(message) for message in messages]
        oi_tools = [convert_openai_tool_param_to_oi_tool(tool) for tool in tools or []]
        return {
            **get_input_attributes(
                {
                    "messages": messages,
                    "model": model,
                    "temperature": temperature,
                    "tools": tools,
                    **kwargs,
                }
            ),
            **get_llm_attributes(
                provider="openai",
                system="openai",
                model_name=model,
                input_messages=oi_messages,
                invocation_parameters={"temperature": temperature},
                tools=oi_tools,
            ),
        }

    def convert_openai_message_to_oi_message(
        message_param: Union[ChatCompletionMessageParam, ChatCompletionMessage],
    ) -> oi.Message:
        if isinstance(message_param, ChatCompletionMessage):
            role: str = message_param.role
            oi_message = oi.Message(role=role)
            if isinstance(content := message_param.content, str):
                oi_message["content"] = content
            if message_param.tool_calls is not None:
                oi_tool_calls: List[oi.ToolCall] = []
                for tool_call in message_param.tool_calls:
                    function = tool_call.function
                    oi_tool_calls.append(
                        oi.ToolCall(
                            id=tool_call.id,
                            function=oi.ToolCallFunction(
                                name=function.name,
                                arguments=function.arguments,
                            ),
                        )
                    )
                oi_message["tool_calls"] = oi_tool_calls
            return oi_message

        role = message_param["role"]
        assert isinstance(message_param["content"], str)
        content = message_param["content"]
        return oi.Message(role=role, content=content)

    def convert_openai_tool_param_to_oi_tool(tool_param: ChatCompletionToolParam) -> oi.Tool:
        assert tool_param["type"] == "function"
        return oi.Tool(json_schema=dict(tool_param))

    def process_output(response: ChatCompletion) -> Dict[str, AttributeValue]:
        message = response.choices[0].message
        role = message.role
        oi_message = oi.Message(role=role)
        if isinstance(message.content, str):
            oi_message["content"] = message.content
        if isinstance(message.tool_calls, list):
            oi_tool_calls: List[oi.ToolCall] = []
            for tool_call in message.tool_calls:
                tool_call_id = tool_call.id
                function_name = tool_call.function.name
                function_arguments = tool_call.function.arguments
                oi_tool_calls.append(
                    oi.ToolCall(
                        id=tool_call_id,
                        function=oi.ToolCallFunction(
                            name=function_name,
                            arguments=function_arguments,
                        ),
                    )
                )
            oi_message["tool_calls"] = oi_tool_calls
        output_messages = [oi_message]
        token_usage = response.usage
        oi_token_count: Optional[oi.TokenCount] = None
        if token_usage is not None:
            prompt_tokens = token_usage.prompt_tokens
            completion_tokens = token_usage.completion_tokens
            oi_token_count = oi.TokenCount(
                prompt=prompt_tokens,
                completion=completion_tokens,
            )
        return {
            **get_llm_attributes(
                output_messages=output_messages,
                token_count=oi_token_count,
            ),
            **get_output_attributes(response),
        }
    ```

    #### 컨텍스트 관리자

    컨텍스트 관리자로 LLM 스팬을 만들 때 이 함수로 입력과 출력을 가공할 수 있습니다.

    ```python
    import json

    from openai import OpenAI
    from openai.types.chat import (
        ChatCompletionMessage,
        ChatCompletionMessageParam,
        ChatCompletionToolMessageParam,
        ChatCompletionToolParam,
        ChatCompletionUserMessageParam,
    )
    from opentelemetry.trace import Status, StatusCode

    openai_client = OpenAI()

    @tracer.tool
    def get_weather(city: str) -> str:
        # make an call to a weather API here
        return "sunny"

    messages: List[Union[ChatCompletionMessage, ChatCompletionMessageParam]] = [
        ChatCompletionUserMessageParam(
            role="user",
            content="What's the weather like in San Francisco?",
        )
    ]
    temperature = 0.5
    invocation_parameters = {"temperature": temperature}
    tools: List[ChatCompletionToolParam] = [
        {
            "type": "function",
            "function": {
                "name": "get_weather",
                "description": "finds the weather for a given city",
                "parameters": {
                    "type": "object",
                    "properties": {
                        "city": {
                            "type": "string",
                            "description": "The city to find the weather for, e.g. 'London'",
                        }
                    },
                    "required": ["city"],
                },
            },
        },
    ]

    with tracer.start_as_current_span(
        "llm_tool_call",
        attributes=process_input(
            messages=messages,
            invocation_parameters={"temperature": temperature},
            model="gpt-5.6-luna",
        ),
        openinference_span_kind="llm",
    ) as span:
        try:
            response = openai_client.chat.completions.create(
                model="gpt-4o",
                messages=messages,
                temperature=temperature,
                tools=tools,
            )
        except Exception as error:
            span.record_exception(error)
            span.set_status(Status(StatusCode.ERROR))
        else:
            span.set_attributes(process_output(response))
            span.set_status(Status(StatusCode.OK))

    output_message = response.choices[0].message
    tool_calls = output_message.tool_calls
    assert tool_calls and len(tool_calls) == 1
    tool_call = tool_calls[0]
    city = json.loads(tool_call.function.arguments)["city"]
    weather = get_weather(city)
    messages.append(output_message)
    messages.append(
        ChatCompletionToolMessageParam(
            content=weather,
            role="tool",
            tool_call_id=tool_call.id,
        )
    )

    with tracer.start_as_current_span(
        "tool_call_response",
        attributes=process_input(
            messages=messages,
            invocation_parameters={"temperature": temperature},
            model="gpt-5.6-luna",
        ),
        openinference_span_kind="llm",
    ) as span:
        try:
            response = openai_client.chat.completions.create(
                model="gpt-4o",
                messages=messages,
                temperature=temperature,
            )
        except Exception as error:
            span.record_exception(error)
            span.set_status(Status(StatusCode.ERROR))
        else:
            span.set_attributes(process_output(response))
            span.set_status(Status(StatusCode.OK))

    ```

    #### 데코레이터

    `tracer.llm` 데코레이터를 사용할 때는 이 함수를 `process_input`과 `process_output` 매개변수로 전달하며, 다음 조건을 충족해야 합니다.

    * `process_input`의 입력 시그니처는 데코레이트된 함수의 입력 시그니처와 정확히 일치해야 합니다.
    * `process_output`의 입력 시그니처에는 데코레이트된 함수의 출력인 인수 하나가 있습니다. 데코레이트된 함수가 동기 또는 비동기 함수이면 이 인수는 반환값을 받고, 동기 또는 비동기 제너레이터 함수이면 산출된 값의 리스트를 받습니다.
    * `process_input`과 `process_output`은 모두 어트리뷰트 이름을 값에 매핑하는 딕셔너리를 출력해야 합니다.

    ```python
    from openai import NOT_GIVEN, OpenAI
    from openai.types.chat import ChatCompletion

    openai_client = OpenAI()

    @tracer.llm(
        process_input=process_input,
        process_output=process_output,
    )
    def invoke_llm(
        messages: List[ChatCompletionMessageParam],
        model: str,
        temperature: Optional[float] = None,
        tools: Optional[List[ChatCompletionToolParam]] = None,
    ) -> ChatCompletion:
        response: ChatCompletion = openai_client.chat.completions.create(
            messages=messages,
            model=model,
            tools=tools or NOT_GIVEN,
            temperature=temperature,
        )
        return response

    invoke_llm(
        messages=[{"role": "user", "content": "Hello, world!"}],
        temperature=0.5,
        model="gpt-5.6-luna",
    )
    ```

    제너레이터 함수를 데코레이트할 때 `process_output`은 데코레이트된 함수가 산출한 값의 리스트인 인수 하나를 받아야 합니다.

    ```python
    from typing import Dict, List, Optional

    from openai.types.chat import ChatCompletionChunk
    from opentelemetry.util.types import AttributeValue

    import openinference.instrumentation as oi
    from openinference.instrumentation import (
        get_llm_attributes,
        get_output_attributes,
    )

    def process_generator_output(
        outputs: List[ChatCompletionChunk],
    ) -> Dict[str, AttributeValue]:
        role: Optional[str] = None
        content = ""
        oi_token_count = oi.TokenCount()
        for chunk in outputs:
            if choices := chunk.choices:
                assert len(choices) == 1
                delta = choices[0].delta
                if isinstance(delta.content, str):
                    content += delta.content
                if isinstance(delta.role, str):
                    role = delta.role
            if (usage := chunk.usage) is not None:
                if (prompt_tokens := usage.prompt_tokens) is not None:
                    oi_token_count["prompt"] = prompt_tokens
                if (completion_tokens := usage.completion_tokens) is not None:
                    oi_token_count["completion"] = completion_tokens
        oi_messages = []
        if role and content:
            oi_messages.append(oi.Message(role=role, content=content))
        return {
            **get_llm_attributes(
                output_messages=oi_messages,
                token_count=oi_token_count,
            ),
            **get_output_attributes(content),
        }

    ```

    그런 다음 데코레이트하는 방법은 이전과 같습니다.

    ```python
    from typing import AsyncGenerator

    from openai import AsyncOpenAI
    from openai.types.chat import ChatCompletionChunk

    openai_async_client = AsyncOpenAI()

    @tracer.llm(
        process_input=process_input,  # same as before
        process_output=process_generator_output,
    )
    async def stream_llm_response(
        messages: List[ChatCompletionMessageParam],
        model: str,
        temperature: Optional[float] = None,
    ) -> AsyncGenerator[ChatCompletionChunk, None]:
        async for chunk in await openai_async_client.chat.completions.create(
            messages=messages,
            model=model,
            temperature=temperature,
            stream=True,
        ):
            yield chunk

    async for chunk in stream_llm_response(
        messages=[{"role": "user", "content": "Hello, world!"}],
        temperature=0.5,
        model="gpt-5.6-luna",
    ):
        print(chunk)
    ```

    #### 메서드 패치

    이전과 마찬가지로 클라이언트의 메서드를 직접 패치할 수 있습니다. `process_input`과 패치되는 메서드의 입력 시그니처가 일치하는지만 확인하세요.

    ```python
    from openai import OpenAI
    from openai.types.chat import ChatCompletionMessageParam

    openai_client = OpenAI()

    # patch the create method
    wrapper = tracer.llm(
        process_input=process_input,
        process_output=process_output,
    )
    openai_client.chat.completions.create = wrapper(openai_client.chat.completions.create)

    # invoke the patched method normally
    openai_client.chat.completions.create(
        model="gpt-4o",
        messages=[{"role": "user", "content": "Hello, world!"}],
    )
    ```

## 추가 기능

위에 나온 OpenInference 추적기는 [추적 억제](../advanced/suppress-tracing.md)와 [메타데이터 추가](../add-metadata/customize-spans.md)를 위한 컨텍스트 관리자를 따릅니다

### 추적 억제하기

=== "Python"

    ```python
    from phoenix.otel import suppress_tracing

    with suppress_tracing():
        # this trace will not be recorded
        with tracer.start_as_current_span(
            "THIS-SPAN-SHOULD-NOT-BE-TRACED",
            openinference_span_kind="chain",
        ) as span:
            span.set_input("input")
            span.set_output("output")
            span.set_status(Status(StatusCode.OK))
    ```

### 컨텍스트 어트리뷰트 사용하기

=== "Python"

    ```python
    from phoenix.otel import using_attributes

    with using_attributes(session_id="123"):
        # this trace has session id "123"
        with tracer.start_as_current_span(
            "chain-span-with-context-attributes",
            openinference_span_kind="chain",
        ) as span:
            span.set_input("input")
            span.set_output("output")
            span.set_status(Status(StatusCode.OK))
    ```

### 트레이스에 이미지 추가하기

OpenInference에는 텍스트와 이미지, 기타 파일 입력과 출력을 구성할 때 유용한 메시지 타입이 있습니다.

=== "Python"

    ```python
    import openinference.instrumentation as oi

    image_url = "https://upload.wikimedia.org/wikipedia/commons/thumb/7/70/Meadow_boardwalk_4574.jpg/1280px-Meadow_boardwalk_4574.jpg"
    text = "describe the weather in this image"
    content = [
            {"type": "text", "text": text},
            {
                "type": "image_url",
                "image_url": {"url": image_url, "detail": "low"},
            },
        ]

    image = oi.Image(url=image_url)
    contents = [
        oi.TextMessageContent(
            type="text",
            text=text,
        ),
        oi.ImageMessageContent(
            type="image",
            image=image,
        ),
    ]
    messages = [
        oi.Message(
            role="user",
            contents=contents,
        )
    ]

    with tracer.start_as_current_span(
        "my-span-name",
        openinference_span_kind="llm",
        attributes=oi.get_llm_attributes(input_messages=messages)
    ) as span:
        span.set_input(text)

        # Call your LLM here
        response = "This is a test response"

        span.set_output(response)
        print(response.content)
    ```

## 다음 단계

- [프로젝트](../../llm-traces/projects.md): 코드가 만드는 스팬을 봅니다.
- [스팬 종류](../../concepts-tracing/otel-openinference/span-kinds.md): Phoenix가 각 스팬 종류에서 기대하는 어트리뷰트입니다.
