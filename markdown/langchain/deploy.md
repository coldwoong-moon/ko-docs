<!-- 원문: https://docs.langchain.com/oss/python/langchain/deploy | LangChain 1.7.1 | 라이선스: MIT | 번역 상태: 완료 -->

# 배포

LangSmith Cloud로 LangChain 에이전트를 프로덕션에 배포합니다.

LangChain 에이전트를 프로덕션에 배포할 준비가 되면 스택에 맞는 호스팅 모델을 선택하세요. **[LangSmith Cloud](https://docs.langchain.com/langsmith/deploy-to-cloud)**는 영속적인 상태와 백그라운드 실행을 갖춘, 상태가 있고 오래 실행되는 에이전트를 위한 완전 관리형 인프라를 제공합니다.

!!! tip

    LangSmith는 Cloud 외에도 [하이브리드](https://docs.langchain.com/langsmith/hybrid), [독립형 서버](https://docs.langchain.com/langsmith/deploy-standalone-server), [컨트롤 플레인을 포함한 셀프 호스팅](https://docs.langchain.com/langsmith/deploy-with-control-plane) 등 여러 배포 옵션을 제공합니다. 자세한 내용은 [에이전트 배포](https://docs.langchain.com/langsmith/deploy-overview)를 참고하세요.

## LangSmith Cloud

이 절에서는 GitHub 저장소에서 LangSmith Cloud로 에이전트를 배포하는 과정을 안내합니다. 인프라, 확장, 운영 관련 사항은 LangSmith가 처리합니다.

### 사전 준비

시작하기 전에 다음을 준비하세요.

- [GitHub 계정](https://github.com/)
- [LangSmith 계정](https://smith.langchain.com)(가입 무료)

### 에이전트 배포하기

#### 1. GitHub에 저장소 만들기

LangSmith에 배포하려면 애플리케이션 코드가 GitHub 저장소에 있어야 합니다. 공개 저장소와 비공개 저장소를 모두 지원합니다. 이 빠른 시작에서는 먼저 [로컬 서버 설정 안내서](studio.md)를 따라 앱이 LangGraph와 호환되게 하세요. 그런 다음 코드를 저장소에 푸시합니다.

#### 2. LangSmith에 배포하기

1. **Agent Servers로 이동하기**

    [LangSmith](https://smith.langchain.com)에 로그인합니다. 왼쪽 사이드바에서 **Agent Servers**를 선택합니다.

2. **Agent Server 만들기**

    **+ Agent Server** 버튼을 클릭합니다. 필수 필드를 채울 수 있는 창이 열립니다.

3. **저장소 연결하기**

    처음 사용하거나 이전에 연결하지 않은 비공개 저장소를 추가하는 경우에는 **Add new account** 버튼을 클릭하고 안내에 따라 GitHub 계정을 연결합니다.

4. **저장소 배포하기**

    애플리케이션의 저장소를 선택합니다. **Submit**을 클릭해 배포합니다. 완료까지 약 15분이 걸릴 수 있습니다. **Agent Server details** 보기에서 상태를 확인할 수 있습니다.

#### 3. Studio에서 애플리케이션 테스트하기

애플리케이션이 배포되면 다음을 수행합니다.

1. 방금 만든 Agent Server를 선택해 세부 정보를 확인합니다.
2. 오른쪽 위의 **Studio** 버튼을 클릭합니다. Studio가 열리고 그래프가 표시됩니다.

<a id="4-get-the-api-url-for-your-deployment"></a>

#### 4. Agent Server의 API URL 가져오기

LangSmith의 **Agent Server details** 보기에서 **URL** 행을 찾습니다. **Copy Agent Server URL**을 클릭해 주소를 클립보드에 복사합니다.

#### 5. API 테스트하기

이제 API를 테스트할 수 있습니다.

=== "Python"

    1. LangGraph Python을 설치합니다.

    === "pip"

        ```bash
        pip install -U langgraph-sdk
        ```

    === "uv"

        ```bash
        uv add langgraph-sdk
        ```

    2. 에이전트에 메시지를 보냅니다.

    ```python
    from langgraph_sdk import get_sync_client # or get_client for async

    client = get_sync_client(url="your-deployment-url", api_key="your-langsmith-api-key")

    for chunk in client.runs.stream(
        None,    # Threadless run
        "agent", # Name of agent. Defined in langgraph.json.
        input={
            "messages": [{
                "role": "human",
                "content": "What is LangGraph?",
            }],
        },
        stream_mode="updates",
    ):
        print(f"Receiving new event of type: {chunk.event}...")
        print(chunk.data)
        print("\n\n")
    ```

=== "REST API"

    ```bash
    curl -s --request POST \
        --url <DEPLOYMENT_URL>/runs/stream \
        --header 'Content-Type: application/json' \
        --header "X-Api-Key: <LANGSMITH API KEY> \
        --data "{
            \"assistant_id\": \"agent\", `# Name of agent. Defined in langgraph.json.`
            \"input\": {
                \"messages\": [
                    {
                        \"role\": \"human\",
                        \"content\": \"What is LangGraph?\"
                    }
                ]
            },
            \"stream_mode\": \"updates\"
        }"
    ```

!!! tip

    LangSmith는 자체 호스팅과 하이브리드를 포함한 추가 호스팅 옵션을 제공합니다. 자세한 내용은 [플랫폼 설정 개요](https://docs.langchain.com/langsmith/platform-setup)를 참고하세요.
