<!-- 원문: https://docs.langchain.com/langsmith/application-structure | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 애플리케이션 구조

LangSmith에 배포하려면 애플리케이션이 하나 이상의 그래프, 설정 파일(`langgraph.json`), 의존성을 지정하는 파일, 그리고 환경 변수를 지정하는 선택적 `.env` 파일로 구성되어야 합니다.

이 페이지는 LangSmith 애플리케이션의 구성 방식과 배포에 필요한 설정 세부 정보를 제공하는 방법을 설명합니다.

## 핵심 개념

LangSmith로 배포하려면 다음 정보를 제공하세요.

1. 애플리케이션에 사용할 의존성, 그래프, 환경 변수를 지정하는 [설정 파일](#configuration-file-concepts)(`langgraph.json`).
1. 애플리케이션의 로직을 구현하는 [그래프](#graphs).
1. 애플리케이션을 실행하는 데 필요한 [의존성](#dependencies)을 지정하는 파일.
1. 애플리케이션을 실행하는 데 필요한 [환경 변수](#environment-variables).

!!! tip

    **프레임워크에 구애받지 않음**

    LangSmith Agent Server는 [LangGraph](https://docs.langchain.com/oss/python/langgraph/overview) *그래프*의 배포를 지원합니다. 하지만 그래프 *노드*의 구현에는 임의의 코드를 넣을 수 있습니다. 즉 어떤 프레임워크든 노드 안에 구현해 LangSmith Agent Server에 배포할 수 있습니다. 따라서 LangGraph OSS API를 추가로 사용하지 않고 핵심 애플리케이션 로직을 구현하면서도 [배포](deploy-overview.md), 확장, [관측](observability.md)에 LangSmith를 사용할 수 있습니다. 자세한 내용은 [LangSmith Agent Server에서 모든 프레임워크 사용하기](#application-structure)를 참고하세요.

## 파일 구조

다음은 Python과 JavaScript 애플리케이션의 디렉터리 구조 예입니다.

=== "Python (requirements.txt)"

    ```text
    my-app/
    ├── my_agent # all project code lies within here
    │   ├── utils # utilities for your graph
    │   │   ├── __init__.py
    │   │   ├── tools.py # tools for your graph
    │   │   ├── nodes.py # node functions for your graph
    │   │   └── state.py # state definition of your graph
    │   ├── __init__.py
    │   └── agent.py # code for constructing your graph
    ├── .env # environment variables
    ├── requirements.txt # package dependencies
    └── langgraph.json # configuration file for LangGraph
    ```

=== "Python (pyproject.toml)"

    ```text
    my-app/
    ├── my_agent # all project code lies within here
    │   ├── utils # utilities for your graph
    │   │   ├── __init__.py
    │   │   ├── tools.py # tools for your graph
    │   │   ├── nodes.py # node functions for your graph
    │   │   └── state.py # state definition of your graph
    │   ├── __init__.py
    │   └── agent.py # code for constructing your graph
    ├── .env # environment variables
    ├── langgraph.json  # configuration file for LangGraph
    └── pyproject.toml # dependencies for your project
    ```

!!! note

    애플리케이션의 디렉터리 구조는 사용하는 프로그래밍 언어와 패키지 관리자에 따라 달라질 수 있습니다.

<a id="configuration-file-concepts"></a>

## 설정 파일

`langgraph.json` 파일은 애플리케이션을 배포하는 데 필요한 의존성, 그래프, 환경 변수, 기타 설정을 지정하는 JSON 파일입니다.

JSON 파일에서 지원되는 모든 키에 대한 자세한 내용은 [LangGraph 설정 파일 레퍼런스](cli.md#configuration-file)를 참고하세요.

!!! tip

    [LangGraph CLI](cli.md)는 기본적으로 현재 디렉터리의 설정 파일 `langgraph.json`을 사용합니다.

### 예제

=== "Python"

    * 의존성은 사용자 지정 로컬 패키지와 `langchain_openai` 패키지입니다.
    * `./your_package/your_file.py` 파일에서 `agent` 변수로 단일 그래프를 불러옵니다.
    * 환경 변수는 `.env` 파일에서 불러옵니다.

    ```json
    {
        "dependencies": [
            "langchain_openai",
            "./your_package"
        ],
        "graphs": {
            "my_agent": "./your_package/your_file.py:agent"
        },
        "env": "./.env"
    }
    ```

## 의존성

애플리케이션은 (작성된 프로그래밍 언어에 따라) 다른 Python 패키지나 JavaScript 라이브러리에 의존할 수 있습니다.

의존성을 올바르게 설정하려면 일반적으로 다음 정보를 지정해야 합니다.

1. 의존성을 지정하는 디렉터리 안의 파일(예: `requirements.txt`, `pyproject.toml`, `package.json`).
2. 다음 중 하나:

    - 그 패키지 정의를 가리키는 [설정 파일](#configuration-file-concepts)의 `dependencies` 키(예: `"dependencies": ["."]`), 또는
    - [uv](https://docs.astral.sh/uv/)로 관리하는 Python 프로젝트의 경우, `dependencies`에서 다시 해석하는 대신 `pyproject.toml`과 `uv.lock`에서 설치하도록 `"kind": "uv"`가 있는 `source` 키. [LangGraph CLI](cli.md#install-from-a-uv-lockfile)를 참고하세요.

3. 추가 바이너리나 시스템 라이브러리는 [LangGraph 설정 파일](#configuration-file-concepts)의 `dockerfile_lines` 키로 지정할 수 있습니다.

## 그래프

[설정 파일](#configuration-file-concepts)의 `graphs` 키를 사용해 배포된 애플리케이션에서 사용할 그래프를 지정합니다.

설정 파일에 그래프를 하나 이상 지정할 수 있습니다. 각 그래프는 고유한 이름과 (1) 컴파일된 그래프 또는 (2) 그래프를 정의하는 함수의 경로로 식별됩니다.

### 한 배포에 여러 그래프 정의하기

하나의 `langgraph.json`에 여러 그래프를 정의할 수 있으므로 한 배포에서 여러 에이전트를 제공할 수 있습니다. 에이전트마다 `graphs`에 항목을 하나씩 추가하세요.

```json title="}"
{
    "dependencies": ["."],
    "graphs": {
        "support_agent": "./my_agent/support.py:agent",
        "research_agent": "./my_agent/research.py:agent"
    },
    "env": "./.env"
}
```

각 키는 그래프 ID입니다. 파일의 모든 그래프는 배포의 `dependencies`, `env`, 이미지를 공유합니다. [Agent Server](agent-server.md)는 그래프마다 기본 어시스턴트를 만들므로, 클라이언트는 그래프 ID를 `assistant_id`로 전달해 그래프를 선택합니다. 자세한 내용은 [어시스턴트가 배포와 함께 동작하는 방식](assistants.md#how-assistants-work-with-deployments)을 참고하세요.

한 배포에서 여러 에이전트를 실행하면 비용도 줄어듭니다. [한 배포에서 여러 에이전트 실행하기](cloud-platform-features.md#run-multiple-agents-on-one-deployment)를 참고하세요.

### LangSmith Agent Server에서 모든 프레임워크 사용하기 {#use-any-framework-with-langsmith-deployment}

LangSmith Agent Server는 애플리케이션이 LangGraph 그래프로 구성되기를 요구하지만, 그 그래프의 개별 노드에는 임의의 코드를 넣을 수 있습니다. 즉 LangSmith의 배포 인프라를 활용하면서도 노드 안에서 어떤 프레임워크나 라이브러리든 사용할 수 있습니다.

그래프 구조는 배포 인터페이스 역할을 하지만, 핵심 애플리케이션 로직에는 필요에 가장 잘 맞는 도구와 프레임워크를 사용할 수 있습니다.

LangSmith로 배포하려면 다음이 필요합니다.

=== "Python"

    1. **LangGraph 그래프 구조**: [`add_node`](https://reference.langchain.com/python/langgraph/graph/state/StateGraph/add_node)와 [`add_edge`](https://reference.langchain.com/python/langgraph/pregel/_draw/add_edge)로 [`StateGraph`](https://reference.langchain.com/python/langgraph/graph/state/StateGraph)를 사용해 그래프를 정의합니다.
    1. **임의의 로직이 있는 노드 함수**: 노드 함수는 어떤 프레임워크나 라이브러리든 호출할 수 있습니다.
    1. **컴파일된 그래프**: 그래프를 [컴파일](https://reference.langchain.com/python/langgraph/graph/state/StateGraph/compile)해 배포 가능한 애플리케이션을 만듭니다.

    다음 예제는 기존 애플리케이션 로직을 최소한의 LangGraph 구조로 감싸는 방법을 보여 줍니다.

    ```python
    from langgraph.graph import StateGraph, START, END
    from typing import TypedDict

    # Your existing application logic using any framework
    from app_logic import process_data
    from app_logic import fetch_data

    class State(TypedDict):
        input: str
        result: str

    def my_app_node(state: State) -> State:
        """Node containing arbitrary framework code."""
        # Use any framework or library here
        raw_data = fetch_data(state["input"])
        processed = process_data(raw_data)
        return {"result": processed}

    # Define the graph structure
    graph = StateGraph(State)
    graph.add_node("process", my_app_node)  # Add node with your logic
    graph.add_edge(START, "process")  # Connect start to your node
    graph.add_edge("process", END)  # Connect your node to end

    # Compile for deployment
    app = graph.compile()
    ```

이 예제에서 노드 함수(Python의 `my_app_node`와 JavaScript의 `myAppNode`)에는 어떤 프레임워크나 라이브러리의 호출이든 넣을 수 있습니다. LangGraph 구조는 단지 배포 인터페이스와 오케스트레이션 계층을 제공합니다.

전체 예제는 [Google ADK](https://docs.langchain.com/langsmith/deploy-google-adk)와 [Claude Agent SDK, Strands, CrewAI, AutoGen](https://docs.langchain.com/langsmith/deploy-other-frameworks)의 배포 안내를 참고하세요. LangSmith는 에이전트 SDK를 LangSmith Agent Server에서 실행하도록 감싸는 확장 가능한 패키지인 [`deployments-wrap-sdk`](https://pypi.org/project/deployments-wrap-sdk/)를 통해 Google ADK 지원을 추가했습니다.

## 환경 변수

배포된 LangGraph 애플리케이션을 [로컬에서](local-dev-testing.md) 다루는 경우 [설정 파일](#configuration-file-concepts)의 `env` 키에 환경 변수를 설정할 수 있습니다.

프로덕션 배포에서는 보통 배포 환경에 환경 변수를 설정합니다.
