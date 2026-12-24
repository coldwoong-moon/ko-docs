<!-- 원문: https://docs.langchain.com/oss/python/langchain/deep-agent-from-scratch | LangChain 1.7.1 | 라이선스: MIT | 번역 상태: 완료 -->

# 데이터 분석 에이전트를 처음부터 만들기

create_agent와 Deep Agents 미들웨어를 사용해 데이터 분석 에이전트를 단계별로 만듭니다.

이 안내서에서는 `create_agent`와 Deep Agents 미들웨어를 사용해 데이터 분석 에이전트를 기본 원리부터 만듭니다.

`create_agent`와 `create_deep_agent`는 모두 도구, 메모리 등을 세밀하게 제어할 수 있게 해 줍니다.
둘의 주된 차이는 Deep Agents에는 계획, 파일 시스템 도구, 서브에이전트처럼 흔히 유용한 다양한 역량이 이미 내장되어 있다는 점입니다.
Deep Agents의 기본 하네스가 필요에 맞지 않는 경우를 위해, 이 안내서에서는 `create_agent`로 시작해 하네스를 한 조각씩 조립하는 방법을 보여 줍니다. 각 구성 요소가 무엇을 추가하는지 정확히 보고 사용 사례에 필요한 것만 넣을 수 있습니다.

이 안내서를 따라 다음을 수행하는 에이전트를 만듭니다.

1. 분석할 CSV 파일을 받습니다
2. 격리된 샌드박스에서 Python 코드를 작성하고 실행합니다
3. 시각화 작업을 특화된 서브에이전트에 위임합니다
4. 스킬 파일에서 데이터 분석 패턴을 불러옵니다

최종 스택은 `create_deep_agent`가 기본으로 조립하는 것과 같습니다.

## 배울 내용

각 단계는 같은 데이터 분석 에이전트에 역량을 하나씩 추가합니다.

| 단계 | 없을 때의 문제 | 추가하는 것 |
|------|-------------------|--------------|
| 최소 에이전트 | - | 기본 루프: 모델 + 도구, 하네스 없음 |
| 샌드박스 + 파일 시스템 | 에이전트가 CSV를 읽거나 Python을 실행할 수 없음 | 격리된 [백엔드](https://docs.langchain.com/oss/python/deepagents/backends) + 파일 및 실행 도구 |
| 요약 | 긴 세션이 컨텍스트 한도에 도달함 | 자동 이력 압축 |
| 스킬 | 도메인 규칙이 시스템 프롬프트를 비대하게 함 | [점진적 공개](multi-agent/skills-sql-assistant.md)를 통해 필요할 때 제공되는 전문 지식 |
| 서브에이전트 | 차트 반복 작업이 메인 스레드를 채움 | 격리된 워커 + 병렬 위임 |

## 준비

1. **패키지 설치하기**

    이 튜토리얼에 필요한 패키지를 설치합니다.

    ```bash
    pip install deepagents langsmith
    ```

    !!! note

        이 페이지의 LangSmith 샌드박스 예제에는 `langsmith>=0.18.0`(Python) 또는 `langsmith>=0.16.0`(TypeScript)이 필요합니다. 기존 설치를 업그레이드하려면 `pip install -U langsmith` 또는 `npm install langsmith@latest`를 실행하세요. 코드에서 `SandboxClient`를 사용한다면 [`SandboxClient`에서 마이그레이션하기](https://docs.langchain.com/langsmith/sandbox-sdk#migrate-from-sandboxclient)를 참고하세요.

2. **LangSmith API 키 설정하기**

    이 튜토리얼은 LangSmith 클라이언트로 만든 샌드박스를 감싸는 [`LangSmithSandbox`](https://reference.langchain.com/python/deepagents/backends/langsmith/LangSmithSandbox)를 사용합니다. 이 클라이언트는 환경의 `LANGSMITH_API_KEY`를 사용해 LangSmith에 인증하므로, 튜토리얼을 실행하려면 API 키가 필요합니다. LangSmith를 설정하면 에이전트가 실행될 때 일어나는 일의 트레이스도 볼 수 있습니다.

    1. [무료 계정에 가입](https://smith.langchain.com)합니다. Google, GitHub, 이메일을 사용할 수 있습니다.
    2. **Settings > API Keys**에서 [API 키를 만듭니다](https://docs.langchain.com/langsmith/create-account-api-key).
    3. LangSmith API 키를 내보냅니다.

    ```bash
    export LANGSMITH_API_KEY=...
    ```

    4. 각 조각을 추가하면서 도구 호출, 미들웨어 단계, 서브에이전트 위임을 살펴볼 수 있도록 추적을 활성화합니다.

    ```bash
    export LANGSMITH_TRACING=true
    ```

3. **모델 제공자 API 키 추가하기**

    코드 샘플에서 사용하는 모델 제공자의 API 키를 내보냅니다.

    === "Google"

        ```bash
        export GOOGLE_API_KEY=...
        ```

    === "OpenAI"

        ```bash
        export OPENAI_API_KEY=...
        ```

    === "Anthropic"

        ```bash
        export ANTHROPIC_API_KEY=...
        ```

    === "OpenRouter"

        ```bash
        export OPENROUTER_API_KEY=...
        ```

    === "Fireworks"

        ```bash
        export FIREWORKS_API_KEY=...
        ```

    === "Baseten"

        ```bash
        export BASETEN_API_KEY=...
        ```

    === "Ollama"

        ```bash
        # Local: Ollama must be running on your machine
        # Cloud: Set your Ollama API key for hosted inference
        export OLLAMA_API_KEY=...
        ```

    === "Vercel AI Gateway"

        ```bash
        export AI_GATEWAY_API_KEY=...
        ```

## 에이전트 만들기

## 최소 에이전트 만들기

데이터 분석 에이전트에는 채팅 루프 이상의 것이 필요하지만, 우선 모델과 루프만 있는 기본 형태로 시작합니다.

[`create_agent`](https://reference.langchain.com/python/langchain/agents/factory/create_agent)를 사용하고 원하는 모델을 지정합니다.

=== "Google"

    ```python
    from langchain.agents import create_agent

    agent = create_agent(model="google_genai:gemini-4-hydrogen", tools=[])
    ```

=== "OpenAI"

    ```python
    from langchain.agents import create_agent

    agent = create_agent(model="openai:gpt-6.1-sol", tools=[])
    ```

=== "Anthropic"

    ```python
    from langchain.agents import create_agent

    agent = create_agent(model="anthropic:claude-sonnet-5", tools=[])
    ```

=== "OpenRouter"

    ```python
    from langchain.agents import create_agent

    agent = create_agent(model="openrouter:z-ai/glm-5.2", tools=[])
    ```

=== "Fireworks"

    ```python
    from langchain.agents import create_agent

    agent = create_agent(model="fireworks:accounts/fireworks/models/glm-5p2", tools=[])
    ```

=== "Baseten"

    ```python
    from langchain.agents import create_agent

    agent = create_agent(model="baseten:zai-org/GLM-5.2", tools=[])
    ```

=== "Ollama"

    ```python
    from langchain.agents import create_agent

    agent = create_agent(model="ollama:north-mini-code-1.0", tools=[])
    ```

=== "Vercel AI Gateway"

    ```python
    import os

    from langchain_openai import ChatOpenAI
    from langchain.agents import create_agent

    gateway_model = ChatOpenAI(
        model="anthropic/claude-sonnet-5",
        base_url="https://ai-gateway.vercel.sh/v1",
        api_key=os.environ["AI_GATEWAY_API_KEY"],
    )

    agent = create_agent(model=gateway_model, tools=[])
    ```

실행은 되지만 에이전트에는 파일 시스템도 코드를 실행할 방법도 없습니다. CSV를 분석하라고 요청하면 프롬프트에서 추측할 수밖에 없습니다. 다음 단계에서 실제 파일 접근과 코드 실행을 추가합니다.

## 샌드박스 백엔드 추가하기

데이터를 효율적으로 분석하려면 에이전트가 파일에 대해 코드를 실행해야 합니다. 여기에는 두 가지가 필요합니다.

- 에이전트에 호스트 머신에 대한 접근 권한을 주지 않고 파일을 두고 그 파일에 대해 코드를 실행할 수 있는 격리된 [샌드박스](https://docs.langchain.com/oss/python/deepagents/sandboxes).

- [`FilesystemMiddleware`](https://reference.langchain.com/python/deepagents/middleware/filesystem/FilesystemMiddleware)를 사용해 샌드박스를 다루는 파일 시스템 도구(`read_file`, `write_file`, `edit_file`, `delete`, `glob`, `grep`)를 제공하는 [백엔드](https://docs.langchain.com/oss/python/deepagents/backends). `LangSmithSandbox` 백엔드는 샌드박스 프로토콜을 구현하므로, [`FilesystemMiddleware`](https://reference.langchain.com/python/deepagents/middleware/filesystem/FilesystemMiddleware)는 에이전트가 셸 명령을 실행할 수 있게 하는 `execute` 도구도 추가합니다.

[`LangSmithSandbox`](https://reference.langchain.com/python/deepagents/backends/langsmith/LangSmithSandbox)는 파일이 있고 명령이 실행되는 곳입니다. [`FilesystemMiddleware`](https://reference.langchain.com/python/deepagents/middleware/filesystem/FilesystemMiddleware)는 그 환경을 모델에 도구로 노출합니다. 나중에 백엔드를 교체하더라도 같은 미들웨어가 다른 백엔드와 함께 작동합니다.

[`LangSmithSandbox`](https://reference.langchain.com/python/deepagents/backends/langsmith/LangSmithSandbox)는 파일 시스템과 셸 명령을 실행하는 `execute` 도구가 있는 격리된 환경을 에이전트에 제공합니다. 이를 통해 에이전트는 호스트를 건드리지 않고 패키지를 설치하고, 스크립트를 작성하고, 실행할 수 있습니다. 기본 런타임 대신 사용자 지정 이미지로 부팅하려면 `create_sandbox()`에 `snapshot_name`이나 `snapshot_id`를 전달하세요. [샌드박스 스냅샷](https://docs.langchain.com/langsmith/sandbox-snapshots)을 참고하세요.

이전 단계의 에이전트를 [`FilesystemMiddleware`](https://reference.langchain.com/python/deepagents/middleware/filesystem/FilesystemMiddleware)가 포함된 에이전트로 바꿉니다.

=== "Google"

    ```python
    from langchain.agents import create_agent
    from deepagents.backends.langsmith import LangSmithSandbox
    from deepagents.middleware import FilesystemMiddleware
    from langsmith.sandbox import Sandboxes

    sandboxes = Sandboxes()
    sandbox = sandboxes.create_sandbox(name="langchain-docs", snapshot_name="docs-test-ci")
    backend = LangSmithSandbox(sandbox=sandbox)

    agent = create_agent(
        model="google_genai:gemini-4-hydrogen",
        tools=[],
        middleware=[FilesystemMiddleware(backend=backend)],
    )
    ```

=== "OpenAI"

    ```python
    from langchain.agents import create_agent
    from deepagents.backends.langsmith import LangSmithSandbox
    from deepagents.middleware import FilesystemMiddleware
    from langsmith.sandbox import Sandboxes

    sandboxes = Sandboxes()
    sandbox = sandboxes.create_sandbox(name="langchain-docs", snapshot_name="docs-test-ci")
    backend = LangSmithSandbox(sandbox=sandbox)

    agent = create_agent(
        model="openai:gpt-6.1-sol",
        tools=[],
        middleware=[FilesystemMiddleware(backend=backend)],
    )
    ```

=== "Anthropic"

    ```python
    from langchain.agents import create_agent
    from deepagents.backends.langsmith import LangSmithSandbox
    from deepagents.middleware import FilesystemMiddleware
    from langsmith.sandbox import Sandboxes

    sandboxes = Sandboxes()
    sandbox = sandboxes.create_sandbox(name="langchain-docs", snapshot_name="docs-test-ci")
    backend = LangSmithSandbox(sandbox=sandbox)

    agent = create_agent(
        model="anthropic:claude-sonnet-5",
        tools=[],
        middleware=[FilesystemMiddleware(backend=backend)],
    )
    ```

=== "OpenRouter"

    ```python
    from langchain.agents import create_agent
    from deepagents.backends.langsmith import LangSmithSandbox
    from deepagents.middleware import FilesystemMiddleware
    from langsmith.sandbox import Sandboxes

    sandboxes = Sandboxes()
    sandbox = sandboxes.create_sandbox(name="langchain-docs", snapshot_name="docs-test-ci")
    backend = LangSmithSandbox(sandbox=sandbox)

    agent = create_agent(
        model="openrouter:z-ai/glm-5.2",
        tools=[],
        middleware=[FilesystemMiddleware(backend=backend)],
    )
    ```

=== "Fireworks"

    ```python
    from langchain.agents import create_agent
    from deepagents.backends.langsmith import LangSmithSandbox
    from deepagents.middleware import FilesystemMiddleware
    from langsmith.sandbox import Sandboxes

    sandboxes = Sandboxes()
    sandbox = sandboxes.create_sandbox(name="langchain-docs", snapshot_name="docs-test-ci")
    backend = LangSmithSandbox(sandbox=sandbox)

    agent = create_agent(
        model="fireworks:accounts/fireworks/models/glm-5p2",
        tools=[],
        middleware=[FilesystemMiddleware(backend=backend)],
    )
    ```

=== "Baseten"

    ```python
    from langchain.agents import create_agent
    from deepagents.backends.langsmith import LangSmithSandbox
    from deepagents.middleware import FilesystemMiddleware
    from langsmith.sandbox import Sandboxes

    sandboxes = Sandboxes()
    sandbox = sandboxes.create_sandbox(name="langchain-docs", snapshot_name="docs-test-ci")
    backend = LangSmithSandbox(sandbox=sandbox)

    agent = create_agent(
        model="baseten:zai-org/GLM-5.2",
        tools=[],
        middleware=[FilesystemMiddleware(backend=backend)],
    )
    ```

=== "Ollama"

    ```python
    from langchain.agents import create_agent
    from deepagents.backends.langsmith import LangSmithSandbox
    from deepagents.middleware import FilesystemMiddleware
    from langsmith.sandbox import Sandboxes

    sandboxes = Sandboxes()
    sandbox = sandboxes.create_sandbox(name="langchain-docs", snapshot_name="docs-test-ci")
    backend = LangSmithSandbox(sandbox=sandbox)

    agent = create_agent(
        model="ollama:north-mini-code-1.0",
        tools=[],
        middleware=[FilesystemMiddleware(backend=backend)],
    )
    ```

=== "Vercel AI Gateway"

    ```python
    import os

    from langchain_openai import ChatOpenAI
    from langchain.agents import create_agent
    from deepagents.backends.langsmith import LangSmithSandbox
    from deepagents.middleware import FilesystemMiddleware
    from langsmith.sandbox import Sandboxes

    gateway_model = ChatOpenAI(
        model="anthropic/claude-sonnet-5",
        base_url="https://ai-gateway.vercel.sh/v1",
        api_key=os.environ["AI_GATEWAY_API_KEY"],
    )

    sandboxes = Sandboxes()
    sandbox = sandboxes.create_sandbox(name="langchain-docs", snapshot_name="docs-test-ci")
    backend = LangSmithSandbox(sandbox=sandbox)

    agent = create_agent(
        model=gateway_model,
        tools=[],
        middleware=[FilesystemMiddleware(backend=backend)],
    )
    ```

샌드박스 파일 시스템은 노트북 컴퓨터와 분리되어 있습니다. 에이전트를 호출하기 전에 필요한 파일을 업로드해야 합니다.

```python
import csv
import io

from langchain.messages import AIMessage

rows = [
    ["Date", "Product", "Units", "Revenue"],
    ["2025-08-01", "Widget A", 10, 250],
    ["2025-08-02", "Widget B", 5, 125],
    ["2025-08-03", "Widget A", 7, 175],
    ["2025-08-04", "Widget C", 3, 90],
]
buf = io.StringIO()
csv.writer(buf).writerows(rows)
backend.upload_files([("/sales.csv", buf.getvalue().encode())])

for chunk in agent.stream(
    {
        "messages": [
            {
                "role": "user",
                "content": (
                    "Read /sales.csv and summarize total revenue by product in one "
                    "sentence. Do not run shell commands."
                ),
            }
        ]
    },
    config={"recursion_limit": 8},
    stream_mode="messages",
    version="v2",
):
    token, metadata = chunk["data"]
    if isinstance(token, AIMessage) and token.text:
        print(token.text, end="", flush=True)
```

!!! note

    [`LangSmithSandbox`](https://reference.langchain.com/python/deepagents/backends/langsmith/LangSmithSandbox)에서 업로드 경로는 절대 POSIX 경로여야 합니다(예: `/sales.csv`). `sales.csv` 같은 상대 경로는 `invalid_path`로 거부되고 파일이 샌드박스에 기록되지 않습니다.

이전 단계의 코드를 하나의 스크립트로 결합해 실행합니다.

```bash
python analyze_sales.py
```

처음 실행하면 LangSmith가 샌드박스를 프로비저닝합니다(몇 초 걸릴 수 있습니다). 스크립트는 `sales.csv`를 업로드하고, 에이전트 실행을 스트리밍하고, 어시스턴트 메시지를 도착하는 대로 출력합니다. 제품별 매출, 가장 많이 팔린 위젯, 간단한 추세 메모 등 샘플 판매 데이터에 대한 분석이 표시됩니다. 정확한 표현은 모델 실행마다 다릅니다.

[LangSmith](https://smith.langchain.com/)에서 실행을 열어 에이전트가 답하기 전에 파일 시스템 도구(`read_file`, 샌드박스에서 Python을 실행하면 `execute`)를 사용하는 것을 확인하세요.

## 컨텍스트 관리 추가하기

2단계 이후에는 모든 도구 결과가 메시지 이력에 남습니다. 실제 분석 세션(여러 그래프, 실패한 스크립트, 큰 `read_file` 출력)에서는 컨텍스트 윈도가 빠르게 채워집니다.

[`SummarizationMiddleware`](https://reference.langchain.com/python/langchain/agents/middleware/summarization/SummarizationMiddleware)는 이력이 너무 커지면 오래된 턴을 압축하므로, 메시지를 수동으로 자르지 않아도 에이전트가 계속 작업합니다. 첫 번째 `sales.csv` 질문에서는 덜 중요하지만 "이제 제품별로 나누고 월별 추세를 그려 줘" 같은 후속 질문에서는 더 중요합니다.

미들웨어 리스트에 [`SummarizationMiddleware`](https://reference.langchain.com/python/langchain/agents/middleware/summarization/SummarizationMiddleware)를 추가해 2단계의 에이전트를 업데이트합니다.

=== "Google"

    ```python
    from deepagents.middleware import FilesystemMiddleware, SummarizationMiddleware

    model = "google_genai:gemini-4-hydrogen"

    agent = create_agent(
        model=model,
        tools=[],
        middleware=[
            FilesystemMiddleware(backend=backend),
            SummarizationMiddleware(model=model, backend=backend),
        ],
    )
    ```

=== "OpenAI"

    ```python
    from deepagents.middleware import FilesystemMiddleware, SummarizationMiddleware

    model = "openai:gpt-6.1-sol"

    agent = create_agent(
        model=model,
        tools=[],
        middleware=[
            FilesystemMiddleware(backend=backend),
            SummarizationMiddleware(model=model, backend=backend),
        ],
    )
    ```

=== "Anthropic"

    ```python
    from deepagents.middleware import FilesystemMiddleware, SummarizationMiddleware

    model = "anthropic:claude-sonnet-5"

    agent = create_agent(
        model=model,
        tools=[],
        middleware=[
            FilesystemMiddleware(backend=backend),
            SummarizationMiddleware(model=model, backend=backend),
        ],
    )
    ```

=== "OpenRouter"

    ```python
    from deepagents.middleware import FilesystemMiddleware, SummarizationMiddleware

    model = "openrouter:z-ai/glm-5.2"

    agent = create_agent(
        model=model,
        tools=[],
        middleware=[
            FilesystemMiddleware(backend=backend),
            SummarizationMiddleware(model=model, backend=backend),
        ],
    )
    ```

=== "Fireworks"

    ```python
    from deepagents.middleware import FilesystemMiddleware, SummarizationMiddleware

    model = "fireworks:accounts/fireworks/models/glm-5p2"

    agent = create_agent(
        model=model,
        tools=[],
        middleware=[
            FilesystemMiddleware(backend=backend),
            SummarizationMiddleware(model=model, backend=backend),
        ],
    )
    ```

=== "Baseten"

    ```python
    from deepagents.middleware import FilesystemMiddleware, SummarizationMiddleware

    model = "baseten:zai-org/GLM-5.2"

    agent = create_agent(
        model=model,
        tools=[],
        middleware=[
            FilesystemMiddleware(backend=backend),
            SummarizationMiddleware(model=model, backend=backend),
        ],
    )
    ```

=== "Ollama"

    ```python
    from deepagents.middleware import FilesystemMiddleware, SummarizationMiddleware

    model = "ollama:north-mini-code-1.0"

    agent = create_agent(
        model=model,
        tools=[],
        middleware=[
            FilesystemMiddleware(backend=backend),
            SummarizationMiddleware(model=model, backend=backend),
        ],
    )
    ```

=== "Vercel AI Gateway"

    ```python
    import os

    from langchain_openai import ChatOpenAI
    from deepagents.middleware import FilesystemMiddleware, SummarizationMiddleware

    gateway_model = ChatOpenAI(
        model="anthropic/claude-sonnet-5",
        base_url="https://ai-gateway.vercel.sh/v1",
        api_key=os.environ["AI_GATEWAY_API_KEY"],
    )

    model = gateway_model

    agent = create_agent(
        model=model,
        tools=[],
        middleware=[
            FilesystemMiddleware(backend=backend),
            SummarizationMiddleware(model=model, backend=backend),
        ],
    )
    ```

요약이 작동하는 모습을 보려면 여러 턴의 세션을 실행하세요. 최초 분석 뒤에 더 많은 파일 읽기나 스크립트 실행을 일으키는 후속 질문을 하세요. LangSmith에서 이후 모델 호출 전에 요약 단계가 있는지 확인하세요. 자세한 내용은 [컨텍스트 엔지니어링](context-engineering.md)을 참고하세요.

## 스킬 추가하기

[스킬](multi-agent/skills-sql-assistant.md)은 점진적 공개를 사용해 필요할 때 에이전트에 도메인 지식을 제공하는 방법입니다. 스킬에는 여러 단계의 워크플로, 규칙, 관례를 포함할 수 있습니다. 이 정보를 스킬에 두면 기본적으로 시스템 프롬프트에 추가되지 않으므로, 작업에 스킬의 정보가 필요할 때만 토큰을 사용합니다.

에이전트가 시작되면 각 스킬에 대한 가벼운 메타데이터만 봅니다. 작업에 스킬이 필요하면 에이전트가 그때 전체 스킬 파일을 불러옵니다.

스킬 디렉터리에 스킬 파일을 만듭니다.

```
skills/
  pandas-patterns/
    SKILL.md
```

```markdown
---
name: pandas-patterns
description: Common pandas and matplotlib patterns for data analysis and visualization
---

## Data loading
Use `pd.read_csv()` for CSV files. Always check `df.info()` and `df.describe()` first.

## Visualization
Use `matplotlib` for bar charts, `seaborn` for statistical plots.
Save figures with `plt.savefig("output.png", dpi=150, bbox_inches="tight")`.

## Reporting
Write a markdown summary to `report.md` alongside any generated charts.
```

이 스킬에는 시각화를 어떻게 해야 하는지에 대한 정보가 들어 있습니다.

[`LangSmithSandbox`](https://reference.langchain.com/python/deepagents/backends/langsmith/LangSmithSandbox)에서 스킬 경로는 로컬 머신이 아니라 샌드박스 파일 시스템에서 해석됩니다. [`SkillsMiddleware`](https://reference.langchain.com/python/deepagents/middleware/skills/SkillsMiddleware)를 설정하기 전에 로컬 `skills/` 디렉터리를 업로드하세요.

```python
from pathlib import Path

skills_dir = (Path(__file__).resolve().parent / "skills").resolve()
skill_files: list[tuple[str, bytes]] = []
for path in sorted(skills_dir.rglob("*")):
    if not path.is_file():
        continue
    rel = path.resolve().relative_to(skills_dir)
    skill_files.append((f"/skills/{rel.as_posix()}", path.read_bytes()))
backend.upload_files(skill_files)
```

그런 다음 [`SkillsMiddleware`](https://reference.langchain.com/python/deepagents/middleware/skills/SkillsMiddleware)를 추가해 스킬이 있는 에이전트를 만듭니다.

=== "Google"

    ```python
    from deepagents.middleware import FilesystemMiddleware, SkillsMiddleware, SummarizationMiddleware

    model = "google_genai:gemini-4-hydrogen"

    agent = create_agent(
        model=model,
        tools=[],
        middleware=[
            FilesystemMiddleware(backend=backend),
            SummarizationMiddleware(model=model, backend=backend),
            SkillsMiddleware(backend=backend, sources=["/skills/"]),
        ],
    )
    ```

=== "OpenAI"

    ```python
    from deepagents.middleware import FilesystemMiddleware, SkillsMiddleware, SummarizationMiddleware

    model = "openai:gpt-6.1-sol"

    agent = create_agent(
        model=model,
        tools=[],
        middleware=[
            FilesystemMiddleware(backend=backend),
            SummarizationMiddleware(model=model, backend=backend),
            SkillsMiddleware(backend=backend, sources=["/skills/"]),
        ],
    )
    ```

=== "Anthropic"

    ```python
    from deepagents.middleware import FilesystemMiddleware, SkillsMiddleware, SummarizationMiddleware

    model = "anthropic:claude-sonnet-5"

    agent = create_agent(
        model=model,
        tools=[],
        middleware=[
            FilesystemMiddleware(backend=backend),
            SummarizationMiddleware(model=model, backend=backend),
            SkillsMiddleware(backend=backend, sources=["/skills/"]),
        ],
    )
    ```

=== "OpenRouter"

    ```python
    from deepagents.middleware import FilesystemMiddleware, SkillsMiddleware, SummarizationMiddleware

    model = "openrouter:z-ai/glm-5.2"

    agent = create_agent(
        model=model,
        tools=[],
        middleware=[
            FilesystemMiddleware(backend=backend),
            SummarizationMiddleware(model=model, backend=backend),
            SkillsMiddleware(backend=backend, sources=["/skills/"]),
        ],
    )
    ```

=== "Fireworks"

    ```python
    from deepagents.middleware import FilesystemMiddleware, SkillsMiddleware, SummarizationMiddleware

    model = "fireworks:accounts/fireworks/models/glm-5p2"

    agent = create_agent(
        model=model,
        tools=[],
        middleware=[
            FilesystemMiddleware(backend=backend),
            SummarizationMiddleware(model=model, backend=backend),
            SkillsMiddleware(backend=backend, sources=["/skills/"]),
        ],
    )
    ```

=== "Baseten"

    ```python
    from deepagents.middleware import FilesystemMiddleware, SkillsMiddleware, SummarizationMiddleware

    model = "baseten:zai-org/GLM-5.2"

    agent = create_agent(
        model=model,
        tools=[],
        middleware=[
            FilesystemMiddleware(backend=backend),
            SummarizationMiddleware(model=model, backend=backend),
            SkillsMiddleware(backend=backend, sources=["/skills/"]),
        ],
    )
    ```

=== "Ollama"

    ```python
    from deepagents.middleware import FilesystemMiddleware, SkillsMiddleware, SummarizationMiddleware

    model = "ollama:north-mini-code-1.0"

    agent = create_agent(
        model=model,
        tools=[],
        middleware=[
            FilesystemMiddleware(backend=backend),
            SummarizationMiddleware(model=model, backend=backend),
            SkillsMiddleware(backend=backend, sources=["/skills/"]),
        ],
    )
    ```

=== "Vercel AI Gateway"

    ```python
    import os

    from langchain_openai import ChatOpenAI
    from deepagents.middleware import FilesystemMiddleware, SkillsMiddleware, SummarizationMiddleware

    gateway_model = ChatOpenAI(
        model="anthropic/claude-sonnet-5",
        base_url="https://ai-gateway.vercel.sh/v1",
        api_key=os.environ["AI_GATEWAY_API_KEY"],
    )

    model = gateway_model

    agent = create_agent(
        model=model,
        tools=[],
        middleware=[
            FilesystemMiddleware(backend=backend),
            SummarizationMiddleware(model=model, backend=backend),
            SkillsMiddleware(backend=backend, sources=["/skills/"]),
        ],
    )
    ```

"pandas 패턴을 사용해 sales.csv를 분석해 줘" 같은 프롬프트를 시도해 볼 수 있습니다. 에이전트는 그래프나 보고에 대한 지침이 필요할 때 스킬을 불러옵니다. 스킬이 필요 없는 다른 질문을 하면 불러오지 않습니다.

## 시각화 서브에이전트 추가하기

일부 작업은 하나의 스레드에 두면 메인 에이전트의 컨텍스트를 채울 만큼 큰 중간 출력(스크립트 초안, 실패한 실행, 파일 읽기)을 만듭니다. [서브에이전트](https://docs.langchain.com/oss/python/deepagents/subagents)는 자체 컨텍스트 윈도에서 실행되므로, 슈퍼바이저는 과정의 모든 도구 호출이 아니라 최종 결과만 봅니다. 덕분에 메인 분석의 초점이 유지되고 후속 질문을 위한 여유가 남습니다.

서브에이전트를 사용하기 좋은 한 가지 예는 차트 생성입니다. 그래프를 그리려면 그림이 준비될 때까지 Python 스크립트를 반복해서 고치고, 패키지를 설치하고, 오류 출력을 읽어야 하는 경우가 많습니다. 다음 `visualizer` 서브에이전트는 메인 에이전트가 계획과 분석을 계속하는 동안 그 작업을 격리된 상태로 처리할 수 있습니다. [`TodoListMiddleware`](https://reference.langchain.com/python/langchain/agents/middleware/todo/TodoListMiddleware)를 사용하면 메인 에이전트가 그래프마다 멈추지 않고 차트 작업을 병렬로 위임할 수도 있습니다.

[`TodoListMiddleware`](https://reference.langchain.com/python/langchain/agents/middleware/todo/TodoListMiddleware)와 [`SubAgentMiddleware`](https://reference.langchain.com/python/deepagents/middleware/subagents/SubAgentMiddleware)를 추가해 4단계의 에이전트를 업데이트합니다.

=== "Google"

    ```python
    from deepagents import SubAgent
    from deepagents.middleware import (
        FilesystemMiddleware,
        SkillsMiddleware,
        SubAgentMiddleware,
        SummarizationMiddleware,
    )
    from langchain.agents.middleware import TodoListMiddleware

    model = "google_genai:gemini-4-hydrogen"

    visualizer: SubAgent = {
        "name": "visualizer",
        "description": "Generates charts and visualizations from data files in the sandbox.",
        "system_prompt": "You are a data visualization specialist. Write Python scripts using matplotlib and seaborn. Save all figures as PNG files.",
        "tools": [],
        "model": model,
    }

    agent = create_agent(
        model=model,
        tools=[],
        middleware=[
            FilesystemMiddleware(backend=backend),
            SummarizationMiddleware(model=model, backend=backend),
            SkillsMiddleware(backend=backend, sources=["/skills/"]),
            TodoListMiddleware(),
            SubAgentMiddleware(backend=backend, subagents=[visualizer]),
        ],
    )
    ```

=== "OpenAI"

    ```python
    from deepagents import SubAgent
    from deepagents.middleware import (
        FilesystemMiddleware,
        SkillsMiddleware,
        SubAgentMiddleware,
        SummarizationMiddleware,
    )
    from langchain.agents.middleware import TodoListMiddleware

    model = "openai:gpt-6.1-sol"

    visualizer: SubAgent = {
        "name": "visualizer",
        "description": "Generates charts and visualizations from data files in the sandbox.",
        "system_prompt": "You are a data visualization specialist. Write Python scripts using matplotlib and seaborn. Save all figures as PNG files.",
        "tools": [],
        "model": model,
    }

    agent = create_agent(
        model=model,
        tools=[],
        middleware=[
            FilesystemMiddleware(backend=backend),
            SummarizationMiddleware(model=model, backend=backend),
            SkillsMiddleware(backend=backend, sources=["/skills/"]),
            TodoListMiddleware(),
            SubAgentMiddleware(backend=backend, subagents=[visualizer]),
        ],
    )
    ```

=== "Anthropic"

    ```python
    from deepagents import SubAgent
    from deepagents.middleware import (
        FilesystemMiddleware,
        SkillsMiddleware,
        SubAgentMiddleware,
        SummarizationMiddleware,
    )
    from langchain.agents.middleware import TodoListMiddleware

    model = "anthropic:claude-sonnet-5"

    visualizer: SubAgent = {
        "name": "visualizer",
        "description": "Generates charts and visualizations from data files in the sandbox.",
        "system_prompt": "You are a data visualization specialist. Write Python scripts using matplotlib and seaborn. Save all figures as PNG files.",
        "tools": [],
        "model": model,
    }

    agent = create_agent(
        model=model,
        tools=[],
        middleware=[
            FilesystemMiddleware(backend=backend),
            SummarizationMiddleware(model=model, backend=backend),
            SkillsMiddleware(backend=backend, sources=["/skills/"]),
            TodoListMiddleware(),
            SubAgentMiddleware(backend=backend, subagents=[visualizer]),
        ],
    )
    ```

=== "OpenRouter"

    ```python
    from deepagents import SubAgent
    from deepagents.middleware import (
        FilesystemMiddleware,
        SkillsMiddleware,
        SubAgentMiddleware,
        SummarizationMiddleware,
    )
    from langchain.agents.middleware import TodoListMiddleware

    model = "openrouter:z-ai/glm-5.2"

    visualizer: SubAgent = {
        "name": "visualizer",
        "description": "Generates charts and visualizations from data files in the sandbox.",
        "system_prompt": "You are a data visualization specialist. Write Python scripts using matplotlib and seaborn. Save all figures as PNG files.",
        "tools": [],
        "model": model,
    }

    agent = create_agent(
        model=model,
        tools=[],
        middleware=[
            FilesystemMiddleware(backend=backend),
            SummarizationMiddleware(model=model, backend=backend),
            SkillsMiddleware(backend=backend, sources=["/skills/"]),
            TodoListMiddleware(),
            SubAgentMiddleware(backend=backend, subagents=[visualizer]),
        ],
    )
    ```

=== "Fireworks"

    ```python
    from deepagents import SubAgent
    from deepagents.middleware import (
        FilesystemMiddleware,
        SkillsMiddleware,
        SubAgentMiddleware,
        SummarizationMiddleware,
    )
    from langchain.agents.middleware import TodoListMiddleware

    model = "fireworks:accounts/fireworks/models/glm-5p2"

    visualizer: SubAgent = {
        "name": "visualizer",
        "description": "Generates charts and visualizations from data files in the sandbox.",
        "system_prompt": "You are a data visualization specialist. Write Python scripts using matplotlib and seaborn. Save all figures as PNG files.",
        "tools": [],
        "model": model,
    }

    agent = create_agent(
        model=model,
        tools=[],
        middleware=[
            FilesystemMiddleware(backend=backend),
            SummarizationMiddleware(model=model, backend=backend),
            SkillsMiddleware(backend=backend, sources=["/skills/"]),
            TodoListMiddleware(),
            SubAgentMiddleware(backend=backend, subagents=[visualizer]),
        ],
    )
    ```

=== "Baseten"

    ```python
    from deepagents import SubAgent
    from deepagents.middleware import (
        FilesystemMiddleware,
        SkillsMiddleware,
        SubAgentMiddleware,
        SummarizationMiddleware,
    )
    from langchain.agents.middleware import TodoListMiddleware

    model = "baseten:zai-org/GLM-5.2"

    visualizer: SubAgent = {
        "name": "visualizer",
        "description": "Generates charts and visualizations from data files in the sandbox.",
        "system_prompt": "You are a data visualization specialist. Write Python scripts using matplotlib and seaborn. Save all figures as PNG files.",
        "tools": [],
        "model": model,
    }

    agent = create_agent(
        model=model,
        tools=[],
        middleware=[
            FilesystemMiddleware(backend=backend),
            SummarizationMiddleware(model=model, backend=backend),
            SkillsMiddleware(backend=backend, sources=["/skills/"]),
            TodoListMiddleware(),
            SubAgentMiddleware(backend=backend, subagents=[visualizer]),
        ],
    )
    ```

=== "Ollama"

    ```python
    from deepagents import SubAgent
    from deepagents.middleware import (
        FilesystemMiddleware,
        SkillsMiddleware,
        SubAgentMiddleware,
        SummarizationMiddleware,
    )
    from langchain.agents.middleware import TodoListMiddleware

    model = "ollama:north-mini-code-1.0"

    visualizer: SubAgent = {
        "name": "visualizer",
        "description": "Generates charts and visualizations from data files in the sandbox.",
        "system_prompt": "You are a data visualization specialist. Write Python scripts using matplotlib and seaborn. Save all figures as PNG files.",
        "tools": [],
        "model": model,
    }

    agent = create_agent(
        model=model,
        tools=[],
        middleware=[
            FilesystemMiddleware(backend=backend),
            SummarizationMiddleware(model=model, backend=backend),
            SkillsMiddleware(backend=backend, sources=["/skills/"]),
            TodoListMiddleware(),
            SubAgentMiddleware(backend=backend, subagents=[visualizer]),
        ],
    )
    ```

=== "Vercel AI Gateway"

    ```python
    import os

    from langchain_openai import ChatOpenAI
    from deepagents import SubAgent
    from deepagents.middleware import (
        FilesystemMiddleware,
        SkillsMiddleware,
        SubAgentMiddleware,
        SummarizationMiddleware,
    )
    from langchain.agents.middleware import TodoListMiddleware

    gateway_model = ChatOpenAI(
        model="anthropic/claude-sonnet-5",
        base_url="https://ai-gateway.vercel.sh/v1",
        api_key=os.environ["AI_GATEWAY_API_KEY"],
    )

    model = gateway_model

    visualizer: SubAgent = {
        "name": "visualizer",
        "description": "Generates charts and visualizations from data files in the sandbox.",
        "system_prompt": "You are a data visualization specialist. Write Python scripts using matplotlib and seaborn. Save all figures as PNG files.",
        "tools": [],
        "model": model,
    }

    agent = create_agent(
        model=model,
        tools=[],
        middleware=[
            FilesystemMiddleware(backend=backend),
            SummarizationMiddleware(model=model, backend=backend),
            SkillsMiddleware(backend=backend, sources=["/skills/"]),
            TodoListMiddleware(),
            SubAgentMiddleware(backend=backend, subagents=[visualizer]),
        ],
    )
    ```

"sales.csv를 분석한 다음 제품별 매출 막대 차트를 만들어 줘" 같은 프롬프트를 시도해 보세요. 메인 에이전트는 분석과 계획을 처리하고, `task` 도구를 통해 차트 생성을 `visualizer` 서브에이전트에 위임합니다.

[설정](#setup)에서 추적을 활성화했다면 [LangSmith](https://smith.langchain.com/)에서 실행을 여세요. `visualizer`에 대한 `task` 호출, 자체 도구 루프가 있는 별도의 하위 실행, 슈퍼바이저에 반환된 짧은 결과가 표시됩니다.

## 만든 것

다음 미들웨어를 갖춘 맞춤형 에이전트를 만들었습니다.

| 미들웨어 | 추가하는 것 |
|---|---|
| [`FilesystemMiddleware`](https://reference.langchain.com/python/deepagents/middleware/filesystem/FilesystemMiddleware) + `LangSmithSandbox` | 격리된 파일 시스템 + `execute` 도구 |
| [`SummarizationMiddleware`](https://reference.langchain.com/python/langchain/agents/middleware/summarization/SummarizationMiddleware) | 자동 컨텍스트 압축 |
| [`SkillsMiddleware`](https://reference.langchain.com/python/deepagents/middleware/skills/SkillsMiddleware) | 필요할 때 불러오는 도메인 지식 |
| [`TodoListMiddleware`](https://reference.langchain.com/python/langchain/agents/middleware/todo/TodoListMiddleware) + [`SubAgentMiddleware`](https://reference.langchain.com/python/deepagents/middleware/subagents/SubAgentMiddleware) | 병렬 시각화 서브에이전트 |

이는 [`create_deep_agent`](https://reference.langchain.com/python/deepagents/graph/create_deep_agent)와 같은 토대이며, 직접 조립했으므로 무엇이 포함되는지 정확히 제어할 수 있습니다.

가능성은 여기서 끝나지 않습니다. 조합할 수 있는 역량의 전체 목록은 [미리 만들어진 미들웨어](middleware/built-in.md)를, 모든 설정 옵션은 [`create_agent`](https://reference.langchain.com/python/langchain/agents/factory/create_agent) 레퍼런스를 참고하세요.

미리 조립된 버전을 사용하려면 [Deep Agents 사용자 지정하기](https://docs.langchain.com/oss/python/deepagents/customization)를 참고하세요. `create_deep_agent`를 사용한 전체 데이터 분석 예제는 [데이터 분석](https://docs.langchain.com/oss/python/deepagents/data-analysis)을 참고하세요.
