<!-- 원문: https://arize.com/docs/phoenix/integrations/llm-providers/vertexai | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# VertexAI

앱이 Python용 Vertex AI SDK로 Gemini에 수행하는 모든 호출을 추적한 다음, Vertex AI의 Gemini를 평가자의 심사 모델로 사용합니다.

| 언어 | 추적 대상 | 계측 |
| --- | --- | --- |
| Python | LLM 스팬 | [OpenInference](https://github.com/Arize-ai/openinference/tree/main/python/instrumentation/openinference-instrumentation-vertexai) |

=== "Python"

    1. **설치**

        Vertex AI SDK는 `google-cloud-aiplatform`의 `vertexai` 모듈입니다.

        ```bash
        pip install arize-phoenix-otel openinference-instrumentation-vertexai google-cloud-aiplatform
        ```

    2. **Phoenix에 연결**

        `register`는 스팬을 `PHOENIX_COLLECTOR_ENDPOINT`(기본값 `http://localhost:6006`)로 보냅니다. Phoenix에 인증이 켜져 있다면 `PHOENIX_API_KEY`를 설정하세요. `auto_instrument=True`는 설치된 모든 OpenInference 계측기를 켜며, 여기서는 Vertex AI입니다.

        ```python title="app.py"
        import os

        from phoenix.otel import register

        tracer_provider = register(
            project_name=os.environ.get("PHOENIX_PROJECT_NAME", "vertexai-app"),
            auto_instrument=True,
        )
        ```

    3. **앱 실행**

        !!! warning

            Google은 `vertexai.generative_models`를 포함한 Vertex AI SDK의 생성형 AI 모듈 사용을 중단했으며 제거할 계획입니다. 이 모듈을 사용하면 SDK가 경고를 표시합니다. 새 코드에서는 Vertex AI와 함께 [Google Gen AI SDK](google-gen-ai.md)를 사용하세요. 날짜와 마이그레이션 단계는 Google의 [사용 중단 공지](https://cloud.google.com/vertex-ai/generative-ai/docs/deprecations/genai-vertexai-sdk)에 있습니다.

        Google의 [Vertex AI 빠른 시작](https://cloud.google.com/vertex-ai/generative-ai/docs/start/quickstarts/quickstart-multimodal#expandable-1)에 나온 대로 Google Cloud 환경을 설정하세요. 코드 없이 프로젝트를 설정하려면 `CLOUD_ML_PROJECT_ID`에 프로젝트 ID를 넣으세요. 그런 다음 평소처럼 Gemini를 호출하세요.

        ```python title="app.py"
        import vertexai
        from vertexai.generative_models import GenerativeModel

        vertexai.init(location="us-central1")
        model = GenerativeModel("gemini-3.6-flash")

        print(model.generate_content("Why is sky blue?").text)
        ```

    4. **트레이스 확인**

        Phoenix에서 프로젝트를 여세요. 각 `generate_content` 호출은 메시지, 모델, 토큰 수가 있는 LLM 스팬입니다. 더 많은 예제는 [계측기의 예제](https://github.com/Arize-ai/openinference/tree/main/python/instrumentation/openinference-instrumentation-vertexai/examples)를 참고하세요.

## Vertex AI로 평가하기

Vertex AI의 Gemini를 Phoenix 평가자의 심사 모델로 사용합니다.

=== "Python"

    `"vertex"` 제공자는 LiteLLM을 통해 Vertex AI를 호출합니다.

    ```bash
    pip install arize-phoenix-evals litellm google-cloud-aiplatform
    ```

    제공자는 애플리케이션 기본 자격 증명(Application Default Credentials)으로 인증합니다. LiteLLM은 `VERTEXAI_PROJECT`에서 프로젝트를, `VERTEXAI_LOCATION`에서 리전을 읽습니다. 이 값이 없으면 자격 증명의 프로젝트와 `us-central1`을 사용합니다.

    ```python
    from phoenix.evals import LLM, evaluate_dataframe
    from phoenix.evals.metrics import FaithfulnessEvaluator

    llm = LLM(provider="vertex", model="gemini-2.5-flash")
    evaluator = FaithfulnessEvaluator(llm=llm)
    ```

    평가자로 데이터프레임에 점수를 매깁니다.

    ```python
    results_df = evaluate_dataframe(dataframe=df, evaluators=[evaluator])
    ```

    대신 Google Gen AI SDK를 통해 Vertex AI를 호출하려면 [Google로 평가하기](google-gen-ai.md#evaluate-with-google)에 나온 대로 `vertexai=True`와 함께 `"google"` 제공자를 사용하세요.

## 관련 문서

- **[Google](google-gen-ai.md)**

- **[Google ADK](../agent-frameworks/google-adk.md)**
