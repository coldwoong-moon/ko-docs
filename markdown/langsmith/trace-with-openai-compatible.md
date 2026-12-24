<!-- 원문: https://docs.langchain.com/langsmith/trace-with-openai-compatible | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# OpenAI 호환 제공자 추적하기

OpenAI 호환 제공자의 LLM 호출을 LangSmith로 추적합니다.

많은 LLM 제공자가 OpenAI API와 같은 형식의 요청을 받습니다. 이러한 제공자의 호출을 LangSmith로 추적하려면 제공자의 기본 URL을 가리키는 OpenAI 클라이언트를 만든 다음 [`wrap_openai`](https://reference.langchain.com/python/langsmith/wrappers/_openai/wrap_openai) / [`wrapOpenAI`](https://reference.langchain.com/javascript/modules/langsmith.html)로 감싸세요.

직접 API를 호출할 때는 `wrap_openai` / `wrapOpenAI`를 사용합니다. 호출 주위의 에이전트 로직을 추적하거나 호출마다 메타데이터를 설정해야 한다면 [`@traceable`](https://reference.langchain.com/python/langsmith/run_helpers/traceable)을 사용하세요.

| | `wrap_openai` / `wrapOpenAI` | `@traceable` / `traceable` |
|---|---|---|
| 토큰 추적 | 자동 | `run_type="llm"` 필요 |
| 실행 유형 | LLM(자동 설정) | 기본값은 chain |
| 추적 대상 | API 호출 | API 호출을 감싸는 함수 |
| 메타데이터 | 클라이언트 수준만(Python), 클라이언트 수준 또는 호출별(TypeScript) | [`langsmith_extra`](https://reference.langchain.com/python/langsmith/run_helpers/SupportsLangsmithExtra)를 통한 호출별 설정 |

!!! note

    OpenAI를 직접 추적하려면 [OpenAI로 추적하기](trace-openai.md)를 참고하세요.

!!! note

    트레이스를 보내기 전에 [에이전트를 만드세요](create-an-agent.md). 이 작업은 한 번만 하면 됩니다. [에이전트 주소 지정](log-traces-to-agent.md)을 사용해 식별자와 환경을 선택하세요. 통합에 `project_name`이 필요하면 선택한 환경의 [`tracer_session_name`](create-an-agent.md#use-an-environment-project)을 사용하세요.

## 설정

=== "Python"

    ```bash
    pip install langsmith openai
    ```

```bash
export LANGSMITH_API_KEY=<your-api-key>
export LANGSMITH_AGENT_ID="<your-agent-id>"
export LANGSMITH_AGENT_ENVIRONMENT="local"
export LANGSMITH_TRACING=true
```

## API 호출 추적하기

=== "Python"

    ```python
    import os

    import openai
    from langsmith import wrappers

    client = wrappers.wrap_openai(
        openai.OpenAI(
            base_url="https://<provider-base-url>/v1",
            api_key=os.environ["PROVIDER_API_KEY"],
        )
    )

    completion = client.chat.completions.create(
        model="<provider-model-name>",
        messages=[{"role": "user", "content": "Hello!"}],
    )
    print(completion.choices[0].message.content)
    ```

## 메타데이터 추가하기

=== "Python"

    클라이언트를 감쌀 때 `tracing_extra`를 전달합니다. 메타데이터는 그 클라이언트로 수행한 모든 호출에 적용됩니다.

    ```python
    import os

    import openai

    from langsmith import wrappers

    client = wrappers.wrap_openai(
        openai.OpenAI(
            base_url="https://<provider-base-url>/v1",
            api_key=os.environ["PROVIDER_API_KEY"],
        ),
        tracing_extra={"metadata": {"environment": "production"}},
    )
    ```

## 관련 안내

일부 제공자에는 `@traceable`이나 네이티브 콜백을 사용하는 전용 설정 안내가 있습니다. 이 방식은 클라이언트를 직접 감싸는 대신 함수 수준에서 추적하거나, 제공자 자체의 SDK 및 라우팅 계층과 통합합니다.

- [DeepSeek](trace-deepseek.md): OpenAI 호환 API입니다. 안내에서는 사용자 지정 제공자 메타데이터와 함께 `@traceable`을 사용합니다
- [LiteLLM](trace-litellm.md): OpenAI 호환 엔드포인트를 노출하는 프록시입니다. 안내에서는 `@traceable`과 LiteLLM의 내장 LangSmith 콜백을 다룹니다
