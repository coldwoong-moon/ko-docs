<!-- 원문: https://arize.com/docs/phoenix/integrations/llm-providers/qwen | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# Qwen

OpenAI Python SDK로 Alibaba Cloud Model Studio의 OpenAI 호환 API를 통해 Qwen 모델 호출을 추적합니다.

| 언어 | 추적 대상 | 계측 |
| --- | --- | --- |
| Python | LLM 스팬 | [OpenInference OpenAI](https://github.com/Arize-ai/openinference/tree/main/python/instrumentation/openinference-instrumentation-openai) |

[Qwen](https://qwenlm.github.io/) 모델은 [OpenAI 호환 API 모드](https://www.alibabacloud.com/help/en/model-studio/compatibility-of-openai-with-dashscope)가 있는 Alibaba Cloud Model Studio를 통해 사용할 수 있습니다. OpenAI 계측기가 여기에 수행하는 OpenAI SDK 호출을 추적합니다. 별도의 Qwen 계측기는 없습니다.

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
            project_name=os.environ.get("PHOENIX_PROJECT_NAME", "qwen-app"),
            auto_instrument=True,
        )
        ```

    3. **앱 실행**

        OpenAI 키가 아니라 DashScope 또는 Model Studio API 키를 설정하세요. 리전에 맞는 OpenAI 호환 기본 URL을 설정합니다.

        ```bash
        export DASHSCOPE_API_KEY="<your-dashscope-api-key>"
        export QWEN_BASE_URL="https://dashscope-intl.aliyuncs.com/compatible-mode/v1"
        ```

        !!! tip

            Alibaba Cloud는 워크스페이스별 또는 리전별 호환 모드 엔드포인트를 제공할 수 있습니다. Model Studio 콘솔의 엔드포인트가 다르다면 `QWEN_BASE_URL`을 그 값으로 설정하세요.

        OpenAI 클라이언트가 Model Studio를 가리키게 하세요. `QWEN_BASE_URL`이 설정되지 않으면 예제는 `https://dashscope-intl.aliyuncs.com/compatible-mode/v1`을 사용합니다. 엔드포인트나 모델 오류가 발생하면 `QWEN_BASE_URL`이 리전이나 워크스페이스와 일치하는지 확인하고, `qwen-plus`를 사용할 수 있는 Qwen 모델로 바꾸세요.

        ```python title="app.py"
        from openai import OpenAI

        client = OpenAI(
            base_url=os.environ.get(
                "QWEN_BASE_URL", "https://dashscope-intl.aliyuncs.com/compatible-mode/v1"
            ),
            api_key=os.environ["DASHSCOPE_API_KEY"],
        )

        response = client.chat.completions.create(
            model="qwen-plus",
            messages=[
                {
                    "role": "user",
                    "content": "Why should AI agent traces include tool-call context?",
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
