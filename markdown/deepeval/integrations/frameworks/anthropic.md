<!-- 원문: https://deepeval.com/integrations/frameworks/anthropic | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Anthropic

`Native` `CicdEvals` `Traceability`

[Anthropic](https://docs.anthropic.com/)은 도구 사용과 스트리밍을 포함한 Claude용 Messages API를 제공합니다.

`deepeval` 통합은 Anthropic 클라이언트를 그대로 대체합니다. API 호출 방식을 다시 작성하지 않아도 모든 `client.messages.create(...)` 호출이 평가할 수 있는 LLM 스팬이 됩니다.

```text
anthropic_app · deepeval

$ deepeval test run test_anthropic_app.py

● test_anthropic_app

└─ claude-sonnet-4-5 · respond  Answer Relevancy  0.94  320ms
    Faithfulness  0.42

Trace score  0.68   ·   1/2 metrics passed
```

`deepeval`의 Anthropic 통합을 사용하면 다음을 할 수 있습니다.

- **`deepeval.anthropic.Anthropic`으로 교체** - 모든 Messages API 호출이 입력, 출력, `tools_called`가 자동으로 캡처된 LLM 스팬을 만듭니다.
- `LlmSpanContext`로 어떤 `deepeval` 지표든 사용해 **LLM 호출 평가**.
- **스크립트나 CI/CD에서 평가 실행** - 같은 클라이언트, 다른 실행 위치.
- `@observe` 및 `with trace(...)`와 **조합**하여 하나 이상의 Claude 호출을 감싸는 더 큰 흐름 평가.

## 시작하기

### 설치

```bash
pip install -U deepeval anthropic
```

`deepeval.anthropic.Anthropic`과 `deepeval.anthropic.AsyncAnthropic`은 Anthropic의 클래스를 임포트해 제자리에서 패치합니다. 기존 kwargs, 비동기 경로, 스트리밍, 도구 사용 동작은 모두 바뀌지 않고 그대로 작동합니다.

### 계측하고 평가하기

`from anthropic import Anthropic`을 `from deepeval.anthropic import Anthropic`으로 바꾸세요. 평가하려는 각 호출을 `with trace(llm_span_context=LlmSpanContext(metrics=[...]))`로 감싸세요.

```python title="anthropic_app.py"
from deepeval.anthropic import Anthropic
from deepeval.tracing import trace, LlmSpanContext
from deepeval.dataset import EvaluationDataset, Golden
from deepeval.metrics import AnswerRelevancyMetric

client = Anthropic()

# Goldens are the inputs you want to evaluate.
dataset = EvaluationDataset(goldens=[Golden(input="What's the capital of France?")])

for golden in dataset.evals_iterator():
    with trace(llm_span_context=LlmSpanContext(metrics=[AnswerRelevancyMetric()])):
        client.messages.create(
            model="claude-sonnet-4-5",
            max_tokens=1024,
            system="Be concise.",
            messages=[{"role": "user", "content": golden.input}],
        )
```

완료되었습니다 ✅. `deepeval`로 완전한 추적 가능성을 갖춘 Claude 호출의 첫 번째 평가를 실행했습니다.

## 무엇이 추적되나요

패치된 Anthropic 호출 하나는 활성 추적 아래에 **LLM 스팬** 하나를 만듭니다. 호출이 도구를 사용하면 스팬의 `tools_called` 필드가 모델이 반환한 모든 도구 블록을 캡처하며, 추가로 연결할 것은 없습니다.

- **LLM 스팬** - `messages.create(...)` 호출마다 하나. 입력 메시지, 출력 텍스트, 토큰 수, `tools_called`를 캡처합니다.
- **추적** - 호출에 부모가 없으면 자동으로 만들어집니다. 호출이 `with trace(...)`나 `@observe` 안에서 실행되면 LLM 스팬은 대신 그 추적 아래에 중첩됩니다.

```text
Trace                          ← auto-created or user-owned
└── LLM: claude-sonnet-4-5     ← one client.messages.create(...) call
```

추적과 그 LLM 스팬은 독립적으로 평가할 수 있습니다.

## 평가 실행하기

Anthropic 호출에 대한 평가를 실행할 수 있는 곳은 두 가지입니다. 결과를 어디에서 보고 싶은지에 따라 선택하세요. 개발 중에는 터미널, 통과/실패 게이트로는 CI 파이프라인입니다.

### CI/CD에서(pytest)

`deepeval` pytest 통합을 사용하세요. 매개변수화된 테스트 호출 하나가 Anthropic 호출 하나가 되며, 지표가 실패하면 테스트가 실패하고 빌드도 실패합니다.

```python title="test_anthropic_app.py"
import pytest
from deepeval import assert_test
from deepeval.anthropic import Anthropic
from deepeval.tracing import trace, LlmSpanContext
from deepeval.dataset import EvaluationDataset, Golden
from deepeval.metrics import AnswerRelevancyMetric

client = Anthropic()
dataset = EvaluationDataset(goldens=[
    Golden(input="What's the capital of France?"),
    Golden(input="Who wrote Hamlet?"),
])

@pytest.mark.parametrize("golden", dataset.goldens)
def test_anthropic_app(golden: Golden):
    with trace(llm_span_context=LlmSpanContext(metrics=[AnswerRelevancyMetric()])):
        client.messages.create(
            model="claude-sonnet-4-5",
            max_tokens=1024,
            system="Be concise.",
            messages=[{"role": "user", "content": golden.input}],
        )
    assert_test(golden=golden)
```

다음과 같이 실행하세요.

```bash
deepeval test run test_anthropic_app.py
```

### 스크립트에서

`EvaluationDataset` + `evals_iterator(...)`를 사용하세요. 각 `Golden`은 Anthropic 호출 하나가 되며, 지표는 그 결과로 나온 LLM 스팬에 점수를 매깁니다.

```python title="anthropic_app.py"
import asyncio

from deepeval.anthropic import AsyncAnthropic
from deepeval.tracing import trace, LlmSpanContext
from deepeval.dataset import EvaluationDataset, Golden
from deepeval.evaluate.configs import AsyncConfig
from deepeval.metrics import AnswerRelevancyMetric

client = AsyncAnthropic()
dataset = EvaluationDataset(goldens=[
    Golden(input="What's the capital of France?"),
    Golden(input="Who wrote Hamlet?"),
])

async def call_claude(prompt: str):
    with trace(llm_span_context=LlmSpanContext(metrics=[AnswerRelevancyMetric()])):
        return await client.messages.create(
            model="claude-sonnet-4-5",
            max_tokens=1024,
            messages=[{"role": "user", "content": prompt}],
        )

for golden in dataset.evals_iterator(async_config=AsyncConfig(run_async=True)):
    task = asyncio.create_task(call_claude(golden.input))
    dataset.evaluate(task)
```

동기(`Anthropic`) 및 비동기(`AsyncAnthropic`) 클라이언트가 모두 작동합니다. 코드에 맞는 것을 선택하세요.

## LLM 스팬에 지표 적용하기

`LlmSpanContext`에 `metrics=[...]`를 전달하면 다음 Claude 호출의 LLM 스팬을 특정해 평가합니다. 같은 컨텍스트 관리자로 일부 지표에 필요한 추가 평가 매개변수도 붙일 수 있습니다.

```python title="anthropic_app.py"
from deepeval.anthropic import Anthropic
from deepeval.tracing import trace, LlmSpanContext
from deepeval.metrics import AnswerRelevancyMetric, FaithfulnessMetric

client = Anthropic()

with trace(
    llm_span_context=LlmSpanContext(
        metrics=[AnswerRelevancyMetric(), FaithfulnessMetric()],
        retrieval_context=["Paris is the capital of France."],
    ),
):
    client.messages.create(
        model="claude-sonnet-4-5",
        max_tokens=1024,
        messages=[{"role": "user", "content": "What's the capital of France?"}],
    )
```

`LlmSpanContext`는 `metrics`, `expected_output`, `expected_tools`, `context`, `retrieval_context`를 받습니다. 다음 LLM 스팬이 만들어질 때 Anthropic 패치가 각각을 읽습니다.

## 추적 및 스팬 데이터 사용자 지정하기

패치는 입력 메시지, 출력 텍스트, `tools_called`를 자동으로 캡처합니다. 그 밖의 것에 알맞은 API는 코드가 실행되는 위치에 따라 다릅니다.

- 추적 수준 필드(`name`, `tags`, `metadata`, `thread_id`)에는 `with trace(...)`를 사용하세요.
- 지표에 필요한 LLM 스팬 수준 필드(`expected_output`, `retrieval_context` 등)에는 `LlmSpanContext`를 사용하세요.
- 검색, 후처리, 그 밖에 추적에서 별도의 스팬으로 보고 싶은 단계를 감싸려면 `@observe`를 사용하세요.

```python title="anthropic_app.py"
from deepeval.anthropic import Anthropic
from deepeval.tracing import trace, LlmSpanContext, observe

client = Anthropic()

@observe(type="retriever")
def retrieve_docs(query: str) -> list[str]:
    return ["Paris is the capital of France."]

@observe()
def respond_to_user(prompt: str) -> str:
    docs = retrieve_docs(prompt)
    with trace(
        llm_span_context=LlmSpanContext(retrieval_context=docs),
        tags=["anthropic", "rag"],
    ):
        response = client.messages.create(
            model="claude-sonnet-4-5",
            max_tokens=1024,
            system="\n".join(docs),
            messages=[{"role": "user", "content": prompt}],
        )
    return response.content[0].text
```

## 고급 패턴

위의 기본 요소인 `deepeval.anthropic.Anthropic`, `LlmSpanContext`, `@observe`, `with trace(...)`는 하나의 경계를 중심으로 조합됩니다. 패치는 각 LLM 호출의 스팬을 담당하고, 여러분의 코드는 그것을 어떤 추적 안에 넣을지 선택합니다.

### Claude 호출을 `@observe`로 감싸기

Claude 호출이 더 큰 작업의 일부라면 바깥쪽 함수에 `@observe` 데코레이터를 붙이세요. LLM 스팬이 관찰되는 스팬 아래에 자동으로 중첩됩니다.

```python title="anthropic_app.py"
from deepeval.tracing import observe, trace, LlmSpanContext
from deepeval.metrics import AnswerRelevancyMetric
...

@observe(name="respond_to_user")
def respond_to_user(prompt: str) -> str:
    with trace(llm_span_context=LlmSpanContext(metrics=[AnswerRelevancyMetric()])):
        response = client.messages.create(
            model="claude-sonnet-4-5",
            max_tokens=1024,
            messages=[{"role": "user", "content": prompt}],
        )
    return response.content[0].text
```

#### 추적 수준 지표는 필요 없음

추적 수준 지표는 종단 간 지표이며 추적 전체에 점수를 매깁니다. 여기에서는 `AnswerRelevancyMetric`이 LLM 스팬에 붙어 있으므로 반드시 필요하지는 않으며, CI/CD와 스크립트는 함수를 호출하기만 하면 됩니다.

실행 방법은 다음과 같습니다.

<!-- -->

=== "CI/CD"

    ```python title="test_anthropic_app.py"
    import pytest
    from deepeval import assert_test
    ...

    @pytest.mark.parametrize("golden", dataset.goldens)
    def test_respond_to_user(golden: Golden):
        respond_to_user(golden.input)
        assert_test(golden=golden)
    ```

    ```bash
    deepeval test run test_anthropic_app.py
    ```

=== "Scripts"

    ```python title="anthropic_app.py"
    ...

    for golden in dataset.evals_iterator():
        respond_to_user(golden.input)
    ```

<!-- -->

### 한 추적 아래의 여러 Claude 호출

하나의 논리적 작업 단위가 여러 Claude 호출을 수행한다면(예: 계획 호출 다음에 응답 호출), `with trace(...)`로 묶어 LLM 스팬들이 `trace_id`를 공유하고 하나의 루트 아래에 형제로 표시되게 하세요.

```python title="anthropic_app.py"
from deepeval.tracing import trace
...

def plan_then_respond(prompt: str):
    with trace(name="plan_then_respond"):
        plan = client.messages.create(
            model="claude-sonnet-4-5",
            max_tokens=512,
            messages=[{"role": "user", "content": f"Plan: {prompt}"}],
        )
        return client.messages.create(
            model="claude-sonnet-4-5",
            max_tokens=1024,
            messages=[{"role": "user", "content": plan.content[0].text}],
        )
```

### 도구 사용 모델

Claude가 `tool_use` 콘텐츠 블록을 반환하면 LLM 스팬의 `tools_called` 필드가 자동으로 캡처합니다. 도구를 고려하는 지표로 도구 선택을 평가하려면 `LlmSpanContext`에 `expected_tools`를 사용하세요.

```python title="anthropic_app.py"
from deepeval.test_case import ToolCall
from deepeval.tracing import trace, LlmSpanContext
...

with trace(
    llm_span_context=LlmSpanContext(
        expected_tools=[ToolCall(name="get_weather", input_parameters={"city": "Paris"})],
    ),
):
    client.messages.create(
        model="claude-sonnet-4-5",
        max_tokens=1024,
        tools=[...],
        messages=[...],
    )
```

## API 참고 문서

`LlmSpanContext(...)`는 다음 kwargs를 받습니다. 다음 Claude 호출의 LLM 스팬이 만들어질 때 각각을 한 번 읽습니다.

| Kwarg | 타입 | 설명 |
| --- | --- | --- |
| `metrics` | `list` | 다음 LLM 스팬에 적용하는 지표. |
| `expected_output` | `str` | 정답 기준과 비교하는 지표를 위한 참조 출력. |
| `expected_tools` | `list` | 도구를 고려하는 지표를 위한 참조 도구 호출. |
| `context` | `list[str]` | 모델이 답할 때 사용해야 하는 이상적인 컨텍스트. |
| `retrieval_context` | `list[str]` | 모델이 실제로 사용한 검색된 컨텍스트(충실성, 컨텍스트 관련성 등). |

`with trace(...)`는 추적 수준 kwargs(`name`, `tags`, `metadata`, `thread_id`, `metrics`, `input`, `output`)를 받습니다. [추적 참고 문서](../../docs/evaluation-llm-tracing.md)를 참고하세요.

## 자주 묻는 질문

??? question "이 Claude 평가를 Pytest 검사로 실행할 수 있나요?"
    네. 같은 `deepeval.anthropic.Anthropic` 클라이언트가 `pytest`에서도 작동합니다. 각 Messages API 호출 뒤에 `assert_test(golden=golden)`을 호출하고 `deepeval test run`을 실행하면 회귀가 병합을 막습니다.

??? question "Claude가 올바른 도구를 골랐는지 평가할 수 있나요?"
    네. Claude가 `tool_use` 블록을 반환하면 LLM 스팬의 `tools_called`에 자동으로 캡처됩니다. `LlmSpanContext`에 `expected_tools`를 전달하고 도구를 고려하는 지표로 선택에 점수를 매기세요.

??? question "오프라인에서만 작동하나요, 아니면 운영 환경에서도 Claude를 모니터링할 수 있나요?"
    둘 다 가능합니다. 운영 서비스에 계측된 Anthropic 클라이언트를 유지하면 [Confident AI](https://www.confident-ai.com/products/llm-observability)가 실패한 Claude 추적을 골라내고, 실패 모드로 묶고, 알맞은 주석자에게 전달해 다음 오프라인 평가의 골든이 되게 합니다.
