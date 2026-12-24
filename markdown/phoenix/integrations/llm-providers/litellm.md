<!-- 원문: https://arize.com/docs/phoenix/integrations/llm-providers/litellm | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# LiteLLM

앱이 LiteLLM이나 LiteLLM Proxy로 수행하는 모든 호출을 추적한 다음, LiteLLM이 지원하는 모든 모델을 평가자의 심사 모델로 사용합니다.

| 언어 | 추적 대상 | 계측 |
| --- | --- | --- |
| Python | LLM 스팬 | [Python용 OpenInference](https://github.com/Arize-ai/openinference/tree/main/python/instrumentation/openinference-instrumentation-litellm) |

[LiteLLM](https://github.com/BerriAI/litellm)은 100개가 넘는 LLM API를 OpenAI 형식으로 호출합니다. [LiteLLM Proxy](https://docs.litellm.ai/docs/simple_proxy)는 같은 일을 하는 프록시 서버입니다. 계측은 둘 다 추적하며 다음 함수의 호출을 캡처합니다.

- `completion()`과 `acompletion()`
- `completion_with_retries()`
- `embedding()`과 `aembedding()`
- `image_generation()`과 `aimage_generation()`

=== "Python"

    1. **설치**

        ```bash
        pip install arize-phoenix-otel openinference-instrumentation-litellm litellm
        ```

    2. **Phoenix에 연결**

        `register`는 스팬을 `PHOENIX_COLLECTOR_ENDPOINT`(기본값 `http://localhost:6006`)로 보냅니다. Phoenix에 인증이 켜져 있다면 `PHOENIX_API_KEY`를 설정하세요. `auto_instrument=True`는 설치된 모든 OpenInference 계측기를 켜며, 여기서는 LiteLLM입니다.

        ```python title="app.py"
        import os

        from phoenix.otel import register

        tracer_provider = register(
            project_name=os.environ.get("PHOENIX_PROJECT_NAME", "litellm-app"),
            auto_instrument=True,
        )
        ```

    3. **앱 실행**

        호출하는 모델 제공자의 API 키를 설정하세요. 예제는 OpenAI 모델을 호출하므로 `OPENAI_API_KEY`가 필요합니다.

        ```bash
        export OPENAI_API_KEY="<your-openai-api-key>"
        ```

        평소처럼 LiteLLM을 사용하세요.

        ```python title="app.py"
        import litellm

        completion_response = litellm.completion(
            model="openai/gpt-5.6-terra",
            messages=[{"content": "What's the capital of China?", "role": "user"}],
        )
        print(completion_response)
        ```

    4. **트레이스 확인**

        Phoenix에서 프로젝트를 여세요. 각 LiteLLM 호출은 메시지, 모델, 토큰 수가 있는 LLM 스팬입니다.

## LiteLLM으로 평가하기

LiteLLM이 지원하는 모든 모델을 Phoenix 평가자의 심사 모델로 사용합니다.

=== "Python"

    `litellm>=1.0.3`이 필요합니다.

    ```bash
    pip install arize-phoenix-evals litellm
    ```

    LiteLLM은 [100개가 넘는 제공자](https://docs.litellm.ai/docs/providers)를 지원합니다. `LLM`을 만들기 전에 제공자의 환경 변수를 설정하세요. 제공자별 설정은 [LiteLLM 제공자 매개변수](https://docs.litellm.ai/docs/completion/input#provider-specific-params)를 참고하세요.

    ```python
    from phoenix.evals import LLM, evaluate_dataframe
    from phoenix.evals.metrics import FaithfulnessEvaluator

    llm = LLM(provider="litellm", model="gpt-4o")
    evaluator = FaithfulnessEvaluator(llm=llm)
    ```

    평가자로 데이터프레임에 점수를 매깁니다.

    ```python
    results_df = evaluate_dataframe(dataframe=df, evaluators=[evaluator])
    ```

### Ollama

로컬 Ollama 모델을 심사 모델로 사용하려면 다음과 같이 합니다.

=== "Python"

    Ollama 서버의 URL을 설정합니다.

    ```bash
    export OLLAMA_API_BASE="http://localhost:11434"
    ```

    그런 다음 `ollama/` 접두사를 붙여 모델 이름을 지정합니다.

    ```python
    from phoenix.evals import LLM

    llm = LLM(provider="litellm", model="ollama/llama3")
    ```

## 관련 문서

- **[OpenAI](openai.md)**

- **[Ollama](ollama.md)**
