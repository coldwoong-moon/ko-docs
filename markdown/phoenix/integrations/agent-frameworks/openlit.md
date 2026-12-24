<!-- 원문: https://arize.com/docs/phoenix/integrations/agent-frameworks/openlit | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# OpenLIT

OpenLIT으로 계측한 앱의 OpenTelemetry 스팬을 OpenInference로 변환하고, LLM, 프레임워크, 에이전트 트레이스를 Phoenix에서 확인합니다.

| 언어 | 추적 대상 | 계측 |
| --- | --- | --- |
| Python | OpenLIT 계측의 LLM 스팬 | [OpenInference OpenLIT 스팬 프로세서](https://github.com/Arize-ai/openinference/tree/main/python/instrumentation/openinference-instrumentation-openlit) |

=== "Python"

    1. **설치**

        [OpenLIT](https://github.com/openlit/openlit)은 20개 이상의 LLM 제공자, 프레임워크, 벡터 데이터베이스를 자동으로 계측하는 오픈 소스 OpenTelemetry 네이티브 관측 가능성 패키지입니다. 애플리케이션이 이미 OpenLIT을 사용한다면, OpenInference 스팬 프로세서가 OpenLIT의 스팬을 OpenInference 시맨틱 컨벤션으로 변환하므로 Phoenix에 스팬 종류, 입력, 출력, 토큰 수와 함께 표시됩니다. OpenLIT이 지원하는 계측은 [OpenLIT 문서](https://docs.openlit.io/)를 참고하세요.

        이 예제는 OpenAI를 호출하는 [LangGraph](https://langchain-ai.github.io/langgraph/) 에이전트를 추적합니다.

        ```bash
        pip install arize-phoenix-otel openinference-instrumentation-openlit openlit langchain-openai langgraph
        ```

    2. **Phoenix에 연결**

        API 키를 환경 변수로 설정합니다.

        ```bash
        export OPENAI_API_KEY=[your_key_here]
        export PHOENIX_PROJECT_NAME=openlit
        export PHOENIX_COLLECTOR_ENDPOINT=http://localhost:6006
        export PHOENIX_API_KEY=[your_phoenix_api_key]
        ```

        다음을 `instrumentation.py`로 저장합니다. Phoenix를 등록하고, Phoenix 익스포터 앞에 OpenInference 스팬 프로세서를 추가한 다음, OpenLIT을 초기화합니다.

        !!! info

            **프로세서 순서가 중요합니다.** `register()`는 익스포터가 연결된 기본 프로세서를 설치합니다. `OpenInferenceSpanProcessor()`를 추가하면 그 기본 프로세서가 대체되고, 그 뒤에 추가하는 `BatchSpanProcessor`가 변환된 스팬을 Phoenix로 내보냅니다.

        ```python title="instrumentation.py"
        import os

        import openlit
        from openinference.instrumentation.openlit import OpenInferenceSpanProcessor
        from phoenix.otel import BatchSpanProcessor, HTTPSpanExporter, register

        tracer_provider = register(project_name=os.environ.get("PHOENIX_PROJECT_NAME", "openlit"))

        # Convert OpenLIT's spans to OpenInference. This replaces register()'s default
        # exporter, so add the Phoenix exporter back after it.
        tracer_provider.add_span_processor(OpenInferenceSpanProcessor())
        tracer_provider.add_span_processor(BatchSpanProcessor(HTTPSpanExporter()))

        # openlit.init() picks up the global tracer provider that register() set.
        # disable_metrics stops OpenLIT printing metrics to the console.
        openlit.init(disable_metrics=True)
        ```

    3. **앱 실행**

        이 이메일 작성 에이전트에는 LangGraph 노드가 세 개 있으며 각각 OpenAI 호출을 사용합니다. 개요를 생성하고, 이메일을 쓰고, 요청한 어조와 맞지 않으면 다시 씁니다. `instrumentation.py`를 가장 먼저 임포트하세요. 마지막 스팬이 전송되도록 프로세스가 종료되기 전에 트레이서 제공자를 플러시하세요.

        ```python title="app.py"
        from typing import Literal

        from instrumentation import tracer_provider
        from langchain_openai import ChatOpenAI
        from langgraph.graph import END, START, StateGraph
        from typing_extensions import NotRequired, TypedDict

        llm = ChatOpenAI(model="gpt-5.4-mini")

        class EmailState(TypedDict):
            subject: str
            bullet_points: str
            desired_tone: str  # for example, "formal" or "friendly"
            outline: NotRequired[str]
            draft_email: NotRequired[str]
            final_email: NotRequired[str]

        def generate_outline(state: EmailState) -> dict[str, str]:
            """Generate an outline from the bullet points."""
            prompt = (
                "Create a concise outline for an email.\n"
                f"Subject: {state['subject']}\n"
                f"Bullet points:\n{state['bullet_points']}\n"
                "Return the outline as numbered points."
            )
            return {"outline": llm.invoke(prompt).text}

        def write_email(state: EmailState) -> dict[str, str]:
            """Write the email from the outline in the requested tone."""
            prompt = (
                f"Write a complete email using this outline:\n{state.get('outline', '')}\n\n"
                f"Tone: {state['desired_tone']}\n"
                "Start with a greeting, use professional formatting, and keep it concise."
            )
            return {"draft_email": llm.invoke(prompt).text}

        def tone_gate(state: EmailState) -> Literal["Pass", "Fail"]:
            """Check whether the draft matches the requested tone."""
            prompt = (
                f"Check whether the following email matches the desired tone {state['desired_tone']}:\n\n"
                f"{state.get('draft_email', '')}\n\n"
                "If it does, return 'Pass'. Otherwise, return 'Fail'. Return only that word."
            )
            return "Pass" if "Pass" in llm.invoke(prompt).text else "Fail"

        def reform_tone(state: EmailState) -> dict[str, str]:
            """Rewrite the email to match the requested tone."""
            prompt = (
                f"Reform the following email to match a {state['desired_tone']} tone:\n\n"
                f"{state.get('draft_email', '')}\n\n"
                "Keep the content unchanged, but adjust phrasing, tone, and sign-off."
            )
            return {"final_email": llm.invoke(prompt).text}

        graph = StateGraph(EmailState)
        graph.add_node("outline_generator", generate_outline)
        graph.add_node("email_writer", write_email)
        graph.add_node("tone_reformer", reform_tone)
        graph.add_edge(START, "outline_generator")
        graph.add_edge("outline_generator", "email_writer")
        graph.add_conditional_edges("email_writer", tone_gate, {"Pass": END, "Fail": "tone_reformer"})
        graph.add_edge("tone_reformer", END)
        email_chain = graph.compile()

        result = email_chain.invoke(
            {
                "subject": "Quarterly Sales Recap & Next Steps",
                "bullet_points": (
                    "- Q1 revenue up 18%\n- Need feedback on new pricing tiers\n"
                    "- Reminder: submit pipeline forecasts by Friday"
                ),
                "desired_tone": "friendly",
            }
        )
        print(result.get("final_email", result.get("draft_email")))
        tracer_provider.force_flush()
        ```

    4. **트레이스 확인**

        Phoenix에서 `openlit` 프로젝트를 여세요. OpenLIT이 캡처하는 각 OpenAI 호출은 스팬 프로세서가 OpenInference로 변환한, 프롬프트, 응답, 모델 이름, 토큰 사용량이 있는 LLM 스팬으로 나타납니다.

## 관련 문서

- **[LangGraph](langgraph.md)**

- **[OpenLLMetry](openllmetry.md)**

- **[OpenAI](../llm-providers/openai.md)**
