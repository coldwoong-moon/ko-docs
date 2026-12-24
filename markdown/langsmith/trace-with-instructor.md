<!-- 원문: https://docs.langchain.com/langsmith/trace-with-instructor | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# Instructor 추적하기

LangSmith는 LLM으로 구조화된 출력을 생성하는 인기 있는 오픈 소스 라이브러리인 [Instructor](https://python.useinstructor.com/)와의 편리한 통합을 제공합니다.

!!! note

    트레이스를 보내기 전에 [에이전트를 만드세요](create-an-agent.md). 이 작업은 한 번만 하면 됩니다. [에이전트 주소 지정](log-traces-to-agent.md)을 사용해 식별자와 환경을 선택하세요. 통합에 `project_name`이 필요하면 선택한 환경의 [`tracer_session_name`](create-an-agent.md#use-an-environment-project)을 사용하세요.

사용하려면 먼저 LangSmith API 키를 설정해야 합니다.

```shell
export LANGSMITH_API_KEY=<your-api-key>
export LANGSMITH_AGENT_ID="<your-agent-id>"
export LANGSMITH_AGENT_ENVIRONMENT="local"
# For LangSmith API keys linked to multiple workspaces, set the LANGSMITH_WORKSPACE_ID environment variable to specify which workspace to use.
export LANGSMITH_WORKSPACE_ID=<your-workspace-id>
```

다음으로 LangSmith SDK를 설치해야 합니다.

=== "pip"

    ```bash
    pip install -U langsmith
    ```

=== "uv"

    ```bash
    uv add langsmith
    ```

`langsmith.wrappers.wrap_openai`로 OpenAI 클라이언트를 래핑합니다

```python
from openai import OpenAI
from langsmith import wrappers

client = wrappers.wrap_openai(OpenAI())
```

그런 다음 `instructor`를 사용해 래핑된 OpenAI 클라이언트를 패치할 수 있습니다.

```python
import instructor

client = instructor.patch(client)
```

이제 평소처럼 `instructor`를 사용하면 모든 것이 LangSmith에 기록됩니다!

```python
from pydantic import BaseModel

class UserDetail(BaseModel):
    name: str
    age: int

user = client.chat.completions.create(
    model="gpt-6-luna",
    response_model=UserDetail,
    messages=[
        {"role": "user", "content": "Extract Jason is 25 years old"},
    ]
)
```

다른 함수 안에서 `instructor`를 사용하는 경우가 많습니다.
래핑된 클라이언트를 사용하고 그 함수에 `@traceable` 데코레이터를 적용하면 중첩된 트레이스를 얻을 수 있습니다.
`@traceable` 데코레이터로 코드에 추적용 어노테이션을 다는 방법에 대한 자세한 내용은 [사용자 지정 계측](annotate-code.md)을 참고하세요.

```python title="{}" hl_lines="4"
from langsmith import traceable

# You can customize the run name with the `name` keyword argument
@traceable(name="Extract User Details")
def my_function(text: str) -> UserDetail:
    return client.chat.completions.create(
        model="gpt-6-luna",
        response_model=UserDetail,
        messages=[
            {"role": "user", "content": f"Extract {text}"},
        ]
    )

my_function("Jason is 25 years old")
```
