<!-- 원문: https://arize.com/docs/phoenix/integrations/agent-frameworks/haystack | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# Haystack

Haystack 파이프라인의 모든 실행을 각 구성 요소의 스팬 및 그 안의 모델 호출과 함께 추적합니다.

| 언어 | 추적 대상 | 계측 |
| --- | --- | --- |
| Python | 체인 및 LLM 스팬 | [OpenInference](https://github.com/Arize-ai/openinference/tree/main/python/instrumentation/openinference-instrumentation-haystack) |

=== "Python"

    1. **설치**

        [Haystack](https://haystack.deepset.ai/)은 구성 요소로 검색, 질문 답변, 에이전트 파이프라인을 만드는 오픈 소스 프레임워크입니다.

        ```bash
        pip install arize-phoenix-otel openinference-instrumentation-haystack openinference-instrumentation-openai haystack-ai openai
        ```

    2. **Phoenix에 연결**

        `register`는 스팬을 `PHOENIX_COLLECTOR_ENDPOINT`(기본값 `http://localhost:6006`)로 보냅니다. Phoenix에 인증이 켜져 있다면 `PHOENIX_API_KEY`를 설정하세요. `auto_instrument=True`는 설치된 모든 OpenInference 계측기를 켜며, 여기서는 Haystack과 OpenAI입니다.

        ```python title="app.py"
        import os

        from phoenix.otel import register

        tracer_provider = register(
            project_name=os.environ.get("PHOENIX_PROJECT_NAME", "haystack-app"),
            auto_instrument=True,
        )
        ```

    3. **앱 실행**

        !!! info

            Haystack 계측기는 **Haystack 파이프라인**만 추적합니다. 파이프라인 없이 Haystack 구성 요소를 사용하면 Phoenix에 Haystack 스팬이 나타나지 않습니다. 그러한 모델 호출을 추적하려면 [OpenAI](../llm-providers/openai.md) 같은 모델 제공자의 계측기를 사용하세요.

        평소처럼 파이프라인을 만들고 실행하세요. `OpenAIChatGenerator`는 환경에서 `OPENAI_API_KEY`를 읽습니다.

        ```python title="app.py"
        from haystack import Pipeline
        from haystack.components.builders.prompt_builder import PromptBuilder
        from haystack.components.generators.chat import OpenAIChatGenerator

        prompt_template = """
        Answer the following question.
        Question: {{question}}
        Answer:
        """

        # Initialize the pipeline
        pipeline = Pipeline()

        # Initialize the OpenAI generator component
        llm = OpenAIChatGenerator(model="gpt-5.6-terra")
        prompt_builder = PromptBuilder(template=prompt_template)

        # Add the generator component to the pipeline
        pipeline.add_component("prompt_builder", prompt_builder)
        pipeline.add_component("llm", llm)
        pipeline.connect("prompt_builder", "llm")

        # Define the question
        question = "What is the location of the Hanging Gardens of Babylon?"
        result = pipeline.run({"prompt_builder": {"question": question}})
        print(result["llm"]["replies"][0].text)
        ```

    4. **트레이스 확인**

        Phoenix에서 프로젝트를 여세요. 각 파이프라인 실행은 트레이스 하나이며, 각 구성 요소의 스팬과 모델 호출에 대한 LLM 스팬이 있습니다. 더 많은 예제는 [계측기의 예제](https://github.com/Arize-ai/openinference/tree/main/python/instrumentation/openinference-instrumentation-haystack/examples)를 참고하세요.

        <iframe src="https://cdn.iframe.ly/RoYojEs" title="Haystack pipeline traces in Phoenix"></iframe>

## 관련 문서

- **[OpenAI](../llm-providers/openai.md)**

- **[LlamaIndex](llamaindex.md)**
