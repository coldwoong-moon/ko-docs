<!-- 원문: https://arize.com/docs/phoenix/integrations/llm-providers/typesafe | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# TypeSafe AI

앱이 TypeSafe AI로 보내는 모든 호출을 추적합니다. TypeSafe AI는 구조화된 상태에 대한 타입이 지정된 질문에 자유 형식 텍스트 대신 스키마로 검증된 결과로 답하는 결정 모델 제공자입니다.

| 언어 | 추적 대상 | 계측 |
| --- | --- | --- |
| Python · TypeScript | DECISION 스팬 | [Python](https://github.com/Arize-ai/openinference/tree/main/python/instrumentation/openinference-instrumentation-typesafe)과 [TypeScript](https://github.com/Arize-ai/openinference/tree/main/js/packages/openinference-instrumentation-typesafe)용 OpenInference |

System One 요청은 `state`와 타입이 지정된 `questions`(Noul, Choice, Score)의 맵을 보냅니다. 질문마다 타입이 지정된 `answer`를 하나씩 반환합니다. 따라서 System One은 언어 모델이 아니라 결정 모델이며, Phoenix는 각 호출을 [`DECISION` 스팬](../../tracing/concepts-tracing/otel-openinference/span-kinds.md#decision)으로 기록합니다.

=== "Python"

    1. **설치**

        `typesafe-sdk >= 0.6.0`과 `openinference-instrumentation-typesafe >= 0.1.4`가 필요합니다.

        ```bash
        pip install arize-phoenix-otel openinference-instrumentation-typesafe typesafe-sdk
        ```

    2. **Phoenix에 연결**

        `register`는 스팬을 `PHOENIX_COLLECTOR_ENDPOINT`(기본값 `http://localhost:6006`)로 보냅니다. Phoenix에 인증이 켜져 있다면 `PHOENIX_API_KEY`를 설정하세요. `auto_instrument=True`는 설치된 모든 OpenInference 계측기를 켜며, 여기서는 TypeSafe AI입니다.

        ```python title="app.py"
        import os

        from phoenix.otel import register

        tracer_provider = register(
            project_name=os.environ.get("PHOENIX_PROJECT_NAME", "typesafe-app"),
            auto_instrument=True,
        )
        ```

    3. **앱 실행**

        `TYPESAFE_API_KEY`를 TypeSafe 콘솔에서 받은 키로 설정하세요. SDK가 환경에서 이 키를 읽습니다. 그런 다음 평소처럼 `system_one`을 호출하세요.

        ```python title="app.py"
        from typesafe_sdk import Choice, Noul, Score, TypeSafeClient

        client = TypeSafeClient()
        response = client.system_one(
            state={"document": "I was charged twice. Please fix this ASAP."},
            questions={
                "billing": Noul(instructions="Is this ticket about billing?"),
                "tone": Choice(
                    instructions="What is the customer's tone?",
                    criteria={"calm": None, "frustrated": None, "angry": None},
                ),
                "urgency": Score(
                    instructions="How urgent is this ticket?",
                    criteria=["can wait", "this week", "today"],
                ),
            },
        )
        print(response.nouls["billing"].noul)
        print(response.choices["tone"].choice)
        print(response.scores["urgency"].score)
        ```

        `AsyncTypeSafeClient`도 같은 방식으로 계측됩니다. 질문은 위와 같이 SDK 객체로 전달하거나 원시 딕셔너리로 전달할 수 있습니다.

    4. **트레이스 확인**

        Phoenix에서 프로젝트를 여세요. 각 `system_one` 호출은 다음을 포함하는 DECISION 스팬입니다.

        - `input.value`: JSON 형식의 요청 본문(`state`, `model`, `questions`)
        - `llm.invocation_parameters`: 호출 구성, 즉 `model`과 모든 `extra_body` 필드
        - `output.value`: JSON 형식의 응답 본문(`model`, `answers`, `usage`)
        - `decision.system`과 `decision.provider`: 둘 다 `typesafe`
        - `decision.request.model_name`(예: `jev-latest`), `decision.response.model_name`(확정된 모델, 예: `jev-1.13.0`), `decision.model_name`(보고된 경우 응답 모델, 그렇지 않으면 요청한 모델)
        - 응답의 `usage`에서 가져온 `decision.token_count.input`과 `decision.token_count.output`

        System One 호출은 채팅 교환이 아닙니다. `state`와 `answers`는 `llm.input_messages`나 `llm.output_messages`가 아니라 `input.value`와 `output.value`로만 기록됩니다.

        이전 릴리스는 모델과 사용량을 `llm.*` 아래에 기록했으며, 0.1.3 이전 릴리스는 호출을 LLM 스팬으로 기록했습니다.

    ### 입력과 출력 숨기기

    `state`와 `questions`는 `input.value`에만 기록됩니다. 따라서 `TraceConfig(hide_inputs=True)`는 요청 전체를 스팬에서 제외하고, `hide_outputs=True`는 답변에 대해 같은 일을 합니다. `llm.invocation_parameters`에는 요청 내용이 없고 모델과 모든 `extra_body` 필드만 있습니다. 이 필드가 민감하다면 `hide_llm_invocation_parameters`로 마스킹하세요.

    ```python
    import os

    from openinference.instrumentation import TraceConfig
    from openinference.instrumentation.typesafe import TypeSafeAIInstrumentor
    from phoenix.otel import register

    tracer_provider = register(
        project_name=os.environ.get("PHOENIX_PROJECT_NAME", "typesafe-app"),
    )

    TypeSafeAIInstrumentor().instrument(
        tracer_provider=tracer_provider,
        config=TraceConfig(hide_inputs=True, hide_outputs=True),
    )
    ```

    코드 블록에 대한 추적을 중지하려면 `suppress_tracing()`을 사용하세요. 컨텍스트 어트리뷰트 `using_session`, `using_user`, `using_attributes`는 블록이 만드는 스팬에 세션, 사용자, 메타데이터, 태그 정보를 추가합니다.

Phoenix는 스팬의 입력 카드에 결정 모델의 이름을 표시합니다. 모델과 사용량은 OpenInference [결정 스팬 규칙](https://openinf.dev/spec/spans/decision.html)을 따르며 `llm.*`이 아니라 `decision.*` 아래에 있으므로, 결정 모델 호출은 Phoenix의 LLM 스팬 토큰 수에 포함되지 않습니다. 비용 요약에는 [결정 모델 가격](../../tracing/how-to-tracing/cost-tracking.md#decision-spans)으로 계산한 토큰과 비용이 표시됩니다.

TypeSafe AI 모델을 평가자의 심사자로 사용하려면 [결정 모델로 구성하세요](../../evaluation/how-to-evals/configuring-the-decision-model.md).

## 관련 문서

- **[OpenAI](openai.md)**
