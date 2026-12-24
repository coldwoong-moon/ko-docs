<!-- 원문: https://docs.langchain.com/langsmith/evaluate-with-opentelemetry | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# OpenTelemetry로 평가하기

이 안내에서는 LangSmith에서 OpenTelemetry 추적을 사용해 평가를 실행하는 방법을 보여 줍니다.

!!! info

    [평가](evaluation-concepts.md#evaluation-lifecycle) | [데이터셋](evaluation-concepts.md#datasets) | [OpenTelemetry로 추적하기](trace-with-opentelemetry.md)

LLM 애플리케이션을 추적하는 데 이미 OpenTelemetry를 사용한다면 트레이스를 실험 세션으로 라우팅해 평가를 실행할 수 있습니다. 이 방식은 OpenTelemetry로 계측되어 있지만 LangSmith SDK의 [`evaluate()`](https://reference.langchain.com/python/langsmith/client/Client/evaluate) 함수를 사용하지 않는 애플리케이션을 평가하려는 경우에 유용합니다.

## 개요

OpenTelemetry로 평가할 때는 다음을 수행해야 합니다.

1. LangSmith에서 실험 세션을 만듭니다.
2. LangSmith로 트레이스를 보내도록 OpenTelemetry를 설정합니다.
3. 트레이스를 실험과 데이터셋 예제에 연결하는 특정 스팬 어트리뷰트를 추가합니다.
4. 데이터셋의 각 예제에 대해 애플리케이션을 실행합니다.

## 사전 준비

이 안내에서는 다음이 준비되어 있다고 가정합니다.

* LangSmith로 트레이스를 보내는, OpenTelemetry로 계측된 애플리케이션.
* 평가할 예제가 있는, LangSmith에 만든 데이터셋. 데이터셋은 [LangSmith UI](evaluation-concepts.md#datasets)나 [SDK](manage-datasets-programmatically.md)로 만들 수 있습니다.

이 튜토리얼에서는 구현 예로 Strands 에이전트를 사용하지만, 이 방식은 모든 OpenTelemetry 계측에서 동작합니다.

의존성을 설치합니다.

=== "Python"

    ```bash
    pip install langsmith strands-agents strands-agents-tools opentelemetry-sdk opentelemetry-exporter-otlp
    ```

다음 환경 변수를 설정합니다.

```bash
# Tracing configuration
LANGSMITH_ENDPOINT="https://api.smith.langchain.com"
LANGSMITH_API_KEY="<your-langsmith-api-key>"
OTEL_EXPORTER_OTLP_ENDPOINT = "https://api.smith.langchain.com/otel/"

# AWS Credentials
AWS_ACCESS_KEY_ID="<your-aws-access-key-id>"
AWS_SECRET_ACCESS_KEY="<your-aws-secret-access-key>"
AWS_REGION_NAME="<your-aws-region>"
```

`LANGSMITH_ENDPOINT`를 LangSmith API URL로 설정하고, `OTEL_EXPORTER_OTLP_ENDPOINT`를 그 URL에 `/otel`을 더한 값으로 설정합니다. 셀프 호스팅 LangSmith에서는 API URL에 `/api/v1`이 포함됩니다(예: `https://<host>/api/v1`). 배포 유형별 OTLP URL은 [OTLP 엔드포인트 찾기](trace-with-opentelemetry.md#find-your-otlp-endpoint)를 참고하세요.

## 1단계. 실험 세션 만들기

이 안내에서는 평가할 예제가 있는 데이터셋이 LangSmith에 만들어져 있다고 가정합니다. 데이터셋은 [LangSmith UI](evaluation-concepts.md#datasets)나 [SDK](manage-datasets-programmatically.md)로 만들 수 있습니다.

실험 세션은 모든 평가 트레이스를 함께 묶습니다. LangSmith 클라이언트로 하나를 만듭니다.

=== "Python"

    ```python
    from langsmith import Client

    # Initialize LangSmith client
    client = Client()

    experiment_name = "strands-agent-experiment"
    # Assumes a dataset has been created. You can find the dataset ID in the LangSmith UI or via the SDK.
    dataset_id = "<your-dataset-id>"

    # Create an experiment session linked to the dataset
    project = client.create_project(
        project_name=experiment_name,
        reference_dataset_id=dataset_id
    )

    experiment_id = str(project.id)
    ```

LangSmith UI에서 평가자를 만들어 데이터셋에 바인딩할 수도 있습니다. UI에서 정의하고 데이터셋에 바인딩한 평가자는 실험 트레이스에서 자동으로 실행됩니다.

평가자에 대해 더 알아보려면 [평가자](evaluation-concepts.md#evaluators)를 참고하세요.

## 2단계. 애플리케이션 정의하고 OpenTelemetry 설정하기

먼저 추적에 OpenTelemetry를 사용하는 애플리케이션이 필요합니다. 이 예제에서는 Strands 에이전트를 사용하지만 OpenTelemetry로 계측된 어떤 애플리케이션이든 사용할 수 있습니다. OTEL 헤더에 실험 ID를 포함해 트레이스를 실험 세션으로 라우팅하도록 OpenTelemetry를 설정합니다. 이 단계의 기본 개념은 OpenTelemetry로 계측된 에이전트나 애플리케이션을 준비하는 것입니다.

!!! note

    `Strands TypeScript SDK`는 현재 `OpenTelemetry` 관측을 지원하지 않으므로(2026년 2월 기준) 이 단계에는 TypeScript 예제를 제공하지 않습니다.

=== "Python"

    ```python
    import os
    from strands import Agent
    from strands_tools import file_read, file_write, python_repl, shell, journal
    from strands.telemetry import StrandsTelemetry

    # Set OTEL headers with experiment ID as the project
    api_key = os.getenv('LANGSMITH_API_KEY')
    os.environ['OTEL_EXPORTER_OTLP_HEADERS'] = f"x-api-key={api_key},Langsmith-Project={experiment_id}"

    # Initialize telemetry
    strands_telemetry = StrandsTelemetry()
    strands_telemetry.setup_otlp_exporter()

    # Create an agent (Strands automatically creates OTel spans)
    agent = Agent(
        tools=[file_read, file_write, python_repl, shell, journal],
        system_prompt="You are an Expert Software Developer.",
        model="us.anthropic.claude-sonnet-4-20250514-v1:0",
    )
    ```

LangSmith에서 OpenTelemetry 추적을 설정하는 자세한 방법은 [OpenTelemetry로 추적하기](trace-with-opentelemetry.md)를 참고하세요.

## 3단계. 주요 스팬 어트리뷰트 설정하기

각 애플리케이션 실행에 필요한 스팬 어트리뷰트를 추가합니다. 이 어트리뷰트는 각 트레이스를 실험과 특정 데이터셋 예제에 연결합니다.

실험 평가에는 다음 어트리뷰트가 관련됩니다.

| 어트리뷰트 | 목적 |
|-----------|---------|
| `langsmith.trace.session_id` | 트레이스를 실험 세션으로 라우팅합니다 |
| `langsmith.reference_example_id` | 트레이스를 특정 데이터셋 예제에 연결합니다 |
| `langsmith.span.kind` | 스팬 유형을 설정합니다(예: "llm", "chain", "tool") |
| `inputs` | 애플리케이션의 입력을 기록합니다 |
| `outputs` | 애플리케이션의 출력을 기록합니다 |

지원되는 OpenTelemetry 어트리뷰트의 전체 목록은 [OpenTelemetry로 추적하기](trace-with-opentelemetry.md#supported-opentelemetry-attribute-and-event-mapping)를 참고하세요.

=== "Python"

    ```python
    from opentelemetry import trace

    def evaluate_with_opentelemetry(agent, example_id: str, example_input: str, experiment_id: str):
        tracer = trace.get_tracer(__name__)

        # Wrapper span to add experiment metadata
        with tracer.start_as_current_span("experiment_evaluation") as span:
            # Route trace to the experiment
            span.set_attribute("langsmith.trace.session_id", experiment_id)

            # Link trace to the specific dataset example
            span.set_attribute("langsmith.reference_example_id", example_id)

            # Record input
            span.set_attribute("inputs", example_input)

            # Run the application
            response = agent(example_input)

            # Record output
            output_text = getattr(response, "output", str(response))
            span.set_attribute("outputs", output_text)

            return output_text
    ```

## 4단계. 데이터셋 예제를 순회하며 평가 실행하기

각 실험 실행은 데이터셋 예제에 연결된 트레이스를 LangSmith에 만듭니다.

=== "Python"

    ```python
    # Iterate through dataset examples
    for example in client.list_examples(dataset_name=dataset_name):

        # Extract input from the example inputs dictionary
        # Adjust the key based on your dataset structure
        # (e.g., "input", "question", etc.)
        example_input = example.inputs.get("input")

        evaluate_with_opentelemetry(
            agent=agent,
            example_id=str(example.id),
            example_input=str(example_input),
            experiment_id=experiment_id
        )
    ```

평가를 실행한 뒤 LangSmith UI에서 [실험을 분석](analyze-an-experiment.md)해 다음을 확인할 수 있습니다.

* 각 예제의 개별 트레이스 세부 정보
* 평가자 점수와 피드백
* 서로 다른 실험 실행 간의 비교

[LangSmith UI](https://smith.langchain.com)에서 실험으로 이동해 결과를 분석합니다.
