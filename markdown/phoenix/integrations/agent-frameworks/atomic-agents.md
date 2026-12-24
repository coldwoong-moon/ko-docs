<!-- 원문: https://arize.com/docs/phoenix/integrations/agent-frameworks/atomic-agents | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# Atomic Agents

프레임워크 자체의 OpenTelemetry 계측기를 통해 Atomic Agents 앱의 에이전트 실행, 도구 호출, 모델 호출을 추적합니다.

| 언어 | 추적 대상 | 계측 |
| --- | --- | --- |
| Python | 에이전트, 도구, LLM 스팬 | 프레임워크에 내장된 [Atomic Agents 관측 가능성](https://eigenwise.github.io/atomic-agents/guides/observability.html) |

=== "Python"

    1. **설치**

        [Atomic Agents](https://github.com/eigenwise/atomic-agents)는 작은 단일 목적 컴포넌트로 에이전트를 만듭니다. 각 에이전트는 타입이 지정된 함수입니다. Pydantic 입력 스키마가 들어가고 Pydantic 출력 스키마가 나오며, LLM 호출은 [Instructor](https://python.useinstructor.com/)가 처리합니다. 버전 2.15.0부터 프레임워크가 OpenTelemetry GenAI 스팬(`invoke_agent`, `execute_tool`, `chat`)을 내보냅니다. `phoenix` extra를 사용하면 OpenInference 스팬 종류와 어트리뷰트를 추가하므로 제공자 계측기가 필요하지 않습니다.

        Atomic Agents 2.15.0 이상에는 Python 3.12 이상이 필요합니다. `phoenix` extra는 `opentelemetry-api`와 함께 `openinference-instrumentation` 및 `openinference-semantic-conventions`를 설치합니다. zsh에서는 요구 사항을 따옴표로 묶으세요: `"atomic-agents[phoenix]"`.

        ```bash
        pip install 'atomic-agents[phoenix]' arize-phoenix-otel
        ```

    2. **Phoenix에 연결**

        `register`는 스팬을 `PHOENIX_COLLECTOR_ENDPOINT`(기본값 `http://localhost:6006`)로 보냅니다. Phoenix에 인증이 켜져 있다면 `PHOENIX_API_KEY`를 설정하세요. `auto_instrument=True`는 `openinference_instrumentor` 진입점을 통해 Atomic Agents 계측기를 찾으므로 추가 코드가 필요하지 않습니다.

        ```python title="app.py"
        import os

        from phoenix.otel import register

        tracer_provider = register(
            project_name=os.environ.get("PHOENIX_PROJECT_NAME", "atomic-agents-app"),
            auto_instrument=True,
        )
        ```

        !!! info

            예를 들어 자체 `TracerProvider`를 사용하는 경우처럼 계측기를 수동으로 켜려면, `atomic_agents.observability`의 `AtomicAgentsInstrumentor().instrument(tracer_provider=tracer_provider, config=TracingConfig(...))`를 호출하세요. `TracingConfig`는 입력과 출력 숨기기, 어트리뷰트 크기 상한, LLM 스팬을 내보낼지 여부를 제어합니다. OpenInference `TraceConfig`도 받습니다.

    3. **앱 실행**

        Atomic Agents에는 내장된 도구 호출 루프가 없습니다. 코드가 에이전트를 호출하고, 다음으로 도구를, 그다음 다른 에이전트를 호출합니다. 각 호출은 자체 루트 스팬이므로, 턴마다 트레이스 하나를 얻으려면 작업 단위를 부모 스팬으로 감싸세요. OpenAI 클라이언트는 환경에서 `OPENAI_API_KEY`를 읽습니다.

        ```python title="app.py"
        import ast
        import operator
        from collections.abc import Callable

        import instructor
        import openai
        from atomic_agents import (
            AgentConfig,
            AtomicAgent,
            BaseIOSchema,
            BaseTool,
            BaseToolConfig,
            BasicChatInputSchema,
            BasicChatOutputSchema,
        )
        from pydantic import Field

        tracer = tracer_provider.get_tracer(__name__)
        client = instructor.from_openai(openai.OpenAI())

        class CalculationPlanSchema(BaseIOSchema):
            """An arithmetic expression that answers the user's question."""

            expression: str = Field(
                ..., description="A Python arithmetic expression, for example '12 * 7 + 3'."
            )

        class CalculatorInputSchema(BaseIOSchema):
            """Expression to evaluate."""

            expression: str = Field(...)

        class CalculatorOutputSchema(BaseIOSchema):
            """Result of the evaluation."""

            result: str = Field(...)

        BINARY_OPERATORS: dict[type[ast.operator], Callable[[float, float], float]] = {
            ast.Add: operator.add,
            ast.Sub: operator.sub,
            ast.Mult: operator.mul,
            ast.Div: operator.truediv,
        }
        UNARY_OPERATORS: dict[type[ast.unaryop], Callable[[float], float]] = {
            ast.UAdd: operator.pos,
            ast.USub: operator.neg,
        }

        def evaluate_arithmetic(node: ast.expr) -> float:
            """Evaluate numbers and + - * / only, so that model output never runs as code."""
            if isinstance(node, ast.Constant) and isinstance(node.value, int | float):
                if isinstance(node.value, bool):
                    raise ValueError(f"Unsupported expression: {ast.unparse(node)}")
                return node.value
            if isinstance(node, ast.BinOp) and type(node.op) in BINARY_OPERATORS:
                return BINARY_OPERATORS[type(node.op)](
                    evaluate_arithmetic(node.left), evaluate_arithmetic(node.right)
                )
            if isinstance(node, ast.UnaryOp) and type(node.op) in UNARY_OPERATORS:
                return UNARY_OPERATORS[type(node.op)](evaluate_arithmetic(node.operand))
            raise ValueError(f"Unsupported expression: {ast.unparse(node)}")

        class CalculatorTool(BaseTool[CalculatorInputSchema, CalculatorOutputSchema]):
            def run(self, params: CalculatorInputSchema) -> CalculatorOutputSchema:
                expression = ast.parse(params.expression, mode="eval").body
                return CalculatorOutputSchema(result=str(evaluate_arithmetic(expression)))

        class CalculationResultSchema(BaseIOSchema):
            """The question together with the evaluated expression."""

            question: str = Field(...)
            expression: str = Field(...)
            result: str = Field(...)

        planner = AtomicAgent[BasicChatInputSchema, CalculationPlanSchema](
            AgentConfig(
                client=client,
                model="gpt-5.6-terra",
                name="planner",
                model_api_parameters={"reasoning_effort": "none"},
            )
        )
        answerer = AtomicAgent[CalculationResultSchema, BasicChatOutputSchema](
            AgentConfig(
                client=client,
                model="gpt-5.6-terra",
                name="answerer",
                model_api_parameters={"reasoning_effort": "none"},
            )
        )
        calculator = CalculatorTool(BaseToolConfig(title="calculator"))

        question = "If 3 friends split a 47 euro bill and add a 15 percent tip, how much does each pay?"

        with tracer.start_as_current_span("answer_question", openinference_span_kind="chain") as turn:
            turn.set_input(question)
            plan = planner.run(BasicChatInputSchema(chat_message=question))
            calculation = calculator.run(CalculatorInputSchema(expression=plan.expression))
            answer = answerer.run(
                CalculationResultSchema(
                    question=question, expression=plan.expression, result=calculation.result
                )
            )
            turn.set_output(answer.chat_message)

        print(answer.chat_message)
        ```

    4. **트레이스 확인**

        Phoenix에서 프로젝트를 여세요. 실행이 성공하면 다음 트레이스가 만들어집니다.

        ```text
        CHAIN  answer_question
        ├── AGENT  invoke_agent planner
        │   └── LLM  chat gpt-5.6-terra
        ├── TOOL   execute_tool calculator
        └── AGENT  invoke_agent answerer
            └── LLM  chat gpt-5.6-terra
        ```

        - **에이전트 스팬**은 `gen_ai.agent.name`(`AgentConfig.name`, 설정하지 않으면 클래스), `gen_ai.request.model`, `gen_ai.provider.name`, JSON 형식의 입력과 출력, 토큰 사용량 합계, LLM 시도 횟수를 담습니다. 또한 Instructor 모드, 스키마 이름, 턴 시작 시점의 기록 크기, 등록된 컨텍스트 제공자, 정적 시스템 프롬프트 섹션의 해시에 대한 `atomic_agents.*` 어트리뷰트도 담습니다.
        - **도구 스팬**은 `gen_ai.tool.name`, `gen_ai.tool.description`, 입력 JSON 스키마, 도구의 입력과 출력을 담습니다.
        - **LLM 스팬**은 요청 및 응답 모델과 각 시도의 사용량(캐시된 토큰과 추론 토큰 포함)을 담습니다. Instructor가 재시도하면 스팬에 `validation_error` 이벤트가 추가됩니다.
        - **스트리밍 실행**(`run_stream`, `run_async_stream`)은 최종 응답을 기록합니다. 소비자가 일찍 중단하면 마지막 부분 응답과 `atomic_agents.stream.closed_early`를 기록합니다.

        대화나 사용자별로 스팬을 묶으려면 `openinference.instrumentation`의 `using_session`, `using_user`, `using_metadata`로 호출을 감싸세요. `using_session`은 `gen_ai.conversation.id`도 설정합니다. 에이전트, 도구, LLM 페이로드를 가리려면 `ATOMIC_AGENTS_TRACE_HIDE_INPUTS=true`와 `ATOMIC_AGENTS_TRACE_HIDE_OUTPUTS=true`를 설정하세요. `OPENINFERENCE_HIDE_INPUTS`와 `OPENINFERENCE_HIDE_OUTPUTS`도 동작합니다.

        전체 프로젝트는 Atomic Agents 저장소의 [Phoenix 추적 예제](https://github.com/eigenwise/atomic-agents/tree/main/atomic-examples/phoenix-tracing)를 참고하세요.

    ### 제공자 계측기의 LLM 스팬 사용하기

    Atomic Agents는 Instructor 시도마다 모델, 토큰 사용량, 재시도 횟수, 유효성 검사 오류가 있는 LLM 스팬을 하나씩 내보냅니다. 제공자 계측기의 LLM 스팬에는 대신 전체 메시지 목록이 포함됩니다. 이를 사용하려면 계측기를 설치하고 Atomic Agents LLM 스팬을 끄세요.

    !!! warning

        둘 중 하나만 실행하세요. 둘 다 켜져 있으면 모든 모델 호출이 두 번 나타납니다.

    ```bash
    pip install openinference-instrumentation-openai
    ```

    ```bash
    export ATOMIC_AGENTS_TRACE_LLM_SPANS=false
    ```

## 관련 문서

- **[Instructor](instructor.md)**

- **[OpenAI](../llm-providers/openai.md)**
