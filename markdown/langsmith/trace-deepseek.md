<!-- 원문: https://docs.langchain.com/langsmith/trace-deepseek | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# DeepSeek으로 추적하기

[DeepSeek](https://deepseek.com/)은 `deepseek-chat`(일반 대화용)과 `deepseek-reasoner`(고급 추론 작업용)를 포함한 고성능 OpenAI 호환 언어 모델을 제공합니다. LangSmith를 사용하면 입력, 출력, 메타데이터의 구조화된 트레이스를 수집해 에이전트를 디버깅하고, 모니터링하고, 평가할 수 있습니다.

이 안내에서는 LangSmith의 [`@traceable`](https://reference.langchain.com/python/langsmith/run_helpers/traceable)(Python)과 [`traceable(...)`](https://reference.langchain.com/javascript/langsmith)(TypeScript) 유틸리티로 LLM 호출을 자동으로 기록하도록 Python과 TypeScript에서 DeepSeek을 LangSmith와 통합하는 방법을 보여 줍니다.

!!! note

    트레이스를 보내기 전에 [에이전트를 만드세요](create-an-agent.md). 이 작업은 한 번만 하면 됩니다. [에이전트 주소 지정](log-traces-to-agent.md)을 사용해 식별자와 환경을 선택하세요. 통합에 `project_name`이 필요하면 선택한 환경의 [`tracer_session_name`](create-an-agent.md#use-an-environment-project)을 사용하세요.

## 설치

[OpenAI](https://platform.openai.com/docs/libraries)와 LangSmith를 설치합니다.

=== "pip"

    ```bash
    pip install openai langsmith
    ```

=== "uv"

    ```bash
    uv add openai langsmith
    ```

DeepSeek은 [OpenAI 호환 API](https://api-docs.deepseek.com/)를 제공하므로 OpenAI SDK를 사용해 DeepSeek 모델과 상호작용할 수 있습니다. 유일한 차이는 클라이언트가 OpenAI의 엔드포인트 대신 DeepSeek의 기본 URL(`https://api.deepseek.com/v1`)을 가리키도록 설정한다는 점입니다.

## 설정

에이전트로 트레이스를 보내려면 Python에서는 `langsmith>=0.14.9`, TypeScript에서는 `langsmith@>=0.11.0`이 필요합니다.

[API 키](create-account-api-key.md), 에이전트 식별자, 환경을 설정합니다.

```bash
export LANGSMITH_API_KEY="your-langsmith-api-key"
export LANGSMITH_TRACING="true"
export LANGSMITH_AGENT_ID="<your-agent-id>"
export LANGSMITH_AGENT_ENVIRONMENT="local"
export DEEPSEEK_API_KEY="your-deepseek-api-key"
```

- [DeepSeek 계정](https://platform.deepseek.com/)에서 발급받은 DeepSeek API 키가 있는지 확인합니다.
- `LANGSMITH_TRACING=true`를 설정하고 LangSmith API 키(`LANGSMITH_API_KEY`)를 제공하면 트레이스 자동 기록이 활성화됩니다.
- `LANGSMITH_AGENT_ID`와 `LANGSMITH_AGENT_ENVIRONMENT`를 등록된 에이전트와 환경으로 설정합니다.
- 트레이스가 기록되려면 `LANGSMITH_TRACING` 플래그가 true여야 합니다.

## 추적 설정하기

1. LangSmith로 DeepSeek API 호출을 계측합니다. 스크립트에서 DeepSeek의 API 엔드포인트를 사용하도록 설정한 OpenAI 클라이언트를 만들고 추적되는 함수로 호출을 감쌉니다.

    === "Python"

        ```python
        import os
        from openai import OpenAI
        from langsmith import traceable

        # Create a client pointing to DeepSeek
        client = OpenAI(
            api_key=os.environ["DEEPSEEK_API_KEY"],
            base_url="https://api.deepseek.com/v1"
        )

        @traceable(
            run_type="llm",
            name="DeepSeek Chat Completion",
            metadata={"ls_provider": "deepseek", "ls_model_name": "deepseek-chat"},
        )
        def call_deepseek(messages: list[dict]):
            response = client.chat.completions.create(
                model="deepseek-chat",
                messages=messages
            )
            return response.choices[0].message

        if __name__ == "__main__":
            messages = [
                {"role": "system", "content": "You are a helpful assistant that translates English to French."},
                {"role": "user", "content": "I love programming."}
            ]
            result = call_deepseek(messages=messages)
            print("Model reply:", result.content)
        ```

    이 예제에서는 OpenAI SDK를 사용해 [DeepSeek의 API](https://api-docs.deepseek.com/)와 상호작용합니다. OpenAI 호환 구문을 유지하면서 요청을 DeepSeek의 엔드포인트로 라우팅하도록 OpenAI 클라이언트를 `base_url="https://api.deepseek.com/v1"`로 설정합니다.

    `@traceable` 데코레이터(Python)나 `traceable` 함수(TypeScript)는 함수를 감싸 각 호출이 `"llm"` 타입의 트레이스 실행으로 기록되게 합니다. `metadata` 매개변수는 트레이스에 다음 태그를 붙입니다.

    - `ls_provider`: 트레이스를 필터링할 수 있도록 제공자(DeepSeek)를 식별합니다.
    - `ls_model_name`: 비용 추적과 분석에 사용할 모델을 지정합니다.

    함수는 전체 메시지 객체(`response.choices[0].message`)를 반환하며, 여기에는 응답 콘텐츠와 함께 역할 및 추가 필드 같은 메타데이터가 포함됩니다. LangSmith는 다음을 자동으로 수집합니다.

    - 모델로 보낸 입력 메시지.
    - 모델의 전체 응답(콘텐츠, 역할 등).
    - 모델 이름과 토큰 사용량 통계.
    - 실행 시간과 오류.

2. 스크립트를 실행해 트레이스를 생성합니다.

    === "Python"

        ```bash
        python deepseek_trace.py
        ```

    함수 호출은 DeepSeek의 API에 요청을 보내고, `@traceable`/`traceable` 래퍼 덕분에 LangSmith가 이 호출의 입력과 출력을 새 트레이스로 기록합니다. 모델의 응답이 콘솔에 출력되고 해당 실행이 [LangSmith UI](https://smith.langchain.com)에 나타납니다.

## LangSmith에서 트레이스 보기

예제를 실행한 뒤 [LangSmith UI](https://smith.langchain.com)에서 기록된 트레이스를 살펴볼 수 있습니다.

1. LangSmith UI를 열고 계정에 로그인합니다.
1. 설정 과정에서 지정한 에이전트와 환경을 선택합니다.
1. DeepSeek API 호출에 해당하는 트레이스를 찾습니다. 함수 이름(`DeepSeek Chat Completion`)으로 식별됩니다.
1. 트레이스를 클릭해 엽니다. 보낸 프롬프트 메시지와 DeepSeek의 응답을 포함한 모델 입력과 출력, 시간 정보(지연 시간), 토큰 사용량을 살펴볼 수 있습니다.

LangSmith의 추적을 사용하면 DeepSeek 호출을 완전히 파악할 수 있습니다. DeepSeek 모델의 동작을 디버깅하고, 성능(응답 시간과 토큰 사용량)을 모니터링하고, 매개변수가 다른 실행을 비교할 수 있습니다.

## 비용 추적하기

DeepSeek 모델은 오픈 웨이트이지만, 호스팅된 DeepSeek API를 사용하면 플랜에 따라 사용량 기반 비용이 발생할 수 있습니다.

LangSmith는 토큰 사용량을 추정하고 모델별 가격을 적용해 추적된 LLM 호출에 비용을 자동으로 연결할 수 있습니다. DeepSeek API 호출을 추적할 때 LangSmith는 기록된 프롬프트 메시지와 응답 메시지를 사용해 토큰 수를 계산하고 각 실행에 비용 정보를 첨부합니다.

LLM 호출의 자동 비용 추적을 활성화하려면 [토큰 수를 기반으로 비용 자동 추적하기](cost-tracking.md#llm-calls-automatically-track-costs-based-on-token-counts)를 참고하세요.

활성화하면 비용이 추적된 각 DeepSeek 실행과 함께 LangSmith UI에 직접 나타나므로, 시간에 따라 사용량을 모니터링하고 실험을 비교할 수 있습니다.
