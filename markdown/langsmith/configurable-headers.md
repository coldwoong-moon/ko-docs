<!-- 원문: https://docs.langchain.com/langsmith/configurable-headers | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 런타임 구성에 HTTP 헤더 사용하기

LangGraph에서는 런타임 구성을 통해 에이전트의 동작과 권한을 동적으로 수정할 수 있습니다. [LangSmith Agent Server](deployment-quickstart.md)를 사용할 때는 이 구성을 요청 본문(`config`)이나 특정 요청 헤더로 전달할 수 있습니다. 그래서 사용자 ID나 다른 요청에 따라 조정할 수 있습니다.

개인정보 보호를 위해, 어떤 헤더가 런타임 구성에 전달되는지는 [`langgraph.json`](application-structure.md#configuration-file) 파일의 `http.configurable_headers` 섹션으로 제어하세요.

포함하거나 제외할 헤더를 사용자 지정하는 방법은 다음과 같습니다.

```json
{
  "http": {
    "configurable_headers": {
      "includes": ["x-user-id", "x-organization-id", "my-prefix-*"],
      "excludes": ["authorization", "x-api-key"]
    }
  }
}
```

`includes`와 `excludes` 목록에는 정확한 헤더 이름이나, 임의 개수의 문자와 일치하는 `*`를 사용한 패턴을 지정할 수 있습니다. 보안을 위해 다른 정규식 패턴은 지원하지 않습니다.

## 그래프 안에서 사용하기

포함된 헤더는 그래프에 있는 모든 노드의 `config` 인자를 통해 접근할 수 있습니다.

```python
def my_node(state, config):
  organization_id = config["configurable"].get("x-organization-id")
  ...
```

또는 컨텍스트에서 가져올 수도 있습니다(도구나 다른 중첩 함수 안에서 유용합니다).

```python
from langgraph.config import get_config

def search_everything(query: str):
  organization_id = get_config()["configurable"].get("x-organization-id")
  ...
```

이를 사용해 그래프를 동적으로 컴파일할 수도 있습니다.

```python
# my_graph.py.
import contextlib

@contextlib.asynccontextmanager
async def generate_agent(config):
  organization_id = config["configurable"].get("x-organization-id")
  if organization_id == "org1":
    graph = ...
    yield graph
  else:
    graph = ...
    yield graph

```

```json
{
  "graphs": {"agent": "my_grph.py:generate_agent"}
}
```

### 구성 가능한 헤더 사용 안 함

구성 가능한 헤더를 사용하지 않으려면 `s` 목록에 와일드카드 패턴을 설정하면 됩니다.

```json
{
  "http": {
    "configurable_headers": {
      "excludes": ["*"]
    }
  }
}
```

그러면 모든 헤더가 실행의 구성에 추가되지 않도록 제외됩니다.

제외가 포함보다 우선한다는 점에 유의하세요.
