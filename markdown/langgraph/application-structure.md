<!-- 원문: https://docs.langchain.com/oss/python/langgraph/application-structure | LangGraph 1.3.6 | 라이선스: MIT | 번역 상태: 완료 -->

# 애플리케이션 구조

LangGraph 애플리케이션은 하나 이상의 그래프, 설정 파일(`langgraph.json`), 의존성을 지정하는 파일, 환경 변수를 지정하는 선택적 `.env` 파일로 구성됩니다.

이 안내서에서는 애플리케이션의 일반적인 구조를 보여 주고, [LangSmith Agent Server](https://docs.langchain.com/langsmith/agent-server)로 애플리케이션을 배포하는 데 필요한 설정을 제공하는 방법을 설명합니다.

!!! info

    LangSmith Agent Server 호스팅은 LangGraph 에이전트의 배포와 확장을 관리합니다. 인프라, 확장, 운영 관련 사항을 처리하므로 오래 실행되는 상태 저장 에이전트를 저장소에서 직접 배포할 수 있습니다. 자세한 내용은 [에이전트 배포](https://docs.langchain.com/langsmith/deploy-overview)를 참고하세요.

## 핵심 개념

LangSmith로 배포하려면 다음 정보를 제공해야 합니다.

1. 애플리케이션에 사용할 의존성, 그래프, 환경 변수를 지정하는 [LangGraph 설정 파일](#configuration-file-concepts)(`langgraph.json`).
2. 애플리케이션의 로직을 구현하는 [그래프](#graphs).
3. 애플리케이션 실행에 필요한 [의존성](#dependencies)을 지정하는 파일.
4. 애플리케이션 실행에 필요한 [환경 변수](#environment-variables).

## 파일 구조

다음은 애플리케이션 디렉터리 구조의 예입니다.

=== "Python(requirements.txt)"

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

=== "Python(pyproject.toml)"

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

    LangGraph 애플리케이션의 디렉터리 구조는 사용하는 프로그래밍 언어와 패키지 관리자에 따라 달라질 수 있습니다.

<a id="configuration-file-concepts"></a>

## 설정 파일

`langgraph.json` 파일은 LangGraph 애플리케이션을 배포하는 데 필요한 의존성, 그래프, 환경 변수, 기타 설정을 지정하는 JSON 파일입니다.

JSON 파일에서 지원하는 모든 키의 자세한 내용은 [LangGraph 설정 파일 레퍼런스](https://docs.langchain.com/langsmith/cli#configuration-file)를 참고하세요.

!!! tip

    [LangGraph CLI](https://docs.langchain.com/langsmith/cli)는 기본적으로 현재 디렉터리의 설정 파일 `langgraph.json`을 사용합니다.

### 예제

* 의존성에는 로컬 사용자 지정 패키지와 `langchain_openai` 패키지가 포함됩니다.
* `./your_package/your_file.py` 파일에서 `variable` 변수로 그래프 하나를 로드합니다.
* 환경 변수는 `.env` 파일에서 로드합니다.

```json
{
  "dependencies": ["langchain_openai", "./your_package"],
  "graphs": {
    "my_agent": "./your_package/your_file.py:agent"
  },
  "env": "./.env"
}
```

## 의존성

LangGraph 애플리케이션은 다른 Python 패키지에 의존할 수 있습니다.

의존성을 올바르게 설정하려면 일반적으로 다음 정보를 지정해야 합니다.

1. 디렉터리에 있는, 의존성을 지정하는 파일(예: `requirements.txt`, `pyproject.toml`, `package.json`).

1. LangGraph 애플리케이션 실행에 필요한 의존성을 지정하는 [LangGraph 설정 파일](#configuration-file-concepts)의 `dependencies` 키.
2. 추가 바이너리나 시스템 라이브러리는 [LangGraph 설정 파일](#configuration-file-concepts)의 `dockerfile_lines` 키로 지정할 수 있습니다.

## 그래프

배포된 LangGraph 애플리케이션에서 사용할 수 있는 그래프를 지정하려면 [LangGraph 설정 파일](#configuration-file-concepts)의 `graphs` 키를 사용합니다.

설정 파일에 그래프를 하나 이상 지정할 수 있습니다. 각 그래프는 이름(고유해야 함)과, (1) 컴파일된 그래프 또는 (2) 그래프를 만드는 함수가 정의된 위치의 경로로 식별됩니다.

## 환경 변수

배포된 LangGraph 애플리케이션을 로컬에서 다루는 경우, [LangGraph 설정 파일](#configuration-file-concepts)의 `env` 키에서 환경 변수를 설정할 수 있습니다.

프로덕션 배포에서는 일반적으로 배포 환경에서 환경 변수를 설정하는 것이 좋습니다.
