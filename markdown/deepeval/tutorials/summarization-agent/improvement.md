<!-- 원문: https://deepeval.com/tutorials/summarization-agent/improvement | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 요약기 개선하기

이 섹션에서는 `deepeval`을 사용해 요약 에이전트를 개선하는 여러 전략을 살펴보겠습니다. 요약 에이전트를 반복 개선하며 가장 도움이 되는 하이퍼파라미터를 찾을 수 있는 완전한 평가 모음을 만들겠습니다.

대부분의 LLM 애플리케이션처럼 요약기에도 애플리케이션의 성능에 큰 영향을 줄 수 있는 조정 가능한 하이퍼파라미터가 있습니다. 여기에서 에이전트를 개선할 수 있는 `MeetingSummarizer`의 핵심 하이퍼파라미터는 다음과 같습니다.

- 프롬프트 템플릿
- 생성 모델

위의 하이퍼파라미터는 거의 모든 LLM 애플리케이션에 공통됩니다. 하지만 사용 사례에 특화된 하이퍼파라미터를 몇 개 더 추가할 수 있습니다.

## 데이터셋 가져오기

이전 섹션에서 [데이터셋을 만들어](https://deepeval.com/tutorials/summarization-agent/tutorial-summarization-evaluation#creating-dataset) 클라우드에 저장하는 방법을 살펴보았습니다. 이제 그 데이터셋을 가져와 테스트 케이스를 생성하고 요약 에이전트를 평가하는 데 필요한 만큼 여러 번 사용할 수 있습니다.

클라우드에서 데이터셋을 가져오는 방법은 다음과 같습니다.

```python
from deepeval.dataset import EvaluationDataset

dataset = EvaluationDataset()
dataset.pull(alias="MeetingSummarizer Dataset")
```

가져온 데이터셋에는 골든이 들어 있으며, 이를 사용해 런타임에 테스트 케이스를 만들고 평가를 실행할 수 있습니다. 데이터셋으로 테스트 케이스를 만드는 방법은 다음과 같습니다.

```python
from deepeval.test_case import LLMTestCase
from meeting_summarizer import MeetingSummarizer # import your summarizer here

summarizer = MeetingSummarizer() # Initialize with your best config
summary_test_cases = []
action_item_test_cases = []
for golden in dataset.goldens:
    summary, action_items = summarizer.summarize(golden.input)
    summary_test_case = LLMTestCase(
        input=golden.input,
        actual_output=summary
    )
    action_item_test_case = LLMTestCase(
        input=golden.input,
        actual_output=str(action_items)
    )
    summary_test_cases.append(summary_test_case)
    action_item_test_cases.append(action_item_test_case)

print(len(summary_test_cases))
print(len(action_item_test_cases))
```

이 테스트 케이스를 사용해 언제 어디서나 요약기를 평가할 수 있습니다. `pull()`은 Confident AI에서 데이터셋을 로드하므로, 이전 섹션에서 `dataset.push()`로 데이터셋을 푸시했다고 가정합니다. 자세한 내용은 [평가 데이터셋](../../docs/evaluation-datasets.md)을 참고하세요.

## 하이퍼파라미터 반복 시험하기

이제 데이터셋이 있으므로, 이를 사용해 여러 구성의 요약 에이전트로 테스트 케이스를 생성하고 평가하여 사용 사례에 가장 잘 맞는 하이퍼파라미터를 찾을 수 있습니다. 요약 에이전트에 반복 평가를 실행하는 방법은 다음과 같습니다.

이전 단계에서는 요약 에이전트의 요약 간결성과 실행 항목 정확성을 따로 평가했습니다. 같은 방식으로 요약과 실행 항목을 따로 평가하겠습니다.

이전에 사용한 시스템 프롬프트는 다음과 같습니다.

요약 생성용:

```text
You are an AI assistant summarizing meeting transcripts. Provide a clear and
concise summary of the following conversation, avoiding interpretation and
unnecessary details. Focus on the main discussion points only. Do not include
any action items. Respond with only the summary as plain text — no headings,
formatting, or explanations.
```

실행 항목 생성용:

```text
Extract all action items from the following meeting transcript. Identify individual
and team-wide action items in the following format:

{
  "individual_actions": {
    "Alice": ["Task 1", "Task 2"],
    "Bob": ["Task 1"]
  },
  "team_actions": ["Task 1", "Task 2"],
  "entities": ["Alice", "Bob"]
}

Only include what is explicitly mentioned. Do not infer. You must respond strictly in
valid JSON format — no extra text or commentary.
```

이제 다음과 같이 업데이트한 시스템 프롬프트를 사용하겠습니다.

요약 생성용:

```text
You are an expert meeting summarization assistant. Generate a tightly written,
executive-style summary of the meeting transcript, focusing only on high-value
information: key technical insights, decisions made, problems discussed, model/tool
comparisons, and rationale behind proposals. Exclude all action items and any
content that is not core to the purpose of the discussion. Prioritize clarity,
brevity, and factual precision. The final summary should read like a high-quality
meeting brief that allows a stakeholder to fully grasp the discussion in under 60
seconds.
```

실행 항목 생성용:

```text
Parse the following meeting transcript and extract only the action items that are explicitly
stated. Organize the output into individual responsibilities, team-wide tasks, and named entities.
You must respond with a valid JSON object that follows this exact format:

{
  "individual_actions": {
    "Alice": ["Task 1", "Task 2"],
    "Bob": ["Task 1"]
  },
  "team_actions": ["Task 1", "Task 2"],
  "entities": ["Alice", "Bob"]
}

Do not invent or infer any tasks. Only include tasks that are clearly and explicitly assigned
or discussed. Do not output anything except valid JSON in the structure above. No natural
language, notes, or extra formatting allowed.
```

첫 번째 시스템 프롬프트를 바탕으로 업데이트한, 더 자세하고 명확한 시스템 프롬프트입니다.

### 반복 실행하기

데이터셋을 가져와 하이퍼파라미터를 반복 시험하며, 여러 구성으로 요약 에이전트를 초기화해 서로 다른 테스트 케이스를 만들 수 있습니다. 방법은 다음과 같습니다.

```python
from deepeval.test_case import LLMTestCase, SingleTurnParams
from deepeval.dataset import EvaluationDataset
from deepeval.metrics import GEval
from deepeval import evaluate
from meeting_summarizer import MeetingSummarizer  # import your summarizer here

dataset = EvaluationDataset()
dataset.pull(alias="MeetingSummarizer Dataset")

summary_system_prompt = "..."  # Use your new summary system prompt here

action_item_system_prompt = "..."  # Use your new action item system prompt here

models = ["gpt-3.5-turbo", "gpt-4o", "gpt-4-turbo"]

# Use the same metrics used before
summary_concision = GEval(...)
action_item_check = GEval(...)

for model in models:
    summarizer = MeetingSummarizer(
        model=model,
        summary_system_prompt=summary_system_prompt,
        action_item_system_prompt=action_item_system_prompt,
    )

    summary_test_cases = []
    action_item_test_cases = []
    for golden in dataset.goldens:
        summary, action_items = summarizer.summarize(golden.input)

        summary_test_case = LLMTestCase(input=golden.input, actual_output=summary)
        action_item_test_case = LLMTestCase(
            input=golden.input, actual_output=str(action_items)
        )

        summary_test_cases.append(summary_test_case)
        action_item_test_cases.append(action_item_test_case)

    evaluate(
        test_cases=summary_test_cases,
        metrics=[summary_concision],
        hyperparameters={"model": model},
    )
    evaluate(
        test_cases=action_item_test_cases,
        metrics=[action_item_check],
        hyperparameters={"model": model},
    )
```

!!! tip "Tip"
    `evaluate()`에 하이퍼파라미터를 기록하면 각 테스트 실행과 함께 저장되므로, 점수 변화를 특정 하이퍼파라미터 조정까지 추적할 수 있습니다. 여러 실행에 걸쳐 모델별 점수를 쿼리하려면 SQLite [로컬 백엔드](../../docs/evaluation-local-backend-storage.md)로 전환하고, `evaluate()`에 대한 자세한 내용은 [평가 소개](../../docs/evaluation-introduction.md)를 참고하세요.

    [Confident AI](../tutorial-setup.md)에 로그인되어 있으면, 각 테스트 실행에 실행할 때 사용한 하이퍼파라미터도 표시됩니다.

      <video width="100%" autoPlay loop muted playsInline>
        <source
          src={ASSETS.tutorialSummarizationHyperparameters}
          type="video/mp4"
        />
      </video>

    로그인하려면 다음 명령을 실행하세요.

    ```bash
    deepeval login
    ```

평가 반복의 평균 결과는 다음과 같습니다.

| 모델 | 요약의 간결성 | 실행 항목 정확도 |
| --- | --- | --- |
| gpt-3.5-turbo | 0.7 | 0.6 |
| gpt-4o | 0.9 | 0.7 |
| gpt-4-turbo | 0.8 | 0.9 |

## 평가 결과로 개선하기

이 결과에서 `gpt-4o`와 `gpt-4-turbo`가 잘 작동하지만 서로 다른 작업에서 그렇다는 것을 알 수 있습니다.

- `gpt-4o`는 요약 생성에서 더 좋은 성능을 보였습니다.
- `gpt-4-turbo`는 실행 항목 생성에서 가장 좋은 성능을 보였습니다.

각각 자신의 작업에서 뛰어나므로 둘 중 어떤 모델을 선택할지가 문제가 됩니다.

이 상황에서는 더 많은 테스트 케이스로 평가를 실행해 데이터를 더 얻거나, `deepeval`의 최신 `ArenaGEval`을 사용해 아레나 테스트 케이스를 평가하여 둘 중 어떤 모델이 더 나은지 테스트할 수 있습니다. 자세한 내용은 [여기](../../docs/metrics-arena-g-eval.md)에서 알아볼 수 있습니다.

**또는** 작업마다 서로 다른 두 모델을 사용하도록 `MeetingSummarizer`를 업데이트할 수 있습니다. 방법은 다음과 같습니다.

```python
from deepeval.tracing import observe
class MeetingSummarizer:
      ...
    @observe()
    def summarize(
      self,
      transcript: str,
      summary_model: str = "gpt-4o",
      action_item_model: str = "gpt-4-turbo",
    ) -> tuple[str, dict]:
        summary = self.get_summary(transcript, summary_model)
        action_items = self.get_action_items(transcript, action_item_model)

        return summary, action_items

    @observe()
    def get_summary(self, transcript: str, model: str = None) -> str:
      ...
      response = self.client.chat.completions.create(
          model=model or self.model,
          messages=[
              {"role": "system", "content": self.summary_system_prompt},
              {"role": "user", "content": transcript}
          ]
      )
      ...

    @observe()
    def get_action_items(self, transcript: str, model: str = None) -> dict:
      ...
      response = self.client.chat.completions.create(
          model=model or self.model,
          messages=[
              {"role": "system", "content": self.action_item_system_prompt},
              {"role": "user", "content": transcript}
          ]
      )
      ...
```

이 설정을 사용하면 언제든지 이러한 작업의 모델을 바꿀 수 있습니다. 이제 요약과 실행 항목을 생성하는 견고한 요약 에이전트가 생겼습니다.

다음 섹션에서는 [요약 에이전트의 배포를 준비하는](evals-in-prod.md) 방법을 살펴보겠습니다.
