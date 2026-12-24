<!-- 원문: https://arize.com/docs/phoenix/integrations/llm-providers/together | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# Together AI

많은 오픈 소스 모델에 빠른 추론을 제공하는 Together AI SDK를 통해 채팅 완성을 추적합니다.

| 언어 | 추적 대상 | 계측 |
| --- | --- | --- |
| Python | LLM 스팬 | [OpenInference](https://github.com/Arize-ai/openinference/tree/main/python/instrumentation/openinference-instrumentation-together) |

계측기는 [Together AI SDK](https://www.together.ai/)의 `Together`와 `AsyncTogether` 클라이언트에서 동기 및 비동기, 스트리밍 및 비스트리밍 채팅 완성을 추적합니다.

=== "Python"

    1. **설치**

        계측기에는 `together >= 2.0.0`이 필요합니다.

        ```bash
        pip install arize-phoenix-otel openinference-instrumentation-together together
        ```

    2. **Phoenix에 연결**

        `register`는 스팬을 `PHOENIX_COLLECTOR_ENDPOINT`(기본값 `http://localhost:6006`)로 보냅니다. Phoenix에 인증이 켜져 있다면 `PHOENIX_API_KEY`를 설정하세요. `auto_instrument=True`는 설치된 모든 OpenInference 계측기를 켜며, 여기서는 Together AI입니다. 대신 명시적으로 계측하려면 `TogetherInstrumentor().instrument(tracer_provider=tracer_provider)`를 호출하세요.

        ```python title="app.py"
        import os

        from phoenix.otel import register

        tracer_provider = register(
            project_name=os.environ.get("PHOENIX_PROJECT_NAME", "together-app"),
            auto_instrument=True,
        )
        ```

    3. **앱 실행**

        평소처럼 Together AI를 호출하세요. 클라이언트는 환경에서 `TOGETHER_API_KEY`를 읽습니다.

        ```python title="app.py"
        from together import Together

        client = Together()
        response = client.chat.completions.create(
            model="meta-llama/Llama-3.3-70B-Instruct-Turbo",
            messages=[{"role": "user", "content": "Why is the sky blue?"}],
        )
        message = response.choices[0].message
        if message is not None:
            print(message.content)
        ```

    4. **트레이스 확인**

        Phoenix에서 프로젝트를 여세요. 각 채팅 완성은 메시지, 모델, 토큰 수가 있는 LLM 스팬입니다. 더 많은 예제는 [계측기의 예제](https://github.com/Arize-ai/openinference/tree/main/python/instrumentation/openinference-instrumentation-together/examples)를 참고하세요.

    ### 스트리밍

    `stream=True`이면 코드가 전체 스트림을 읽을 때까지 스팬이 열려 있습니다. 그런 다음 청크에서 출력, 도구 호출, 토큰 수를 기록합니다.

    ```python
    stream = client.chat.completions.create(
        model="meta-llama/Llama-3.3-70B-Instruct-Turbo",
        messages=[{"role": "user", "content": "Write a haiku about observability."}],
        stream=True,
    )
    for chunk in stream:
        if chunk.choices and chunk.choices[0].delta.content:
            print(chunk.choices[0].delta.content, end="", flush=True)
    ```

    ### 도구 호출

    스팬은 요청의 도구(`llm.tools.*`)와 응답의 도구 호출(`message.tool_calls.*`)을 기록합니다.

    ```python
    from together.types import ToolsParam

    tools: list[ToolsParam] = [
        {
            "type": "function",
            "function": {
                "name": "get_current_weather",
                "description": "Get the current weather in a given city",
                "parameters": {
                    "type": "object",
                    "properties": {
                        "city": {"type": "string", "description": "The city, e.g. Paris"},
                    },
                    "required": ["city"],
                },
            },
        }
    ]

    response = client.chat.completions.create(
        model="meta-llama/Llama-3.3-70B-Instruct-Turbo",
        messages=[{"role": "user", "content": "What is the weather in Paris right now?"}],
        tools=tools,
    )
    message = response.choices[0].message
    if message is not None and message.tool_calls:
        for tool_call in message.tool_calls:
            print(f"tool call: {tool_call.function.name}({tool_call.function.arguments})")
    elif message is not None:
        print(message.content)
    ```
