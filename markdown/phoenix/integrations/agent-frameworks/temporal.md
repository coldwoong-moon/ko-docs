<!-- 원문: https://arize.com/docs/phoenix/integrations/agent-frameworks/temporal | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# Temporal

Temporal의 OpenTelemetry 플러그인과 OpenInference 계측기로 Temporal 워크플로, 액티비티, 그 안의 LLM 호출을 추적합니다.

| 언어 | 추적 대상 | 계측 |
| --- | --- | --- |
| Python | Temporal 클라이언트, 워크플로, 액티비티 스팬과 액티비티 안의 호출에 대한 LLM 스팬 | Temporal의 [OpenTelemetry 플러그인](https://docs.temporal.io/develop/python/platform/observability)과 [OpenAI용 OpenInference](https://github.com/Arize-ai/openinference/tree/main/python/instrumentation/openinference-instrumentation-openai) |

[Temporal](https://temporal.io/)은 오래 실행되는 워크플로와 액티비티를 안정적으로 실행하는 내구성 있는 실행 플랫폼입니다. Temporal의 Python SDK는 클라이언트 호출, 워크플로, 액티비티에 대한 OpenTelemetry 스팬을 내보냅니다. 이 스팬을 Phoenix로 보낸 다음, 액티비티 안에서 [OpenInference 계측기](https://github.com/Arize-ai/openinference/tree/main/python/instrumentation)를 사용하여 같은 트레이스에 LLM 호출을 캡처하세요.

!!! note

    Temporal의 내장 OpenTelemetry 지원은 OpenInference LLM 계측과 함께 동작합니다. Temporal 전용 OpenInference 계측기는 없습니다.

=== "Python"

    1. **설치**

        `OpenTelemetryPlugin`과 `create_tracer_provider`에는 `temporalio` 1.23.0 이상과 `opentelemetry-sdk`가 필요합니다.

        ```bash
        pip install temporalio opentelemetry-sdk arize-phoenix-otel openinference-instrumentation-openai openai
        ```

        Temporal 서비스도 필요합니다. 로컬 개발에서는 [Temporal CLI](https://docs.temporal.io/cli)를 설치하고 개발 서버를 시작하세요.

        ```bash
        temporal server start-dev
        ```

    2. **Phoenix에 연결**

        API 키를 환경 변수로 설정합니다.

        ```bash
        export OPENAI_API_KEY=[your_key_here]
        export PHOENIX_COLLECTOR_ENDPOINT=http://localhost:6006
        export PHOENIX_API_KEY=[your_phoenix_api_key]
        ```

        이것을 `instrumentation.py`로 저장하세요. Temporal의 `create_tracer_provider()`는 재생에 안전합니다. 워크플로 스팬은 결정론적 ID를 받으며, Temporal이 워크플로 코드를 재생할 때 다시 내보내지 않습니다. 제공자의 스팬을 Phoenix로 내보내고, Temporal 클라이언트나 워커 코드가 실행되기 전에 OpenInference OpenAI 계측기를 켜세요.

        ```python title="instrumentation.py"
        import os

        from openinference.instrumentation.openai import OpenAIInstrumentor
        from opentelemetry import trace
        from opentelemetry.sdk.resources import Resource
        from phoenix.otel import PROJECT_NAME, BatchSpanProcessor, HTTPSpanExporter
        from temporalio.contrib.opentelemetry import create_tracer_provider

        tracer_provider = create_tracer_provider(
            resource=Resource.create(
                {
                    PROJECT_NAME: os.environ.get("PHOENIX_PROJECT_NAME", "temporal"),
                    "service.name": "temporal-worker",
                }
            )
        )

        # HTTPSpanExporter reads PHOENIX_COLLECTOR_ENDPOINT and PHOENIX_API_KEY.
        tracer_provider.add_span_processor(BatchSpanProcessor(HTTPSpanExporter()))

        trace.set_tracer_provider(tracer_provider)
        OpenAIInstrumentor().instrument(tracer_provider=tracer_provider)
        ```

    3. **앱 실행**

        클라이언트를 만들 때 Temporal의 `OpenTelemetryPlugin`을 등록하세요. 플러그인을 사용하면 Temporal이 클라이언트 호출, 워크플로, 액티비티에 대한 스팬을 만들고 그 사이에 트레이스 컨텍스트를 전파합니다. Temporal 워크플로 코드는 결정론적이어야 하므로 LLM 호출 같은 네트워크 I/O는 액티비티에 넣으세요. 클라이언트는 `TEMPORAL_ADDRESS`(기본값 `localhost:7233`)에 연결합니다.

        ```python title="app.py"
        import asyncio
        import os
        from datetime import timedelta

        from temporalio import activity, workflow
        from temporalio.client import Client
        from temporalio.contrib.opentelemetry import OpenTelemetryPlugin
        from temporalio.worker import Worker

        with workflow.unsafe.imports_passed_through():
            from instrumentation import tracer_provider
            from openai import AsyncOpenAI

        @activity.defn
        async def draft_reply(ticket: str) -> str:
            response = await AsyncOpenAI(max_retries=0).chat.completions.create(
                model="gpt-5.4-mini",
                messages=[
                    {"role": "system", "content": "Draft a concise support reply."},
                    {"role": "user", "content": ticket},
                ],
            )
            return response.choices[0].message.content or ""

        @workflow.defn
        class SupportReplyWorkflow:
            @workflow.run
            async def run(self, ticket: str) -> str:
                return await workflow.execute_activity(
                    draft_reply,
                    ticket,
                    start_to_close_timeout=timedelta(seconds=60),
                )

        async def main() -> None:
            client = await Client.connect(
                os.environ.get("TEMPORAL_ADDRESS", "localhost:7233"),
                plugins=[OpenTelemetryPlugin(add_temporal_spans=True)],
            )
            async with Worker(
                client,
                task_queue="support-replies",
                workflows=[SupportReplyWorkflow],
                activities=[draft_reply],
            ):
                reply = await client.execute_workflow(
                    SupportReplyWorkflow.run,
                    "My order arrived damaged. Can I get a replacement?",
                    id="support-reply-1",
                    task_queue="support-replies",
                )
            print(reply)
            tracer_provider.force_flush()

        if __name__ == "__main__":
            asyncio.run(main())
        ```

        프로덕션에서는 워커와 워크플로를 시작하는 코드가 별도의 프로세스로 실행됩니다. 트레이스 컨텍스트가 클라이언트에서 워커로 흐르도록 둘 다 `instrumentation.py`를 임포트하고 `OpenTelemetryPlugin`으로 연결합니다.

    4. **트레이스 확인**

        Phoenix에서 `temporal` 프로젝트를 여세요. 각 워크플로 실행은 트레이스 하나입니다.

        - `OpenTelemetryPlugin`의 Temporal 클라이언트, 워크플로, 액티비티 스팬
        - 액티비티 스팬 아래에 중첩된, 프롬프트, 응답, 토큰 사용량이 있는 OpenAI 호출의 LLM 스팬
        - 각 단계의 오류, 재시도, 지연 시간

    ### 문제 해결

    - **LLM 스팬이 액티비티 아래에 중첩되지 않음.** LLM 호출이 액티비티 안에서 실행되는지, Temporal과 OpenInference 계측기가 같은 트레이서 제공자를 사용하는지 확인하세요.
    - **중복되거나 예상하지 못한 워크플로 스팬.** Temporal은 워크플로 코드를 재생합니다. I/O와 LLM 호출은 워크플로 메서드가 아니라 액티비티에 두고, `create_tracer_provider()`로 트레이서 제공자를 만드세요.
    - **Phoenix에 트레이스가 없음.** Temporal 클라이언트와 워커가 만들어지기 전에 `instrumentation.py`가 실행되는지, 모든 프로세스에 `PHOENIX_COLLECTOR_ENDPOINT`가 설정되어 있는지 확인하세요.

## 관련 문서

- **[OpenAI](../llm-providers/openai.md)**

- **[Pydantic AI](pydantic.md)**
