<!-- 원문: https://arize.com/docs/phoenix/integrations/agent-frameworks/pydantic | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# Pydantic AI

Pydantic AI 에이전트의 에이전트 실행, 모델 호출, 도구 호출을 추적한 다음 Pydantic Evals로 트레이스에 점수를 매깁니다.

| 언어 | 추적 대상 | 계측 |
| --- | --- | --- |
| Python | 에이전트, LLM, 도구 스팬 | [OpenInference](https://github.com/Arize-ai/openinference/tree/main/python/instrumentation/openinference-instrumentation-pydantic-ai) |

[Pydantic AI](https://ai.pydantic.dev/)는 Pydantic을 만든 팀의 Python 에이전트 프레임워크입니다. 이 프레임워크의 에이전트는 타입 안전한 구조화된 출력을 반환합니다. Pydantic AI는 자체 OpenTelemetry 스팬을 기록하며, OpenInference 스팬 프로세서가 이를 Phoenix용 OpenInference 스팬으로 바꿉니다.

=== "Python"

    1. **설치**

        예제는 Pydantic AI 2.0에서 추가된 `Agent`의 `capabilities` 인수를 사용합니다.

        ```bash
        pip install openinference-instrumentation-pydantic-ai pydantic-ai opentelemetry-sdk opentelemetry-exporter-otlp opentelemetry-api
        ```

    2. **Phoenix에 연결**

        이 코드를 `instrumentation.py`로 저장하세요. 스팬을 `PHOENIX_COLLECTOR_ENDPOINT`(기본값 `http://localhost:6006`)로 보냅니다. Phoenix에 인증이 켜져 있다면 `PHOENIX_API_KEY`를 설정하세요. `OpenInferenceSpanProcessor`는 Pydantic AI의 스팬을 OpenInference 스팬으로 다시 쓰므로 스팬을 내보내는 프로세서보다 먼저 추가하세요.

        ```python title="instrumentation.py"
        import os

        from openinference.instrumentation.pydantic_ai import OpenInferenceSpanProcessor
        from opentelemetry import trace
        from opentelemetry.exporter.otlp.proto.http.trace_exporter import OTLPSpanExporter
        from opentelemetry.sdk.resources import Resource
        from opentelemetry.sdk.trace import TracerProvider
        from opentelemetry.sdk.trace.export import SimpleSpanProcessor

        # Set up the tracer provider
        tracer_provider = TracerProvider(
            resource=Resource.create(
                {"openinference.project.name": os.getenv("PHOENIX_PROJECT_NAME", "pydantic-ai-app")}
            )
        )
        trace.set_tracer_provider(tracer_provider)

        # Add the OpenInference span processor
        collector_endpoint = os.getenv("PHOENIX_COLLECTOR_ENDPOINT", "http://localhost:6006")
        endpoint = f"{collector_endpoint}/v1/traces"

        # A local Phoenix without authentication needs no API key.
        api_key = os.getenv("PHOENIX_API_KEY")
        headers = {"Authorization": f"Bearer {api_key}"} if api_key else {}
        exporter = OTLPSpanExporter(endpoint=endpoint, headers=headers)

        tracer_provider.add_span_processor(OpenInferenceSpanProcessor())
        tracer_provider.add_span_processor(SimpleSpanProcessor(exporter))
        ```

    3. **앱 실행**

        먼저 `instrumentation.py`를 임포트하세요. 그런 다음 추적하려는 각 에이전트에 `Instrumentation` 기능을 부여하세요. `openai:` 모델은 환경에서 `OPENAI_API_KEY`를 읽습니다.

        ```python title="app.py"
        from instrumentation import tracer_provider
        from pydantic import BaseModel
        from pydantic_ai import Agent
        from pydantic_ai.capabilities import Instrumentation
        from pydantic_ai.models.instrumented import InstrumentationSettings

        # Define your Pydantic model
        class LocationModel(BaseModel):
            city: str
            country: str

        # Create and configure the agent
        agent = Agent(
            "openai:gpt-4o",
            output_type=LocationModel,
            capabilities=[Instrumentation(InstrumentationSettings(version=2))],
        )

        # Run the agent
        result = agent.run_sync("The windy city in the US of A.")
        print(result)

        tracer_provider.force_flush()
        ```

    4. **트레이스 확인**

        Phoenix에서 프로젝트를 여세요. 각 에이전트 실행은 트레이스 하나이며, 에이전트 스팬과 각 모델 요청에 대한 LLM 스팬이 있습니다. LLM 스팬에는 메시지, 구조화된 출력, 모델, 토큰 수가 담깁니다. 도구 호출은 도구 스팬이며, 실패한 유효성 검사와 API 오류는 이를 발생시킨 스팬에 표시됩니다. 더 많은 예제는 [계측기의 예제](https://github.com/Arize-ai/openinference/tree/main/python/instrumentation/openinference-instrumentation-pydantic-ai/examples)를 참고하세요.

    ### 지침과 도구가 있는 에이전트 추적하기

    지침과 도구가 있는 에이전트도 같은 방식으로 추적됩니다. 먼저 `instrumentation.py`를 임포트한 다음 에이전트에 `Instrumentation` 기능을 부여하세요. 각 도구 호출은 에이전트 스팬 아래의 도구 스팬이며 도구의 인수와 결과가 담깁니다.

    ```python title="tools.py"
    from pydantic import BaseModel, Field
    from pydantic_ai import Agent, RunContext
    from pydantic_ai.capabilities import Instrumentation
    from pydantic_ai.models.instrumented import InstrumentationSettings

    class WeatherInfo(BaseModel):
        location: str
        temperature: float = Field(description="Temperature in Celsius")
        condition: str
        humidity: int = Field(description="Humidity percentage")

    # Create an agent with instructions and a tool
    weather_agent = Agent(
        "openai:gpt-4o",
        output_type=WeatherInfo,
        instructions="You are a helpful weather assistant. Always provide accurate weather information.",
        capabilities=[Instrumentation(InstrumentationSettings(version=2))],
    )

    @weather_agent.tool
    async def get_weather_data(ctx: RunContext[object], location: str) -> str:
        """Get current weather data for a location."""
        # Mock weather data - replace with a call to a real weather service
        mock_data = {"temperature": 22.5, "condition": "partly cloudy", "humidity": 65}
        return f"Weather in {location}: {mock_data}"

    # Run the agent with tool usage
    result = weather_agent.run_sync("What's the weather like in Paris?")
    print(result)
    ```

    ### Pydantic Evals로 트레이스 평가하기

    [Pydantic Evals](https://ai.pydantic.dev/evals/)는 Pydantic 모델로 정의한 케이스의 데이터셋에 대해 평가자를 실행합니다. 직접 평가자와 LLM 심사자가 있습니다. Phoenix가 기록한 출력에 대해 실행한 다음 결과를 스팬 주석으로 Phoenix에 기록하세요.

    1. **Pydantic Evals 설치하기**

        ```bash
        pip install pydantic-evals arize-phoenix-otel arize-phoenix-client openai openinference-instrumentation-openai pandas
        ```

    2. **평가할 트레이스 생성하기**

        `register`는 `PHOENIX_PROJECT_NAME` 프로젝트(기본값 `pydantic-evals-tutorial`)로 지정해 스팬을 `PHOENIX_COLLECTOR_ENDPOINT`로 보냅니다. `auto_instrument=True`는 OpenInference OpenAI 계측기를 켭니다. OpenAI 클라이언트는 `OPENAI_API_KEY`를 읽습니다.

        ```python title="evals.py"
        import os

        from phoenix.otel import register

        project_name = os.environ.get("PHOENIX_PROJECT_NAME", "pydantic-evals-tutorial")

        tracer_provider = register(
            project_name=project_name,
            auto_instrument=True,  # Automatically instrument OpenAI calls
        )
        ```

        ```python title="evals.py"
        from openai import OpenAI

        client = OpenAI()

        inputs = [
            "What is the capital of France?",
            "Who wrote Romeo and Juliet?",
            "What is the largest planet in our solar system?",
        ]

        def generate_trace(question: str) -> None:
            client.chat.completions.create(
                model="gpt-4o-mini",
                messages=[
                    {
                        "role": "system",
                        "content": "You are a helpful assistant. Only respond with the answer to the question as a single word or proper noun.",
                    },
                    {"role": "user", "content": question},
                ],
            )

        for question in inputs:
            generate_trace(question)
        ```

    3. **Phoenix에서 트레이스 내보내기**

        프로젝트의 LLM 스팬을 데이터프레임으로 쿼리합니다. `Client`는 `PHOENIX_COLLECTOR_ENDPOINT`와 `PHOENIX_API_KEY`를 읽습니다. Phoenix는 백그라운드에서 스팬을 기록하므로 예제는 새 스팬이 나타날 때까지 다시 쿼리합니다.

        ```python title="evals.py"
        from phoenix.client import Client
        from phoenix.client.types.spans import SpanQuery

        query = SpanQuery().select(
            "llm.input_messages",
            "llm.output_messages",
        )

        # Query spans from Phoenix
        phoenix_client = Client()
        spans = phoenix_client.spans.get_spans_dataframe(query=query, project_identifier=project_name)
        ```

        사용자 메시지는 `input`으로, 모델의 응답은 `output`으로 유지합니다.

        ```python title="evals.py"
        spans = spans.rename(columns={"llm.input_messages": "input", "llm.output_messages": "output"})
        spans["input"] = spans["input"].apply(lambda x: x[1].get("message").get("content"))
        spans["output"] = spans["output"].apply(lambda x: x[0].get("message").get("content"))
        ```

    4. **케이스 정의하기**

        ```python title="evals.py"
        from pydantic_evals import Case, Dataset

        cases = [
            Case(
                name="capital of France",
                inputs="What is the capital of France?",
                expected_output="Paris",
            ),
            Case(
                name="author of Romeo and Juliet",
                inputs="Who wrote Romeo and Juliet?",
                expected_output="William Shakespeare",
            ),
            Case(
                name="largest planet",
                inputs="What is the largest planet in our solar system?",
                expected_output="Jupiter",
            ),
        ]
        ```

    5. **평가자 만들기**

        ```python title="evals.py"
        from difflib import SequenceMatcher

        from pydantic_evals.evaluators import Evaluator, EvaluatorContext

        class MatchesExpectedOutput(Evaluator[str, str]):
            def evaluate(self, ctx: EvaluatorContext[str, str]) -> bool:
                is_correct = ctx.expected_output == ctx.output
                return is_correct

        class FuzzyMatchesOutput(Evaluator[str, str]):
            def evaluate(self, ctx: EvaluatorContext[str, str]) -> bool:
                def similarity_ratio(a: str, b: str) -> float:
                    return SequenceMatcher(None, a, b).ratio()

                # Consider it correct if similarity is above 0.8 (80%)
                is_correct = similarity_ratio(ctx.expected_output or "", ctx.output) > 0.8
                return is_correct
        ```

    6. **태스크와 데이터셋 설정하기**

        태스크는 각 입력에 대해 기록된 출력을 조회하므로 평가에서 모델을 호출하지 않습니다.

        ```python title="evals.py"
        async def task(question: str) -> str:
            output = spans.loc[spans["input"] == question, "output"].iloc[0]
            return output

        # Create dataset with evaluators
        dataset = Dataset(
            name="pydantic-evals-tutorial",
            cases=cases,
            evaluators=[MatchesExpectedOutput(), FuzzyMatchesOutput()],
        )
        ```

    7. **LLM 심사자 추가하기**

        `LLMJudge`는 루브릭에 따라 출력을 예상 출력과 비교합니다.

        ```python title="evals.py"
        from pydantic_evals.evaluators import LLMJudge

        dataset.add_evaluator(
            LLMJudge(
                rubric="Output and Expected Output should represent the same answer, even if the text doesn't match exactly",
                include_input=True,
                include_expected_output=True,
                model="openai:gpt-4o-mini",
            ),
        )
        ```

    8. **평가 실행하기**

        노트북에서 코드를 실행한다면 먼저 `nest_asyncio.apply()`를 호출하거나 `await dataset.evaluate(task)`를 사용하세요. 노트북은 이미 이벤트 루프를 실행하고 있으며 `evaluate_sync`는 자체 이벤트 루프를 시작합니다.

        ```python title="evals.py"
        report = dataset.evaluate_sync(task)
        print(report)
        ```

    9. **Phoenix에 결과 기록하기**

        각 스팬에 평가자마다 주석을 하나씩 기록하며, 결과를 레이블로, 1 또는 0을 점수로 사용합니다.

        ```python title="evals.py"
        # Create dataframes for each evaluator
        meo_spans = spans.copy()
        fuzzy_label_spans = spans.copy()
        llm_label_spans = spans.copy()

        for case in report.cases:
            # Extract evaluation results
            meo_label = case.assertions["MatchesExpectedOutput"].value
            fuzzy_label = case.assertions["FuzzyMatchesOutput"].value
            llm_label = case.assertions["LLMJudge"].value

            # Update labels in dataframes
            meo_spans.loc[meo_spans["input"] == case.inputs, "label"] = str(meo_label)
            fuzzy_label_spans.loc[fuzzy_label_spans["input"] == case.inputs, "label"] = str(fuzzy_label)
            llm_label_spans.loc[llm_label_spans["input"] == case.inputs, "label"] = str(llm_label)

        # Add scores for Phoenix metrics
        meo_spans["score"] = meo_spans["label"].apply(lambda x: 1 if x == "True" else 0)
        fuzzy_label_spans["score"] = fuzzy_label_spans["label"].apply(lambda x: 1 if x == "True" else 0)
        llm_label_spans["score"] = llm_label_spans["label"].apply(lambda x: 1 if x == "True" else 0)

        # Upload to Phoenix
        phoenix_client.spans.log_span_annotations_dataframe(
            dataframe=meo_spans, annotation_name="Direct Match Eval", annotator_kind="CODE"
        )
        phoenix_client.spans.log_span_annotations_dataframe(
            dataframe=fuzzy_label_spans, annotation_name="Fuzzy Match Eval", annotator_kind="CODE"
        )
        phoenix_client.spans.log_span_annotations_dataframe(
            dataframe=llm_label_spans, annotation_name="LLM Match Eval", annotator_kind="LLM"
        )
        ```

        이제 Phoenix에서 각 LLM 스팬에 `Direct Match Eval`, `Fuzzy Match Eval`, `LLM Match Eval` 주석이 있습니다. 이를 사용해 평가자를 비교하고, 실패한 케이스를 찾고, 앱을 변경하면서 점수를 살펴보세요. Phoenix의 평가에 대한 자세한 내용은 [Evaluation](https://arize.com/docs/phoenix/evaluation/evals)을 참고하세요.

    #### 평가자 하나에서 여러 점수 반환하기

    평가자는 키마다 결과가 하나씩 있는 딕셔너리를 반환할 수 있습니다. 이 평가자는 정확한 일치, 길이 비율, 텍스트 유사도를 하나의 전체 점수로 결합합니다.

    ```python
    from difflib import SequenceMatcher
    from typing import Any, Dict

    from pydantic_evals.evaluators import Evaluator, EvaluatorContext

    class ComprehensiveEvaluator(Evaluator[str, str]):
        def evaluate(self, ctx: EvaluatorContext[str, str]) -> Dict[str, Any]:
            expected_output = ctx.expected_output or ""

            # Multiple evaluation criteria
            exact_match = expected_output == ctx.output

            # Length similarity
            length_ratio = min(len(ctx.output), len(expected_output)) / max(
                len(ctx.output), len(expected_output), 1
            )

            # Semantic similarity (simplified)
            semantic_score = SequenceMatcher(None, expected_output.lower(), ctx.output.lower()).ratio()

            return {
                "exact_match": exact_match,
                "length_similarity": length_ratio,
                "semantic_similarity": semantic_score,
                "overall_score": (exact_match * 0.5) + (semantic_score * 0.3) + (length_ratio * 0.2),
            }
    ```

## 관련 문서

- **[OpenAI](../llm-providers/openai.md)**

- **[Temporal](https://arize.com/docs/phoenix/integrations/agent-frameworks/temporal)**
