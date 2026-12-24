<!-- 원문: https://arize.com/docs/phoenix/integrations/platforms/portkey | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# Portkey

앱이 OpenAI SDK나 Portkey SDK로 Portkey AI Gateway를 통해 보내는 LLM 호출을 추적합니다.

| 언어 | 추적 대상 | 계측 |
| --- | --- | --- |
| Python | LLM 스팬 | [Portkey](https://github.com/Arize-ai/openinference/tree/main/python/instrumentation/openinference-instrumentation-portkey)와 [OpenAI](https://github.com/Arize-ai/openinference/tree/main/python/instrumentation/openinference-instrumentation-openai)용 OpenInference |

=== "Python"

    1. **설치**

        [Portkey](https://portkey.ai/)는 AI 게이트웨이이자 관측 가능성 플랫폼입니다. 가드레일, 캐싱, 로드 밸런싱, 폴백과 함께 200개가 넘는 LLM으로 요청을 라우팅합니다. 앱은 OpenAI SDK나 [Portkey SDK](https://portkey.ai/docs/api-reference/sdk/python)로 게이트웨이를 호출할 수 있습니다. 전자는 OpenAI 계측기가, 후자는 Portkey 계측기가 추적합니다.

        ```bash
        pip install arize-phoenix-otel openinference-instrumentation-portkey openinference-instrumentation-openai portkey-ai openai
        ```

    2. **Phoenix에 연결**

        `register`는 스팬을 `PHOENIX_COLLECTOR_ENDPOINT`(기본값 `http://localhost:6006`)로 보냅니다. Phoenix에 인증이 켜져 있다면 `PHOENIX_API_KEY`를 설정하세요. `auto_instrument=True`는 설치된 모든 OpenInference 계측기를 켜며, 여기서는 Portkey와 OpenAI입니다.

        ```python title="app.py"
        import os

        from phoenix.otel import register

        tracer_provider = register(
            project_name=os.environ.get("PHOENIX_PROJECT_NAME", "portkey-app"),
            auto_instrument=True,
        )
        ```

    3. **앱 실행**

        OpenAI 키와 Portkey 키를 설정하세요.

        ```bash
        export OPENAI_API_KEY=<your-openai-api-key>
        export PORTKEY_API_KEY=<your-portkey-api-key>
        ```

        OpenAI 클라이언트가 `PORTKEY_GATEWAY_URL`을 가리키게 하세요. `createHeaders`는 제공자를 선택하고 Portkey 키를 담는 Portkey 헤더를 추가합니다.

        ```python title="app.py"
        from openai import OpenAI
        from portkey_ai import PORTKEY_GATEWAY_URL, createHeaders

        client = OpenAI(
            api_key=os.environ["OPENAI_API_KEY"],
            base_url=PORTKEY_GATEWAY_URL,
            default_headers=createHeaders(
                provider="openai",
                api_key=os.environ["PORTKEY_API_KEY"],
            ),
        )

        response = client.chat.completions.create(
            model="gpt-4o-mini",
            messages=[{"role": "user", "content": "What is artificial intelligence?"}],
        )

        print(response.choices[0].message.content)
        ```

    4. **트레이스 확인**

        Phoenix에서 프로젝트를 여세요. 게이트웨이를 통한 각 요청은 메시지, 모델, 토큰 수, 지연 시간이 있는 LLM 스팬입니다. Portkey SDK 호출은 이름이 `Completions`인 LLM 스팬이며, 게이트웨이가 반환하는 캐시 읽기 및 캐시 쓰기 토큰 수도 담습니다.

    ### Portkey SDK 사용하기

    `Portkey` 클라이언트는 환경에서 `PORTKEY_API_KEY`를 읽습니다. 셀프 호스팅 게이트웨이에는 이 키가 필요하지 않습니다. 가상 키는 제공자와 Portkey에 저장한 자격 증명을 선택합니다. `PORTKEY_VIRTUAL_KEY`를 OpenAI용 가상 키로 설정하거나 다른 제공자의 가상 키를 사용하세요. **Phoenix에 연결**의 `register` 호출 다음에 이 코드를 실행하세요.

    ```python title="portkey_sdk.py"
    from portkey_ai import Portkey

    # Reads PORTKEY_API_KEY from the environment.
    portkey = Portkey(virtual_key=os.environ["PORTKEY_VIRTUAL_KEY"])

    response = portkey.chat.completions.create(
        model="gpt-4o-mini",
        messages=[{"role": "user", "content": "Explain machine learning"}],
    )

    # The SDK types the result as a completion or a stream; print shows either.
    print(response)
    ```

## 관련 문서

- **[OpenAI](../llm-providers/openai.md)**

- **[LiteLLM](../llm-providers/litellm.md)**

- **[TrueFoundry AI Gateway](truefoundry.md)**

- **[Gravitee](../llm-providers/gravitee.md)**
