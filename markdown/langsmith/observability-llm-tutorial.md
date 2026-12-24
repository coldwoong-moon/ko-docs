<!-- 원문: https://docs.langchain.com/langsmith/observability-llm-tutorial | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 에이전트 추적하기

프로토타입, 베타 테스트, 프로덕션 단계에 걸쳐 에이전트에 LangSmith 관측을 추가합니다.

이 튜토리얼에서는 검색 증강 생성(RAG)을 사용하는 고객 지원 챗봇을 만들고, 초기 프로토타입부터 프로덕션까지 각 개발 단계에서 LangSmith 관측을 추가합니다.

튜토리얼을 마치면 다음을 할 수 있습니다.

- 개별 LLM 호출과 전체 에이전트 파이프라인을 추적하기.
- 사용자 피드백을 수집하고 쿼리하기.
- 메타데이터를 기록하고 필터링과 A/B 테스트에 사용하기.
- 모니터링 대시보드로 프로덕션 성능 추적하기.

에이전트는 관련 문서 조각을 검색해 사용자 질문에 답하는 데 사용합니다. 이 튜토리얼에서는 검색기를 모의로 구현합니다. 실제 에이전트에서는 벡터 검색 같은 것으로 바꾸면 됩니다.

## 사전 준비

시작하기 전에 다음을 준비하세요.

- **LangSmith 계정**: [smith.langchain.com](https://smith.langchain.com)에서 가입하거나 로그인합니다.
- **LangSmith API 키**: [API 키 만들기](create-account-api-key.md) 안내를 따릅니다.
- **OpenAI API 키**: [OpenAI 대시보드](https://platform.openai.com/account/api-keys)에서 발급합니다.
- **LangSmith CLI**(선택 사항): 터미널에서 트레이스를 살펴보려면 설치합니다. 방법은 [LangSmith CLI](langsmith-cli.md)를 참고하세요.

필요한 패키지를 설치합니다.

=== "Python"

    ```bash
    pip install langsmith openai
    ```

## 프로토타입 만들기

처음부터 관측을 설정해 두면 더 빠르게 반복할 수 있습니다. print 문을 추가하거나 디버거를 실행하지 않고도 모델에 정확히 무엇이 전송되는지, 무엇이 돌아오는지, 어디에서 시간이 쓰이는지 볼 수 있습니다.

### 환경 설정하기

셸에서 다음 환경 변수를 설정합니다.

```bash
export LANGSMITH_TRACING=true
export LANGSMITH_API_KEY="<your-api-key>"
export OPENAI_API_KEY="<your-openai-api-key>"
```

트레이스를 보내기 전에 LangSmith에서 [에이전트를 만드세요](create-an-agent.md#name-an-agent-traced-from-outside-langsmith). 에이전트를 만들려면 `projects:create` 권한이 필요합니다.

1. **All agents**를 선택한 상태에서 **+ Agent**를 누르거나, [에이전트 전환기](https://docs.langchain.com/langsmith/navigate-agents)의 검색 상자 옆에 있는 **+** 버튼을 눌러 새 에이전트 메뉴를 엽니다.
1. **Connect** > **Connect an existing agent**를 선택합니다.
1. **Connect an agent** 대화 상자에서 **Agent name**과 **Agent ID**를 입력합니다.
1. **Agent ID**를 복사하고 환경을 `local`, `development`, `staging`, `production` 중에서 고릅니다.
1. 에이전트를 실행하기 전에 [에이전트 주소 지정](log-traces-to-agent.md)을 설정합니다.

    ```bash
    export LANGSMITH_AGENT_ID="<your-agent-id>"
    export LANGSMITH_AGENT_ENVIRONMENT="local"
    ```

에이전트는 트레이스마다가 아니라 한 번만 만듭니다. 그런 다음 코드가 실행되는 환경에서 `LANGSMITH_PROJECT`, `LANGCHAIN_PROJECT`, `LANGCHAIN_SESSION`을 제거하세요. 에이전트 주소 지정과 충돌하기 때문입니다. SDK나 API로 에이전트를 만들려면 [프로그램으로 에이전트 만들기](create-an-agent.md#create-an-agent-programmatically)를 참고하세요.

!!! note

    다른 곳에서는 이 변수들이 `LANGCHAIN_*`로 표기된 것을 볼 수도 있습니다. 둘 다 동작하지만 `LANGSMITH_TRACING`과 `LANGSMITH_API_KEY`가 권장하는 이름입니다.

### LLM 호출 추적하기

모델이 실제로 호출되는 OpenAI 호출을 추적하는 것부터 시작합니다. 앱이 보내는 프롬프트와 모델이 반환하는 응답을 바로 확인할 수 있습니다.

[`wrap_openai`](https://reference.langchain.com/python/langsmith/wrappers/_openai/wrap_openai)(Python) 또는 [`wrapOpenAI`](https://reference.langchain.com/javascript/langsmith/wrappers/wrapOpenAI)(TypeScript)로 OpenAI 클라이언트를 감쌉니다. 다음 코드로 `app.py`(또는 `app.ts`) 파일을 만듭니다.

=== "Python"

    ```python
    from openai import OpenAI
    from langsmith.wrappers import wrap_openai

    client = wrap_openai(OpenAI())

    docs = [
        "Acme Cloud supports unlimited users on Enterprise plans. Starter plans are limited to 5 users.",
        "To reset your password, click 'Forgot password' on the login page and follow the instructions sent to your email.",
        "API rate limits are 1,000 requests per hour on the Starter plan and 10,000 requests per hour on Enterprise.",
    ]

    def retriever(query: str) -> list[str]:
        return docs

    def support_bot(question: str) -> str:
        context = retriever(question)
        system_message = (
            "You are a helpful customer support agent. "
            "Answer using only the information provided below:\n\n"
            + "\n".join(context)
        )
        response = client.chat.completions.create(
            model="gpt-5.4-mini",
            messages=[
                {"role": "system", "content": system_message},
                {"role": "user", "content": question},
            ],
        )
        return response.choices[0].message.content

    if __name__ == "__main__":
        print(support_bot("How many users can I have on the Starter plan?"))
    ```

`support_bot("How many users can I have on the Starter plan?")`을 호출하면 OpenAI 호출의 트레이스가 만들어집니다.

### 전체 파이프라인 추적하기

LLM 호출을 추적하는 것도 유용하지만, 검색을 포함한 전체 파이프라인을 추적하면 에이전트의 동작을 온전히 파악할 수 있습니다. 메인 함수에 [`@traceable`](https://reference.langchain.com/python/langsmith/run_helpers/traceable)(Python) 또는 [`traceable`](https://reference.langchain.com/javascript/langsmith/traceable)(TypeScript)을 추가합니다.

=== "Python"

    ```python hl_lines="16"
    from openai import OpenAI
    from langsmith import traceable
    from langsmith.wrappers import wrap_openai

    client = wrap_openai(OpenAI())

    docs = [
        "Acme Cloud supports unlimited users on Enterprise plans. Starter plans are limited to 5 users.",
        "To reset your password, click 'Forgot password' on the login page and follow the instructions sent to your email.",
        "API rate limits are 1,000 requests per hour on the Starter plan and 10,000 requests per hour on Enterprise.",
    ]

    def retriever(query: str) -> list[str]:
        return docs

    @traceable
    def support_bot(question: str) -> str:
        context = retriever(question)
        system_message = (
            "You are a helpful customer support agent. "
            "Answer using only the information provided below:\n\n"
            + "\n".join(context)
        )
        response = client.chat.completions.create(
            model="gpt-5.4-mini",
            messages=[
                {"role": "system", "content": system_message},
                {"role": "user", "content": question},
            ],
        )
        return response.choices[0].message.content

    if __name__ == "__main__":
        print(support_bot("How many users can I have on the Starter plan?"))
    ```

이제 `support_bot("How many users can I have on the Starter plan?")`을 호출하면 전체 RAG 파이프라인의 트레이스가 만들어집니다.

![바깥쪽 에이전트 스팬과 중첩된 LLM 호출 스팬이 있는 트레이스를 보여 주는 LangSmith UI.](../../langsmith/img/trace-whole-pipeline.png.webp)

### 터미널에서 트레이스 확인하기

[LangSmith CLI](langsmith-cli.md)를 설치했다면 UI를 열지 않고도 에이전트 환경의 최근 트레이스를 나열할 수 있습니다. CLI의 `--project` 옵션에는 환경의 [`tracer_session_name`](create-an-agent.md#use-an-environment-project)을 지정합니다.

```bash
langsmith trace list --project "<environment-tracer-session-name>" --limit 5
```

특정 트레이스의 전체 실행 계층과 입력/출력을 보려면 다음과 같이 합니다.

```bash
langsmith trace get <trace-id> --full
```

## 베타 테스트

프로토타입에서 앱이 잘 동작하면 소수의 실제 사용자에게 공개합니다. 이 단계에서는 사용자가 앱을 정확히 어떻게 사용할지 모르는 경우가 많으므로 더 풍부한 관측이 필요합니다. 앱이 무엇을 했는지뿐만 아니라 사용자가 어떻게 반응했는지도 이해해야 합니다.

### 피드백 수집하기

[사용자 피드백](attach-user-feedback.md)을 특정 트레이스에 연결하면 어떤 응답이 도움이 되었고 어떤 응답이 그렇지 않았는지 알 수 있습니다. 이전 단계의 `app.py`(또는 `app.ts`)를 수정해 각 호출에 실행 ID를 추가하고 나중에 점수를 붙입니다.

=== "Python"

    ```python hl_lines="1 2 5 37 38 39 40 41 42 43 44 45 46 47 48 49 50 51"
    import asyncio
    import os

    from openai import OpenAI
    from langsmith import Client, agent_address, traceable, uuid7
    from langsmith.wrappers import wrap_openai

    client = wrap_openai(OpenAI())

    docs = [
        "Acme Cloud supports unlimited users on Enterprise plans. Starter plans are limited to 5 users.",
        "To reset your password, click 'Forgot password' on the login page and follow the instructions sent to your email.",
        "API rate limits are 1,000 requests per hour on the Starter plan and 10,000 requests per hour on Enterprise.",
    ]

    def retriever(query: str) -> list[str]:
        return docs

    @traceable
    def support_bot(question: str) -> str:
        context = retriever(question)
        system_message = (
            "You are a helpful customer support agent. "
            "Answer using only the information provided below:\n\n"
            + "\n".join(context)
        )
        response = client.chat.completions.create(
            model="gpt-5.4-mini",
            messages=[
                {"role": "system", "content": system_message},
                {"role": "user", "content": question},
            ],
        )
        return response.choices[0].message.content

    if __name__ == "__main__":
        run_id = str(uuid7())
        support_bot(
            "How many users can I have on the Starter plan?",
            langsmith_extra={"run_id": run_id},
        )
        ls_client = Client()
        # Feedback requires the session_id for the agent environment
        address = agent_address(
            os.environ["LANGSMITH_AGENT_ID"], os.environ["LANGSMITH_AGENT_ENVIRONMENT"]
        )
        resolved = asyncio.run(ls_client.sessions.resolve(**address))
        session_id = resolved.session_id
        ls_client.create_feedback(
            run_id, key="user-score", score=1.0, session_id=session_id
        )
    ```

!!! note

    프로덕션에서는 이 두 부분이 서로 다른 곳에 있게 됩니다. `run_id`를 사용하는 `support_bot` 호출은 에이전트 코드에 남고, `create_feedback`은 사용자 피드백을 받는 엔드포인트(예: `/feedback` API 라우트)로 옮겨집니다. 피드백을 올바른 트레이스에 연결할 수 있도록 `run_id`를 한쪽에서 다른 쪽으로 전달합니다. 피드백에는 환경의 트레이스 저장소 UUID도 필요하므로 `run_id`와 함께 `session_id`를 전달하세요.

UI에서 실행을 살펴보면 **Feedback** 탭에 피드백이 나타납니다. 그런 다음 **Runs** 테이블의 필터링 컨트롤을 사용해 피드백 점수로 실행을 필터링할 수 있습니다.

### 메타데이터 기록하기

[메타데이터](add-metadata-tags.md)를 사용하면 필터링과 비교에 유용한 어트리뷰트를 실행에 붙일 수 있습니다. 예를 들어 어떤 모델 버전을 사용했는지, 어떤 사용자가 요청했는지 등입니다.

다음 예제는 검색기(`run_type="retriever"` 사용)와 메인 함수(모델 이름을 담은 `metadata` 어트리뷰트 사용)를 모두 추적합니다.

=== "Python"

    ```python hl_lines="13 17"
    from openai import OpenAI
    from langsmith import traceable
    from langsmith.wrappers import wrap_openai

    client = wrap_openai(OpenAI())

    docs = [
        "Acme Cloud supports unlimited users on Enterprise plans. Starter plans are limited to 5 users.",
        "To reset your password, click 'Forgot password' on the login page and follow the instructions sent to your email.",
        "API rate limits are 1,000 requests per hour on the Starter plan and 10,000 requests per hour on Enterprise.",
    ]

    @traceable(run_type="retriever")
    def retriever(query: str) -> list[str]:
        return docs

    @traceable(metadata={"llm": "gpt-5.4-mini"})
    def support_bot(question: str) -> str:
        context = retriever(question)
        system_message = (
            "You are a helpful customer support agent. "
            "Answer using only the information provided below:\n\n"
            + "\n".join(context)
        )
        response = client.chat.completions.create(
            model="gpt-5.4-mini",
            messages=[
                {"role": "system", "content": system_message},
                {"role": "user", "content": question},
            ],
        )
        return response.choices[0].message.content

    if __name__ == "__main__":
        support_bot("How many users can I have on the Starter plan?")
    ```

두 메타데이터 값이 모두 트레이스에 나타납니다. **Runs** 테이블의 필터링 컨트롤을 사용해 메타데이터로 실행을 필터링할 수 있습니다.

## 프로덕션

관측이 탄탄하게 갖춰졌다면 자신 있게 프로덕션에 배포할 수 있습니다. 프로덕션에서는 트래픽이 훨씬 많아 모든 트레이스를 하나하나 살펴볼 수 없습니다. LangSmith는 전체적인 동작을 이해하고 이상해 보이는 부분을 파고들 수 있도록 모니터링 도구를 제공합니다.

### 모니터링

에이전트를 선택한 다음 사이드바에서 **Monitoring**을 선택합니다. **Environments**에서 [환경](agent-environments.md)을 고릅니다. 차트는 트레이스 수, 지연 시간, 오류율, 피드백 점수, 비용 등 해당 환경의 지표를 시간에 따라 보여 줍니다. 사용 가능한 지표와 차트 설정은 [대시보드](dashboards.md)를 참고하세요.

![트레이스 수 차트와 사용 가능한 탭이 있는 모니터링 페이지를 보여 주는 LangSmith UI.](../../langsmith/img/monitoring-page-light.png.webp)

### A/B 테스트

!!! note

    그룹화 기능을 사용하려면 해당 메타데이터 키에 서로 다른 값이 두 개 이상 있어야 합니다.

`llm` 메타데이터 어트리뷰트를 기록해 왔으므로, 이 어트리뷰트로 모니터링 차트를 묶어 모델 성능을 시간에 따라 비교할 수 있습니다. UI 사이드바의 **Monitoring**에서 왼쪽 위의 **Group by**를 클릭하고, 드롭다운에서 **Metadata**를 선택한 다음 `llm`을 선택합니다. 차트가 해당 어트리뷰트로 묶인 결과를 보여 주도록 갱신됩니다. 그룹화와 사용자 지정 차트는 [대시보드](dashboards.md)를 참고하세요.

### 드릴다운

모니터링 차트에 예상하지 못한 것이 나타나면, 데이터 점을 클릭해 툴팁을 고정한 다음 지표 이름(예: **Input**)을 클릭해 해당 시간 구간으로 필터링된 실행 테이블로 이동하세요. 실행 검색과 필터링은 [트레이스 필터링하기](filter-traces.md)를 참고하세요.

![Input Tokens 차트의 특정 지점이 강조된 모니터링 페이지를 보여 주는 LangSmith UI.](../../langsmith/img/drilldown-monitoring-light.png.webp)

## 마무리

이 튜토리얼에서는 전체 개발 수명 주기에 걸쳐 에이전트에 LangSmith 관측을 추가했습니다. 프로토타입 단계에서 빠른 반복을 돕는 추적 설정은 프로덕션에서도 계속 가치를 제공합니다. 개별 트레이스와 전체적인 성능 추세를 모두 볼 수 있습니다.

더 알아보려면 다음을 참고하세요.

- [관측 개념](observability-concepts.md): 용어와 핵심 개념.
- [추적 통합](integrations.md): LangChain, LangGraph, Anthropic 및 기타 제공자.
- [자동화](rules.md): 트레이스에서 자동으로 실행되는 규칙과 온라인 평가.
