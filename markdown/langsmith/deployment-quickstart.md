<!-- 원문: https://docs.langchain.com/langsmith/deployment-quickstart | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 클라우드에 앱 배포하기

LangGraph CLI를 사용해 GCP의 LangSmith Cloud에 첫 애플리케이션을 배포합니다.

이 빠른 시작에서는 [`langgraph deploy`](cli.md#deploy) 명령으로 GCP의 LangSmith Cloud에 애플리케이션을 배포하는 방법을 보여 줍니다. [`langgraph.json`](application-structure.md#configuration-file-concepts) 설정에서 그래프를 내보내는 앱은 에이전트를 작성하는 데 사용한 프레임워크와 관계없이 같은 방식으로 배포됩니다.

!!! tip

    GitHub 기반 배포와 모든 설정 옵션을 포함한 종합적인 Cloud 배포 안내는 [Cloud 배포 설정 안내](deploy-to-cloud.md)를 참고하세요.

!!! note

    `langgraph deploy` 명령은 **[베타](https://docs.langchain.com/langsmith/release-stages)** 단계입니다. AWS의 LangSmith Cloud(SaaS)에서 로컬 빌드를 하려면 `langgraph-cli` 0.4.35 이상이 필요합니다.

## 사전 준비

시작하기 전에 다음이 준비되어 있는지 확인하세요.

- [Plus 플랜 이상](https://www.langchain.com/pricing)의 [LangSmith 계정](https://smith.langchain.com)과 [API 키](create-account-api-key.md).
- (선택 사항) 로컬 빌드를 위해 설치된 **Docker**와 실행 중인 Docker 데몬. 원격 빌드에는 필요하지 않습니다. [Docker Desktop 설치하기](https://docs.docker.com/get-docker/). Docker를 사용할 수 없으면 `langgraph deploy`가 자동으로 원격 빌드를 트리거합니다.
- (선택 사항) Apple Silicon(M1/M2/M3)의 경우, 로컬 빌드 중 `linux/amd64`로 크로스 컴파일하기 위한 [Docker Buildx](https://docs.docker.com/build/install-buildx/).
- [LangGraph CLI](cli.md):

    ```shell
    uv tool install langgraph-cli
    ```

## 코딩 에이전트로 시작하기

코딩 에이전트가 이 빠른 시작을 따라 애플리케이션을 준비하고, 테스트하고, 배포할 수 있습니다. 시작하려면 다음 프롬프트를 코딩 에이전트에 붙여 넣으세요.

??? note "LangSmith Cloud에 애플리케이션 배포하기"

    이 작업 디렉터리의 애플리케이션을 LangSmith Cloud에 배포하도록 도와주세요.

    먼저 https://docs.langchain.com/langsmith/deployment-quickstart.md 를 읽으세요.
    배포 단계의 기준 자료로 사용하세요. 링크된 페이지는
    필요할 때 URL 뒤에 .md를 붙여 읽으세요.

    1. 프로젝트를 살펴보고 기존 애플리케이션을 배포할지 새로 만들지
        물어보세요. 새 애플리케이션이라면 무엇을 해야 하는지 묻고
        빠른 시작의 LangGraph 템플릿을 사용하세요. 기존
        애플리케이션이라면 프레임워크를 유지하고, 링크된 애플리케이션
        구조 안내와 프레임워크 배포 안내를 따라 langgraph.json에서
        그래프를 내보내세요.
    2. Plus 플랜 이상의 LangSmith 계정을 포함한 사전 요구 사항을
        확인하세요. LangGraph CLI가 없으면 uv tool install langgraph-cli로
        설치하세요. 로컬 개발 안내를 따라 애플리케이션을 테스트하는 데
        필요한 추가 의존성을 설치하세요.
    3. 사용자에게 셸이나 로컬 .env 파일에 LANGSMITH_API_KEY와 필요한
        모델 제공자 키를 설정하도록 요청한 다음 확인을 기다리세요.
        비밀을 채팅에 붙여 넣도록 요청하지 마세요. 비밀 파일을 Git이
        무시하는지 확인하고, 자격 증명을 출력하거나 커밋하지 마세요.
    4. https://docs.langchain.com/langsmith/local-dev-testing.md 를 읽고,
        langgraph dev를 실행해 그래프를 로컬에서 테스트하세요. 배포하기
        전에 오류를 해결하세요. Studio 작업에 사용자가 필요하면 할 일을
        설명하고 결과를 기다리세요.
    5. 대상 Agent Server와 클라우드 사용에 요금이 발생할 수 있음을 설명하세요.
        langgraph deploy를 실행하기 전에 확인을 요청하세요. 명시적인
        승인 없이 기존 Agent Server를 덮어쓰지 마세요.
    6. 빠른 시작을 따라 배포된 애플리케이션을 Studio와 API로
        테스트하세요. Agent Server URL과 테스트 결과를 보고하거나, 배포나
        테스트가 완료되지 않았다면 정확한 차단 원인을 보고하세요.

직접 단계를 따르려면 아래를 계속 읽으세요.

## 1. 배포 가능한 앱 만들기

`langgraph deploy`는 `langgraph.json`이 그래프를 내보내는 모든 프로젝트를 배포합니다. 에이전트를 작성하는 방식에 맞는 경로를 고르세요.

=== "LangGraph template"

    [`new-langgraph-project-python` 템플릿](https://github.com/langchain-ai/new-langgraph-project)으로 새 앱을 만듭니다.

    ```shell
    langgraph new path/to/your/app --template new-langgraph-project-python
    cd path/to/your/app
    ```

    !!! tip

        사용 가능한 템플릿의 대화형 메뉴를 보려면 `--template` 없이 `langgraph new`를 실행하세요.

=== "Bring your own framework"

    Claude Agent SDK, Strands, CrewAI, AutoGen, Google ADK로 작성한 에이전트는 `langgraph.json`에서 그래프를 노출하면 같은 CLI로 배포됩니다. 전체 예제는 [다른 프레임워크 배포하기](https://docs.langchain.com/langsmith/deploy-other-frameworks)를 참고하세요. 프로젝트가 그래프를 내보내면 여기로 돌아와 나머지 단계를 진행하세요.

## 2. API 키 설정하기

프로젝트 루트의 `.env` 파일에 LangSmith API 키를 추가합니다.

```shell
LANGSMITH_API_KEY=lsv2_...
```

`langgraph deploy` 명령은 이를 자동으로 읽습니다. 또는 인라인으로 전달하세요.

```shell
LANGSMITH_API_KEY=lsv2_... langgraph deploy
```

## 3. 배포하기

CLI에서 직접 또는 UI를 통해 배포합니다.

=== "Deploy from CLI"

    프로젝트 디렉터리에서 배포 명령을 실행합니다.

    ```shell
    langgraph deploy
    ```

    그러면 프로젝트 디렉터리의 이름을 딴 Serverless Agent Server가 만들어집니다. 이름을 바꾸려면 `--name`을, [Dedicated Agent Server](cloud-platform-features.md#deployment-types)를 만들려면 `--agent-server-type dedicated`를 사용하세요.

    !!! tip

        코드를 변경한 뒤 기존 Agent Server를 업데이트하려면 `langgraph deploy`를 다시 실행하세요. 이름으로 기존 Agent Server를 찾아 그 자리에서 업데이트합니다.

    `langgraph deploy list`로 모든 Agent Server를 보고, `langgraph deploy logs`로 런타임 로그를 추적하고, `langgraph deploy delete <ID>`로 Agent Server를 제거할 수도 있습니다. 자세한 내용은 [CLI 레퍼런스](cli.md#deploy)를 참고하세요.

=== "Deploy from Studio"

    Studio에서 배포하려면 다음과 같이 합니다.

    1. [로컬 개발 서버](local-dev-testing.md#langgraph-dev)를 시작합니다. 그러면 대화형 에이전트 IDE인 [Studio](studio.md)가 자동으로 열립니다.

    ```shell
    langgraph dev
    ```

    2. `deploy` 버튼을 클릭합니다.
        ![Studio에서 배포하기](../../langsmith/img/deploy-from-studio.gif.webp)

## 4. Studio에서 테스트하기

[Studio](studio.md)는 Agent Server에 직접 연결된 대화형 에이전트 IDE입니다. 코드를 작성하지 않고도 메시지를 보내고, 각 노드의 중간 상태를 살펴보고, 실행 도중 상태를 편집하고, 이전의 아무 체크포인트에서나 다시 재생할 수 있습니다.

Agent Server가 준비되면 다음과 같이 합니다.

1. [LangSmith](https://smith.langchain.com)로 이동해 왼쪽 사이드바에서 **Agent Servers**를 선택합니다.
1. Agent Server를 선택해 세부 정보를 봅니다.
1. 오른쪽 위의 **Studio**를 클릭해 [Studio](studio.md)를 엽니다.

## 5. API 테스트하기

LangSmith의 Agent Server 세부 정보 보기에 있는 **URL** 행에서 Agent Server 주소를 복사합니다. 이 주소로 애플리케이션을 호출합니다.

=== "Python SDK (Async)"

    1. LangGraph Python SDK를 설치합니다.

        ```shell
        pip install langgraph-sdk
        ```

    2. 어시스턴트에 메시지를 보냅니다(상태 비저장 실행).

        ```python
        from langgraph_sdk import get_client

        client = get_client(url="your-deployment-url", api_key="your-langsmith-api-key")

        async for chunk in client.runs.stream(
            None,  # Threadless run
            "agent", # Name of assistant. Defined in langgraph.json.
            input={
                "messages": [{
                    "role": "human",
                    "content": "Say hello.",
                }],
            },
            stream_mode="updates",
        ):
            print(f"Receiving new event of type: {chunk.event}...")
            print(chunk.data)
            print("\n\n")
        ```

=== "Python SDK (Sync)"

    1. LangGraph Python SDK를 설치합니다.

        ```shell
        pip install langgraph-sdk
        ```

    2. 어시스턴트에 메시지를 보냅니다(스레드 없는 실행).

        ```python
        from langgraph_sdk import get_sync_client

        client = get_sync_client(url="your-deployment-url", api_key="your-langsmith-api-key")

        for chunk in client.runs.stream(
            None,  # Threadless run
            "agent", # Name of assistant. Defined in langgraph.json.
            input={
                "messages": [{
                    "role": "human",
                    "content": "Say hello.",
                }],
            },
            stream_mode="updates",
        ):
            print(f"Receiving new event of type: {chunk.event}...")
            print(chunk.data)
            print("\n\n")
        ```

=== "Rest API"

    ```bash
    curl -s --request POST \
        --url <DEPLOYMENT_URL>/runs/stream \
        --header 'Content-Type: application/json' \
        --header "X-Api-Key: <LANGSMITH API KEY>" \
        --data "{
            \"assistant_id\": \"agent\",
            \"input\": {
                \"messages\": [
                    {
                        \"role\": \"human\",
                        \"content\": \"Say hello.\"
                    }
                ]
            },
            \"stream_mode\": \"updates\"
        }"
    ```

## 다음 단계

- **[어시스턴트](assistants.md)**

    어시스턴트마다 다른 모델, 프롬프트, 도구로 같은 그래프를 배포합니다.

- **[스레드](use-threads.md)**

    여러 실행에 걸쳐 상태를 유지해 에이전트가 상호작용 사이의 맥락을 기억하게 합니다.

- **[실행](background-run.md)**

    오래 걸리는 작업을 위해 백그라운드 실행을 시작하고 결과를 클라이언트로 스트리밍합니다.
