<!-- 원문: https://docs.langchain.com/langsmith/trace-deep-agents | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# Deep Agents 추적하기

[`deepagents`](https://docs.langchain.com/oss/python/deepagents/overview)는 LangGraph 위에 구축된 오픈 소스 에이전트 프레임워크로, 계획, 도구 사용, 서브에이전트 위임이 필요한 복잡한 다단계 작업을 위해 설계되었습니다. Deep Agents는 네이티브 LangSmith 추적을 지원합니다.

이 안내에서는 Deep Agents의 LangSmith 추적을 활성화하고, LangSmith UI에서 트레이스를 보고, (선택적으로) 더 고급 사용 사례에 맞게 추적 설정을 사용자 지정하는 방법을 보여 줍니다.

!!! note

    트레이스를 보내기 전에 [에이전트를 만드세요](create-an-agent.md). 이 작업은 한 번만 하면 됩니다. [에이전트 주소 지정](log-traces-to-agent.md)을 사용해 식별자와 환경을 선택하세요. 통합에 `project_name`이 필요하면 선택한 환경의 [`tracer_session_name`](create-an-agent.md#use-an-environment-project)을 사용하세요.

## 설치

Python 환경에 `deepagents`를 설치합니다.

=== "pip"

    ```bash
    pip install deepagents
    ```

=== "uv"

    ```bash
    uv add deepagents
    ```

`deepagents`에는 다음이 필요합니다.

- Python 3.11 이상.
- 도구 호출을 지원하는 LLM(예: OpenAI 또는 Anthropic 모델).
- 추적을 위한 [LangSmith 계정과 API 키](create-account-api-key.md)(무료로 가입 가능).

!!! note

    Deep Agents를 추적하기 위해 `langsmith` Python 패키지를 설치할 필요는 없습니다. `deepagents`는 네이티브 LangSmith 추적 지원이 포함된 LangGraph 위에 구축되어 있습니다. LangSmith 환경 변수가 설정되어 있으면 트레이스가 자동으로 전송됩니다.

    `langsmith` 패키지는 [프로그래밍 방식으로 추적을 제어](#customize-langsmith-tracing)하려는 경우에만 필요합니다(예: `tracing_context` 사용, 사용자 지정 메타데이터 추가, Python에서 실행 쿼리).

## 설정

에이전트로 트레이스를 보내려면 `langsmith>=0.14.9`를 설치하는 `langchain-core>=1.6.11`이 필요합니다.

**Settings**에서 LangSmith API 키를 발급받은 다음 등록된 에이전트 식별자와 환경을 설정합니다.

```bash
export LANGSMITH_API_KEY=<your-langsmith-api-key>
export LANGSMITH_TRACING=true
export LANGSMITH_AGENT_ID="<your-agent-id>"
export LANGSMITH_AGENT_ENVIRONMENT="local"
export ANTHROPIC_API_KEY=<your-anthropic-api-key>
```

아래 예제는 Anthropic 모델을 사용합니다. `deepagents`는 이미 `langchain-anthropic`에 의존하므로 추가로 설치할 필요가 없습니다.

## 트레이스 만들기

환경 변수로 추적을 활성화하면 Deep Agents가 자동으로 LangSmith에 트레이스를 내보냅니다. 예를 들면 다음과 같습니다.

```python
from typing import Any

from deepagents import create_deep_agent

def compute_compound_interest(
    principal: float,
    annual_rate: float,
    years: int,
    compounds_per_year: int,
) -> dict[str, Any]:
    """Compute compound interest and return ending balance and interest earned."""
    r = annual_rate
    n = compounds_per_year
    t = years
    amount = principal * (1 + r / n) ** (n * t)
    interest = amount - principal
    return {
        "principal": principal,
        "annual_rate": annual_rate,
        "years": years,
        "compounds_per_year": n,
        "ending_balance": round(amount, 2),
        "interest_earned": round(interest, 2),
    }

def yearly_balance_schedule(
    principal: float,
    annual_rate: float,
    years: int,
    compounds_per_year: int,
) -> list[dict[str, Any]]:
    """Return a year-by-year balance schedule for the investment."""
    r = annual_rate
    n = compounds_per_year
    schedule: list[dict[str, Any]] = []

    for year in range(1, years + 1):
        amount = principal * (1 + r / n) ** (n * year)
        schedule.append(
            {
                "year": year,
                "ending_balance": round(amount, 2),
                "interest_earned": round(amount - principal, 2),
            }
        )

    return schedule

agent = create_deep_agent(
    model="anthropic:claude-sonnet-4-6",
    tools=[compute_compound_interest, yearly_balance_schedule],
    system_prompt=(
        "You are a careful assistant. "
        "Use tools for calculations and structured outputs. "
        "Return a concise final answer."
    ),
)

result = agent.invoke(
    {
        "messages": [
            {
                "role": "user",
                "content": (
                    "I have $2,500 invested at 6% annual interest compounded monthly for 5 years.\n"
                    "1) Compute the ending balance and total interest earned.\n"
                    "2) Generate a year-by-year ending balance schedule.\n"
                    "Then summarize the key takeaways in 3 bullets.\n\n"
                    "Use compounds_per_year=12."
                ),
            }
        ]
    }
)

print(result)
```

## 트레이스 보기

[LangSmith](https://smith.langchain.com)에서 에이전트를 선택하고 **Tracing**으로 이동한 다음 환경을 선택합니다. 테이블에서 실행을 클릭해 측면 패널을 엽니다. 자세한 내용은 [트레이스 보기](view-traces.md)를 참고하세요.

### Details 보기

측면 패널 위쪽에서 **Details**로 전환하거나 `D`를 눌러 실행 트리를 살펴봅니다. 트리의 구조는 다음과 같습니다.

- 전체 Deep Agents 호출을 나타내는 에이전트 실행(최상위).
- 에이전트가 사용자 요청을 분석하고 사용할 도구를 결정하는 LLM 호출.
- 도구 실행: `compute_compound_interest`:

    - 도구 입력을 표시합니다(예: principal, annual_rate, years, compounds_per_year).
    - 최종 잔액과 총 이자 수익을 포함한 구조화된 출력을 표시합니다.

- 계산 결과를 해석하고 다음 단계를 결정하는 LLM 호출.
- 도구 실행: `yearly_balance_schedule`:

    - 일정을 생성하는 데 사용한 입력을 보여 줍니다.
    - 기말 잔액과 이자 수익의 연도별 내역을 반환합니다.

- 사용자를 위해 결과를 요약하는 최종 LLM 응답.

중첩된 스팬을 통해 실행 트리에서 계획, 계산 단계, 해석 과정을 따라갈 수 있습니다.

### Trajectory 보기

**Trajectory**로 전환하면(또는 `T`를 누르면) 대화를 사용자 메시지, 모델 응답, 도구 호출 순으로 볼 수 있습니다.

### 서브에이전트로 필터링하기

Deep Agents는 서브에이전트가 만드는 모든 실행의 `lc_agent_name` 메타데이터 키에 서브에이전트의 `name`을 자동으로 기록합니다. 이를 사용하면 LangSmith에서 특정 서브에이전트의 모든 실행을 분리할 수 있어, 서브에이전트 동작을 디버깅하거나, 모니터링하거나, 비교할 때 유용합니다.

**LangSmith UI에서 필터링하기:**

1. [LangSmith UI](https://smith.langchain.com)에서 에이전트를 선택하고 **Tracing**으로 이동해 환경을 선택합니다.
2. 보기를 **Runs**로 전환해 개별 스팬을 확인합니다.
3. **Add filter**를 클릭하고 **Metadata**를 선택합니다.
4. **Key**를 `lc_agent_name`으로, **Value**를 서브에이전트 이름(예: `coordinator`)으로 설정합니다.

![lc_agent_name이 coordinator로 설정된 메타데이터 필터가 있는 LangSmith Runs 보기](../../langsmith/img/deepagents-lc-agent-name-filter.png.webp)

필터를 이름 있는 보기로 저장하면 빠르게 재사용할 수 있습니다. 필터 옵션의 전체 레퍼런스는 [트레이스 필터링하기](filter-traces.md)를 참고하세요.

**SDK로 프로그래밍 방식 필터링하기:**

[에이전트 환경을 확인](resolve-an-agent.md)해 프로젝트 ID를 가져온 다음 `client.runs.query()`에 전달합니다. `min_start_time`을 전달하지 않으면 쿼리는 지난 1일을 조회합니다.

!!! note

    에이전트 환경을 확인하려면 최신 SDK와 LangSmith 버전이 필요하며, BYOC 데이터 플레인에서는 사용할 수 없습니다. 요건과 BYOC용 대안은 [에이전트 환경 확인하기](resolve-an-agent.md)를 참고하세요.

```python
import asyncio
from datetime import datetime, timedelta, timezone

from langsmith import Client, agent_address

async def main():
    client = Client()
    # Replace with your agent ID and environment
    project = await client.sessions.resolve(**agent_address("support-agent", "production"))

    # Fetch all runs produced by a specific subagent
    async for run in client.runs.query(
        project_ids=[project.session_id],
        min_start_time=datetime.now(timezone.utc) - timedelta(days=7),
        filter='metadata.lc_agent_name:research-agent',
        selects=["NAME", "START_TIME", "STATUS"],
    ):
        print(run.name, run.start_time, run.status)

asyncio.run(main())
```

전체 필터 쿼리 언어 레퍼런스는 [트레이스 쿼리 구문](trace-query-syntax.md)을 참고하세요.

## LangSmith 추적 사용자 지정하기

기본적으로 환경 변수로 LangSmith 추적을 활성화하면 Deep Agents 트레이스가 자동으로 내보내집니다. [LangSmith SDK](https://reference.langchain.com/python/langsmith/observability/sdk/)를 직접 사용하면 코드 일부로 트레이스 범위를 한정하거나, 태그나 메타데이터를 첨부하거나, 에이전트와 환경을 선택하는 등 추적을 사용자 지정할 수 있습니다.

다음을 하려면 `langsmith`를 설치해 사용하세요.

- 특정 에이전트 호출만 추적합니다.
- UI에서 필터링할 수 있도록 사용자 지정 태그나 메타데이터를 추가합니다.
- 런타임에 에이전트 환경을 선택합니다.

=== "pip"

    ```bash
    pip install langsmith
    ```

=== "uv"

    ```bash
    uv add langsmith
    ```

이 예제는 같은 deep agent를 두 번 호출합니다.

- 첫 번째 호출은 `tracing_context` 밖에서 실행되므로 추적되지 않습니다.
- 두 번째 호출은 `tracing_context(enabled=True, ...)` 안에서 실행되므로 추적됩니다.

`LANGSMITH_TRACING=true`로 전체 프로세스의 전역 추적을 활성화하지 않고도 워크플로의 일부만 선택적으로 추적할 수 있습니다.

```python
from typing import Dict, Any, List

import langsmith as ls
from deepagents import create_deep_agent

def compute_compound_interest(
    principal: float,
    annual_rate: float,
    years: int,
    compounds_per_year: int,
) -> Dict[str, Any]:
    """Compute compound interest and return ending balance and interest earned."""
    r = annual_rate
    n = compounds_per_year
    t = years
    amount = principal * (1 + r / n) ** (n * t)
    interest = amount - principal
    return {
        "principal": principal,
        "annual_rate": annual_rate,
        "years": years,
        "compounds_per_year": n,
        "ending_balance": round(amount, 2),
        "interest_earned": round(interest, 2),
    }

def yearly_balance_schedule(
    principal: float,
    annual_rate: float,
    years: int,
    compounds_per_year: int,
) -> List[Dict[str, Any]]:
    """Return a year-by-year balance schedule for the investment."""
    r = annual_rate
    n = compounds_per_year
    schedule: List[Dict[str, Any]] = []

    for year in range(1, years + 1):
        amount = principal * (1 + r / n) ** (n * year)
        schedule.append(
            {
                "year": year,
                "ending_balance": round(amount, 2),
                "interest_earned": round(amount - principal, 2),
            }
        )

    return schedule

agent = create_deep_agent(
    model="anthropic:claude-sonnet-4-6",
    tools=[compute_compound_interest, yearly_balance_schedule],
    system_prompt=(
        "You are a careful assistant. "
        "Use tools for calculations and structured outputs. "
        "Return a concise final answer."
    ),
)

# ----------------------------
# Untraced invocation
# ----------------------------
agent.invoke(
    {
        "messages": [
            {
                "role": "user",
                "content": (
                    "I have $2,500 invested at 6% annual interest compounded monthly for 5 years. "
                    "Compute the ending balance and total interest earned. "
                    "Use compounds_per_year=12."
                ),
            }
        ]
    }
)

# ----------------------------
# Traced invocation
# ----------------------------
with ls.tracing_context(
    enabled=True,
    tags=["deepagents", "scoped-tracing"],
    metadata={"example": "partial-workflow"},
):
    agent.invoke(
        {
            "messages": [
                {
                    "role": "user",
                    "content": (
                        "I have $2,500 invested at 6% annual interest compounded monthly for 5 years.\n"
                        "1) Compute the ending balance and total interest earned.\n"
                        "2) Generate a year-by-year ending balance schedule.\n"
                        "Then summarize the key takeaways in 3 bullets.\n\n"
                        "Use compounds_per_year=12."
                    ),
                }
            ]
        }
    )
```

`tracing_context` 블록은 추적을 활성화하고 트레이스를 LangSmith에 기록하고 정리하는 방식도 설정합니다.

- `enabled=True`는 `LANGSMITH_TRACING`이 설정되지 않았거나 `false`로 설정되어 있더라도 블록이 실행되는 동안 추적을 명시적으로 활성화합니다.
- 대상을 재정의하지 않으면 블록은 설정 과정에서 지정한 에이전트 식별자와 환경을 사용합니다.
- `tags=[...]`는 추적된 실행에 태그를 첨부합니다. [태그](add-metadata-tags.md)는 [LangSmith UI](https://smith.langchain.com)에 나타나며 트레이스를 필터링하고 그룹화하는 데 사용할 수 있습니다.
- `metadata={...}`는 임의의 구조화된 메타데이터(예: 환경, 실험 이름, 기능 플래그)를 첨부합니다.

이 예제에서 에이전트는 두 번 호출되지만 `tracing_context` 안의 호출만 기록됩니다. 전체 프로세스의 전역 추적을 활성화하지 않고 Deep Agents 워크플로의 특정 부분을 선택적으로 추적하는 방법을 보여 줍니다.
