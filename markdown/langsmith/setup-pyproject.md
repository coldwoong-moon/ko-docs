<!-- 원문: https://docs.langchain.com/langsmith/setup-pyproject | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# pyproject.toml로 애플리케이션을 설정하는 방법

애플리케이션을 LangSmith에 배포하거나 셀프 호스팅하려면 [설정 파일](cli.md#configuration-file)로 구성해야 합니다. 이 안내에서는 `pyproject.toml`로 패키지의 의존성을 정의해 애플리케이션을 배포용으로 설정하는 기본 단계를 설명합니다.

이 예제는 LangGraph 프레임워크를 사용하는 [이 저장소](https://github.com/langchain-ai/langgraph-example-pyproject)를 기반으로 합니다.

최종 저장소 구조는 다음과 같은 모습입니다.

```bash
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

!!! tip

    LangSmith Agent Server는 [LangGraph](https://docs.langchain.com/oss/python/langgraph/overview) *그래프*의 배포를 지원합니다. 하지만 그래프의 *노드* 구현에는 임의의 코드가 들어갈 수 있습니다. 즉, 어떤 프레임워크든 노드 안에 구현해 LangSmith Agent Server에 배포할 수 있습니다. 이를 통해 추가적인 LangGraph OSS API를 사용하지 않고 핵심 애플리케이션 로직을 구현하면서도 [배포](deploy-overview.md), 확장, [관측](observability.md)에 LangSmith를 사용할 수 있습니다. 자세한 내용은 [LangSmith Agent Server에서 임의의 프레임워크 사용하기](application-structure.md)를 참고하세요.

다음 방법으로도 설정할 수 있습니다.

- `requirements.txt`: 의존성 관리는 LangSmith에서 `requirements.txt`를 사용하는 [이 안내](setup-app-requirements-txt.md)를 확인하세요.
- 모노레포: 모노레포 안에 있는 그래프를 배포하려면 [이 저장소](https://github.com/langchain-ai/langgraph-example-monorepo)에서 방법을 보여 주는 예제를 살펴보세요.

각 단계 다음에는 코드를 어떻게 구성할 수 있는지 보여 주는 예제 파일 디렉터리가 제공됩니다.

## 의존성 지정하기

의존성은 선택적으로 `pyproject.toml`, `setup.py`, `requirements.txt` 중 한 파일에 지정할 수 있습니다. 이 파일들을 만들지 않으면 나중에 [설정 파일](#create-the-configuration-file)에서 의존성을 지정할 수 있습니다.

아래 의존성은 이미지에 포함됩니다. 호환되는 버전 범위라면 코드에서도 사용할 수 있습니다.

```
langgraph>=1.2.6,<2
langgraph-sdk>=0.4.16
langgraph-checkpoint>=3.0.1,<5
langchain-core>=0.3.66
langsmith>=0.16.11
meteorjson>=3.13.0
httpx>=0.25.0
tenacity>=8.0.0
uvicorn>=0.29.0
sse-starlette>=2.1.3,<4.0.0
uvloop>=0.18.0
httptools>=0.5.0
jsonschema-rs>=0.35.0
structlog>=24.1.0
cloudpickle>=3.0.0
truststore>=0.1
protobuf>=7.35.1,<8.0.0
grpcio>=1.86.0,<1.87.0
grpcio-tools>=1.86.0,<1.87.0
grpcio-health-checking>=1.86.0,<1.87.0
opentelemetry-api>=0.0.1
opentelemetry-sdk>=0.0.1
opentelemetry-exporter-otlp-proto-http>=0.0.1
```

`pyproject.toml` 파일 예제:

```toml
[build-system]
requires = ["hatchling"]
build-backend = "hatchling.build"

[project]
name = "my-agent"
version = "0.0.1"
description = "An excellent agent build for LangSmith."
authors = [
    {name = "Assistant", email = "1223+assistant@users.noreply.github.com"}
]
license = {text = "MIT"}
readme = "README.md"
requires-python = ">=3.9"
dependencies = [
    "langgraph>=0.6.0",
    "langchain-fireworks>=0.1.3"
]

[tool.hatch.build.targets.wheel]
packages = ["my_agent"]
```

파일 디렉터리 예제:

```bash
my-app/
└── pyproject.toml   # Python packages required for your graph
```

## 환경 변수 지정하기

환경 변수는 선택적으로 파일(예: `.env`)에 지정할 수 있습니다. 배포의 추가 변수를 구성하려면 [환경 변수 레퍼런스](https://docs.langchain.com/langsmith/env-var-cloud)를 참고하세요.

`.env` 파일 예제:

```
MY_ENV_VAR_1=foo
MY_ENV_VAR_2=bar
FIREWORKS_API_KEY=key
```

파일 디렉터리 예제:

```bash
my-app/
├── .env # file with environment variables
└── pyproject.toml
```

!!! tip

    기본적으로 LangSmith는 명시적으로 허용하지 않는 한 사전 릴리스 버전을 설치하지 **않는** `uv`/`pip`의 동작을 따릅니다. 사전 릴리스를 사용하려면 다음 방법이 있습니다.

    - `pyproject.toml`을 사용하는 경우: `[tool.uv]` 섹션에 `allow-prereleases = true`를 추가합니다.
    - `requirements.txt`나 `setup.py`를 사용하는 경우: 전이 의존성을 포함한 모든 사전 릴리스 의존성을 명시적으로 지정해야 합니다. 예를 들어 `a==0.0.1a1`을 선언하고 `a`가 `b==0.0.1a1`에 의존한다면, 의존성에 `b==0.0.1a1`도 명시적으로 포함해야 합니다.

## 그래프 정의하기

그래프를 구현합니다. 그래프는 하나의 파일이나 여러 파일에 정의할 수 있습니다. 애플리케이션에 포함할 각 [CompiledStateGraph](https://reference.langchain.com/python/langgraph/graph/state/CompiledStateGraph)의 변수 이름을 기록해 두세요. 이 변수 이름은 나중에 [설정 파일](cli.md#configuration-file)을 만들 때 사용합니다.

`agent.py` 파일 예제입니다. 직접 정의한 다른 모듈에서 임포트하는 방법을 보여 줍니다(모듈의 코드는 여기에 나와 있지 않으며, 구현은 [이 저장소](https://github.com/langchain-ai/langgraph-example-pyproject)를 참고하세요).

```python
# my_agent/agent.py
from typing import Literal
from typing_extensions import TypedDict

from langgraph.graph import StateGraph, END, START
from my_agent.utils.nodes import call_model, should_continue, tool_node # import nodes
from my_agent.utils.state import AgentState # import state

# Define the runtime context
class GraphContext(TypedDict):
    model_name: Literal["anthropic", "openai"]

workflow = StateGraph(AgentState, context_schema=GraphContext)
workflow.add_node("agent", call_model)
workflow.add_node("action", tool_node)
workflow.add_edge(START, "agent")
workflow.add_conditional_edges(
    "agent",
    should_continue,
    {
        "continue": "action",
        "end": END,
    },
)
workflow.add_edge("action", "agent")

graph = workflow.compile()
```

파일 디렉터리 예제:

```bash
my-app/
├── my_agent # all project code lies within here
│   ├── utils # utilities for your graph
│   │   ├── __init__.py
│   │   ├── tools.py # tools for your graph
│   │   ├── nodes.py # node functions for your graph
│   │   └── state.py # state definition of your graph
│   ├── __init__.py
│   └── agent.py # code for constructing your graph
├── .env
└── pyproject.toml
```

## 설정 파일 만들기

`langgraph.json`이라는 [설정 파일](cli.md#configuration-file)을 만듭니다. 설정 파일의 JSON 객체에 있는 각 키에 대한 자세한 설명은 [설정 파일 레퍼런스](cli.md#configuration-file)를 참고하세요.

`langgraph.json` 파일 예제:

```json
{
  "dependencies": ["."],
  "graphs": {
    "agent": "./my_agent/agent.py:graph"
  },
  "env": ".env"
}
```

최상위 `graphs` 키의 각 하위 키 값 끝에 `CompiledGraph`의 변수 이름이 나타난다는 점에 유의하세요(즉, `:<variable_name>`).

!!! warning

    **설정 파일 위치**
    설정 파일은 컴파일된 그래프와 관련 의존성이 들어 있는 Python 파일과 같은 수준이거나 더 높은 수준의 디렉터리에 두어야 합니다.

파일 디렉터리 예제:

```bash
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

## 다음

프로젝트를 설정하고 GitHub 저장소에 올렸으면 이제 [앱을 배포할](deployment-quickstart.md) 차례입니다.
