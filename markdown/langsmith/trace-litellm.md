<!-- 원문: https://docs.langchain.com/langsmith/trace-litellm | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# LiteLLM으로 추적하기

[LiteLLM](https://www.litellm.ai/)은 일관된 OpenAI 호환 API로 LLM 제공자를 호출하는 통합 인터페이스를 제공합니다. 에이전트에 직접 포함하는 [Python SDK](https://docs.litellm.ai/docs/#litellm-python-sdk)로 사용하거나, 클라이언트 코드를 위해 OpenAI 호환 엔드포인트를 노출하는 [프록시 서버](https://docs.litellm.ai/docs/simple_proxy)로 사용할 수 있습니다.

이 안내에서는 다음을 사용해 LiteLLM 호출을 LangSmith로 추적하는 방법을 보여 줍니다.

- 에이전트 수준 추적을 위한 [LangSmith SDK](#use-langsmith_tracing-and-traceable)(`@traceable`).
- 모델 수준 로깅을 위한 [LiteLLM의 내장 langsmith 콜백](#log-litellm-call-with-the-langsmith-callback).
- 게이트웨이 수준 추적을 위한 [LiteLLM Proxy](#use-the-litellm-proxy).

!!! note

    트레이스를 보내기 전에 [에이전트를 만드세요](create-an-agent.md). 이 작업은 한 번만 하면 됩니다. [에이전트 주소 지정](log-traces-to-agent.md)을 사용해 식별자와 환경을 선택하세요. 통합에 `project_name`이 필요하면 선택한 환경의 [`tracer_session_name`](create-an-agent.md#use-an-environment-project)을 사용하세요.

## 설치

LiteLLM Python SDK나 LiteLLM Proxy를 사용할 때 다음을 설치합니다.

=== "Python SDK"

    ```bash
    pip install litellm langsmith openai
    ```

=== "Proxy usage"

    ```bash
    npm install openai langsmith
    ```

이 안내의 예제는 OpenAI 모델을 사용하지만 사용 사례에 필요한 제공자를 설치할 수 있습니다.

## LiteLLM Python SDK 사용하기

LiteLLM은 서로 다른 계층에서 동작하는 두 가지 방식으로 LangSmith에 트레이스를 보낼 수 있습니다.

- `LANGSMITH_TRACING=true`를 사용하는 [LangSmith SDK 추적](#use-langsmith_tracing-and-traceable)은 LangSmith SDK를 통한 에이전트 수준 추적을 활성화합니다. 더 넓은 비즈니스 로직, 다단계 파이프라인, `@traceable`로 만든 스팬을 추적하려는 경우에 유용합니다.
- LiteLLM의 내장 [`langsmith` 콜백](#log-litellm-call-with-the-langsmith-callback)은 LiteLLM에서 직접 모델 호출을 기록합니다. LiteLLM 요청만 추적하거나 비동기 에이전트를 실행하려는 경우에 권장합니다.

!!! note

    같은 LiteLLM 호출에 LiteLLM의 `langsmith` 콜백과 LangSmith 추적을 함께 활성화하지 마세요. 트레이스가 중복될 수 있습니다. 또한 `@traceable` 설정의 에이전트 변수가 있는 셸에는 콜백의 `LANGSMITH_PROJECT`를 두지 마세요. 둘 다 설정되어 있으면 SDK가 `@traceable` 호출을 추적하지 않습니다. [충돌하는 대상 설정 제거하기](log-traces-to-agent.md#remove-conflicting-destination-settings)를 참고하세요.

### `LANGSMITH_TRACING`과 `traceable` 사용하기

`LANGSMITH_TRACING=true`를 `@traceable`과 함께 사용하면 LangSmith에서 예측 가능한 트레이스를 얻을 수 있습니다. 이 방식에서는 **Input** 열과 **Output** 열에 함수 인수와 반환값이 반영되므로 전체 메시지 구조(`role`과 `content` 포함)를 보존할 수 있습니다. 또한 asyncio 이벤트 루프나 추가 콜백 설정 없이 간단한 동기 스크립트에서도 안정적으로 동작합니다.

1. [에이전트로 트레이스를 보내려면](log-traces-to-agent.md) `langsmith>=0.14.9`가 필요합니다. LiteLLM Python SDK 사용에 대한 LangSmith 추적을 활성화하려면 다음 환경 변수를 설정합니다.

    ```bash
    export LANGSMITH_API_KEY="your_api_key"
    export LANGSMITH_AGENT_ID="<your-agent-id>"
    export LANGSMITH_AGENT_ENVIRONMENT="local"
    export LANGSMITH_TRACING="true"
    ```

    [LangSmith UI](https://smith.langchain.com)에서 LangSmith [API 키](create-account-api-key.md)를 만듭니다.

    사용하는 제공자에 따라 API 키도 설정해야 합니다.

    ```bash
    export OPENAI_API_KEY="your_openai_key"
    ```

1. 스크립트 파일에 다음 코드를 추가합니다.

    ```python
    from langsmith import traceable
    from litellm import completion

    @traceable(name="LiteLLM Chat Completion")
    def run(messages):
        response = completion(
            model="gpt-6.1-sol",
            messages=messages,
        )
        # Return the assistant message so the LangSmith UI shows role + content
        return response["choices"][0]["message"]

    messages = [
        {"role": "user", "content": "Explain observability in LLM systems."}
    ]

    result = run(messages)
    print(result["content"])
    ```

    `@traceable`은 함수를 LangSmith 실행으로 계측합니다. `LANGSMITH_TRACING=true`가 설정되어 있으면 LangSmith가 자동으로 다음을 수행합니다.

    - 함수가 호출되면 실행을 만듭니다.
    - 함수 인수를 실행 입력으로 기록합니다.
    - 함수 본문을 실행합니다(LiteLLM 호출 포함).
    - 함수의 반환값을 실행 출력으로 기록합니다.
    - 시간, 오류, 중첩된 스팬(있는 경우)을 수집합니다.

    이 예제에서 `messages` 인수는 트레이스 입력이 되고, 반환된 어시스턴트 메시지 객체는 트레이스 출력이 됩니다. LiteLLM 호출 자체는 정상적으로 실행됩니다. `@traceable`은 동작을 수정하지 않고 관측성으로 감쌉니다. 이 방식은 모델 호출뿐 아니라 에이전트 로직도 추적합니다.

    !!! tip

        `@traceable`을 사용하는 더 일반적인 예제는 [사용자 지정 계측](annotate-code.md#use-traceable-traceable) 페이지를 참고하세요.

### `langsmith` 콜백으로 LiteLLM 호출 기록하기

이 콜백은 레거시 대상 설정을 사용합니다. 에이전트 환경의 [`tracer_session_name`](create-an-agent.md#use-an-environment-project)으로 설정하세요. 에이전트 주소 지정에는 위의 SDK 추적 방식을 사용하세요.

LiteLLM은 내장 [콜백 시스템](https://docs.litellm.ai/docs/observability/callbacks)을 사용해 LangSmith로 직접 트레이스를 보낼 수 있습니다. 비동기 Python 서비스 안에서 LiteLLM을 실행하면서 LiteLLM 자체가 모델 수준 로그를 내보내기를 원할 때 유용합니다.

LiteLLM 콜백은 비동기 환경에서 실행됩니다. `litellm.acompletion()`으로 비동기 호출을 할 때 `langsmith` 콜백을 활성화해 성공한 모델 호출을 기록할 수 있습니다.

!!! tip

    이 방식은 비동기 에이전트에 가장 적합합니다. 간단한 동기 스크립트에는 [이전 절](#use-langsmith_tracing-and-traceable)에 나온 `@traceable` 방법을 사용하세요.

1. 다음 환경 변수를 설정합니다.

    ```bash
    export LANGSMITH_API_KEY="your_api_key"
    export LANGSMITH_PROJECT="<environment-tracer-session-name>"
    ```

    [LangSmith UI](https://smith.langchain.com)에서 LangSmith [API 키](create-account-api-key.md)를 만듭니다.

    사용하는 제공자에 따라 API 키도 설정해야 합니다.

    ```bash
    export OPENAI_API_KEY="your_openai_key"
    ```

1. 최소 스크립트에서 실행하려면 다음과 같이 합니다.

    - `acompletion()`(비동기 API)을 사용합니다.
    - 이벤트 루프를 만들기 위해 `asyncio.run(...)`으로 실행합니다.
    - 즉시 플러시하도록 `langsmith_batch_size = 1`을 설정합니다.

    ```python
    import asyncio
    import litellm
    from litellm import acompletion

    # Enable LiteLLM → LangSmith callback
    litellm.success_callback = ["langsmith"]

    # For short-lived scripts, send immediately instead of waiting for batch flush
    litellm.langsmith_batch_size = 1

    async def main():
        response = await acompletion(
            model="gpt-6.1-sol",
            messages=[
                {"role": "user", "content": "Explain observability in LLM systems."}
            ],
        )

        # Print the assistant message content for local verification
        print(response["choices"][0]["message"]["content"])

        # Allow time for background logger to flush before process exit
        await asyncio.sleep(1)

    if __name__ == "__main__":
        asyncio.run(main())
    ```

    콜백은 제공자 메타데이터와 토큰 사용량을 포함한 LiteLLM의 모델 요청 및 응답 데이터를 LangSmith로 직접 보냅니다. LiteLLM이 페이로드를 제어하므로 **Input** 열과 **Output** 열에는 `@traceable` 예제에 비해 추가 메타데이터가 포함될 수 있습니다.

## LiteLLM Proxy 사용하기

LiteLLM 프록시는 독립형 서버로 실행되며 OpenAI 호환 API를 노출합니다.

1. 프록시가 요청을 LangSmith에 직접 기록하게 하려면 `config.yaml`에서 콜백을 설정합니다.

    ```yaml
    model_list:
      - model_name: gpt-5.5
        litellm_params:
          model: openai/gpt-5.5

    litellm_settings:
      callbacks: ["langsmith"]
    ```

1. 프록시 환경에 환경 변수를 설정합니다. `LANGSMITH_PROJECT`를 에이전트 환경의 [`tracer_session_name`](create-an-agent.md#use-an-environment-project)으로 설정하세요.

    ```bash
    export LANGSMITH_API_KEY="your_api_key"
    export LANGSMITH_PROJECT="<environment-tracer-session-name>"
    export OPENAI_API_KEY="your_openai_key"
    ```

    !!! note

        LiteLLM 프록시는 별도의 서비스로 실행됩니다. 프록시 수준에서 LangSmith 추적을 활성화한다면 프록시의 런타임 환경에 `LANGSMITH_API_KEY`와 관련 환경 변수를 설정해야 합니다. 이 설정은 여러분의 프로세스와 공유되지 않습니다.

1. 프록시를 시작합니다.

    ```bash
    litellm --config config.yaml
    ```

    기본적으로 프록시는 `http://localhost:4000/v1`에서 실행됩니다. 에이전트는 OpenAI 호환 클라이언트(Python, JavaScript, curl 등)를 사용해 프록시를 호출합니다.

    `callbacks: ["langsmith"]`를 활성화하면 프록시가 모델 요청 및 응답 데이터를 LangSmith로 직접 보냅니다. 클라이언트 코드에는 추적 설정이 필요하지 않습니다.

1. 다른 터미널 창에서 프록시를 호출합니다.

    === "Python"

        ```python
        from openai import OpenAI

        client = OpenAI(
            base_url="http://localhost:4000/v1",
            api_key="anything"  # proxy may require a key but doesn't validate it by default
        )

        response = client.chat.completions.create(
            model="gpt-6.1-sol",
            messages=[
                {"role": "user", "content": "What is LiteLLM?"}
            ],
        )

        print(response.choices[0].message.content)
        ```

    클라이언트는 일반적인 채팅 완성 요청을 보내고, 프록시가 제공자 라우팅과 응답 형식 지정을 처리합니다.

## 다음 단계

- [LangSmith에서 트레이스 보기](filter-traces.md)
- [사용자 지정 메타데이터 추가하기](ls-metadata-parameters.md)
- [트레이스 필터링 및 샘플링하기](sample-traces.md)
