<!-- 원문: https://arize.com/docs/phoenix/learn/add-context-to-traces | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 에이전트 스팬 추가하기

수동 계측을 추가해 전체 에이전트 요청, 그 결과, 그리고 결과를 만든 모델 호출과 도구 호출을 기록합니다.

[첫 에이전트 실행 기록하기](capture-first-run.md)에서는 자동 계측을 활성화해 모델 호출과 도구 호출을 기록했습니다. 이제 어떤 작업을 포함하고 무엇을 기록할지 선택할 수 있도록 자신만의 스팬을 추가합니다.

이것이 [수동 계측](../tracing/how-to-tracing/setup-tracing/instrument.md#2-as-a-with-clause-to-trace-specific-code-blocks)입니다. **[에이전트 스팬](../tracing/concepts-tracing/otel-openinference/span-kinds.md#agent)** 을 사용해 전체 요청, 그 결과, 그리고 결과를 만든 호출을 함께 두어 상호작용을 더 쉽게 검토하고 평가할 수 있게 합니다.

이미 실행 중인 앱에서 LangGraph의 기존 단계 위에 **Wonder Toys** 스팬을 추가하며 연습합니다.

[다이어그램: 에이전트 스팬은 요청, 답변, LangGraph 단계를 담습니다](https://storage.googleapis.com/arize-phoenix-assets/assets/images/docs-diagrams/agent-span-wrap.html?theme=light&layout=wide&v=8be7316656c8c0ed)

## 시작하기 전에

실습을 따라 하려면 [첫 에이전트 실행 기록하기](capture-first-run.md)의 설정을 이어서 사용하세요.

- 같은 Phoenix 인스턴스를 계속 실행하세요.
- 같은 `no-observability/langchain-py` 폴더에서 작업하세요.
- `backend/tracing.py`에서 만든 `_tracer_provider`를 사용하세요.

## 1단계: 에이전트 스팬 추가하기

스팬을 추가하기 전에 다음을 결정하세요.

- **무엇을 추적할지:** 함께 검토하고 싶은 작업입니다. 여기서는 전체 에이전트 요청 하나입니다.
- **무엇을 기록할지:** 사용자의 요청을 입력으로, 전체 결과를 출력으로 기록합니다.
- **언제 끝낼지:** 스트리밍된 답변을 포함해 에이전트의 작업이 완료된 뒤입니다.

[**컨텍스트 관리자**](../tracing/how-to-tracing/setup-tracing/instrument.md#2-as-a-with-clause-to-trace-specific-code-blocks), 즉 `with` 블록을 사용해 그 작업이 시작되고 끝나는 위치를 표시합니다. 이 스팬이 활성화된 동안 기록된 호출은 그 아래에 나타납니다.

연습용 앱에서는 답변이 조각으로 도착하므로 출력을 기록하기 전에 텍스트를 모읍니다. 아래의 짧은 예제는 전체 함수에서 사용하는 추적 코드를 보여 줍니다.

```python title="Tracing pattern for the agent span"
with _tracer.start_as_current_span(
    "Wonder Toys", openinference_span_kind="agent"
) as root_span:
    root_span.set_input(question)
    # Run the agent here and append its reply to response_parts.
    root_span.set_output("".join(response_parts))
```

여기서 `question`은 사용자의 최신 메시지를, `response_parts`는 스트리밍된 텍스트를 담습니다. 전체 함수에서는 `agent.astream_events(...)`가 블록 안에서 실행되므로, 자동으로 기록된 **LangGraph** 스팬이 새 스팬 아래에 나타납니다.

코드를 직접 추가하거나 코딩 도우미에게 같은 편집을 요청하세요.

=== "Add the code yourself"

    이제 앱에 스팬을 추가합니다. 로컬의 `backend/agent.py`와 `backend/main.py` 파일을 다음과 같이 편집하세요.

    1. **추적 설정 다시 사용하기**

        [`backend/agent.py`](https://github.com/Arize-ai/project-rosetta-stone/blob/main/no-observability/langchain-py/backend/agent.py)를 열고 기존 임포트 뒤에 아래 코드를 추가하세요. `_tracer`를 사용해 기존 Phoenix 연결로 스팬을 만듭니다.

        ```python
        from backend.tracing import _tracer_provider
        from opentelemetry.trace import StatusCode

        _tracer = _tracer_provider.get_tracer(__name__)
        ```

    2. **에이전트의 작업을 감싸는 스팬 추가하기**

        같은 파일에서 기존 `stream_agent` 함수를 아래의 전체 함수로 바꾸세요. 채팅의 스트리밍 코드는 유지하고 그 주위에 스팬을 추가합니다. 강조 표시된 줄은 요청과 스트리밍된 답변을 기록합니다.

        ??? note "전체 stream_agent 함수 복사하기"

            ```python title="stream_agent" hl_lines="15 16 17 18 44 48 54 55"
            async def stream_agent(messages: list[dict], user_id: str) -> AsyncIterator[str]:
                agent = get_agent()
                lc_messages = _lc_messages(messages, user_id)

                had_text_before = False
                in_tool_call = False

                question = next(
                    (message.get("content", "") for message in reversed(messages)
                     if message.get("role") == "user"),
                    "",
                )
                response_parts = []

                with _tracer.start_as_current_span(
                    "Wonder Toys", openinference_span_kind="agent"
                ) as root_span:
                    root_span.set_input(question)
                    async for event in agent.astream_events(
                        {"messages": lc_messages},
                        version="v2",
                        config={"recursion_limit": 25},
                    ):
                        kind = event["event"]

                        if kind == "on_chat_model_stream":
                            chunk = event["data"]["chunk"]
                            # Check for tool call chunks
                            if hasattr(chunk, "tool_call_chunks") and chunk.tool_call_chunks:
                                in_tool_call = True
                                continue

                            # Check for text content
                            text = ""
                            if isinstance(chunk.content, str):
                                text = chunk.content
                            elif isinstance(chunk.content, list):
                                for block in chunk.content:
                                    if isinstance(block, dict) and block.get("type") == "text":
                                        text += block.get("text", "")

                            if text:
                                if in_tool_call and had_text_before:
                                    response_parts.append("\n\n")
                                    yield f"data: {json.dumps({'text': chr(10) + chr(10)})}\n\n"
                                in_tool_call = False
                                had_text_before = True
                                response_parts.append(text)
                                yield f"data: {json.dumps({'text': text})}\n\n"

                        elif kind == "on_tool_start":
                            in_tool_call = True

                    root_span.set_output("".join(response_parts))
                    root_span.set_status(StatusCode.OK)

                yield "data: [DONE]\n\n"
            ```

    3. **연습용 앱의 트레이스 구성 조정하기**

        FastAPI는 에이전트 스팬 위에 [HTTP 요청 스팬](https://fastapi.tiangolo.com/advanced/opentelemetry/)을 추가합니다. 연습용 앱에서는 이 추적을 꺼서 **Wonder Toys**가 이후 수업에서 레이블과 테스트 케이스에 사용하는 최상위 스팬이 되게 합니다.

        [`backend/main.py`](https://github.com/Arize-ai/project-rosetta-stone/blob/main/no-observability/langchain-py/backend/main.py)를 열고 `app = FastAPI(...)`를 다음으로 바꾸세요.

        ```python
        app = FastAPI(
            title="Wonder Toys LangChain Backend",
            telemetry={"tracing": False},
        )
        ```

        다른 앱에서는 HTTP 추적을 유지하고 에이전트 스팬을 그 아래에 둘 수 있습니다.

=== "Use a coding assistant"

    도우미에 [Phoenix 추적 스킬](../integrations/developer-tools/skills.md)이 없다면 [코딩 에이전트 설정 안내](../integrations/developer-tools/coding-agents.md)에 따라 설치하세요.

    도우미에서 `no-observability/langchain-py`를 열고 다음 프롬프트를 붙여 넣으세요.

    ```text
    Use the Phoenix tracing skill to add an AGENT span around a complete request in this app.
    Inspect the app's existing tracing setup and how it runs the agent and streams the response. Propose the edits before changing code.

    After I approve the plan:
    - Reuse the app's existing tracer provider.
    - Use start_as_current_span in a with block around the stream_agent event loop, naming the span "Wonder Toys" with kind AGENT.
    - Use set_input for the latest shopper message's text and set_output for the complete streamed text sent to the chat.
    - Keep the span open until streaming finishes. Set StatusCode.OK after successful completion and let exceptions record ERROR.
    - After recording the complete output and OK status, exit the with block before yielding the final [DONE] event.
    - Preserve the chat's streaming behavior, model, prompt, and tools.
    - For this practice app, set telemetry={"tracing": False} on the existing FastAPI app so Wonder Toys is the top-level span used in later lessons.
    - Show me the changes.
    ```

    변경 사항을 검토한 다음, 2단계와 3단계를 따라 요청을 보내고 Phoenix에서 새 트레이스를 확인하세요.

## 2단계: 요청 보내기

스팬이 의도한 작업과 결과를 기록하는지 확인하기 위해 요청을 보냅니다.

- **앱을 다시 시작하세요.** 터미널에서 앱을 중지한 다음, `no-observability/langchain-py`에서 다음을 실행해 변경 사항을 불러오세요.

    ```bash
    UV_PYTHON=3.11 npm run dev
    ```

- **요청을 보내세요.** 앱이 준비되면 터미널의 **Local** 옆에 주소가 표시됩니다. 브라우저에서 그 주소를 열고 다음을 보내세요.

    ```text
    Find dinosaur toys for a 6-year-old under $25. Recommend at most 3 options.
    ```

답변이 끝날 때까지 기다린 다음 Phoenix로 돌아가세요.

## 3단계: 결과 살펴보기

이제 새 트레이스에는 **LangGraph** 위에 **Wonder Toys** 스팬이 있어야 합니다. Phoenix에서 다음을 수행하세요.

- **wonder-toys → Traces**를 열고 최신 **Wonder Toys** 요청을 선택하세요.
- **Wonder Toys** 스팬을 선택하세요. 종류는 **AGENT**여야 하고, 답변이 끝난 뒤 상태는 **OK**여야 합니다.
- **Info**에서 **Input**을 쇼핑객의 메시지와, **Output**을 채팅의 답변과 비교하세요.
- 트리를 펼쳐 그 아래의 모델 스팬과 도구 스팬을 찾으세요.

![왼쪽에서 Wonder Toys 에이전트 스팬이 선택되어 있고 오른쪽의 Input과 Output 아래에 쇼핑객의 요청과 답변이 보이는 Phoenix 트레이스.](../../../phoenix/img/assets_images_phoenix-docs-images_learn_wonder-toys-first-trace-2026-12.webp)

*Wonder Toys 에이전트 스팬을 선택하면 Info → Input과 Output에서 요청과 답변을 함께 읽을 수 있습니다.*

**Wonder Toys** 스팬에 요청과 답변이 표시되고 그 아래에 기록된 호출이 있으면 완료된 것입니다. 상태 **OK**는 실행이 완료되었다는 뜻이며, 답변이 올바른지는 알려 주지 않습니다.

자신의 에이전트에서는 살펴보고 싶은 작업을 스팬으로 감싸고, 입력과 전체 결과를 기록하고, 기록된 호출을 Phoenix에서 확인하세요.

## 다음: 에이전트가 답변에 도달한 과정 이해하기

[모델, 검색, 도구 단계 읽기](read-agent-run.md)에서는 새 스팬 아래의 호출을 따라가며 상품 검색 결과를 에이전트의 추천과 비교합니다.
