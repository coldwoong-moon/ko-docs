<!-- 원문: https://arize.com/docs/phoenix/integrations/llm-providers/anthropic | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# Anthropic

앱이 Anthropic SDK로 Claude에 수행하는 모든 호출을 추적한 다음, Claude를 평가자의 심사 모델로 사용합니다.

| 언어 | 추적 대상 | 계측 |
| --- | --- | --- |
| Python · TypeScript · Go | LLM 스팬 | [Python](https://github.com/Arize-ai/openinference/tree/main/python/instrumentation/openinference-instrumentation-anthropic), [TypeScript](https://github.com/Arize-ai/openinference/tree/main/js/packages/openinference-instrumentation-anthropic), [Go](https://github.com/Arize-ai/openinference/tree/main/go/openinference-instrumentation-anthropic-sdk-go)용 OpenInference |

=== "Python"

    1. **설치**

        ```bash
        pip install arize-phoenix-otel openinference-instrumentation-anthropic anthropic
        ```

    2. **Phoenix에 연결**

        `register`는 스팬을 `PHOENIX_COLLECTOR_ENDPOINT`(기본값 `http://localhost:6006`)로 보냅니다. Phoenix에 인증이 켜져 있다면 `PHOENIX_API_KEY`를 설정하세요. `auto_instrument=True`는 설치된 모든 OpenInference 계측기를 켜며, 여기서는 Anthropic입니다.

        ```python title="app.py"
        import os

        from phoenix.otel import register

        tracer_provider = register(
            project_name=os.environ.get("PHOENIX_PROJECT_NAME", "anthropic-app"),
            auto_instrument=True,
        )
        ```

    3. **앱 실행**

        !!! warning

            Anthropic SDK는 `anthropic` 1.14.0부터 자체 트레이스도 기록합니다. 계측기를 켜 두면 모든 호출이 Phoenix에 두 번 나타나고 토큰과 비용도 두 번 집계됩니다. 아래 예제처럼 클라이언트를 만들 때 `open_telemetry=False`를 전달하거나 환경에 `ANTHROPIC_OPEN_TELEMETRY=false`를 설정하세요.

        평소처럼 Claude를 호출하세요. 클라이언트는 환경에서 `ANTHROPIC_API_KEY`를 읽습니다.

        ```python title="app.py"
        import anthropic

        client = anthropic.Anthropic(open_telemetry=False)

        message = client.messages.create(
            model="claude-sonnet-4-6",
            max_tokens=1000,
            messages=[{"role": "user", "content": "Why is the ocean salty?"}],
        )
        print(message.content)
        ```

    4. **트레이스 확인**

        Phoenix에서 프로젝트를 여세요. 각 `messages.create` 호출은 메시지, 모델, 토큰 수가 있는 LLM 스팬입니다. 도구 호출 같은 더 많은 예제는 [계측기의 예제](https://github.com/Arize-ai/openinference/tree/main/python/instrumentation/openinference-instrumentation-anthropic/examples)를 참고하세요.

## Anthropic으로 평가하기

Claude를 Phoenix 평가자의 심사 모델로 사용합니다.

=== "Python"

    ```bash
    pip install arize-phoenix-evals anthropic
    ```

    `LLM` 래퍼는 환경에서 `ANTHROPIC_API_KEY`를 읽습니다. 코드에서 키를 전달하려면 `api_key=...`를 추가하세요.

    ```python
    from phoenix.evals import LLM, evaluate_dataframe
    from phoenix.evals.metrics import FaithfulnessEvaluator

    llm = LLM(provider="anthropic", model="claude-sonnet-4-6")
    evaluator = FaithfulnessEvaluator(llm=llm)
    ```

    평가자로 데이터프레임에 점수를 매깁니다.

    ```python
    results_df = evaluate_dataframe(dataframe=df, evaluators=[evaluator])
    ```

## 관련 문서

- **[Claude Agent SDK (Python)](../agent-frameworks/claude-agent-sdk.md)**

- **[Claude Agent SDK (TypeScript)](../agent-frameworks/claude-agent-sdk.md)**

- **[Claude Managed Agents](https://arize.com/docs/phoenix/integrations/platforms/claude-managed-agents)**

- **[Claude Code](https://arize.com/docs/phoenix/integrations/coding-agents/claude-code)**
