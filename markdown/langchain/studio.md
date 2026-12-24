<!-- 원문: https://docs.langchain.com/oss/python/langchain/studio | LangChain 1.7.1 | 라이선스: MIT | 번역 상태: 완료 -->

# LangSmith Studio

LangChain으로 에이전트를 로컬에서 만들 때는 에이전트 내부에서 일어나는 일을 시각화하고, 실시간으로 상호작용하고, 문제가 생길 때 바로 디버깅할 수 있으면 도움이 됩니다. **LangSmith Studio**는 로컬 컴퓨터에서 LangChain 에이전트를 개발하고 테스트하기 위한 무료 시각적 인터페이스입니다.

Studio는 로컬에서 실행 중인 에이전트에 연결해 에이전트가 거치는 각 단계, 즉 모델에 보낸 프롬프트, 도구 호출과 그 결과, 최종 출력을 보여 줍니다. 추가 코드나 배포 없이 여러 입력을 테스트하고, 중간 상태를 살펴보고, 에이전트의 동작을 반복해서 개선할 수 있습니다.

이 페이지에서는 로컬 LangChain 에이전트로 Studio를 설정하는 방법을 설명합니다.

## 사전 준비

시작하기 전에 다음을 준비하세요.

- **LangSmith 계정**: [smith.langchain.com](https://smith.langchain.com)에서 (무료로) 가입하거나 로그인합니다.
- **LangSmith API 키**: [API 키 만들기](https://docs.langchain.com/langsmith/create-account-api-key) 안내서를 따릅니다.
- 데이터가 LangSmith로 [추적](https://docs.langchain.com/langsmith/observability-concepts#traces)되는 것을 원하지 않으면 에이전트의 `.env` 파일에 `LANGSMITH_TRACING=false`를 설정합니다. 추적을 비활성화하면 어떤 데이터도 로컬 서버를 떠나지 않습니다.

## 로컬 Agent Server 설정하기

### 1. LangGraph CLI 설치하기

[LangGraph CLI](https://docs.langchain.com/langsmith/cli)는 에이전트를 Studio에 연결하는 로컬 개발 서버([Agent Server](https://docs.langchain.com/langsmith/agent-server)라고도 함)를 제공합니다.

=== "pip"

    ```bash
    # Python >= 3.11 is required.
    pip install -U "langgraph-cli[inmem]"
    ```

=== "uv"

    ```bash
    # Python >= 3.11 is required.
    uv add "langgraph-cli[inmem]"
    ```

### 2. 에이전트 준비하기

이미 LangChain 에이전트가 있으면 그대로 사용할 수 있습니다. 이 예제는 `src/agent.py`에 간단한 이메일 에이전트를 만듭니다.

```python title="src/agent.py"
from langchain.agents import create_agent

def send_email(to: str, subject: str, body: str):
    """Send an email"""
    email = {
        "to": to,
        "subject": subject,
        "body": body
    }
    # ... email sending logic

    return f"Email sent to {to}"

agent = create_agent(
    "gpt-6.1-sol",
    tools=[send_email],
    system_prompt="You are an email assistant. Always use the send_email tool.",
)
```

### 3. 환경 변수

!!! note

    트레이스를 보내기 전에 [에이전트를 한 번 만들어](https://docs.langchain.com/langsmith/create-an-agent) 두세요. [에이전트 주소 지정](https://docs.langchain.com/langsmith/log-traces-to-agent)을 사용해 식별자와 환경을 선택합니다. 통합에 `project_name`이 필요하면 선택한 환경의 [`tracer_session_name`](https://docs.langchain.com/langsmith/create-an-agent#use-an-environment-project)을 사용합니다.

Studio가 로컬 에이전트에 연결하려면 LangSmith API 키가 필요합니다. 프로젝트 루트에 `.env` 파일을 만들고 [LangSmith](https://smith.langchain.com/settings)에서 받은 API 키를 추가합니다.

!!! warning

    `.env` 파일이 Git 같은 버전 관리 시스템에 커밋되지 않도록 하세요.

```bash title=".env"
LANGSMITH_API_KEY=lsv2...
LANGSMITH_AGENT_ID="<your-agent-id>"
LANGSMITH_AGENT_ENVIRONMENT="local"
```

### 4. LangGraph 설정 파일 만들기

LangGraph CLI는 설정 파일을 사용해 에이전트를 찾고 의존성을 관리합니다. 앱 디렉터리에 `langgraph.json` 파일을 만듭니다.

```json title="langgraph.json"
{
  "dependencies": ["."],
  "graphs": {
    "agent": "./src/agent.py:agent"
  },
  "env": ".env"
}
```

[`create_agent`](https://reference.langchain.com/python/langchain/agents/factory/create_agent) 함수는 컴파일된 LangGraph 그래프를 자동으로 반환하며, 이것이 설정 파일의 `graphs` 키가 기대하는 값입니다.

!!! info

    설정 파일의 JSON 객체에 있는 각 키의 자세한 설명은 [LangGraph 설정 파일 레퍼런스](https://docs.langchain.com/langsmith/cli#configuration-file)를 참고하세요.

이 시점에서 프로젝트 구조는 다음과 같습니다.

```text title="Project layout"
my-app/
├── src/
│   └── agent.py
├── .env
└── langgraph.json
```

모듈이 여러 개인 앱은 [애플리케이션 구조](https://docs.langchain.com/oss/python/langgraph/application-structure)를 참고하세요.

### 5. 의존성 설치하기

루트 디렉터리에서 프로젝트 의존성을 설치합니다.

=== "pip"

    ```shell
    pip install langchain langchain-openai
    ```

=== "uv"

    ```shell
    uv add langchain langchain-openai
    ```

### 6. Studio에서 에이전트 보기

개발 서버를 시작해 에이전트를 Studio에 연결합니다.

```shell
langgraph dev
```

!!! warning

    Safari는 Studio에 대한 `localhost` 연결을 차단합니다. 이를 우회하려면 위 명령을 `--tunnel`과 함께 실행해 보안 터널을 통해 Studio에 접근하세요.

서버가 실행되면 `http://127.0.0.1:2024`의 API와 `https://smith.langchain.com/studio/?baseUrl=http://127.0.0.1:2024`의 Studio UI 양쪽에서 에이전트에 접근할 수 있습니다.

![Studio UI의 에이전트 보기](../../langchain/img/studio_create-agent.png.webp)

Studio를 로컬 에이전트에 연결하면 에이전트의 동작을 빠르게 반복해서 개선할 수 있습니다. 테스트 입력을 실행하고 프롬프트, 도구 인수, 반환값, 토큰/지연 시간 지표를 포함한 전체 실행 트레이스를 살펴보세요. 문제가 생기면 Studio가 주변 상태와 함께 예외를 포착해 무슨 일이 있었는지 이해하도록 돕습니다.

개발 서버는 핫 리로드를 지원합니다. 코드에서 프롬프트나 도구 시그니처를 변경하면 Studio에 즉시 반영됩니다. 처음부터 다시 시작하지 않고 어느 단계에서든 대화 스레드를 다시 실행해 변경 사항을 테스트할 수 있습니다. 이 워크플로는 단순한 단일 도구 에이전트부터 복잡한 다중 노드 그래프까지 확장됩니다.

Studio 실행 방법에 대한 자세한 내용은 [LangSmith 문서](https://docs.langchain.com/langsmith/observability)의 다음 안내서를 참고하세요.

- [에이전트 실행하기](https://docs.langchain.com/langsmith/use-studio#run-application)
- [어시스턴트 관리하기](https://docs.langchain.com/langsmith/use-studio#manage-assistants)
- [스레드 관리하기](https://docs.langchain.com/langsmith/use-studio#manage-threads)
- [프롬프트 반복 개선하기](https://docs.langchain.com/langsmith/observability-studio)
- [LangSmith 트레이스 디버깅하기](https://docs.langchain.com/langsmith/observability-studio#debug-langsmith-traces)
- [데이터셋에 노드 추가하기](https://docs.langchain.com/langsmith/observability-studio#add-node-to-dataset)

## 비디오 안내

<iframe src="https://www.youtube.com/embed/Mi1gSlHwZLM?si=zA47TNuTC5aH0ahd" title="Studio"></iframe>

!!! tip

    배포된 에이전트에 대한 자세한 내용은 [배포](deploy.md)를 참고하세요.
