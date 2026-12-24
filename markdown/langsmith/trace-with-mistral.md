<!-- 원문: https://docs.langchain.com/langsmith/trace-with-mistral | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# Mistral로 추적하기

[Mistral](https://mistral.ai/)은 간단한 API를 통해 오픈 웨이트 언어 모델에 대한 호스팅 접근을 제공합니다.

이 안내에서는 디버깅과 관측성을 위해 프롬프트, 응답, 메타데이터를 기록할 수 있도록 Mistral API 호출을 LangSmith로 추적하는 방법을 보여 줍니다. 트레이스는 [LangSmith SDK](https://reference.langchain.com/python/langsmith/)와 표준 스팬 계측을 사용해 LangSmith로 직접 전송됩니다.

!!! note

    트레이스를 보내기 전에 [에이전트를 만드세요](create-an-agent.md). 이 작업은 한 번만 하면 됩니다. [에이전트 주소 지정](log-traces-to-agent.md)을 사용해 식별자와 환경을 선택하세요. 통합에 `project_name`이 필요하면 선택한 환경의 [`tracer_session_name`](create-an-agent.md#use-an-environment-project)을 사용하세요.

## 설치

Mistral의 공식 라이브러리와 LangSmith를 설치합니다.

=== "Python"

    ```bash
    pip install mistralai langsmith
    ```

[`mistralai`](https://docs.mistral.ai/getting-started/clients)는 Mistral의 API와 상호작용하는 Mistral 클라이언트를 제공합니다.

## 설정

에이전트로 트레이스를 보내려면 Python에서는 `langsmith>=0.14.9`, TypeScript에서는 `langsmith@>=0.11.0`이 필요합니다.

[API 키](create-account-api-key.md), 에이전트 식별자, 환경을 설정합니다.

```bash
export MISTRAL_API_KEY="<your_mistral_api_key>"
export LANGSMITH_TRACING="true"
export LANGSMITH_API_KEY="<your_langsmith_api_key>"
export LANGSMITH_AGENT_ID="<your-agent-id>"
export LANGSMITH_AGENT_ENVIRONMENT="local"
```

- [Mistral AI 계정](https://v2.auth.mistral.ai/login)에서 발급받은 Mistral API 키가 있는지 확인합니다(`MISTRAL_API_KEY`로 설정).
- `LANGSMITH_TRACING=true`를 설정하고 LangSmith API 키(`LANGSMITH_API_KEY`)를 제공하면 트레이스 자동 기록이 활성화됩니다.
- `LANGSMITH_AGENT_ID`와 `LANGSMITH_AGENT_ENVIRONMENT`를 등록된 에이전트와 환경으로 설정합니다.
- 트레이스가 기록되려면 `LANGSMITH_TRACING` 플래그가 true여야 합니다.

## 추적 설정하기

1. LangSmith로 Mistral API 호출을 계측합니다. 스크립트에서 Mistral 클라이언트를 만들고 추적되는 함수로 호출을 감쌉니다.

    === "Python"

        ```python
        import os
        from mistralai import Mistral
        from langsmith import traceable

        # Initialize Mistral API client with your API key
        client = Mistral(api_key=os.environ["MISTRAL_API_KEY"])

        @traceable(
            run_type="llm",
            metadata={"ls_provider": "mistral", "ls_model_name": "mistral-medium-latest"},
        )
        def query_mistral(prompt: str):
            response = client.chat.complete(
                model="mistral-medium-latest",
                messages=[{"role": "user", "content": prompt}],
            )
            return response.choices[0].message

        # Example usage
        result = query_mistral("Hello, how are you?")
        print("Mistral response:", result.content)
        ```

    이 예제에서는 [Mistral SDK](https://docs.mistral.ai/getting-started/clients)를 사용해 (사용자 프롬프트가 있는) 채팅 완성 요청을 보내고 모델의 답변을 가져옵니다.

    ([LangSmith Python SDK](https://reference.langchain.com/python/langsmith/observability/sdk/)의) [`@traceable`](https://reference.langchain.com/python/langsmith/run_helpers/traceable) 데코레이터는 `query_mistral` 함수를 감싸 각 호출이 `"llm"` 타입의 트레이스 실행으로 기록되게 합니다. `metadata={"ls_provider": "mistral", "ls_model_name": "mistral-medium-latest"}`는 트레이스에 제공자(Mistral)와 모델 이름을 태그로 붙입니다.

    [LangSmith JavaScript SDK](https://reference.langchain.com/javascript/langsmith)도 참고할 수 있습니다.

1. 스크립트를 실행해 트레이스를 생성합니다. 예를 들면 다음과 같습니다.

    === "Python"

        ```bash
        python mistral_trace.py
        ```

    `query_mistral("Hello, how are you?")` 호출은 Mistral API에 요청을 보내고, `@traceable`/`traceable` 래퍼 덕분에 LangSmith가 이 호출의 입력과 출력을 새 트레이스로 기록합니다. 모델의 응답이 콘솔에 출력되고 해당 실행이 [LangSmith](https://smith.langchain.com)에 나타납니다.

## LangSmith에서 트레이스 보기

예제를 실행한 뒤 [LangSmith UI](https://smith.langchain.com)에서 기록된 트레이스를 살펴볼 수 있습니다.

1. LangSmith UI를 열고 계정에 로그인합니다.
1. 설정 과정에서 지정한 에이전트와 환경을 선택합니다.
1. Mistral API 호출에 해당하는 트레이스를 찾습니다. 함수 이름(`query_mistral`)이나 지정한 경우 사용자 지정 이름으로 식별됩니다.
1. 트레이스를 클릭해 엽니다. 보낸 프롬프트 메시지와 Mistral의 응답을 포함한 모델 입력과 출력, 시간 정보(지연 시간), 호출이 실패한 경우의 오류 세부 정보를 살펴볼 수 있습니다.

LangSmith의 추적을 사용하면 Mistral 호출을 완전히 파악할 수 있습니다. Mistral 모델의 동작을 디버깅하고, 성능(예: 응답 시간과 토큰 사용량)을 모니터링하고, 메타데이터 태그를 사용해 매개변수가 다른 실행을 비교할 수 있습니다.

## 비용 추적하기

Mistral 모델은 오픈 웨이트이지만, 호스팅된 Mistral API를 사용하면 플랜에 따라 사용량 기반 비용이 발생할 수 있습니다.

LangSmith는 토큰 사용량을 추정하고 모델별 가격을 적용해 추적된 LLM 호출에 비용을 자동으로 연결할 수 있습니다. Mistral API 호출을 추적할 때 LangSmith는 기록된 프롬프트 메시지와 응답 메시지를 사용해 토큰 수를 계산하고 각 실행에 비용 정보를 첨부합니다.

LLM 호출의 자동 비용 추적을 활성화하려면 [토큰 수를 기반으로 비용 자동 추적하기](cost-tracking.md#llm-calls-automatically-track-costs-based-on-token-counts)를 참고하세요.

활성화하면 비용이 추적된 각 Mistral 실행과 함께 LangSmith UI에 직접 나타나므로, 시간에 따라 사용량을 모니터링하고 실험을 비교할 수 있습니다.
