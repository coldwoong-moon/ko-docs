<!-- 원문: https://docs.ragas.io/en/stable/concepts/metrics/available_metrics/answer_correctness/ | Ragas 0.4.4 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

## 답변 정확성(Answer Correctness)

답변 정확성 평가는 정답과 비교해 생성된 답변의 정확도를 측정하는 것입니다. 이 평가는 `ground truth`와 `answer`를 바탕으로 하며, 점수 범위는 0에서 1 사이입니다. 점수가 높을수록 생성된 답변과 정답이 더 밀접하게 일치하며 정확성이 더 좋음을 나타냅니다.

답변 정확성은 두 가지 중요한 측면, 즉 생성된 답변과 정답 사이의 의미적 유사도와 사실적 유사도를 아우릅니다. 이 측면들을 가중 방식으로 결합해 답변 정확성 점수를 산출합니다. 원한다면 'threshold' 값을 사용해 결과 점수를 이진으로 반올림할 수도 있습니다.

!!! note "임베딩 요구 사항"
    AnswerCorrectness에는 의미 유사도 계산을 위한 임베딩이 필요합니다. 임베딩을 명시적으로 제공하지 않고 `evaluate()`를 사용하면 Ragas가 임베딩 공급자를 LLM 공급자에 자동으로 맞춥니다. 예를 들어 Gemini를 LLM으로 사용하면 Google 임베딩이 자동으로 사용됩니다(OpenAI API 키 필요 없음). 완전히 제어하려면 임베딩을 명시적으로 제공할 수도 있습니다.


!!! example
    **정답**: Einstein was born in 1879 in Germany.

    **답변 정확성이 높은 경우**: In 1879, Einstein was born in Germany.

    **답변 정확성이 낮은 경우**: Einstein was born in Spain in 1879.


### 예제

```python
from openai import AsyncOpenAI
from ragas.llms import llm_factory
from ragas.embeddings.base import embedding_factory
from ragas.metrics.collections import AnswerCorrectness

# Setup LLM and embeddings
client = AsyncOpenAI()
llm = llm_factory("gpt-4o-mini", client=client)
embeddings = embedding_factory("openai", model="text-embedding-3-small", client=client)

# Create metric
scorer = AnswerCorrectness(llm=llm, embeddings=embeddings)

# Evaluate
result = await scorer.ascore(
    user_input="When was the first super bowl?",
    response="The first superbowl was held on Jan 15, 1967",
    reference="The first superbowl was held on January 15, 1967",
)
print(f"Answer Correctness Score: {result.value}")
```

출력:

```
Answer Correctness Score: 0.95
```

!!! note "동기 사용법"
    동기 코드를 선호한다면 `.ascore()` 대신 `.score()` 메서드를 사용할 수 있습니다.
    
    ```python
    result = scorer.score(
        user_input="When was the first super bowl?",
        response="The first superbowl was held on Jan 15, 1967",
        reference="The first superbowl was held on January 15, 1967",
    )
    ```

### 계산

답변 정확성이 낮은 답변의 답변 정확성을 계산해 보겠습니다. 이는 사실 정확성과, 주어진 답변과 정답 사이의 의미 유사도의 합으로 계산합니다.

사실 정확성은 생성된 답변과 정답 사이의 사실적 중첩을 정량화합니다. 다음 개념을 사용합니다.

- TP(참 양성): 정답과 생성된 답변 양쪽에 있는 사실이나 진술입니다.
- FP(거짓 양성): 생성된 답변에는 있지만 정답에는 없는 사실이나 진술입니다.
- FN(거짓 음성): 정답에는 있지만 생성된 답변에는 없는 사실이나 진술입니다.

두 번째 예에서는 다음과 같습니다.

- TP: `[Einstein was born in 1879]`
- FP: `[Einstein was born in Spain]`
- FN: `[Einstein was born in Germany]`

이제 각 목록에 있는 진술의 수를 바탕으로 F1 점수 공식을 사용해 정확성을 정량화할 수 있습니다.


$$
\text{F1 Score} = {|\text{TP} \over {(|\text{TP}| + 0.5 \times (|\text{FP}| + |\text{FN}|))}}
$$

다음으로 생성된 답변과 정답 사이의 의미 유사도를 계산합니다. 자세한 내용은 [여기](semantic_similarity.md)에서 읽어 보세요.


의미 유사도를 구했으면, 의미 유사도와 위에서 계산한 사실적 유사도의 가중 평균을 구해 최종 점수에 이릅니다. `weights` 매개변수를 수정해 이 가중치를 조정할 수 있습니다.

## 레거시 지표 API

다음 예제는 레거시 지표 API 패턴을 사용합니다. 새 프로젝트에는 위에서 보여 준 컬렉션 기반 API를 사용하는 것이 좋습니다.

!!! warning "사용 중단 일정"
    이 API는 버전 0.4에서 사용 중단되고 버전 1.0에서 제거됩니다. 위에서 보여 준 컬렉션 기반 API로 마이그레이션하세요.

### 데이터셋을 사용하는 예제

```python
from datasets import Dataset
from ragas.metrics import answer_correctness
from ragas import evaluate

data_samples = {
    "question": ["When was the first super bowl?", "Who won the most super bowls?"],
    "answer": [
        "The first superbowl was held on Jan 15, 1967",
        "The most super bowls have been won by The New England Patriots",
    ],
    "ground_truth": [
        "The first superbowl was held on January 15, 1967",
        "The New England Patriots have won the Super Bowl a record six times",
    ],
}
dataset = Dataset.from_dict(data_samples)
score = evaluate(dataset, metrics=[answer_correctness])
score.to_pandas()
```
