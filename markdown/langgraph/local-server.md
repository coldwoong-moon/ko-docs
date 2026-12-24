<!-- 원문: https://docs.langchain.com/oss/python/langgraph/local-server | LangGraph 1.3.6 | 라이선스: MIT | 번역 상태: 완료 -->

# 로컬 서버 실행하기

이 안내서에서는 LangGraph 에이전트를 로컬에서 실행하는 방법을 설명합니다.

## 사전 준비

시작하기 전에 다음을 준비하세요.

* [LangSmith](https://smith.langchain.com/settings)의 API 키(가입은 무료)

## 1. LangGraph CLI 설치하기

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

<a id="2-create-a-langgraph-app"></a>

## 2. LangGraph 에이전트 만들기

[`new-langgraph-project-python` 템플릿](https://github.com/langchain-ai/new-langgraph-project)으로 에이전트 코드를 만듭니다. 이 템플릿은 직접 작성한 로직으로 확장할 수 있는 단일 노드 그래프를 보여 줍니다.

```shell
langgraph new path/to/your/app --template new-langgraph-project-python
```

!!! tip

    **추가 템플릿**
    템플릿을 지정하지 않고 `langgraph new`를 사용하면, 사용할 수 있는 템플릿 목록에서 고를 수 있는 대화형 메뉴가 표시됩니다.

## 3. 의존성 설치하기

새 LangGraph 앱의 루트에서 의존성을 `edit` 모드로 설치하면 서버가 로컬 변경 사항을 사용합니다.

=== "pip"

    ```bash
    cd path/to/your/app
    pip install -e .
    ```

=== "uv"

    ```bash
    cd path/to/your/app
    uv sync
    ```

## 4. `.env` 파일 만들기

!!! note

    트레이스를 보내기 전에 [에이전트를 한 번 만들어](https://docs.langchain.com/langsmith/create-an-agent) 두세요. [에이전트 주소 지정](https://docs.langchain.com/langsmith/log-traces-to-agent)을 사용해 식별자와 환경을 선택합니다. 통합에 `project_name`이 필요하면 선택한 환경의 [`tracer_session_name`](https://docs.langchain.com/langsmith/create-an-agent#use-an-environment-project)을 사용합니다.

새 LangGraph 앱의 루트에 `.env.example`이 있습니다. 새 LangGraph 앱의 루트에 `.env` 파일을 만들고 `.env.example` 파일의 내용을 복사한 다음 필요한 API 키를 채웁니다.

```bash
LANGSMITH_API_KEY=lsv2...
LANGSMITH_AGENT_ID="<your-agent-id>"
LANGSMITH_AGENT_ENVIRONMENT="local"
```

## 5. Agent Server 실행하기

LangGraph API 서버를 로컬에서 시작합니다.

```shell
langgraph dev
```

출력 예:

```
INFO:langgraph_api.cli:

        Welcome to

╦  ┌─┐┌┐┌┌─┐╔═╗┬─┐┌─┐┌─┐┬ ┬
║  ├─┤││││ ┬║ ╦├┬┘├─┤├─┘├─┤
╩═╝┴ ┴┘└┘└─┘╚═╝┴└─┴ ┴┴  ┴ ┴

- 🚀 API: http://127.0.0.1:2024
- 🎨 Studio UI: https://smith.langchain.com/studio/?baseUrl=http://127.0.0.1:2024
- 📚 API Docs: http://127.0.0.1:2024/docs

This in-memory server is designed for development and testing.
For production use, please use LangSmith Agent Server.
```

`langgraph dev` 명령은 Agent Server를 인메모리 모드로 시작합니다. 이 모드는 개발과 테스트 용도에 적합합니다. 프로덕션에서는 영속 저장소 백엔드에 접근할 수 있는 Agent Server를 배포하세요. 자세한 내용은 [플랫폼 설정 개요](https://docs.langchain.com/langsmith/platform-setup)를 참고하세요.

<a id="6-test-your-application-in-studio"></a>

## 6. Studio에서 에이전트 테스트하기

[Studio](https://docs.langchain.com/langsmith/studio)는 LangGraph API 서버에 연결해 로컬에서 에이전트를 시각화하고, 상호작용하고, 디버깅할 수 있는 전용 UI입니다. `langgraph dev` 명령의 출력에 나온 URL을 방문해 Studio에서 그래프를 테스트하세요.

```
>    - LangGraph Studio Web UI: https://smith.langchain.com/studio/?baseUrl=http://127.0.0.1:2024
```

사용자 지정 호스트/포트에서 실행되는 Agent Server라면 URL의 `baseUrl` 쿼리 매개변수를 바꾸세요. 예를 들어 서버가 `http://myhost:3000`에서 실행된다면 다음과 같습니다.

```
https://smith.langchain.com/studio/?baseUrl=http://myhost:3000
```

??? note "Safari 호환성"

    Safari는 localhost 서버에 연결할 때 제약이 있으므로, 명령에 `--tunnel` 플래그를 사용해 보안 터널을 만드세요.

    ```shell
    langgraph dev --tunnel
    ```

## 7. API 테스트하기

=== "Python SDK(비동기)"

    1. LangGraph Python SDK를 설치합니다.

        ```shell
        pip install langgraph-sdk
        ```

    2. 어시스턴트에 메시지를 보냅니다(스레드 없는 실행).

        ```python
        from langgraph_sdk import get_client
        import asyncio

        client = get_client(url="http://localhost:2024")

        async def main():
            async for chunk in client.runs.stream(
                None,  # Threadless run
                "agent", # Name of assistant. Defined in langgraph.json.
                input={
                "messages": [{
                    "role": "human",
                    "content": "What is LangGraph?",
                    }],
                },
            ):
                print(f"Receiving new event of type: {chunk.event}...")
                print(chunk.data)
                print("\n\n")

        asyncio.run(main())
        ```

=== "Python SDK(동기)"

    1. LangGraph Python SDK를 설치합니다.

        ```shell
        pip install langgraph-sdk
        ```

    2. 어시스턴트에 메시지를 보냅니다(스레드 없는 실행).

        ```python
        from langgraph_sdk import get_sync_client

        client = get_sync_client(url="http://localhost:2024")

        for chunk in client.runs.stream(
            None,  # Threadless run
            "agent", # Name of assistant. Defined in langgraph.json.
            input={
                "messages": [{
                    "role": "human",
                    "content": "What is LangGraph?",
                }],
            },
            stream_mode="messages-tuple",
        ):
            print(f"Receiving new event of type: {chunk.event}...")
            print(chunk.data)
            print("\n\n")
        ```

=== "REST API"

    ```bash
    curl -s --request POST \
        --url "http://localhost:2024/runs/stream" \
        --header 'Content-Type: application/json' \
        --data "{
            \"assistant_id\": \"agent\",
            \"input\": {
                \"messages\": [
                    {
                        \"role\": \"human\",
                        \"content\": \"What is LangGraph?\"
                    }
                ]
            },
            \"stream_mode\": \"messages-tuple\"
        }"
    ```

## 다음 단계

이제 LangGraph 앱이 로컬에서 실행되고 있습니다. 배포와 고급 기능을 살펴보며 한 걸음 더 나아가 보세요.

* [배포 빠른 시작](https://docs.langchain.com/langsmith/deployment-quickstart): LangSmith로 LangGraph 앱을 배포합니다.
* [LangSmith](https://docs.langchain.com/langsmith/observability): LangSmith의 기본 개념을 알아봅니다.

* [SDK 레퍼런스](https://reference.langchain.com/python/langsmith/deployment-sdk): SDK API 레퍼런스를 살펴봅니다.
