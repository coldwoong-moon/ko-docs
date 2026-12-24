<!-- 원문: https://docs.langchain.com/langsmith/composite-evaluators-sdk | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 복합 평가자 만들기

*복합 평가자*는 여러 평가자 점수를 하나의 [점수](evaluation-concepts.md#evaluator-outputs)로 결합하는 방법입니다. 애플리케이션의 여러 측면을 평가하고 그 결과를 하나로 합치려는 경우에 유용합니다.

이 안내에서는 여러 평가자를 사용하고 [LangSmith SDK](https://reference.langchain.com/python/langsmith)의 사용자 지정 집계 함수로 점수를 결합하는 평가를 설정하는 방법을 설명합니다.

!!! tip

    LangSmith UI에서 복합 평가자를 만들려면 [복합 평가자 만들기(UI)](composite-evaluators-ui.md)를 참고하세요.

## 사전 준비

- `langsmith>=0.4.29`, `openai`, `python-dotenv`가 설치되어 있어야 합니다.
- 환경이나 `.env` 파일에 `LANGSMITH_API_KEY`와 `OPENAI_API_KEY`가 설정되어 있어야 합니다. 예제는 `load_dotenv()`를 호출해 파일을 불러옵니다. 자세한 내용은 [환경 변수 설정하기](evaluation-quickstart.md)를 참고하세요.

## 1. 데이터셋에 평가자 구성하기

먼저 평가자를 구성합니다. 이 예제에서 애플리케이션은 블로그 소개 글로 트윗을 생성하고, 요약, 어조, 형식이라는 세 평가자로 출력을 평가합니다.

평가자가 구성된 자체 데이터셋이 이미 있으면 이 단계를 건너뛸 수 있습니다.

```python
from dotenv import load_dotenv
from openai import OpenAI
from langsmith import Client
from pydantic import BaseModel
import json

# Load environment variables from .env file
load_dotenv()

# Create a dataset. Only need to do this once.
client = Client()
oai_client = OpenAI()

examples = [
  {
    "inputs": {"blog_intro": "Today we're excited to announce the general availability of LangSmith—our purpose-built infrastructure and management layer for deploying and scaling long-running, stateful agents. Since our beta last June, nearly 400 companies have used LangSmith to deploy their agents into production. Agent deployment is the next hard hurdle for shipping reliable agents, and LangSmith dramatically lowers this barrier with: 1-click deployment to go live in minutes, 30 API endpoints for designing custom user experiences that fit any interaction pattern, Horizontal scaling to handle bursty, long-running traffic, A persistence layer to support memory, conversational history, and async collaboration with human-in-the-loop or multi-agent workflows, Native Studio, the agent IDE, for easy debugging, visibility, and iteration "},
  },
  {
    "inputs": {"blog_intro": "Klarna has reshaped global commerce with its consumer-centric, AI-powered payment and shopping solutions. With over 85 million active users and 2.5 million daily transactions on its platform, Klarna is a fintech leader that simplifies shopping while empowering consumers with smarter, more flexible financial solutions. Klarna's flagship AI Assistant is revolutionizing the shopping and payments experience. Built on LangGraph and powered by LangSmith, the AI Assistant handles tasks ranging from customer payments, to refunds, to other payment escalations. With 2.5 million conversations to date, the AI Assistant is more than just a chatbot; it's a transformative agent that performs the work equivalent of 700 full-time staff, delivering results quickly and improving company efficiency."},
  },
]

dataset = client.create_dataset(dataset_name="Blog Intros")

client.create_examples(
  dataset_id=dataset.id,
  examples=examples,
)

# Define a target function. In this case, we're using a simple function that generates a tweet from a blog intro.
def generate_tweet(inputs: dict) -> dict:
    instructions = (
      "Given the blog introduction, please generate a catchy yet professional tweet that can be used to promote the blog post on social media. Summarize the key point of the blog post in the tweet. Use emojis in a tasteful manner."
    )
    messages = [
        {"role": "system", "content": instructions},
        {"role": "user", "content": inputs["blog_intro"]},
    ]
    result = oai_client.responses.create(
        input=messages, model="gpt-5.4-mini"
    )
    return {"tweet": result.output_text}

# Define evaluators. In this case, we're using three evaluators: summary, formatting, and tone.
def summary(inputs: dict, outputs: dict) -> bool:
    """Judge whether the tweet is a good summary of the blog intro."""
    instructions = "Given the following text and summary, determine if the summary is a good summary of the text."

    class Response(BaseModel):
        summary: bool

    msg = f"Question: {inputs['blog_intro']}\nAnswer: {outputs['tweet']}"
    response = oai_client.responses.parse(
        model="gpt-5.4-mini",
        input=[{"role": "system", "content": instructions,}, {"role": "user", "content": msg}],
        text_format=Response
    )

    parsed_response = json.loads(response.output_text)
    return parsed_response["summary"]

def formatting(inputs: dict, outputs: dict) -> bool:
    """Judge whether the tweet is formatted for easy human readability."""
    instructions = "Given the following text, determine if it is formatted well so that a human can easily read it. Pay particular attention to spacing and punctuation."

    class Response(BaseModel):
        formatting: bool

    msg = f"{outputs['tweet']}"
    response = oai_client.responses.parse(
        model="gpt-5.4-mini",
        input=[{"role": "system", "content": instructions,}, {"role": "user", "content": msg}],
        text_format=Response
    )

    parsed_response = json.loads(response.output_text)
    return parsed_response["formatting"]

def tone(inputs: dict, outputs: dict) -> bool:
    """Judge whether the tweet's tone is informative, friendly, and engaging."""
    instructions = "Given the following text, determine if the tweet is informative, yet friendly and engaging."

    class Response(BaseModel):
        tone: bool

    msg = f"{outputs['tweet']}"
    response = oai_client.responses.parse(
        model="gpt-5.4-mini",
        input=[{"role": "system", "content": instructions,}, {"role": "user", "content": msg}],
        text_format=Response
    )
    parsed_response = json.loads(response.output_text)
    return parsed_response["tone"]

# Calling evaluate() with the dataset, target function, and evaluators.
results = client.evaluate(
    generate_tweet,
    data=dataset.name,
    evaluators=[summary, tone, formatting],
    experiment_prefix="gpt-5.4-mini",
)

# Get the experiment name to be used in the next section
experiment_name = results.experiment_name
```

## 2. 복합 피드백 만들기

사용자 지정 함수로 개별 평가자 점수를 집계하는 복합 피드백을 만듭니다. 이 예제에서는 개별 평가자 점수의 가중 평균을 사용합니다.

```python
import asyncio
import math
from typing import Dict

from langsmith import Client
from dotenv import load_dotenv

load_dotenv()

# TODO: Replace with your experiment name. Can be found in UI or from the above client.evaluate() result
YOUR_EXPERIMENT_NAME = "placeholder_experiment_name"

# Set weights for the individual evaluator scores
DEFAULT_WEIGHTS: Dict[str, float] = {
    "summary": 0.7,
    "tone": 0.2,
    "formatting": 0.1,
}
WEIGHTED_FEEDBACK_NAME = "weighted_summary"

# Calculate weighted score for each run
def calculate_weighted_score(feedback_stats: dict) -> float:
    if not feedback_stats:
        return float("nan")

    # Check if all required metrics are present and have data
    required_metrics = set(DEFAULT_WEIGHTS.keys())
    available_metrics = set(feedback_stats.keys())

    if not required_metrics.issubset(available_metrics):
        return float("nan")

    # Calculate weighted score
    total_score = 0.0
    for metric, weight in DEFAULT_WEIGHTS.items():
        metric_data = feedback_stats[metric]
        if (metric_data.n or 0) > 0 and metric_data.avg is not None:
            total_score += metric_data.avg * weight
        else:
            return float("nan")

    return total_score

async def main():
    client = Client()
    # Look up the experiment by name. Its root runs carry the evaluator scores.
    experiment = client.read_project(project_name=YOUR_EXPERIMENT_NAME)

    # Process each run and write feedback
    # Note that experiment results need to finish processing before this should be called.
    async for run in client.runs.query(
        project_ids=[str(experiment.id)],
        min_start_time=experiment.start_time,
        is_root=True,
        selects=["ID", "FEEDBACK_STATS"],
    ):
        if run.feedback_stats:
            score = calculate_weighted_score(run.feedback_stats)
            if not math.isnan(score):
                client.create_feedback(
                    run_id=run.id,
                    key=WEIGHTED_FEEDBACK_NAME,
                    score=float(score),
                    session_id=experiment.id,
                )

asyncio.run(main())
```
