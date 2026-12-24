<!-- 원문: https://arize.com/docs/phoenix/integrations/llm-providers/truefoundry | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# TrueFoundry

앱이 OpenAI Python SDK로 TrueFoundry AI Gateway에 보내는 호출을 추적합니다. 이 게이트웨이는 40개 이상의 제공자에 걸친 1000개 이상의 모델 앞에 있는 OpenAI 호환 게이트웨이입니다.

| 언어 | 추적 대상 | 계측 |
| --- | --- | --- |
| Python | LLM 스팬 | [OpenInference OpenAI](https://github.com/Arize-ai/openinference/tree/main/python/instrumentation/openinference-instrumentation-openai) |

[TrueFoundry AI Gateway](https://www.truefoundry.com/ai-gateway)는 OpenAI, Anthropic, Bedrock, Vertex AI, Mistral 등의 모델 앞에 하나의 OpenAI 호환 엔드포인트를 두고 거버넌스, 예산, 가드레일을 제공합니다. 모든 OpenAI 클라이언트는 `base_url`을 게이트웨이로 설정하면 동작하므로 OpenAI 계측기가 호출을 추적합니다. 게이트웨이를 설정하려면 [TrueFoundry AI Gateway 문서](https://www.truefoundry.com/docs/ai-gateway/intro-to-llm-gateway)를 참고하세요.

!!! note

    계측기는 게이트웨이로 가는 **앱의** 호출을 추적합니다. 스팬은 프롬프트, 응답, 토큰 수를 코드에서 보이는 그대로 보여 줍니다.

=== "Python"

    1. **설치**

        ```bash
        pip install arize-phoenix-otel openinference-instrumentation-openai openai
        ```

    2. **Phoenix에 연결**

        `register`는 스팬을 `PHOENIX_COLLECTOR_ENDPOINT`(기본값 `http://localhost:6006`)로 보냅니다. Phoenix에 인증이 켜져 있다면 `PHOENIX_API_KEY`를 설정하세요. `auto_instrument=True`는 설치된 모든 OpenInference 계측기를 켜며, 여기서는 OpenAI입니다. 앱이 요청을 보내기 전에 실행해야 합니다.

        ```python title="app.py"
        import os

        from phoenix.otel import register

        tracer_provider = register(
            project_name=os.environ.get("PHOENIX_PROJECT_NAME", "truefoundry-app"),
            auto_instrument=True,
        )
        ```

    3. **앱 실행**

        OpenAI 키가 아니라 TrueFoundry 토큰을 설정하세요. TrueFoundry의 **Access** 섹션에 있는 Personal Access Token 또는 Virtual Account Token을 사용하세요. OpenAI 클라이언트는 이를 `Bearer` 토큰으로 보냅니다.

        ```bash
        export TRUEFOUNDRY_API_KEY="<your-truefoundry-token>"
        ```

        클라이언트는 요청을 `https://gateway.truefoundry.ai`로 보냅니다. 다른 게이트웨이 URL을 사용하려면 `TRUEFOUNDRY_BASE_URL`을 설정하세요.

        모델 이름은 `openai/gpt-4.1-mini`처럼 `provider-account/model-name` 형식을 사용합니다. 접두사는 고정된 값이 아니라 TrueFoundry 워크스페이스에 있는 제공자 계정의 이름입니다. Playground의 **Code Snippets** 탭에서 정확한 모델 ID를 복사하세요.

        ```python title="app.py"
        from openai import OpenAI

        # Point the OpenAI client at the TrueFoundry AI Gateway endpoint.
        client = OpenAI(
            base_url=os.environ.get("TRUEFOUNDRY_BASE_URL", "https://gateway.truefoundry.ai"),
            api_key=os.environ["TRUEFOUNDRY_API_KEY"],
        )

        response = client.chat.completions.create(
            # Models use a `provider-account/model-name` format. The prefix is the
            # provider account configured in your TrueFoundry workspace.
            model="openai/gpt-4.1-mini",
            messages=[
                {
                    "role": "user",
                    "content": "Why is the ocean salty? Answer in two sentences.",
                },
            ],
        )

        print(response.choices[0].message.content)
        ```

    4. **트레이스 확인**

        Phoenix에서 프로젝트를 여세요. 각 호출은 프롬프트, 응답, 모델 이름, 토큰 수, 지연 시간이 있는 `ChatCompletion` LLM 스팬입니다. 스팬의 모델 이름은 전달한 `openai/gpt-4.1-mini` 식별자가 아니라 `gpt-4.1-mini-2025-04-14`처럼 게이트웨이가 라우팅한 모델입니다.

        스팬이 나타나지 않으면 `openinference-instrumentation-openai`가 앱과 같은 환경에 설치되어 있는지 확인하세요.

## 관련 문서

- **[TrueFoundry AI Gateway 트레이스 내보내기](../platforms/truefoundry.md)**

- **[OpenAI](openai.md)**
