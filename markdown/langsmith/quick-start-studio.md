<!-- 원문: https://docs.langchain.com/langsmith/quick-start-studio | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# Studio 시작하기

[LangSmith Agent Server UI](https://smith.langchain.com)의 [Studio](studio.md)는 두 가지 유형의 그래프에 연결할 수 있습니다.

- [클라우드 또는 셀프 호스팅](#deployed-graphs)에 배포된 그래프.
- [Agent Server](#local-development-server)로 로컬에서 실행 중인 그래프.

## 배포된 그래프

Studio는 [LangSmith UI](https://smith.langchain.com)의 **Agent Servers** 탐색 메뉴에서 접근합니다.

[배포된](deployment-quickstart.md) 애플리케이션의 경우 해당 Agent Server의 일부로 Studio에 접근할 수 있습니다. UI에서 Agent Server로 이동해 **Studio**를 선택하세요.

그러면 실행 중인 Agent Server에 연결된 Studio가 로드되어, 그 Agent Server의 [스레드](https://docs.langchain.com/oss/python/langgraph/checkpointers#threads), [어시스턴트](assistants.md), [메모리](https://docs.langchain.com/oss/python/concepts/memory)를 만들고, 읽고, 업데이트할 수 있습니다.

## 로컬 개발 서버

### 사전 준비 사항

Studio를 사용해 애플리케이션을 로컬에서 테스트하려면 다음이 필요합니다.

- 먼저 [로컬 애플리케이션 빠른 시작](local-dev-testing.md)을 따릅니다.
- 데이터가 LangSmith에 [추적](observability-concepts.md#traces)되지 않게 하려면 애플리케이션의 `.env` 파일에 `LANGSMITH_TRACING=false`를 설정합니다. 추적을 비활성화하면 데이터가 로컬 서버를 벗어나지 않습니다.

### 설정

1. [LangGraph CLI](cli.md)를 설치합니다.

    === "pip"

        ```bash
        pip install -U "langgraph-cli[inmem]"
        langgraph dev
        ```

    === "uv"

        ```bash
        uv add "langgraph-cli[inmem]"
        langgraph dev
        ```

    !!! warning

        **브라우저 호환성**
        Safari는 Studio에 대한 `localhost` 연결을 차단합니다. 이를 우회하려면 `--tunnel`을 붙여 명령을 실행해 보안 터널로 Studio에 접근하세요. Studio UI에서 **Connect to a local server**를 클릭해 터널 URL을 허용된 출처에 직접 추가해야 합니다. 단계는 [문제 해결 안내](troubleshooting-studio.md#safari-connection-issues)를 참고하세요.

    그러면 Agent Server가 로컬에서 인메모리로 실행됩니다. 서버는 watch 모드로 실행되어 코드 변경을 감지하면 자동으로 다시 시작합니다. API 서버를 시작하는 모든 옵션은 이 [레퍼런스](cli.md#dev)를 참고하세요.

    다음과 같은 로그가 표시됩니다.

    ```
    > Ready!
    >
    > - API: [http://localhost:2024](http://localhost:2024/)
    >
    > - Docs: http://localhost:2024/docs
    >
    > - LangSmith Studio Web UI: https://smith.langchain.com/studio/?baseUrl=http://127.0.0.1:2024
    ```

    실행되면 자동으로 Studio로 이동합니다.

1. 실행 중인 서버의 경우 다음 중 하나로 디버거에 접근합니다.

    1. 다음 URL로 직접 이동합니다: `https://smith.langchain.com/studio/?baseUrl=http://127.0.0.1:2024`.
    1. UI에서 **Agent Servers**로 이동해 Agent Server의 **Studio** 버튼을 클릭하고, `http://127.0.0.1:2024`를 입력한 다음 **Connect**를 클릭합니다.

    서버를 다른 호스트나 포트에서 실행한다면 그에 맞게 `baseUrl`을 업데이트하세요.

### (선택) 디버거 연결하기

중단점과 변수 검사를 사용해 단계별로 디버그하려면 다음을 실행합니다.

=== "pip"

    ```bash
    # Install debugpy package
    pip install debugpy
    # Start server with debugging enabled
    langgraph dev --debug-port 5678
    ```

=== "uv"

    ```bash
    # Install debugpy package
    uv add debugpy
    # Start server with debugging enabled
    langgraph dev --debug-port 5678
    ```

그런 다음 선호하는 디버거를 연결합니다.

=== "VS Code"

    `launch.json`에 다음 설정을 추가합니다.

    ```json
    {
        "name": "Attach to LangGraph",
        "type": "debugpy",
        "request": "attach",
        "connect": {
          "host": "0.0.0.0",
          "port": 5678
        }
    }
    ```

=== "PyCharm"

    1. Run > Edit Configurations로 이동합니다.
    2. +를 클릭하고 "Python Debug Server"를 선택합니다.
    3. IDE 호스트 이름을 `localhost`로 설정합니다.
    4. 포트를 `5678`(또는 이전 단계에서 선택한 포트 번호)로 설정합니다.
    5. "OK"를 클릭하고 디버그를 시작합니다.

!!! tip

    시작하는 데 문제가 있으면 [문제 해결 안내](troubleshooting-studio.md)를 참고하세요.

## 다음 단계

Studio를 실행하는 방법에 대한 자세한 내용은 다음 안내를 참고하세요.

- [애플리케이션 실행하기](use-studio.md#run-application)
- [어시스턴트 관리하기](use-studio.md#manage-assistants)
- [스레드 관리하기](use-studio.md#manage-threads)
- [프롬프트 반복 개선하기](observability-studio.md)
- [LangSmith 트레이스 디버그하기](observability-studio.md#debug-langsmith-traces)
- [데이터셋에 노드 추가하기](observability-studio.md#add-node-to-dataset)
