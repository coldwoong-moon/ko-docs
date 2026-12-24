<!-- 원문: https://docs.langchain.com/langsmith/optimize-classifier | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 분류기 최적화하기

이 튜토리얼에서는 사용자 피드백을 바탕으로 분류기를 최적화하는 방법을 보여 줍니다. 분류기는 원하는 출력을 수집하기가 대체로 매우 간단해서 사용자 피드백을 바탕으로 퓨샷 예제를 쉽게 만들 수 있으므로 최적화하기 좋은 대상입니다. 이 예제에서 바로 그 작업을 합니다.

!!! note

    트레이스를 보내기 전에 한 번 [에이전트를 만드세요](create-an-agent.md). [에이전트 주소 지정](log-traces-to-agent.md)으로 식별자와 환경을 선택합니다. 통합에 `project_name`이 필요하면 선택한 환경의 [`tracer_session_name`](create-an-agent.md#use-an-environment-project)을 사용하세요.

## 목표

이 예제에서는 제목을 바탕으로 GitHub 이슈를 분류하는 봇을 만듭니다. 이 봇은 제목을 받아 여러 클래스 중 하나로 분류합니다. 그런 다음 사용자 피드백을 수집하기 시작하고 이를 사용해 분류기의 동작을 다듬습니다.

## 시작하기

분류기 에이전트를 등록한 다음 식별자와 환경을 설정합니다.

```python
import os
os.environ["LANGSMITH_AGENT_ID"] = "<your-agent-id>"
os.environ["LANGSMITH_AGENT_ENVIRONMENT"] = "local"
```

그런 다음 초기 에이전트를 만들 수 있습니다. GitHub 이슈 제목을 받아 레이블을 지정하려고 시도하는 아주 간단한 함수입니다.

```python
import openai
from langsmith import traceable, Client
client = openai.Client()

available_topics = [
    "bug",
    "improvement",
    "new_feature",
    "documentation",
    "integration",
]

prompt_template = """Classify the type of the issue as one of {topics}.
Issue: {text}"""

@traceable(
    run_type="chain",
    name="Classifier",
)
def topic_classifier(
    topic: str):
    return client.chat.completions.create(
        model="gpt-5.4-mini",
        temperature=0,
        messages=[
            {
                "role": "user",
                "content": prompt_template.format(
                    topics=','.join(available_topics),
                    text=topic,
                )
            }
        ],
    ).choices[0].message.content
```

이제 에이전트와 상호작용할 수 있습니다. 상호작용할 때 LangSmith 실행 ID를 미리 생성해 이 함수에 전달합니다. 나중에 피드백을 첨부할 수 있도록 하기 위한 것입니다.

에이전트를 호출하는 방법은 다음과 같습니다.

```python
from langsmith import uuid7

run_id = uuid7()
topic_classifier(
    "fix bug in LCEL",
    langsmith_extra={"run_id": run_id})
```

이후에 피드백을 첨부하는 방법은 다음과 같습니다. 두 가지 형태로 피드백을 수집할 수 있습니다.

첫째, "긍정적" 피드백을 수집할 수 있습니다. 모델이 맞힌 예제를 위한 것입니다.

```python
import asyncio
from langsmith import agent_address

ls_client = Client()
run_id = uuid7()
topic_classifier(
    "fix bug in LCEL",
    langsmith_extra={"run_id": run_id})
# Resolve the session_id for the agent environment
address = agent_address(os.environ["LANGSMITH_AGENT_ID"], os.environ["LANGSMITH_AGENT_ENVIRONMENT"])
resolved = asyncio.run(ls_client.sessions.resolve(**address))
session_id = resolved.session_id
ls_client.create_feedback(
    run_id,
    key="user-score",
    score=1.0,
    session_id=session_id,
)
```

다음으로 생성 결과의 "교정"에 해당하는 피드백을 수집하는 데 집중할 수 있습니다. 이 예제에서 모델은 이를 버그로 분류하지만 실제로는 문서로 분류되기를 원합니다.

```python
import asyncio
from langsmith import agent_address

ls_client = Client()
run_id = uuid7()
topic_classifier(
    "fix bug in documentation",
    langsmith_extra={"run_id": run_id})
address = agent_address(os.environ["LANGSMITH_AGENT_ID"], os.environ["LANGSMITH_AGENT_ENVIRONMENT"])
resolved = asyncio.run(ls_client.sessions.resolve(**address))
session_id = resolved.session_id
ls_client.create_feedback(
    run_id,
    key="correction",
    correction="documentation",
    session_id=session_id)
```

## 자동화 설정하기

이제 어떤 형태로든 피드백이 있는 예제를 데이터셋으로 옮기는 자동화를 설정할 수 있습니다. 긍정적 피드백용과 부정적 피드백용으로 두 개의 자동화를 설정합니다.

첫 번째는 긍정적 피드백이 있는 모든 실행을 가져와 데이터셋에 자동으로 추가합니다. 긍정적 피드백이 있는 실행은 이후 반복에서 좋은 예제로 사용할 수 있다는 논리입니다. 이 데이터를 추가할 `classifier-github-issues`라는 데이터셋을 만들어 보겠습니다.

![최적화 부정](../../langsmith/img/class-optimization-neg.png.webp)

두 번째는 교정이 있는 모든 실행을 가져와 웹훅을 사용해 데이터셋에 추가합니다. 이 웹훅을 만들 때 "Use Corrections" 옵션을 선택합니다. 이 옵션을 사용하면 실행에서 데이터셋을 만들 때 실행의 출력을 데이터 포인트의 정답 출력으로 사용하는 대신 교정을 사용합니다.

![최적화 긍정](../../langsmith/img/class-optimization-pos.png.webp)

<a id="update-the-application"></a>

## 에이전트 업데이트하기

이제 실행을 보내고 있는 데이터셋을 가져오도록 코드를 업데이트할 수 있습니다. 데이터셋을 가져온 뒤에는 예제가 담긴 문자열을 만들 수 있습니다. 그러면 이 문자열을 프롬프트의 일부로 넣을 수 있습니다!

```python
### NEW CODE ###
# Initialize the LangSmith Client so we can use to get the dataset
ls_client = Client()

# Create a function that will take in a list of examples and format them into a string
def create_example_string(examples):
    final_strings = []
    for e in examples:
        final_strings.append(f"Input: {e.inputs['topic']}\n> {e.outputs['output']}")
    return "\n\n".join(final_strings)
### NEW CODE ###

client = openai.Client()

available_topics = [
    "bug",
    "improvement",
    "new_feature",
    "documentation",
    "integration",
]

prompt_template = """Classify the type of the issue as one of {topics}.

Here are some examples:
{examples}

Begin!
Issue: {text}
>"""

@traceable(
    run_type="chain",
    name="Classifier",
)
def topic_classifier(
    topic: str):
    # We can now pull down the examples from the dataset
    # We do this inside the function so it always get the most up-to-date examples,
    # But this can be done outside and cached for speed if desired
    examples = list(ls_client.list_examples(dataset_name="classifier-github-issues"))  # <- New Code
    example_string = create_example_string(examples)
    return client.chat.completions.create(
        model="gpt-5.4-mini",
        temperature=0,
        messages=[
            {
                "role": "user",
                "content": prompt_template.format(
                    topics=','.join(available_topics),
                    text=topic,
                    examples=example_string,
                )
            }
        ],
    ).choices[0].message.content
```

이제 이전과 비슷한 입력으로 에이전트를 실행하면, 문서와 관련된 것은 (버그라 하더라도) `documentation`으로 분류해야 한다는 점을 올바르게 학습한 것을 볼 수 있습니다.

```python
import asyncio
from langsmith import agent_address

ls_client = Client()
run_id = uuid7()
topic_classifier(
    "address bug in documentation",
    langsmith_extra={"run_id": run_id})
```

## 예제에 대한 시맨틱 검색

한 가지 더 할 수 있는 일은 의미적으로 가장 비슷한 예제만 사용하는 것입니다. 예제가 많이 쌓이기 시작할 때 유용합니다.

이를 위해 먼저 가장 비슷한 예제 `k`개를 찾는 예제를 정의할 수 있습니다.

```python
import numpy as np

def find_similar(examples, topic, k=5):
    inputs = [e.inputs['topic'] for e in examples] + [topic]
    vectors = client.embeddings.create(input=inputs, model="text-embedding-3-small")
    vectors = [e.embedding for e in vectors.data]
    vectors = np.array(vectors)
    args = np.argsort(-vectors.dot(vectors[-1])[:-1])[:5]
    examples = [examples[i] for i in args]
    return examples
```

그런 다음 에이전트에서 이를 사용할 수 있습니다.

```python
import asyncio
from langsmith import agent_address

ls_client = Client()

def create_example_string(examples):
    final_strings = []
    for e in examples:
        final_strings.append(f"Input: {e.inputs['topic']}\n> {e.outputs['output']}")
    return "\n\n".join(final_strings)

client = openai.Client()

available_topics = [
    "bug",
    "improvement",
    "new_feature",
    "documentation",
    "integration",
]

prompt_template = """Classify the type of the issue as one of {topics}.

Here are some examples:
{examples}

Begin!
Issue: {text}
>"""

@traceable(
    run_type="chain",
    name="Classifier",
)
def topic_classifier(
    topic: str):
    examples = list(ls_client.list_examples(dataset_name="classifier-github-issues"))
    examples = find_similar(examples, topic)
    example_string = create_example_string(examples)
    return client.chat.completions.create(
        model="gpt-5.4-mini",
        temperature=0,
        messages=[
            {
                "role": "user",
                "content": prompt_template.format(
                    topics=','.join(available_topics),
                    text=topic,
                    examples=example_string,
                )
            }
        ],
    ).choices[0].message.content
```
