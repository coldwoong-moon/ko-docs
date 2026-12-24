<!-- 원문: https://arize.com/docs/phoenix/integrations/llm-providers/openai | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# OpenAI

Decisions API를 포함해 앱이 OpenAI SDK로 수행하는 모든 호출을 추적한 다음, OpenAI 모델을 평가자의 심사 모델로 사용합니다.

| 언어 | 추적 대상 | 계측 |
| --- | --- | --- |
| Python · TypeScript · Go | LLM 스팬, DECISION 스팬 | [Python](https://github.com/Arize-ai/openinference/tree/main/python/instrumentation/openinference-instrumentation-openai), [TypeScript](https://github.com/Arize-ai/openinference/tree/main/js/packages/openinference-instrumentation-openai), [Go](https://github.com/Arize-ai/openinference/tree/main/go/openinference-instrumentation-openai-go)용 OpenInference |

Python 계측은 Azure OpenAI도 추적합니다.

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
            project_name=os.environ.get("PHOENIX_PROJECT_NAME", "openai-app"),
            auto_instrument=True,
        )
        ```

    3. **앱 실행**

        평소처럼 OpenAI를 호출하세요. 클라이언트는 환경에서 `OPENAI_API_KEY`를 읽습니다.

        ```python title="app.py"
        import openai

        client = openai.OpenAI()
        response = client.chat.completions.create(
            model="gpt-4o",
            messages=[{"role": "user", "content": "Write a haiku."}],
        )
        print(response.choices[0].message.content)
        ```

    4. **트레이스 확인**

        Phoenix에서 프로젝트를 여세요. 채팅 완성, 완성, Responses API, 임베딩, 이미지는 LLM 스팬입니다. 결정은 DECISION 스팬입니다. 더 많은 예제는 [계측기의 예제](https://github.com/Arize-ai/openinference/tree/main/python/instrumentation/openinference-instrumentation-openai/examples)를 참고하세요.

    ### Decisions API

    [OpenAI Decisions API](https://developers.openai.com/api/docs/guides/decisions)(`client.decisions.create`)는 결정 모델에 텍스트나 이미지에 대한 타입이 지정된 고정된 질문 집합을 묻습니다. 생성된 텍스트 대신 질문마다 타입이 지정된 확률적 답변을 하나씩 반환하므로, 애플리케이션 안의 라우팅, 분류, 채점에 잘 맞습니다.

    `openai >= 3.26.0`과 `openinference-instrumentation-openai >= 0.1.64`가 필요합니다. 호출은 추가 설정 없이 위의 설정으로 추적됩니다.

    ```python
    import openai

    client = openai.OpenAI()
    decision = client.decisions.create(
        model="gpt-6-luna",
        input="I was charged twice for my order.",
        questions=[
            {
                "type": "predicate",
                "name": "is_refund",
                "instructions": "Is this a refund request?",
            },
            {
                "type": "choice",
                "name": "department",
                "instructions": "Which department should handle this complaint?",
                "choices": [
                    {"value": "billing", "description": "Payments, invoices, and refunds."},
                    {"value": "technical", "description": "Problems using the product."},
                    {"value": "shipping", "description": "Delivery and tracking."},
                ],
            },
            {
                "type": "score",
                "name": "urgency",
                "instructions": "How urgent is this message?",
                "levels": [
                    {"label": "low", "description": "Can wait a week."},
                    {"label": "medium"},
                    {"label": "high", "description": "Needs a reply today."},
                ],
            },
        ],
    )
    for answer in decision.answers:
        print(answer.model_dump_json())
    ```

    각 호출은 Phoenix에 LLM 스팬이 아니라 **[DECISION 스팬](../../tracing/concepts-tracing/otel-openinference/span-kinds.md#decision)**으로 표시되며 다음을 포함합니다.

    - `input.value`: JSON 형식의 요청 본문(`model`, `input`, `questions`)
    - `output.value`: JSON 형식의 응답 본문(`answers`, `model`, `usage`)
    - `decision.system`: `openai`
    - `decision.provider`: 클라이언트의 호스트에서 추론하므로 `openai`, Azure OpenAI의 경우 `azure`
    - `decision.request.model_name`, `decision.response.model_name`, `decision.model_name`
    - 응답의 `usage`에서 가져온 `decision.token_count.input`과 `decision.token_count.output`

    질문과 답변은 `input.value`와 `output.value`에만 있으므로 `TraceConfig(hide_inputs=True)`와 `hide_outputs=True`로 완전히 가릴 수 있습니다. `hide_input_images`는 입력의 인라인 이미지에 적용됩니다.

Phoenix는 스팬의 입력 카드에 결정 모델의 이름을 표시합니다. 모델과 사용량은 `llm.*`이 아니라 `decision.*` 아래에 기록되므로 결정 모델 호출은 Phoenix의 LLM 스팬 토큰 수에 포함되지 않습니다. 토큰과 비용은 결정 모델 가격으로 계산되어 비용 요약에 나타납니다([비용 추적](../../tracing/how-to-tracing/cost-tracking.md#decision-spans) 참고).

## OpenAI로 평가하기

OpenAI 모델을 Phoenix 평가자의 심사 모델로 사용합니다.

=== "Python"

    ```bash
    pip install arize-phoenix-evals openai
    ```

    `LLM` 래퍼는 환경에서 `OPENAI_API_KEY`를 읽습니다. 코드에서 키를 전달하려면 `api_key=...`를 추가하세요.

    ```python
    from phoenix.evals import LLM, evaluate_dataframe
    from phoenix.evals.metrics import FaithfulnessEvaluator

    llm = LLM(provider="openai", model="gpt-4o")
    evaluator = FaithfulnessEvaluator(llm=llm)
    ```

    평가자로 데이터프레임에 점수를 매깁니다.

    ```python
    results_df = evaluate_dataframe(dataframe=df, evaluators=[evaluator])
    ```

    다른 키워드 인수는 모델 매개변수를 설정하고, `sync_client_kwargs`와 `async_client_kwargs`는 OpenAI 클라이언트로 전달됩니다.

    ```python
    llm = LLM(
        provider="openai",
        model="gpt-4o",
        temperature=0.0,
        sync_client_kwargs={"timeout": 60.0},
        async_client_kwargs={"timeout": 120.0},
    )
    ```

### Azure OpenAI

Azure OpenAI 배포를 심사 모델로 사용합니다. 모델 이름은 Azure OpenAI 플레이그라운드에 표시되는 배포 이름입니다.

=== "Python"

    `"azure"` 제공자를 사용합니다.

    ```python
    from phoenix.evals import LLM

    llm = LLM(
        provider="azure",
        model="gpt-4o",  # the deployment name
        api_key=os.environ["AZURE_OPENAI_API_KEY"],
        api_version="2024-02-01",
        base_url=os.environ["AZURE_OPENAI_ENDPOINT"],
    )
    ```

    Azure OpenAI에 대한 자세한 내용은 [OpenAI Python 라이브러리](https://github.com/openai/openai-python#microsoft-azure-openai)를 참고하세요.

![Azure OpenAI 배포 엔드포인트와 API 키 설정](../../../../phoenix/img/assets_images_phoenix-docs-images_c01cbde1-image.jpeg.webp)

*Azure에서 model 매개변수를 찾는 방법*

## 관련 문서

- **[OpenAI Agents (Python)](../agent-frameworks/openai-agents.md)**

- **[OpenAI Agents (TypeScript)](../agent-frameworks/openai-agents.md)**
