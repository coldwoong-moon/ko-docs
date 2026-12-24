<!-- 원문: https://deepeval.com/tutorials/summarization-agent/evals-in-prod | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 배포

이 섹션에서는 요약 에이전트의 CI/CD 워크플로를 설정하고, 더 나은 추적 경험을 위해 애플리케이션에 지표를 추가하고 테스트 케이스가 있는 스팬을 만드는 방법을 배웁니다.

## 추적 설정하기

`deepeval`은 LLM 앱의 어느 지점에서든 지표를 적용해 모든 [LLM 상호작용](../../docs/evaluation-test-cases.md#what-is-an-llm-interaction)을 평가할 수 있는 `@observe` 데코레이터를 제공하며,
이를 통해 LLM 애플리케이션의 내부 구성 요소를 디버깅할 수 있는 완전한 가시성을 얻습니다. 에이전트를 개발하면서 이 데코레이터를 추가했으며, 이제 온라인 평가를 실행하기 위한 지표와 스팬을 추가하겠습니다. [추적에 대해 자세히 알아보려면 여기를 참고하세요](../../docs/evaluation-llm-tracing.md).

`MeetingSummarizer` 클래스의 `@observe` 데코레이터에 지표를 추가하고 스팬을 만드는 방법은 다음과 같습니다.

```python
import os
import json

from openai import OpenAI
from dotenv import load_dotenv
from deepeval.metrics import GEval
from deepeval.tracing import observe, update_current_span
from deepeval.test_case import LLMTestCase, SingleTurnParams

load_dotenv()

class MeetingSummarizer:
    def __init__(
        self,
        model: str = "gpt-4",
        summary_system_prompt: str = "",
        action_item_system_prompt: str = "",
    ):
        self.model = model
        self.client = OpenAI(api_key=os.getenv("OPENAI_API_KEY"))
        self.summary_system_prompt = summary_system_prompt or (
            "..." # Use the summary_system_prompt mentioned above
        )
        self.action_item_system_prompt = action_item_system_prompt or (
            "..." # Use the action_item_system_prompt mentioned above
        )

    @observe(type="agent")
    def summarize(
        self,
        transcript: str,
        summary_model: str = "gpt-4o",
        action_item_model: str = "gpt-4-turbo"
    ) -> tuple[str, dict]:
        summary = self.get_summary(transcript, summary_model)
        action_items = self.get_action_items(transcript, action_item_model)

        return summary, action_items

    @observe(metrics=[GEval(...)], name="Summary") # Use the summary_concision metric here
    def get_summary(self, transcript: str, model: str = None) -> str:
        try:
            response = self.client.chat.completions.create(
                model=model or self.model,
                messages=[
                    {"role": "system", "content": self.summary_system_prompt},
                    {"role": "user", "content": transcript}
                ]
            )

            summary = response.choices[0].message.content.strip()
            update_current_span(
                input=transcript, output=summary
            )
            return summary
        except Exception as e:
            print(f"Error generating summary: {e}")
            return f"Error: Could not generate summary due to API issue: {e}"

    @observe(metrics=[GEval(...)], name="Action Items") # Use the action_item_check metric here
    def get_action_items(self, transcript: str, model: str = None) -> dict:
        try:
            response = self.client.chat.completions.create(
                model=model or self.model,
                messages=[
                    {"role": "system", "content": self.action_item_system_prompt},
                    {"role": "user", "content": transcript}
                ]
            )

            action_items = response.choices[0].message.content.strip()
            try:
                action_items = json.loads(action_items)
                update_current_span(
                    input=transcript, actual_output=str(action_items)
                )
                return action_items
            except json.JSONDecodeError:
                return {"error": "Invalid JSON returned from model", "raw_output": action_items}
        except Exception as e:
            print(f"Error generating action items: {e}")
            return {"error": f"API call failed: {e}", "raw_output": ""}
```

## 지속적인 평가가 필요한 이유

대부분의 요약 에이전트는 문서와 회의록을 요약하기 위해, 흔히 생산성을 높이기 위해 만들어집니다. 즉, 요약할 문서는 계속 늘어나며 요약기는 이를 따라갈 수 있어야 합니다. 그래서 지속적인 테스트가 필수적입니다. 새로운 유형의 문서가 도입되더라도 요약기는 계속 신뢰할 수 있어야 합니다.

**DeepEval**의 데이터셋은 지속적인 평가에 매우 유용합니다. 입력만 담긴 골든으로 데이터셋을 채울 수 있습니다. 평가 중에는 LLM 애플리케이션을 호출해 출력을 만들어 내며 테스트 케이스를 즉석에서 생성합니다.

이전 섹션에서 `deepeval` 데이터셋을 만들었습니다. 이제 이 데이터셋을 재사용해 요약 에이전트를 지속적으로 평가할 수 있습니다.

## 데이터셋 사용하기

데이터셋을 가져와 테스트 케이스를 생성하는 데 재사용하는 방법은 다음과 같습니다.

```python
from deepeval.dataset import EvaluationDataset

dataset = EvaluationDataset()
dataset.pull(alias="MeetingSummarizer Dataset")
```

## CI/CD 통합하기

CI/CD에서 `assert_test`와 함께 `pytest`를 사용해 요약 에이전트를 추적하고 평가할 수 있습니다. 이를 위한 테스트 파일을 작성하는 방법은 다음과 같습니다.

```python title="test_meeting_summarizer_quality.py"
import pytest

from deepeval.dataset import EvaluationDataset
from meeting_summarizer import MeetingSummarizer # import your summarizer here
from deepeval import assert_test

dataset = EvaluationDataset()
dataset.pull(alias="MeetingSummarizer Dataset")

summarizer = MeetingSummarizer()

@pytest.mark.parametrize("golden", dataset.goldens)
def test_meeting_summarizer_components(golden):
    summarizer.summarize(golden.input)  # captures trace
    assert_test(golden=golden)  # evaluates spans
```

```bash
poetry run deepeval test run test_meeting_summarizer_quality.py
```

마지막으로, 이 테스트를 GitHub Actions에 통합해 푸시할 때마다 자동화된 품질 검사를 수행하게 하겠습니다.

```yaml
name: Meeting Summarizer DeepEval Tests

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - name: Checkout Code
        uses: actions/checkout@v2

      - name: Set up Python
        uses: actions/setup-python@v4
        with:
          python-version: "3.10"

      - name: Install Poetry
        run: |
          curl -sSL https://install.python-poetry.org | python3 -
          echo "$HOME/.local/bin" >> $GITHUB_PATH

      - name: Install Dependencies
        run: poetry install --no-root

      - name: Run DeepEval Unit Tests
        env:
          OPENAI_API_KEY: ${{ secrets.OPENAI_API_KEY }} # Add your OPENAI_API_KEY
          CONFIDENT_API_KEY: ${{ secrets.CONFIDENT_API_KEY }} # Add your CONFIDENT_API_KEY
        run: poetry run deepeval test run test_meeting_summarizer_quality.py
```

이것으로 끝입니다! 이제 개발 워크플로에 자동화된 평가가 통합된 **견고하고 운영 준비를 마친 요약 에이전트**가 생겼습니다.

!!! tip "다음 단계"
    실제 회의록은 데이터셋의 어떤 것보다 더 어수선합니다. 이미 운영 중이라면 [Confident AI](https://www.confident-ai.com/products/llm-observability)가 핵심 사항을 놓치거나 실행 항목을 지어낸 요약처럼 실패한 운영 추적을 누군가 평가를 작성하기도 전에 드러내고, 이 테스트 모음을 위한 골든으로 바꿔 줍니다. **무료로 시작할 수 있습니다.** *(신용카드 필요 없음)* 연결하려면 [Confident AI 설정 단계](../tutorial-setup.md#setting-up-confident-ai)를 따르세요.
