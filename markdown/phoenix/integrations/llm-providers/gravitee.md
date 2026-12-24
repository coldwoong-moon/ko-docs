<!-- 원문: https://arize.com/docs/phoenix/integrations/llm-providers/gravitee | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# Gravitee

앱이 OpenAI SDK로 Gravitee AI Gateway LLM Proxy를 통해 보내는 호출을 추적합니다. 이 프록시는 LLM 제공자 앞에 놓이는, 거버넌스가 적용된 OpenAI 호환 관문입니다.

| 언어 | 추적 대상 | 계측 |
| --- | --- | --- |
| Python | LLM 스팬 | [OpenInference OpenAI 계측](https://github.com/Arize-ai/openinference/tree/main/python/instrumentation/openinference-instrumentation-openai) |

[Gravitee AI Gateway LLM Proxy](https://documentation.gravitee.io/apim/ai-agent-management/llm-proxy)는 OpenAI, Anthropic, Gemini, Bedrock, Vertex AI와 모든 OpenAI 호환 제공자 앞에 있는 하나의 OpenAI 호환 엔드포인트입니다. 게이트웨이는 구독, 토큰 기반 속도 제한, 가드레일을 적용합니다. 프록시는 `https://<gateway-host>/<context-path>`에서 `/chat/completions`, `/responses`, `/embeddings`, `/models`를 노출하므로, OpenAI 클라이언트는 `base_url`을 프록시로 설정하면 동작합니다. OpenAI가 호스팅하는 API도 추적하는 OpenAI 계측기가 각 호출을 추적합니다.

!!! note

    계측기는 게이트웨이로 가는 **애플리케이션의** 호출을 추적하고 프롬프트, 응답, 토큰 수가 있는 OpenInference LLM 스팬을 만듭니다. Gravitee 자체의 OpenTelemetry 지원은 대신 게이트웨이 HTTP 스팬을 만들며, 여기에는 LLM 어트리뷰트가 없습니다.

=== "Python"

    1. **설치**

        배포된 Gravitee LLM Proxy API와 해당 API의 플랜에 대한 구독 API 키가 필요합니다. LLM Proxy에는 셀프 호스팅 또는 하이브리드 APIM 설치(4.10 이상)와 [Enterprise 라이선스](https://documentation.gravitee.io/apim/introduction/enterprise-edition)가 필요합니다. LLM Proxy를 배포하려면 [Proxy your LLMs](https://documentation.gravitee.io/apim/ai-agent-management/llm-proxy/proxy-your-llms)를 따르세요.

        ```bash
        pip install arize-phoenix-otel openinference-instrumentation-openai openai
        ```

    2. **Phoenix에 연결**

        LLM Proxy URL, 구독 API 키, 모델 ID와 Phoenix 연결 정보를 환경 변수로 설정하세요.

        ```bash
        export GRAVITEE_BASE_URL="https://<gateway-host>/<context-path>"
        export GRAVITEE_API_KEY="<your-subscription-api-key>"
        export GRAVITEE_MODEL="<context-path>:<model-name>"  # for example llmtest:gpt-5.4-mini
        export PHOENIX_COLLECTOR_ENDPOINT="<your-phoenix-collector-endpoint>"  # use http://localhost:6006 for local Phoenix
        export PHOENIX_API_KEY="<your-phoenix-api-key>"  # required if your Phoenix has authentication on
        ```

        기본 URL은 Gateway URL에 LLM Proxy 컨텍스트 경로를 더한 것이며 `/v1` 세그먼트가 없습니다(예: `https://gateway.example.com/llmtest`). OpenAI 클라이언트가 `/chat/completions`를 스스로 추가하므로 `/v1` 세그먼트가 있으면 `404`가 발생합니다.

        모델 ID는 `context-path:model-name` 형식으로 컨텍스트 경로별 네임스페이스를 가집니다. `curl $GRAVITEE_BASE_URL/models`에서 정확한 ID를 복사하세요.

        `register`는 스팬을 `PHOENIX_COLLECTOR_ENDPOINT`로 보냅니다. `auto_instrument=True`는 설치된 모든 OpenInference 계측기를 켜며, 여기서는 OpenAI입니다. OpenAI 클라이언트를 만들기 전에 `register`를 호출하세요.

        ```python title="app.py"
        import os

        from phoenix.otel import register

        tracer_provider = register(
            project_name=os.environ.get("PHOENIX_PROJECT_NAME", "gravitee-app"),
            auto_instrument=True,
        )
        ```

    3. **앱 실행**

        API Key 플랜은 `Authorization: Bearer`가 아니라 사용자 지정 헤더(기본값 `X-Gravitee-Api-Key`)로 구독 키를 받습니다. 키를 `api_key=`로만 전달하면 게이트웨이가 `401`을 반환합니다. 플랜이 다른 헤더 이름을 사용한다면 `default_headers`에 그 이름을 사용하세요.

        ```python title="app.py"
        import openai

        # Point the OpenAI client at the Gravitee LLM Proxy context path.
        client = openai.OpenAI(
            base_url=os.environ["GRAVITEE_BASE_URL"],
            # An API Key plan reads the subscription key from a custom header, so the
            # `api_key` argument is unused. The OpenAI client still requires a value.
            api_key="unused",
            default_headers={"X-Gravitee-Api-Key": os.environ["GRAVITEE_API_KEY"]},
        )

        response = client.chat.completions.create(
            # Model IDs are namespaced by context path, such as llmtest:gpt-5.4-mini.
            # List yours with `curl $GRAVITEE_BASE_URL/models`.
            model=os.environ["GRAVITEE_MODEL"],
            messages=[
                {
                    "role": "user",
                    "content": "Why is the ocean salty? Answer in two sentences.",
                },
            ],
        )
        print(response.choices[0].message.content)
        ```

        !!! tip

            LLM Proxy가 JWT 또는 OAuth2 플랜을 사용한다면 Gravitee는 `Authorization` 헤더에서 베어러 토큰을 읽습니다. 토큰을 `api_key=`로 전달하고 `default_headers`를 제거하세요.

    4. **트레이스 확인**

        Phoenix에서 프로젝트를 여세요. 각 요청은 프롬프트, 응답, 모델 이름, 토큰 수, 지연 시간이 있는 `ChatCompletion` LLM 스팬입니다.

        트레이스가 나타나지 않으면 앱을 실행하는 셸에서 `PHOENIX_COLLECTOR_ENDPOINT`(Phoenix에 필요하다면 `PHOENIX_API_KEY`도)를 설정하세요. Gravitee 스팬이 없다면 클라이언트를 만들기 전에 `register`를 호출하고, `auto_instrument=True`가 찾을 수 있도록 `openinference-instrumentation-openai`가 설치되어 있는지 확인하세요.

## 관련 문서

- **[OpenAI](openai.md)**

- **[LiteLLM](litellm.md)**

- **[Portkey](../platforms/portkey.md)**

- **[Cloudflare AI Gateway](cloudflare-ai-gateway.md)**
