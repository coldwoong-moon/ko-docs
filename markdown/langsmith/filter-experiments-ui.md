<!-- 원문: https://docs.langchain.com/langsmith/filter-experiments-ui | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# UI에서 실험을 필터링하는 방법

LangSmith에서는 피드백 점수와 메타데이터로 이전 실험을 필터링해 관심 있는 실험만 쉽게 찾을 수 있습니다.

## 배경: 실험에 메타데이터 추가하기

SDK에서 실험을 실행할 때 메타데이터를 붙이면 UI에서 필터링하기가 쉬워집니다. 실험을 실행할 때 어떤 축으로 세분화해 볼지 알고 있다면 유용합니다.

이 예제에서는 사용한 모델, 모델 제공자, 알려진 프롬프트 ID에 관한 메타데이터를 실험에 붙입니다.

```python
from langchain_anthropic import ChatAnthropic
from langchain_classic import hub
from langchain_openai import ChatOpenAI
from langsmith import evaluate

models = {
    "openai-gpt-6.1-sol": ChatOpenAI(model="gpt-6.1-sol", temperature=0),
    "openai-gpt-5.4-mini": ChatOpenAI(model="gpt-5.4-mini", temperature=0),
    "anthropic-claude-sonnet-4-6": ChatAnthropic(temperature=0, model_name="claude-sonnet-4-6")
}

prompts = {
    "singleminded": "always answer questions with the word banana.",
    "fruitminded": "always discuss fruit in your answers.",
    "basic": "you are a chatbot."
}

def answer_evaluator(run, example) -> dict:
    llm = ChatOpenAI(model="gpt-6.1-sol", temperature=0)
    answer_grader = hub.pull("langchain-ai/rag-answer-vs-reference") | llm
    score = answer_grader.invoke(
        {
            "question": example.inputs["question"],
            "correct_answer": example.outputs["answer"],
            "student_answer": run.outputs,
        }
    )
    return {"key": "correctness", "score": score["Score"]}

dataset_name = "Filterable Dataset"

for model_type, model in models.items():
    for prompt_type, prompt in prompts.items():
        def predict(example):
            return model.invoke(
                [("system", prompt), ("user", example["question"])]
            )

        model_provider = model_type.split("-")[0]
        model_name = model_type[len(model_provider) + 1:]

        evaluate(
            predict,
            data=dataset_name,
            evaluators=[answer_evaluator],
            # ADD IN METADATA HERE!!
            metadata={
                "model_provider": model_provider,
                "model_name": model_name,
                "prompt_id": prompt_type
            }
        )
```

## UI에서 실험 필터링하기

UI에서는 기본적으로 실행된 모든 실험이 표시됩니다.

![모든 실험 필터링](../../langsmith/img/filter-all-experiments.png.webp)

예를 들어 openai 모델을 선호한다면, 쉽게 필터링해 먼저 openai 모델 안에서의 점수만 볼 수 있습니다.

![openai 필터링](../../langsmith/img/filter-openai.png.webp)

필터를 여러 개 겹쳐서 correctness 점수가 낮은 실험을 걸러 내면 관련 있는 실험만 비교할 수 있습니다.

![피드백 필터링](../../langsmith/img/filter-feedback.png.webp)

마지막으로 필터를 지우고 재설정할 수 있습니다. 예를 들어 `singleminded` 프롬프트가 확실히 가장 좋다는 것을 알았다면, 필터 설정을 바꿔 다른 모델 제공자의 모델도 이 프롬프트와 잘 동작하는지 볼 수 있습니다.

![singleminded 필터링](../../langsmith/img/filter-singleminded.png.webp)
