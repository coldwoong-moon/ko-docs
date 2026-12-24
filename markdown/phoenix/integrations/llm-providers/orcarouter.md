<!-- 원문: https://arize.com/docs/phoenix/integrations/llm-providers/orcarouter | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# OrcaRouter

앱이 200개가 넘는 모델로 요청을 라우팅하는 OpenAI 호환 AI 게이트웨이인 OrcaRouter를 통해 보내는 모든 호출을 추적하고, 각 요청을 어떤 업스트림 모델이 처리했는지 확인합니다.

| 언어 | 추적 대상 | 계측 |
| --- | --- | --- |
| Python | LLM 스팬 | [Python용 OpenInference OpenAI 계측](https://github.com/Arize-ai/openinference/tree/main/python/instrumentation/openinference-instrumentation-openai) |

[OrcaRouter](https://www.orcarouter.ai/)에는 완전한 OpenAI 호환 API 엔드포인트가 있습니다. OpenAI 클라이언트가 이 엔드포인트를 가리키게 하면 OpenAI 계측이 호출을 추적합니다.

=== "Python"

    1. **설치**

        ```bash
        pip install arize-phoenix-otel openinference-instrumentation-openai openai
        ```

    2. **Phoenix에 연결**

        `register`는 스팬을 `PHOENIX_COLLECTOR_ENDPOINT`(기본값 `http://localhost:6006`)로 보냅니다. Phoenix에 인증이 켜져 있다면 `PHOENIX_API_KEY`를 설정하세요. `auto_instrument=True`는 설치된 모든 OpenInference 계측기를 켜며, 여기서는 OpenAI입니다.

        ```python title="app.py"
        import os

        from phoenix.otel import register

        tracer_provider = register(
            project_name=os.environ.get("PHOENIX_PROJECT_NAME", "orcarouter-app"),
            auto_instrument=True,
        )
        ```

    3. **앱 실행**

        OpenAI 키가 아니라 OrcaRouter API 키(`sk-orca-...`)를 설정하세요.

        ```bash
        export ORCAROUTER_API_KEY="<your-orcarouter-api-key>"
        ```

        `https://api.orcarouter.ai/v1`을 기본 URL로 하여 OpenAI 클라이언트를 만드세요.

        ```python title="app.py"
        import openai

        client = openai.OpenAI(
            base_url="https://api.orcarouter.ai/v1",
            api_key=os.environ["ORCAROUTER_API_KEY"],
        )

        response = client.chat.completions.create(
            model="orcarouter/auto",
            messages=[{"role": "user", "content": "Write a haiku about observability."}],
        )
        print(response.choices[0].message.content)
        ```

        `orcarouter/auto`는 요청마다 업스트림 제공자를 선택합니다. 특정 제공자 모델을 지정하려면 `<provider>/<model>` 형식을 사용하세요(예: `openai/gpt-4.1-mini` 또는 `anthropic/claude-haiku-4-5`). [OrcaRouter 문서](https://docs.orcarouter.ai/introduction)에 사용할 수 있는 모델이 나열되어 있습니다.

        !!! note

            `orcarouter/auto`는 유료 업스트림 모델로 라우팅하므로 잔액이 있는 OrcaRouter 지갑이 필요합니다. 잔액 없이 테스트하려면 `deepseek/deepseek-v4-flash-free` 같은 무료 모델을 사용하세요.

    4. **트레이스 확인**

        Phoenix에서 프로젝트를 여세요. 각 호출은 요청과 응답, 시간 정보, 토큰 사용량과 비용, 오류가 있는 LLM 스팬입니다. 모델 이름은 가상의 `orcarouter/auto` 식별자가 아니라 `deepseek-v4-flash-202505`처럼 요청을 처리한 업스트림 모델입니다.

## 관련 문서

- **[OpenAI](openai.md)**

- **[OpenRouter](openrouter.md)**
