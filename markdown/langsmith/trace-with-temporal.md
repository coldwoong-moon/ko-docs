<!-- 원문: https://docs.langchain.com/langsmith/trace-with-temporal | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# Temporal 추적하기

OpenTelemetry를 사용해 LangSmith에서 Temporal 워크플로와 액티비티를 추적하는 방법을 알아봅니다.

[Temporal](https://temporal.io/)은 개발자가 복원력 있는 분산 워크플로를 만들 수 있게 해 주는 내구성 있는 실행 플랫폼입니다. 이 가이드는 OpenTelemetry를 사용해 LangSmith에서 Temporal 워크플로와 액티비티를 추적하는 방법을 보여 줍니다.

LangSmith는 Temporal의 네이티브 OpenTelemetry 인터셉터와 매끄럽게 통합되는 OpenTelemetry(OTEL) 트레이스 수집을 지원합니다. 이를 통해 워크플로 실행, 액티비티, 그 안의 모든 LLM 호출에 걸친 완전한 분산 추적이 가능합니다.

!!! note

    트레이스를 보내기 전에 [에이전트를 만드세요](create-an-agent.md). 이 작업은 한 번만 하면 됩니다. [에이전트 주소 지정](log-traces-to-agent.md)을 사용해 식별자와 환경을 선택하세요. 통합에 `project_name`이 필요하면 선택한 환경의 [`tracer_session_name`](create-an-agent.md#use-an-environment-project)을 사용하세요.

## 사전 준비

- [LangSmith 계정](https://smith.langchain.com)과 API 키
- 실행 중인 Temporal 서버(로컬 또는 클라우드)
- 사용하는 언어용 OpenTelemetry SDK

## 환경 변수

모든 구현에 다음 환경 변수를 설정합니다.

| 변수            | 필수 | 설명                                      |
| ------------------- | -------- | ------------------------------------------------ |
| `LANGSMITH_API_KEY` | 예      | Settings에서 가져온 LangSmith API 키.            |
| `LANGSMITH_AGENT_ID` | 예 | 등록된 에이전트 식별자. |
| `LANGSMITH_AGENT_ENVIRONMENT` | 예 | 에이전트 환경. 예: `local`. |

!!! note

    리전별 SaaS나 셀프 호스팅 LangSmith 설치에서는 `LANGCHAIN_BASE_URL`도 LangSmith 인스턴스 URL로 설정하세요.

## 추적 설정하기

=== "Python"

    Python은 OpenTelemetry 인터셉터와 함께 `temporalio` SDK를 사용하며, OTLP로 트레이스를 LangSmith에 내보냅니다.

    1. **설치**

        Temporal SDK, LangSmith SDK, OpenTelemetry 패키지를 설치합니다.

        ```bash
        pip install temporalio
        pip install langsmith
        pip install opentelemetry-sdk
        pip install opentelemetry-exporter-otlp-proto-http
        ```

    2. **트레이서 초기화**

        LangSmith로 트레이스를 보내도록 구성된 OTLP 익스포터로 OpenTelemetry `TracerProvider`를 만듭니다.

        ```python
        import asyncio
        import os
        from datetime import timedelta

        from opentelemetry import trace
        from opentelemetry.exporter.otlp.proto.http.trace_exporter import OTLPSpanExporter
        from opentelemetry.sdk.resources import Resource, SERVICE_NAME
        from opentelemetry.sdk.trace import TracerProvider
        from opentelemetry.sdk.trace.export import BatchSpanProcessor

        from temporalio import activity, workflow
        from temporalio.client import Client
        from temporalio.contrib.opentelemetry import TracingInterceptor
        from temporalio.worker import Worker

        def init_tracer_provider() -> TracerProvider:
            """Initialize OpenTelemetry with LangSmith exporter."""

            # Create OTLP exporter for LangSmith
            exporter = OTLPSpanExporter(
                endpoint="https://api.smith.langchain.com/otel/v1/traces",
                headers={
                    "x-api-key": os.environ.get("LANGSMITH_API_KEY", ""),
                    "Langsmith-Agent-Id": os.environ["LANGSMITH_AGENT_ID"],
                    "Langsmith-Agent-Environment": os.environ["LANGSMITH_AGENT_ENVIRONMENT"],
                },
            )

            # Create TracerProvider with resource attributes
            resource = Resource.create({
                SERVICE_NAME: "temporal-worker",
            })

            provider = TracerProvider(resource=resource)
            provider.add_span_processor(BatchSpanProcessor(exporter))

            # Set as global provider
            trace.set_tracer_provider(provider)

            return provider
        ```

    3. **워크플로와 액티비티 정의**

        워크플로 클래스와 액티비티 함수를 정의합니다. 액티비티는 LangSmith에서 볼 수 있도록 사용자 지정 스팬 어트리뷰트를 추가하는 방법을 보여 줍니다.

        ```python
        @activity.defn
        async def process_activity(input: str) -> str:
            """Activity that processes input with custom span attributes."""
            activity.logger.info(f"Processing: {input}")

            # Get current span and add Gen AI attributes
            span = trace.get_current_span()
            span.set_attribute("gen_ai.prompt", input)
            span.set_attribute("gen_ai.operation.name", "chat")

            result = f"Processed: {input}"

            span.set_attribute("gen_ai.completion", result)

            return result

        @workflow.defn
        class MyWorkflow:
            @workflow.run
            async def run(self, input: str) -> str:
                return await workflow.execute_activity(
                    process_activity,
                    input,
                    start_to_close_timeout=timedelta(seconds=10),
                )
        ```

    4. **워커 실행**

        `TracingInterceptor`로 Temporal 클라이언트를 만들고 워커를 시작합니다.

        ```python
        async def main():
            # Initialize tracing
            provider = init_tracer_provider()

            try:
                # Create Temporal client with tracing interceptor
                client = await Client.connect(
                    "localhost:7233",
                    interceptors=[TracingInterceptor()],
                )

                # Run worker
                worker = Worker(
                    client,
                    task_queue="my-task-queue",
                    workflows=[MyWorkflow],
                    activities=[process_activity],
                )

                print("Starting worker...")
                await worker.run()

            finally:
                # Shutdown tracer provider to flush traces
                provider.shutdown()

        if __name__ == "__main__":
            asyncio.run(main())
        ```

    5. **워크플로 실행**

        별도의 스크립트에서 추적 인터셉터로 Temporal에 연결하고 워크플로를 실행합니다.

        ```python title="client.py"
        import asyncio
        from temporalio.client import Client
        from temporalio.contrib.opentelemetry import TracingInterceptor

        # Import the same tracer setup
        from worker import init_tracer_provider

        async def main():
            provider = init_tracer_provider()

            try:
                client = await Client.connect(
                    "localhost:7233",
                    interceptors=[TracingInterceptor()],
                )

                # Execute workflow
                result = await client.execute_workflow(
                    MyWorkflow.run,
                    "Hello World",
                    id="my-workflow-1",
                    task_queue="my-task-queue",
                )
                print(f"Workflow result: {result}")

            finally:
                provider.shutdown()

        if __name__ == "__main__":
            asyncio.run(main())
        ```

## LangSmith에서 트레이스 보기

구성하고 나면 선택한 에이전트 환경에 트레이스가 나타납니다.

1. LangSmith 인스턴스로 이동합니다.
2. 에이전트와 환경을 선택합니다.
3. **Tracing** 탭에서 트레이스를 봅니다.
4. 개별 트레이스를 클릭해 전체 스팬 계층 구조를 봅니다.

## 구성 옵션

### 사용자 지정 서비스 이름 설정하기

서로 다른 Temporal 워커나 서비스를 구분하려면 사용자 지정 서비스 이름을 설정합니다.

=== "Python"

    ```python
    resource = Resource.create({
        SERVICE_NAME: "my-temporal-worker",
    })
    ```

### 사용자 지정 스팬 어트리뷰트 추가하기

트레이스를 보강하려면 사용자 지정 어트리뷰트를 추가합니다.

=== "Python"

    ```python
    from opentelemetry import trace

    span = trace.get_current_span()
    span.set_attribute("user.id", user_id)
    span.set_attribute("workflow.version", "v2")
    ```

### 샘플링 구성하기

대량의 워크플로에서는 트레이스 양을 줄이도록 샘플링을 구성합니다.

=== "Python"

    ```python
    from opentelemetry.sdk.trace.sampling import TraceIdRatioBased

    provider = TracerProvider(
        resource=resource,
        sampler=TraceIdRatioBased(0.1),  # 10% sampling
    )
    ```

## 문제 해결

### 트레이스가 나타나지 않음

1. **API 키 확인**: `LANGSMITH_API_KEY`가 올바르게 설정되어 있는지 확인합니다
2. **엔드포인트 확인**: `https://api.smith.langchain.com/otel/v1/traces`를 사용하고 있는지 확인합니다
3. **종료 시 플러시**: 프로세스가 종료되기 전에 `provider.shutdown()`을 호출해 대기 중인 스팬을 플러시합니다
4. **대상 확인**: 익스포터 헤더에서 등록된 에이전트와 환경을 확인합니다. Go 호환성 예제에서는 구성된 `tracer_session_name`을 확인합니다.

### 액티비티 스팬 누락

추적 인터셉터가 클라이언트와 워커 모두에 구성되어 있는지 확인합니다.

- **클라이언트**: 워크플로를 시작하는 데 인터셉터가 필요합니다
- **워커**: 액티비티를 실행하는 데 인터셉터가 필요합니다

### 컨텍스트 전파 문제

전파기가 올바르게 구성되어 있는지 확인합니다.

- **Go**: `langsmith.NewTracer()`가 전파기를 자동으로 구성합니다
- **Python/TypeScript**: OpenTelemetry SDK가 트레이스 전파기와 함께 제대로 초기화되었는지 확인합니다

### 워커 종료가 멈춤

트레이스가 플러시되지 않으면 적절한 타임아웃으로 종료 메서드를 호출하고 있는지 확인합니다.

=== "Python"

    ```python
    finally:
        provider.shutdown()
    ```

## 다음 단계

- [LangSmith 추적 개념 알아보기](observability-concepts.md)
- [OpenTelemetry 시맨틱 규칙 살펴보기](trace-with-opentelemetry.md#supported-opentelemetry-attribute-and-event-mapping)

## 추가 자료

- [Temporal 문서](https://docs.temporal.io/)
- [Temporal Go SDK](https://github.com/temporalio/sdk-go)
- [Temporal Python SDK](https://github.com/temporalio/sdk-python)
- [Temporal TypeScript SDK](https://github.com/temporalio/sdk-typescript)
- [OpenTelemetry 문서](https://opentelemetry.io/docs/)
- [LangSmith Go SDK](https://github.com/langchain-ai/langsmith-go)
