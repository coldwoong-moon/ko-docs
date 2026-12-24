<!-- 원문: https://arize.com/docs/phoenix/integrations/llm-providers/mistralai | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# MistralAI

Mistral AI SDK를 통해 앱이 Mistral 모델로 보내는 모든 호출을 추적한 다음, Mistral 모델을 평가자의 심사 모델로 사용합니다.

| 언어 | 추적 대상 | 계측 |
| --- | --- | --- |
| Python | LLM 스팬 | [OpenInference](https://github.com/Arize-ai/openinference/tree/main/python/instrumentation/openinference-instrumentation-mistralai) |

=== "Python"

    1. **설치**

        `mistralai.client`에서 클라이언트를 임포트하는 `mistralai` 2.0 이상이 필요합니다.

        ```bash
        pip install arize-phoenix-otel openinference-instrumentation-mistralai mistralai
        ```

    2. **Phoenix에 연결**

        `register`는 스팬을 `PHOENIX_COLLECTOR_ENDPOINT`(기본값 `http://localhost:6006`)로 보냅니다. Phoenix에 인증이 켜져 있다면 `PHOENIX_API_KEY`를 설정하세요. `auto_instrument=True`는 설치된 모든 OpenInference 계측기를 켜며, 여기서는 Mistral AI입니다.

        ```python title="app.py"
        import os

        from phoenix.otel import register

        tracer_provider = register(
            project_name=os.environ.get("PHOENIX_PROJECT_NAME", "mistralai-app"),
            auto_instrument=True,
        )
        ```

    3. **앱 실행**

        SDK가 수행하는 호출을 인증하도록 `MISTRAL_API_KEY`를 설정합니다. 그런 다음 평소처럼 Mistral을 호출하세요.

        ```python title="app.py"
        from mistralai.client import Mistral

        client = Mistral(api_key=os.environ["MISTRAL_API_KEY"])

        chat_response = client.chat.complete(
            model="mistral-small-latest",
            messages=[{"role": "user", "content": "What is the best French cheese?"}],
        )
        message = chat_response.choices[0].message
        if message is not None:
            print(message.content)
        ```

    4. **트레이스 확인**

        Phoenix에서 프로젝트를 여세요. 각 완성, 채팅 완성, 임베딩 호출은 메시지, 모델, 토큰 수가 있는 LLM 스팬입니다. 더 많은 예제는 [계측기의 예제](https://github.com/Arize-ai/openinference/tree/main/python/instrumentation/openinference-instrumentation-mistralai/examples)를 참고하세요.

## MistralAI로 평가하기

Mistral 모델을 Phoenix 평가자의 심사 모델로 사용합니다.

=== "Python"

    `LLM` 래퍼는 LiteLLM을 통해 Mistral을 호출하므로 평가 패키지와 함께 `litellm`을 설치하세요.

    ```bash
    pip install arize-phoenix-evals litellm
    ```

    LiteLLM은 환경에서 `MISTRAL_API_KEY`를 읽습니다. 모델 이름 앞에 `mistral/`을 붙이세요.

    ```python
    from phoenix.evals import LLM

    llm = LLM(provider="litellm", model="mistral/mistral-large-latest")
    ```

    연결을 확인하려면 모델로 텍스트를 생성해 보세요.

    ```python
    response = llm.generate_text(prompt="Hello there, how are you?")
    print(response)
    ```

## 관련 문서

- **[LiteLLM](litellm.md)**
