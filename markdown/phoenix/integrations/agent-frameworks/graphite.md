<!-- 원문: https://arize.com/docs/phoenix/integrations/agent-frameworks/graphite | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# Graphite

Graphite 앱의 어시스턴트, 워크플로, 노드, 도구와 이들이 수행하는 OpenAI 호출을 추적합니다.

| 언어 | 추적 대상 | 계측 |
| --- | --- | --- |
| Python | 어시스턴트, 워크플로, 노드, 도구, LLM 스팬 | Graphite의 OpenTelemetry 추적과 [OpenAI용 OpenInference](https://github.com/Arize-ai/openinference/tree/main/python/instrumentation/openinference-instrumentation-openai) |

[Graphite](https://binome-dev.github.io/graphite/)는 노드, 토픽, 도구로 다중 에이전트 LLM 워크플로를 설계하고 오케스트레이션하기 위한 오픈 소스 이벤트 기반 Python 프레임워크입니다. 패키지 이름은 `grafi`입니다. Graphite는 런타임에 제공한 트레이서로, 실행되는 각 어시스턴트, 워크플로, 노드, 도구의 스팬을 기록합니다. OpenInference OpenAI 계측기는 OpenAI 호출을 기록합니다.

=== "Python"

    1. **설치**

        ```bash
        pip install arize-phoenix-otel openinference-instrumentation-openai grafi
        ```

    2. **Phoenix에 연결**

        `register`는 스팬을 `PHOENIX_COLLECTOR_ENDPOINT`(기본값 `http://localhost:6006`)로 보냅니다. Phoenix에 인증이 켜져 있다면 `PHOENIX_API_KEY`를 설정하세요. `auto_instrument=True`는 설치된 모든 OpenInference 계측기를 켜며, 여기서는 OpenAI입니다.

        트레이서를 `GrafiRuntime`에 제공하고 그 런타임을 통해 어시스턴트를 호출하세요. 런타임의 기본 트레이서는 스팬을 버립니다.

        ```python title="app.py"
        import os

        from grafi.runtime import ExecutionServices, GrafiRuntime
        from opentelemetry import trace
        from phoenix.otel import register

        tracer_provider = register(
            project_name=os.environ.get("PHOENIX_PROJECT_NAME", "graphite-app"),
            auto_instrument=True,
        )
        runtime = GrafiRuntime(ExecutionServices(tracer=trace.get_tracer("grafi")))
        ```

    3. **앱 실행**

        예제는 OpenAI를 호출하는 노드 하나가 있는 어시스턴트를 만들고 런타임을 통해 호출합니다. `OPENAI_API_KEY`를 설정하세요.

        ```python title="app.py"
        import asyncio
        import uuid

        from grafi.assistants.assistant import Assistant
        from grafi.common.events.topic_events.publish_to_topic_event import PublishToTopicEvent
        from grafi.common.models.async_result import async_func_wrapper
        from grafi.common.models.invoke_context import InvokeContext
        from grafi.common.models.message import Message
        from grafi.nodes.node import Node
        from grafi.tools.llms.impl.openai_tool import OpenAITool
        from grafi.topics.expressions.subscription_builder import SubscriptionBuilder
        from grafi.topics.topic_impl.input_topic import InputTopic
        from grafi.topics.topic_impl.output_topic import OutputTopic
        from grafi.workflows.impl.event_driven_workflow import EventDrivenWorkflow

        input_topic = InputTopic(name="agent_input_topic")
        output_topic = OutputTopic(name="agent_output_topic")

        llm_node = (
            Node.builder()
            .name("OpenAINode")
            .subscribe(SubscriptionBuilder().subscribed_to(input_topic).build())
            .tool(
                OpenAITool.builder()
                .name("OpenAITool")
                .api_key(os.environ["OPENAI_API_KEY"])
                .model("gpt-5.6-terra")
                .build()
            )
            .publish_to(output_topic)
            .build()
        )

        assistant = Assistant(
            name="MyAssistant",
            workflow=EventDrivenWorkflow.builder().name("my_workflow").node(llm_node).build(),
        )

        async def main() -> None:
            invoke_context = InvokeContext(
                conversation_id="conversation_id",
                invoke_id=uuid.uuid4().hex,
                assistant_request_id=uuid.uuid4().hex,
            )
            input_data = PublishToTopicEvent(
                invoke_context=invoke_context,
                data=[Message(role="user", content="Hello!")],
            )
            output = await async_func_wrapper(runtime.invoke(assistant, input_data))
            print(output[0].data[0].content)

        asyncio.run(main())
        ```

    4. **트레이스 확인**

        Phoenix에서 프로젝트를 여세요. 각 호출은 트레이스 하나입니다. `MyAssistant.run` 스팬에는 워크플로, 노드, 도구 각각의 `<name>.invoke` 스팬과 OpenAI 호출에 대한 LLM 스팬이 있습니다. Graphite는 컴포넌트 타입을 OpenInference 스팬 종류가 아니라 `oi_span_type` 어트리뷰트에 넣으므로, Phoenix는 Graphite 자체의 스팬을 알 수 없는 스팬 종류로 표시합니다.

    ### Graphite의 setup_tracing 사용하기

    Graphite에는 자체 `setup_tracing` 함수도 있습니다. 이 함수는 TLS 없이 gRPC로 스팬을 보내고 OpenAI 계측기를 켭니다. `PHOENIX_*` 환경 변수는 읽지 않습니다.

    | `tracing_options` | 동작 |
    | --- | --- |
    | `TracingOptions.OTLP` | 스팬을 수집기로 보냅니다. 수집기가 0.1초 안에 연결을 받지 않으면 `ValueError`가 발생합니다. |
    | `TracingOptions.AUTO`(기본값) | 수집기가 0.1초 안에 연결을 받으면 스팬을 수집기로 보냅니다. 그렇지 않으면 스팬을 버리고 경고를 기록합니다. |
    | `TracingOptions.IN_MEMORY` | 스팬을 버립니다. 테스트와 오프라인 작업에 사용하세요. |

    Graphite는 자체 환경 변수에서 수집기를 호스트와 포트만으로 읽습니다. 기본값은 Phoenix의 로컬 gRPC 엔드포인트이며, 이 환경 변수는 `collector_endpoint` 및 `collector_port` 인수를 재정의합니다. `project_name` 인수는 `service.name`을 설정하는데, Phoenix는 이를 읽지 않습니다. Phoenix 프로젝트를 선택하려면 `openinference.project.name` 리소스 어트리뷰트를 설정하세요. Phoenix에 인증이 켜져 있다면 헤더로 API 키를 보내세요.

    ```bash
    export OTEL_COLLECTOR_ENDPOINT="localhost"
    export OTEL_COLLECTOR_PORT="4317"
    export OTEL_RESOURCE_ATTRIBUTES="openinference.project.name=graphite-app"
    export OTEL_EXPORTER_OTLP_HEADERS="authorization=Bearer%20<your-phoenix-api-key>"
    ```

    그런 다음 `setup_tracing`이 반환하는 트레이서를 런타임에 제공하세요.

    ```python title="setup_tracing.py"
    from grafi.common.instrumentations.tracing import TracingOptions, setup_tracing
    from grafi.runtime import ExecutionServices, GrafiRuntime

    # Reads OTEL_COLLECTOR_ENDPOINT and OTEL_COLLECTOR_PORT (default localhost:4317).
    tracer = setup_tracing(tracing_options=TracingOptions.OTLP)
    runtime = GrafiRuntime(ExecutionServices(tracer=tracer))
    ```

## 관련 문서

- **[OpenAI](../llm-providers/openai.md)**
