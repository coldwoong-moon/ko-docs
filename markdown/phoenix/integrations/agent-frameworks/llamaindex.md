<!-- 원문: https://arize.com/docs/phoenix/integrations/agent-frameworks/llamaindex | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# LlamaIndex

LlamaIndex 앱의 모든 쿼리, 검색, 모델 호출, 워크플로 단계를 추적합니다.

| 언어 | 추적 대상 | 계측 |
| --- | --- | --- |
| Python | 체인, 검색기, 임베딩, LLM 스팬 | [Python용 OpenInference](https://github.com/Arize-ai/openinference/tree/main/python/instrumentation/openinference-instrumentation-llama-index) |

[LlamaIndex](https://github.com/run-llama/llama_index)는 LLM 앱을 위한 데이터 프레임워크입니다. 데이터를 연결하고, 수집하고, 색인하고, 검색해 모델이 그 데이터로 답할 수 있게 합니다(검색 증강 생성). `LlamaIndexInstrumentor`는 스팬을 만들어 Phoenix로 보냅니다. [LlamaIndex Workflows](https://www.llamaindex.ai/blog/introducing-workflows-beta-a-new-way-to-create-complex-ai-applications-with-llamaindex)도 추적합니다.

=== "Python"

    1. **설치**

        `llama-index` 0.11.0 이상을 사용하세요. 0.10.43보다 이전의 `llama-index`는 [레거시 버전](#legacy-versions)을 참고하세요.

        ```bash
        pip install arize-phoenix-otel openinference-instrumentation-llama_index llama-index llama-index-llms-openai
        ```

    2. **Phoenix에 연결**

        `register`는 스팬을 `PHOENIX_COLLECTOR_ENDPOINT`(기본값 `http://localhost:6006`)로 보냅니다. Phoenix에 인증이 켜져 있다면 `PHOENIX_API_KEY`를 설정하세요. 애플리케이션 코드가 실행되기 전에 LlamaIndex를 계측하세요.

        ```python title="app.py"
        import os

        from openinference.instrumentation.llama_index import LlamaIndexInstrumentor
        from phoenix.otel import register

        tracer_provider = register(
            project_name=os.environ.get("PHOENIX_PROJECT_NAME", "llamaindex-app"),
        )
        LlamaIndexInstrumentor().instrument(tracer_provider=tracer_provider)
        ```

    3. **앱 실행**

        평소처럼 LlamaIndex를 사용하세요. `OpenAI`는 환경에서 `OPENAI_API_KEY`를 읽습니다. `VectorStoreIndex`는 같은 키를 사용하는 OpenAI 임베딩으로 문서를 임베딩합니다.

        ```python title="app.py"
        from llama_index.core import Document, Settings, VectorStoreIndex
        from llama_index.llms.openai import OpenAI

        Settings.llm = OpenAI(model="gpt-5.6-terra")

        documents = [Document(text="Phoenix provides observability for LLM applications.")]
        index = VectorStoreIndex.from_documents(documents)
        query_engine = index.as_query_engine()
        response = query_engine.query("What does Phoenix provide?")
        print(response)
        ```

    4. **트레이스 확인**

        Phoenix에서 프로젝트를 여세요. 각 쿼리는 트레이스 하나이며, 쿼리 엔진에 대한 CHAIN 스팬, 검색에 대한 RETRIEVER 및 EMBEDDING 스팬, 모델 호출에 대한 LLM 스팬이 있습니다.

    ### 워크플로 추적하기

    [LlamaIndex Workflows](https://www.llamaindex.ai/blog/introducing-workflows-beta-a-new-way-to-create-complex-ai-applications-with-llamaindex)는 에이전트 개발을 위한 LlamaIndex의 구성 요소입니다. 위의 설정은 추가 설정 없이 워크플로도 추적합니다. `llama-index` 0.11.0 이상을 사용하세요.

    ```python
    import asyncio

    from llama_index.core.workflow import StartEvent, StopEvent, Workflow, step
    from llama_index.llms.openai import OpenAI

    class JokeWorkflow(Workflow):
        @step
        async def write_joke(self, event: StartEvent) -> StopEvent:
            joke = OpenAI(model="gpt-4o-mini").complete(
                f"Write a one-sentence joke about {event.topic}."
            )
            return StopEvent(result=joke.text)

    async def main() -> None:
        result = await JokeWorkflow().run(topic="observability")
        print(result)

    asyncio.run(main())
    ```

    각 워크플로 실행은 트레이스 하나이며, 워크플로 단계에 대한 스팬과 각 모델 호출에 대한 LLM 스팬이 있습니다. 더 큰 에이전트는 [연구 에이전트 예제](https://github.com/Arize-ai/phoenix/tree/main/examples/llamaindex-workflows-research-agent)를 참고하거나 [LlamaIndex Workflows 동영상](https://www.youtube.com/watch?v=XOV4RHMqZR4)을 시청하세요.

    ### 레거시 버전

    ??? note "0.10.43보다 이전의 llama-index"

        - **0.10.43보다 이전**: `'llama-index-callbacks-arize-phoenix>0.1.3'`을 설치한 다음 LlamaIndex를 실행하기 전에 `llama_index.core`의 `set_global_handler("arize_phoenix")`를 호출하세요.
        - **0.10.0보다 이전**: `arize-phoenix>3.0.0`과 `openinference-instrumentation-llama-index<1.0.0`을 사용한 다음 `llama_index.set_global_handler("arize_phoenix")`를 호출하세요.

## 관련 문서

- **[OpenAI](../llm-providers/openai.md)**

- **[LangChain](langchain.md)**
