<!-- 원문: https://arize.com/docs/phoenix/integrations/llm-providers/z-ai | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# Z.ai

OpenAI Python SDK로 OpenAI 호환 Z.ai API를 통해 GLM 모델에 보내는 호출을 추적합니다.

| 언어 | 추적 대상 | 계측 |
| --- | --- | --- |
| Python | LLM 스팬 | [OpenInference OpenAI](https://github.com/Arize-ai/openinference/tree/main/python/instrumentation/openinference-instrumentation-openai) |

[Z.ai](https://z.ai/)는 [OpenAI SDK](https://docs.z.ai/guides/develop/openai/python)와 호환되는 API를 통해 GLM 모델을 제공합니다. OpenAI 계측기가 이 API로 가는 OpenAI SDK 호출을 추적합니다. 별도의 Z.ai 계측기는 없습니다.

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
            project_name=os.environ.get("PHOENIX_PROJECT_NAME", "z-ai-app"),
            auto_instrument=True,
        )
        ```

    3. **앱 실행**

        OpenAI 키가 아니라 Z.ai API 키를 설정하세요.

        ```bash
        export ZAI_API_KEY="<your-zai-api-key>"
        ```

        일부 Z.ai 플랜은 다른 OpenAI 호환 기본 URL을 사용합니다. Z.ai 콘솔에서 엔드포인트를 확인하세요. `https://api.z.ai/api/paas/v4/`가 아니라면 `ZAI_BASE_URL`을 해당 엔드포인트로 설정하세요. 모델을 찾을 수 없으면 `glm-5.3`을 Z.ai 계정에 있는 모델로 바꾸세요.

        ```python title="app.py"
        from openai import OpenAI

        client = OpenAI(
            base_url=os.environ.get("ZAI_BASE_URL", "https://api.z.ai/api/paas/v4/"),
            api_key=os.environ["ZAI_API_KEY"],
        )

        response = client.chat.completions.create(
            model="glm-5.3",
            messages=[
                {
                    "role": "user",
                    "content": "What production signal should an LLM observability tool capture?",
                },
            ],
        )

        print(response.choices[0].message.content)
        ```

    4. **트레이스 확인**

        Phoenix에서 프로젝트를 여세요. 각 호출은 프롬프트, 응답, 모델 이름, 토큰 수, 지연 시간이 있는 `ChatCompletion` LLM 스팬입니다.

        스팬이 나타나지 않으면 `openinference-instrumentation-openai`가 앱과 같은 환경에 설치되어 있는지 확인하세요.

## 관련 문서

- **[OpenAI](openai.md)**
