<!-- 원문: https://arize.com/docs/phoenix/integrations/agent-frameworks/hugging-face-smolagents | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# Hugging Face Smolagents

smolagents 에이전트의 모든 실행, 단계, 모델 호출, 도구 호출을 추적합니다.

| 언어 | 추적 대상 | 계측 |
| --- | --- | --- |
| Python | 에이전트, 체인, LLM, 도구 스팬 | [Python용 OpenInference](https://github.com/Arize-ai/openinference/tree/main/python/instrumentation/openinference-instrumentation-smolagents) |

[smolagents](https://huggingface.co/docs/smolagents/index)는 Hugging Face의 최소한의 에이전트 프레임워크입니다. 몇 줄의 코드로 모델과 도구 모음에서 에이전트를 만듭니다. 계측은 에이전트의 각 실행과 에이전트가 수행하는 각 단계 및 호출을 추적합니다.

=== "Python"

    1. **설치**

        ```bash
        pip install arize-phoenix-otel openinference-instrumentation-smolagents openinference-instrumentation-openai smolagents openai
        ```

    2. **Phoenix에 연결**

        `register`는 스팬을 `PHOENIX_COLLECTOR_ENDPOINT`(기본값 `http://localhost:6006`)로 보냅니다. Phoenix에 인증이 켜져 있다면 `PHOENIX_API_KEY`를 설정하세요. `auto_instrument=True`는 설치된 모든 OpenInference 계측기를 켜며, 여기서는 smolagents와 OpenAI입니다.

        ```python title="app.py"
        import os

        from phoenix.otel import register

        tracer_provider = register(
            project_name=os.environ.get("PHOENIX_PROJECT_NAME", "smolagents-app"),
            auto_instrument=True,
        )
        ```

    3. **앱 실행**

        OpenAI API 키를 환경 변수로 설정합니다.

        ```bash
        export OPENAI_API_KEY=[your_key_here]
        ```

        모델과 에이전트를 만든 다음 실행합니다.

        ```python title="app.py"
        from smolagents import CodeAgent, OpenAIServerModel

        model = OpenAIServerModel(model_id="gpt-4o-mini")
        agent = CodeAgent(tools=[], model=model)
        print(agent.run("Why is the ocean salty? Answer in two sentences."))
        ```

    4. **트레이스 확인**

        Phoenix에서 프로젝트를 여세요. 각 에이전트 실행은 트레이스 하나이며, 실행에 대한 AGENT 스팬, 단계에 대한 CHAIN 스팬, 모델 호출에 대한 LLM 스팬, 도구 호출에 대한 TOOL 스팬이 있습니다. 더 많은 예제는 [계측기의 예제](https://github.com/Arize-ai/openinference/tree/main/python/instrumentation/openinference-instrumentation-smolagents/examples)와 [실행을 살펴보는 smolagents 안내](https://huggingface.co/docs/smolagents/en/tutorials/inspect_runs)를 참고하세요.

## 관련 문서

- **[Hugging Face Inference Providers](../llm-providers/hugging-face-inference-providers.md)**

- **[OpenAI](../llm-providers/openai.md)**
