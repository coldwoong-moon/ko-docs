<!-- 원문: https://arize.com/docs/phoenix/integrations/agent-frameworks/langchain | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# LangChain

Python이나 TypeScript로 작성한 LangChain 앱의 모든 체인, 에이전트, 모델 호출, 도구 호출을 추적합니다.

| 언어 | 추적 대상 | 계측 |
| --- | --- | --- |
| Python · TypeScript | 체인, LLM, 프롬프트, 도구 스팬 | [Python](https://github.com/Arize-ai/openinference/tree/main/python/instrumentation/openinference-instrumentation-langchain)과 [TypeScript](https://github.com/Arize-ai/openinference/tree/main/js/packages/openinference-instrumentation-langchain)용 OpenInference |

=== "Python"

    1. **설치**

        ```bash
        pip install arize-phoenix-otel openinference-instrumentation-langchain langchain_openai
        ```

    2. **Phoenix에 연결**

        `register`는 스팬을 `PHOENIX_COLLECTOR_ENDPOINT`(기본값 `http://localhost:6006`)로 보냅니다. Phoenix에 인증이 켜져 있다면 `PHOENIX_API_KEY`를 설정하세요. `auto_instrument=True`는 설치된 모든 OpenInference 계측기를 켜며, 여기서는 LangChain입니다.

        ```python title="app.py"
        import os

        from phoenix.otel import register

        tracer_provider = register(
            project_name=os.environ.get("PHOENIX_PROJECT_NAME", "langchain-app"),
            auto_instrument=True,
        )
        ```

    3. **앱 실행**

        평소처럼 체인을 실행하세요. `ChatOpenAI`는 환경에서 `OPENAI_API_KEY`를 읽습니다.

        ```python title="app.py"
        from langchain_core.prompts import ChatPromptTemplate
        from langchain_openai import ChatOpenAI

        prompt = ChatPromptTemplate.from_template("{x} {y} {z}?").partial(x="why is", z="blue")
        chain = prompt | ChatOpenAI(model="gpt-5.6-terra")
        response = chain.invoke(dict(y="sky"))
        print(response.content)
        ```

    4. **트레이스 확인**

        Phoenix에서 프로젝트를 여세요. 각 체인 실행은 트레이스 하나이며, 체인에 대한 CHAIN 스팬과 각 단계에 대한 PROMPT 및 LLM 스팬이 있습니다. 더 많은 예제는 [계측기의 예제](https://github.com/Arize-ai/openinference/tree/main/python/instrumentation/openinference-instrumentation-langchain/examples)를 참고하세요.

## 관련 문서

- **[LangGraph](langgraph.md)**

- **[LangChain4j](https://arize.com/docs/phoenix/integrations/agent-frameworks/langchain4j)**
