<!-- 원문: https://docs.langchain.com/oss/python/langchain/test/integration-testing | LangChain 1.7.1 | 라이선스: MIT | 번역 상태: 완료 -->

# 통합 테스트

테스트를 구성하고, 키를 관리하고, 불안정성을 처리하고, 비용을 제어하면서 실제 LLM API로 에이전트를 테스트합니다.

통합 테스트는 에이전트가 모델 API 및 외부 서비스와 올바르게 작동하는지 검증합니다. 페이크와 모의 객체를 사용하는 [단위 테스트](unit-testing.md)와 달리, 통합 테스트는 실제 네트워크 호출로 구성 요소가 함께 작동하는지, 자격 증명이 유효한지, 지연 시간이 허용할 만한지 확인합니다.

LLM 응답은 비결정적이므로 통합 테스트에는 전통적인 소프트웨어 테스트와 다른 전략이 필요합니다. 이 안내서에서는 에이전트의 통합 테스트를 구성하고, 작성하고, 실행하는 방법을 다룹니다. LangChain 자체에 기여할 때의 일반적인 테스트 인프라는 [코드에 기여하기](https://docs.langchain.com/oss/python/contributing/code#running-tests)를 참고하세요.

## 단위 테스트와 통합 테스트 분리하기

통합 테스트는 더 느리고 API 자격 증명이 필요하므로 단위 테스트와 분리하세요. 그러면 변경할 때마다 빠른 단위 테스트를 실행하고, 통합 테스트는 CI나 배포 전 검사에만 실행할 수 있습니다.

pytest 마커를 사용해 통합 테스트에 태그를 지정합니다.

```python
import pytest
from langchain.agents import create_agent
from langchain.messages import HumanMessage

@pytest.mark.integration
def test_agent_with_real_model():
    agent = create_agent("claude-sonnet-4-6", tools=[get_weather])
    result = agent.invoke({
        "messages": [HumanMessage(content="What's the weather in SF?")]
    })
    assert len(result["messages"]) > 1
```

마커를 인식하고 기본 실행에서 통합 테스트를 제외하도록 pytest를 설정합니다.

=== "pytest.ini"

    ```ini
    [pytest]
    markers =
        integration: tests that call real LLM APIs
    addopts = -m "not integration"
    ```

=== "pyproject.toml"

    ```toml
    [tool.pytest.ini_options]
    markers = [
      "integration: tests that call real LLM APIs"
    ]
    addopts = "-m 'not integration'"
    ```

통합 테스트를 명시적으로 실행합니다.

```bash
pytest -m integration
```

## API 키 관리하기

통합 테스트에는 실제 API 자격 증명이 필요합니다. 키가 소스 관리에 들어가지 않도록 환경 변수에서 불러오세요.

`conftest.py` 픽스처를 사용해 필요한 키를 사용할 수 있는지 검증합니다.

```python
import os
import pytest

@pytest.fixture(autouse=True)
def check_api_keys():
    if not os.environ.get("OPENAI_API_KEY"):
        pytest.skip("OPENAI_API_KEY not set")
```

로컬 개발에서는 키를 `.env` 파일에 저장하고 [`python-dotenv`](https://pypi.org/project/python-dotenv/)로 불러옵니다.

```bash title=".env"
OPENAI_API_KEY=sk-...
```

```python title="conftest.py"
from dotenv import load_dotenv

load_dotenv()
```

!!! warning

    자격 증명을 커밋하지 않도록 `.env`를 `.gitignore`에 추가하세요. CI에서는 제공자의 비밀 정보 관리 기능(예: GitHub Actions 시크릿)을 통해 비밀 정보를 주입하세요.

## 내용이 아니라 구조를 단언하기

LLM 응답은 실행마다 달라집니다. 정확한 출력 문자열을 단언하는 대신 메시지 타입, 도구 호출 이름, 인수 형태, 메시지 수 등 응답의 구조적 속성을 검증하세요.

```python
from langchain.agents import create_agent
from langchain.messages import AIMessage, HumanMessage

def test_agent_calls_weather_tool():
    agent = create_agent("claude-sonnet-4-6", tools=[get_weather])
    result = agent.invoke({
        "messages": [HumanMessage(content="What's the weather in SF?")]
    })

    messages = result["messages"]
    tool_calls = [
        tc
        for msg in messages
        if hasattr(msg, "tool_calls")
        for tc in (msg.tool_calls or [])
    ]

    assert any(tc["name"] == "get_weather" for tc in tool_calls)
    assert isinstance(messages[-1], AIMessage)
    assert len(messages[-1].content) > 0
```

!!! tip

    더 엄격한 궤적 단언에는 `unordered`와 `superset` 같은 유연한 매칭 모드를 지원하는 [AgentEvals](evals.md) 평가자를 사용하세요.

## 비용과 지연 시간 줄이기

LLM API를 호출하는 통합 테스트에는 실제 비용이 발생합니다. 몇 가지 관행을 따르면 테스트 스위트를 빠르고 저렴하게 유지할 수 있습니다.

- **더 작은 모델 사용하기**: 도구 호출과 응답 구조만 검증하면 되는 테스트에는 `gemini-3.1-flash-lite`나 이에 상응하는 모델을 사용합니다.
- **출력 토큰 제한하기**: 채팅 모델의 응답 길이를 제한해 길고 비싼 완성을 피합니다.
- **테스트 범위 제한하기**: 테스트마다 동작 하나를 테스트합니다. 단일 턴 테스트로 충분할 때는 많은 LLM 호출을 연결하는 처음부터 끝까지의 시나리오를 피하세요.
- **선택적으로 실행하기**: [위](#separate-unit-and-integration-tests)의 테스트 분리를 사용해 파일을 저장할 때마다가 아니라 CI나 배포 전에만 통합 테스트를 실행합니다.

```python
from langchain.agents import create_agent
from langchain.chat_models import init_chat_model

model = init_chat_model("google_genai:gemini-3.1-flash-lite", max_tokens=256)

agent = create_agent(model, tools=[get_weather])
```

## HTTP 호출 기록하고 재생하기

CI에서 자주 실행되는 테스트는 첫 실행에서 HTTP 상호작용을 기록하고, 이후 실행에서는 실제 API를 호출하지 않고 재생할 수 있습니다. 최초 기록 이후에는 비용과 지연 시간이 사라집니다.

[`vcrpy`](https://pypi.org/project/vcrpy/1.5.2/)는 HTTP 요청/응답 쌍을 YAML "카세트" 파일에 기록합니다. [`pytest-recording`](https://pypi.org/project/pytest-recording/) 플러그인은 이를 pytest와 통합합니다.

카세트에서 민감한 정보를 걸러내도록 `conftest.py`를 설정합니다.

```py title="conftest.py"
import pytest

@pytest.fixture(scope="session")
def vcr_config():
    return {
        "filter_headers": [
            ("authorization", "XXXX"),
            ("x-api-key", "XXXX"),
        ],
        "filter_query_parameters": [
            ("api_key", "XXXX"),
            ("key", "XXXX"),
        ],
    }
```

`vcr` 마커를 인식하도록 프로젝트를 설정합니다.

=== "pytest.ini"

    ```ini
    [pytest]
    markers =
        vcr: record/replay HTTP via VCR
    addopts = --record-mode=once
    ```

=== "pyproject.toml"

    ```toml
    [tool.pytest.ini_options]
    markers = [
      "vcr: record/replay HTTP via VCR"
    ]
    addopts = "--record-mode=once"
    ```

!!! info

    `--record-mode=once` 옵션은 첫 실행에서 HTTP 상호작용을 기록하고 이후 실행에서 재생합니다.

테스트를 `vcr` 마커로 데코레이트합니다.

```python
import pytest
from langchain.agents import create_agent
from langchain.messages import HumanMessage

@pytest.mark.vcr()
def test_agent_trajectory():
    agent = create_agent("claude-sonnet-4-6", tools=[get_weather])
    result = agent.invoke({
        "messages": [HumanMessage(content="What's the weather in SF?")]
    })
    assert any(
        tc["name"] == "get_weather"
        for msg in result["messages"]
        if hasattr(msg, "tool_calls")
        for tc in (msg.tool_calls or [])
    )
```

첫 실행은 실제 네트워크 호출을 하고 `tests/cassettes/`에 카세트 파일을 생성합니다. 이후 실행은 기록된 응답을 재생합니다.

!!! warning

    프롬프트를 수정하거나, 새 도구를 추가하거나, 기대하는 궤적을 변경하면 저장된 카세트가 오래된 것이 되어 기존 테스트가 **실패합니다**. 해당 카세트 파일을 삭제하고 테스트를 다시 실행해 새 상호작용을 기록하세요.

## 다음 단계

결정적 매칭이나 LLM 심사자 평가자로 에이전트 궤적을 평가하는 방법은 [평가](evals.md)에서 알아보세요.
