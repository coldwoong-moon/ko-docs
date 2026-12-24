<!-- 원문: https://docs.langchain.com/langsmith/run-backtests-new-agent | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 에이전트의 새 버전에 백테스트 실행하기

에이전트 배포는 지속적인 개선 과정의 시작일 뿐입니다. 프로덕션에 배포한 뒤에는 프롬프트, 언어 모델, 도구, 아키텍처를 개선하면서 시스템을 다듬게 됩니다. 백테스트는 과거 데이터로 에이전트의 새 버전을 평가하고 새 출력을 원래 출력과 비교하는 것입니다. 프로덕션 이전 데이터셋을 사용하는 평가에 비해, 백테스트는 에이전트의 새 버전이 현재 배포보다 개선되었는지를 더 분명하게 보여 줍니다.

백테스트의 기본 단계는 다음과 같습니다.

1. 에이전트의 Production 환경에서 테스트에 사용할 표본 실행을 선택합니다.
2. 실행 입력을 데이터셋으로 변환하고 실행 출력을 그 데이터셋에 대한 초기 실험으로 기록합니다.
3. 새 데이터셋에서 새 시스템을 실행하고 실험 결과를 비교합니다.

이 과정을 거치면 대표적인 입력으로 이루어진 새 데이터셋을 얻게 되며, 버전을 관리하면서 모델의 백테스트에 사용할 수 있습니다.

!!! info

    확정적인 "정답(ground truth)"이 없는 경우가 많습니다. 이런 경우 출력에 수동으로 레이블을 붙이거나 참조 데이터에 의존하지 않는 평가자를 사용할 수 있습니다. 사용자가 피드백을 남길 수 있게 하는 등 에이전트에서 정답 레이블을 수집할 수 있다면 그렇게 할 것을 강력히 권장합니다.

!!! note

    트레이스를 보내기 전에 [에이전트를 만드세요](create-an-agent.md). 이 작업은 한 번만 하면 됩니다. [에이전트 주소 지정](log-traces-to-agent.md)을 사용해 식별자와 환경을 선택하세요. 통합에 `project_name`이 필요하면 선택한 환경의 [`tracer_session_name`](create-an-agent.md#use-an-environment-project)을 사용하세요.

## 설정

### 환경 구성하기

설치하고 환경 변수를 설정합니다. 이 안내에는 `langsmith>=0.2.4`가 필요합니다.

!!! info

    편의상 이 튜토리얼에서는 LangChain OSS 프레임워크를 사용하지만, 여기서 보여 주는 LangSmith 기능은 프레임워크에 종속되지 않습니다.

=== "pip"

    ```bash
    pip install -U langsmith langchain langchain-anthropic langchainhub emoji
    ```

=== "uv"

    ```bash
    uv add langsmith langchain langchain-anthropic langchainhub emoji
    ```

```python
import getpass
import os

# Select the registered agent whose production traces you want to test against
os.environ["LANGSMITH_AGENT_ID"] = "<your-agent-id>"
os.environ["LANGSMITH_AGENT_ENVIRONMENT"] = "production"
os.environ["LANGSMITH_TRACING"] = "true"

if not os.environ.get("LANGSMITH_API_KEY"):
    os.environ["LANGSMITH_API_KEY"] = getpass.getpass("YOUR API KEY")

# Optional. You can swap OpenAI for any other tool-calling chat model.
os.environ["OPENAI_API_KEY"] = "YOUR OPENAI API KEY"

# Optional. You can swap Tavily for the free DuckDuckGo search tool if preferred.
# Get Tavily API key: https://tavily.com
os.environ["TAVILY_API_KEY"] = "YOUR TAVILY API KEY"
```

<a id="define-the-application"></a>

### 에이전트 정의하기

이 예제에서는 인터넷 검색 도구를 사용할 수 있는 간단한 트윗 작성 에이전트를 만들어 보겠습니다.

```python
from langchain.chat_models import init_chat_model
from langchain.agents import create_agent
from langchain_community.tools import DuckDuckGoSearchRun, TavilySearchResults
from langchain.rate_limiters import InMemoryRateLimiter

# We will use GPT-3.5 Turbo as the baseline and compare against GPT-4o
gpt_3_5_turbo = init_chat_model(
    "gpt-3.5-turbo",
    temperature=1,
    configurable_fields=("model", "model_provider"),
)

# The instructions are passed as a system message to the agent
instructions = """You are a tweet writing assistant. Given a topic, do some research and write a relevant and engaging tweet about it.
- Use at least 3 emojis in each tweet
- The tweet should be no longer than 280 characters
- Always use the search tool to gather recent information on the tweet topic
- Write the tweet only based on the search content. Do not rely on your internal knowledge
- When relevant, link to your sources
- Make your tweet as engaging as possible"""

# Define the tools our agent can use
# If you have a higher tiered Tavily API plan you can increase this
rate_limiter = InMemoryRateLimiter(requests_per_second=0.08)

# Use DuckDuckGo if you don't have a Tavily API key:
# tools = [DuckDuckGoSearchRun(rate_limiter=rate_limiter)]
tools = [TavilySearchResults(max_results=5, rate_limiter=rate_limiter)]

agent = create_agent(gpt_3_5_turbo, tools=tools, system_prompt=instructions)
```

### 프로덕션 데이터 시뮬레이션하기

이제 프로덕션 데이터를 시뮬레이션해 보겠습니다.

```python
fake_production_inputs = [
    "Alan turing's early childhood",
    "Economic impacts of the European Union",
    "Underrated philosophers",
    "History of the Roxie theater in San Francisco",
    "ELI5: gravitational waves",
    "The arguments for and against a parliamentary system",
    "Pivotal moments in music history",
    "Big ideas in programming languages",
    "Big questions in biology",
    "The relationship between math and reality",
    "What makes someone funny",
]

agent.batch(
    [{"messages": [{"role": "user", "content": content}]} for content in fake_production_inputs],
)
```

## 프로덕션 트레이스를 실험으로 변환하기

첫 단계는 프로덕션 *입력*을 바탕으로 데이터셋을 생성하는 것입니다. 그런 다음 모든 트레이스를 복사해 기준선 실험으로 사용합니다.

### 백테스트할 실행 선택하기

이 레시피에는 레거시 `list_runs` 메서드를 사용합니다. `convert_runs_to_test` 헬퍼는 이 메서드가 반환하는 실행 객체를 받습니다. 원본 실행을 선택하려면 [레거시 함수 형식 필터](trace-query-syntax.md#filter-query-language)를 전달합니다.

```python
import asyncio
from datetime import datetime, timedelta, timezone

from langsmith import Client, agent_address, uuid7
from langsmith.beta import convert_runs_to_test

# Fetch the runs we want to convert to a dataset/experiment
client = Client()
address = agent_address(os.environ["LANGSMITH_AGENT_ID"], os.environ["LANGSMITH_AGENT_ENVIRONMENT"])
resolved = asyncio.run(client.sessions.resolve(**address))

# How we are sampling runs to include in our dataset
end_time = datetime.now(tz=timezone.utc)
start_time = end_time - timedelta(days=1)
run_filter = f'and(gt(start_time, "{start_time.isoformat()}"), lt(end_time, "{end_time.isoformat()}"))'
prod_runs = list(
    client.list_runs(
        project_id=resolved.session_id,
        is_root=True,
        filter=run_filter,
    )
)
```

### 실행을 실험으로 변환하기

`convert_runs_to_test`는 실행 몇 개를 받아 다음을 수행하는 함수입니다.

1. 입력과 선택적으로 출력이 데이터셋에 Example로 저장됩니다.
2. 마치 `evaluate` 함수를 실행해 그 출력을 받은 것처럼 입력과 출력이 실험으로 저장됩니다.

```python
# Name of the dataset we want to create
dataset_name = f'{project_name}-backtesting {start_time.strftime("%Y-%m-%d")}-{end_time.strftime("%Y-%m-%d")}'
# Name of the experiment we want to create from the historical runs
baseline_experiment_name = f"prod-baseline-gpt-3.5-turbo-{str(uuid7())[:4]}"

# This converts the runs to a dataset + experiment
convert_runs_to_test(
    prod_runs,
    # Name of the resulting dataset
    dataset_name=dataset_name,
    # Whether to include the run outputs as reference/ground truth
    include_outputs=False,
    # Whether to include the full traces in the resulting experiment
    # (default is to just include the root run)
    load_child_runs=True,
    # Name of the experiment so we can apply evalautors to it after
    test_project_name=baseline_experiment_name
)
```

이 단계가 완료되면 LangSmith 워크스페이스에 "Tweet Writing Task-backtesting TODAYS DATE"라는 새 데이터셋이 생기고, 다음과 같이 실험이 하나 들어 있습니다.

![기준선 실험](../../langsmith/img/baseline-experiment.png.webp)

## 새 시스템과 벤치마크하기

이제 프로덕션 실행을 새 시스템과 벤치마크하는 과정을 시작할 수 있습니다.

### 평가자 정의하기

먼저 두 시스템을 비교하는 데 사용할 평가자를 정의합니다. 참조 출력이 없으므로 실제 출력만 필요한 평가 지표를 만들어야 한다는 점에 유의하세요.

```python
import emoji
from pydantic import BaseModel, Field
from langchain_core.messages import convert_to_openai_messages

class Grade(BaseModel):
    """Grade whether a response is supported by some context."""
    grounded: bool = Field(..., description="Is the majority of the response supported by the retrieved context?")

grounded_instructions = f"""You have given somebody some contextual information and asked them to write a statement grounded in that context.

Grade whether their response is fully supported by the context you have provided. \
If any meaningful part of their statement is not backed up directly by the context you provided, then their response is not grounded. \
Otherwise it is grounded."""
grounded_model = init_chat_model(model="gpt-6.1-sol").with_structured_output(Grade)

def lt_280_chars(outputs: dict) -> bool:
    messages = convert_to_openai_messages(outputs["messages"])
    return len(messages[-1]['content']) <= 280

def gte_3_emojis(outputs: dict) -> bool:
    messages = convert_to_openai_messages(outputs["messages"])
    return len(emoji.emoji_list(messages[-1]['content'])) >= 3

async def is_grounded(outputs: dict) -> bool:
    context = ""
    messages = convert_to_openai_messages(outputs["messages"])
    for message in messages:
        if message["role"] == "tool":
            # Tool message outputs are the results returned from the Tavily/DuckDuckGo tool
            context += "\n\n" + message["content"]
    tweet = messages[-1]["content"]
    user = f"""CONTEXT PROVIDED:
    {context}

    RESPONSE GIVEN:
    {tweet}"""
    grade = await grounded_model.ainvoke([
        {"role": "system", "content": grounded_instructions},
        {"role": "user", "content": user}
    ])
    return grade.grounded
```

### 기준선 평가하기

이제 기준선 실험에 대해 평가자를 실행합니다.

```python
baseline_results = await client.aevaluate(
    baseline_experiment_name,
    evaluators=[lt_280_chars, gte_3_emojis, is_grounded],
)
# If you have pandas installed can easily explore results as df:
# baseline_results.to_pandas()
```

### 새 시스템 정의하고 평가하기

이제 새 시스템을 정의하고 평가합니다. 이 예제에서 새 시스템은 이전 시스템과 같지만 GPT-3.5 대신 GPT-4o를 사용합니다. 모델을 구성 가능하게 만들었으므로 에이전트에 전달하는 기본 config만 업데이트하면 됩니다.

```python
candidate_results = await client.aevaluate(
    agent.with_config(model="gpt-6.1-sol"),
    data=dataset_name,
    evaluators=[lt_280_chars, gte_3_emojis, is_grounded],
    experiment_prefix="candidate-gpt-6.1-sol",
)
# If you have pandas installed can easily explore results as df:
# candidate_results.to_pandas()
```

## 결과 비교하기

두 실험을 모두 실행한 뒤 데이터셋에서 볼 수 있습니다.

![데이터셋 페이지](../../langsmith/img/dataset-page.png.webp)

결과를 보면 두 모델 사이에 흥미로운 상충 관계가 드러납니다.

1. GPT-4o는 요청된 개수의 이모지를 일관되게 포함하는 등 서식 규칙을 따르는 성능이 향상되었습니다.
2. 하지만 GPT-4o는 제공된 검색 결과에 근거를 두는 면에서는 신뢰성이 떨어집니다.

근거 문제를 예로 들어 보면, [이 예제 실행](https://smith.langchain.com/public/be060e19-0bc0-4798-94f5-c3d35719a5f6/r/07d43e7a-8632-479d-ae28-c7eac6e54da4)에서 GPT-4o는 Abū Bakr Muhammad ibn Zakariyyā al-Rāzī의 의학적 공헌에 관해 검색 결과에 없는 사실을 포함했습니다. 이는 모델이 제공된 정보만을 엄격하게 사용하지 않고 내부 지식에서 끌어온다는 것을 보여 줍니다.

이번 백테스트를 통해 GPT-4o가 일반적으로 더 뛰어난 모델로 여겨지지만, 단순히 이 모델로 업그레이드하는 것만으로는 트윗 작성기가 개선되지 않는다는 사실이 드러났습니다. GPT-4o를 효과적으로 사용하려면 다음이 필요합니다.

* 제공된 정보만 사용하도록 더 강하게 강조하게 프롬프트를 다듬습니다.
* 또는 모델의 출력을 더 잘 제약하도록 시스템 아키텍처를 수정합니다.

이 통찰은 백테스트의 가치를 보여 줍니다. 배포하기 전에 잠재적인 문제를 파악하는 데 도움이 되었습니다.

![튜토리얼 비교 보기](../../langsmith/img/tutorial-comparison-view.png.webp)
