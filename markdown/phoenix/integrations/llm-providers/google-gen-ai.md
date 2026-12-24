<!-- 원문: https://arize.com/docs/phoenix/integrations/llm-providers/google-gen-ai | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# Google

Python이나 Go로 작성한 앱이 Google Gen AI SDK로 Gemini에 수행하는 모든 호출을 추적한 다음, Gemini를 평가자의 심사 모델로 사용합니다.

| 언어 | 추적 대상 | 계측 |
| --- | --- | --- |
| Python · Go | LLM 스팬(Python), OpenTelemetry GenAI 어트리뷰트가 있는 스팬(Go) | Python용 [OpenInference](https://github.com/Arize-ai/openinference/tree/main/python/instrumentation/openinference-instrumentation-google-genai), Go용 [OpenTelemetry GenAI 시맨틱 컨벤션](https://opentelemetry.io/docs/specs/semconv/gen-ai/)을 따르는 수동 스팬 |

=== "Python"

    1. **설치**

        ```bash
        pip install arize-phoenix-otel openinference-instrumentation-google-genai google-genai
        ```

    2. **Phoenix에 연결**

        `register`는 스팬을 `PHOENIX_COLLECTOR_ENDPOINT`(기본값 `http://localhost:6006`)로 보냅니다. Phoenix에 인증이 켜져 있다면 `PHOENIX_API_KEY`를 설정하세요. `auto_instrument=True`는 설치된 모든 OpenInference 계측기를 켜며, 여기서는 Google Gen AI입니다.

        ```python title="app.py"
        import os

        from phoenix.otel import register

        tracer_provider = register(
            project_name=os.environ.get("PHOENIX_PROJECT_NAME", "google-genai-app"),
            auto_instrument=True,
        )
        ```

    3. **앱 실행**

        `GEMINI_API_KEY`를 설정하세요. Gemini Developer API 대신 Vertex AI에서 Gen AI SDK를 사용하려면 Google의 [Gen AI SDK 안내](https://cloud.google.com/vertex-ai/generative-ai/docs/sdks/overview)에 있는 환경 변수를 설정하세요.

        ```bash
        export GEMINI_API_KEY=[your_key_here]
        ```

        평소처럼 Gemini를 호출하세요.

        ```python title="app.py"
        import google.genai as genai

        def send_message_multi_turn() -> tuple[str, str]:
            client = genai.Client(api_key=os.environ["GEMINI_API_KEY"])
            chat = client.chats.create(model="gemini-3.6-flash")
            response1 = chat.send_message("What is the capital of France?")
            response2 = chat.send_message("Why is the sky blue?")

            return response1.text or "", response2.text or ""

        print(*send_message_multi_turn(), sep="\n")
        ```

    4. **트레이스 확인**

        Phoenix에서 프로젝트를 여세요. 채팅의 각 메시지는 메시지, 모델, 토큰 수가 있는 LLM 스팬입니다.

        !!! info

            이 계측의 도구 호출 지원은 개발 중입니다. 상태는 [`openinference-instrumentation-google-genai` 패키지 설명](https://pypi.org/project/openinference-instrumentation-google-genai/#description)을 참고하세요.

## Google로 평가하기

Gemini를 Phoenix 평가자의 심사 모델로 사용합니다.

=== "Python"

    ```bash
    pip install arize-phoenix-evals google-genai
    ```

    `"google"` 제공자는 Google Gen AI SDK를 통해 Gemini를 호출하며 `google-genai` 1.0.0 이상이 필요합니다. Gemini Developer API를 사용하려면 `GOOGLE_API_KEY` 또는 `GEMINI_API_KEY`를 설정하세요.

    ```bash
    export GOOGLE_API_KEY=your_api_key_here
    ```

    `LLM`을 만들고 평가자로 예제에 점수를 매깁니다.

    ```python
    from phoenix.evals import LLM
    from phoenix.evals.metrics import FaithfulnessEvaluator

    llm = LLM(provider="google", model="gemini-2.5-flash")

    evaluator = FaithfulnessEvaluator(llm=llm)
    result = evaluator.evaluate(
        eval_input={
            "input": "What is the capital of France?",
            "output": "Paris is the capital of France.",
            "context": "Paris is the capital and largest city of France.",
        }
    )
    result[0].pretty_print()
    ```

    Vertex AI를 사용하려면 Google Cloud 프로젝트 및 위치와 함께 `vertexai=True`를 전달하세요. 예제는 `GOOGLE_CLOUD_PROJECT`에서 프로젝트를 읽습니다.

    ```python
    import os

    from phoenix.evals import LLM

    llm = LLM(
        provider="google",
        model="gemini-2.5-flash",
        vertexai=True,
        project=os.environ["GOOGLE_CLOUD_PROJECT"],
        location="us-central1",
    )
    ```

    `"vertex"` 제공자는 [Vertex AI로 평가하기](vertexai.md#evaluate-with-vertex-ai)에 나온 대로 LiteLLM을 통해 Vertex AI를 호출합니다.

    `"google"` 제공자는 다음을 포함해 Google Gen AI SDK의 모든 Gemini 모델을 지원합니다.

    * `gemini-2.5-flash`(기본값)
    * `gemini-2.5-flash-001`
    * `gemini-3.6-flash`
    * `gemini-3.1-pro-preview`

!!! note

    귀중한 기여와 지원을 해 준 [Siddharth Sahu](https://github.com/sahusiddharth)에게 감사드립니다.

## 관련 문서

- **[Google ADK (Python)](../agent-frameworks/google-adk.md)**

- **[Google ADK (Java)](../agent-frameworks/google-adk.md)**

- **[VertexAI](vertexai.md)**

- **[Gemini CLI](https://arize.com/docs/phoenix/integrations/coding-agents/gemini)**
