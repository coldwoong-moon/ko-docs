<!-- 원문: https://arize.com/docs/phoenix/evaluation/how-to-evals/custom-llm-evaluators | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 사용자 지정 LLM 평가자

## 사용자 지정 평가자 만들기

미리 만들어진 평가는 편리하지만, 가장 좋은 평가는 특정 사용 사례에 맞게 직접 만든 평가입니다. 두 가지 유형의 사용자 지정 "LLM-as-a-judge" 방식 평가자를 만들 수 있습니다.

1. 범주형 레이블을 반환하는 사용자 지정 [`ClassificationEvaluator`](https://arize-phoenix.readthedocs.io/projects/evals/api/evals.html#classificationevaluator).
2. 수치 척도로 데이터에 점수를 매기는 사용자 지정 [`LLMEvaluator`](https://arize-phoenix.readthedocs.io/projects/evals/api/evals.html#llmevaluator).

### 분류 평가

`ClassificationEvaluator`는 분류(이진 및 다중 클래스 모두)를 위해 설계된 모델 기반 평가자입니다. 언어 모델(`LLM`)이나 결정 모델(`DecisionModel`)을 사용할 수 있습니다. 언어 모델은 구조화된 출력이나 도구 호출을 사용해 제공된 레이블 선택지 중 하나와, 선택적으로 판단에 대한 설명을 반환합니다. 결정 모델은 타입이 지정된 선택지 API로 답하며, 레이블 선택지 중 하나를 레이블별 확률(제공자가 보고하는 경우 신뢰도 포함)과 함께 반환하지만 설명은 반환하지 않습니다.

같은 입력에 대해 별도의 판단을 얻으려면 [여러 기준을 평가하세요](multiple-criteria.md).

분류 프롬프트 템플릿은 다음과 같으며, 평가 지침과 평가 입력 데이터의 자리표시자가 있습니다.

=== "Python"

    ```python
    CATEGORICAL_TEMPLATE = '''You are comparing a reference text to a question and trying to determine if the reference text
    contains information relevant to answering the question. Here is the data:
        [BEGIN DATA]
        ************
        [Question]: {query}
        ************
        [Reference text]: {reference}
        [END DATA]

    Compare the Question above to the Reference text. You must determine whether the Reference text
    contains information that can answer the Question. Please focus on whether the very specific
    question can be answered by the information in the Reference text.
    "irrelevant" means that the reference text does not contain an answer to the Question.
    "relevant" means the reference text contains an answer to the Question. '''
    ```

프롬프트 템플릿에 대한 자세한 내용은 [평가 프롬프트 템플릿](prompt-formats.md)을 참고하세요. LLM 심사자를 설정하는 방법에 대한 자세한 내용은 [LLM 설정하기](configuring-the-llm.md)를 참고하세요.

#### 레이블 선택지

프롬프트 템플릿에는 모델에 대한 지침이 들어 있고, 레이블 선택지는 응답을 어떤 형식으로 작성할지 알려 줍니다.

`ClassificationEvaluator`의 `choices`는 다음 방법으로 구성할 수 있습니다.

1. 문자열 레이블만 있는 리스트: `choices=["relevant", "irrelevant"]` **\***
2. 수치 점수에 매핑된 문자열 레이블: `choices = {"irrelevant": 0, "relevant": 1}`

**\*참고:** 점수 매핑을 제공하지 않으면 반환되는 `Score` 객체에 `label`은 있지만 수치 `score` 구성 요소는 없습니다.

`ClassificationEvaluator`는 다중 클래스 레이블과 점수도 지원합니다. 예: `choices = {"good": 1.0, "bad": 0.0, "neutral": 0.5}`

제공자가 레이블 선택지의 수를 제한할 수 있습니다. 레이블에 매핑하는 수치 점수는 0에서 1 범위를 벗어날 수 있습니다. 예를 들어 수치 평점 작업에 `choices = {"one": 1, "two": 2, "three": 3, "four": 4, "five": 5}`를 설정할 수 있습니다.

#### 모두 합치기

관련성 평가를 위해 평가자를 다음과 같이 정의합니다.

=== "Python"

    ```python
    from phoenix.evals import ClassificationEvaluator
    from phoenix.evals.llm import LLM

    choices = {"irrelevant": 0, "relevant": 1}

    relevance_classifier = ClassificationEvaluator(
        name="relevance",
        prompt_template=CATEGORICAL_TEMPLATE,
        llm=LLM(provider="openai", model="gpt-4o"),
        choices=choices
    )
    results = relevance_classifier.evaluate({"query": "input query goes here", "reference": "document text goes here"})
    ```

같은 `ClassificationEvaluator`를 언어 모델 대신 **결정 모델**로 구동할 수 있습니다. 결정 모델은 레이블 선택지 중 하나를 직접 고르고, 설명 대신 레이블별 확률(제공자가 보고하는 경우 신뢰도 포함)을 반환합니다.

=== "Python"

    ```python
    from phoenix.evals import ClassificationEvaluator, DecisionModel

    choices = {"irrelevant": 0, "relevant": 1}

    relevance_classifier = ClassificationEvaluator(
        name="relevance",
        prompt_template=CATEGORICAL_TEMPLATE,
        llm=DecisionModel(provider="openai", model="gpt-6-luna"),
        choices=choices,
    )
    results = relevance_classifier.evaluate({"query": "input query goes here", "reference": "document text goes here"})
    ```

### 사용자 지정 수치 평점 LLM 평가자

`ClassificationEvaluator`는 유연한 LLM-as-a-judge 구성 요소로, 수치 평점(리커트 점수라고도 함)을 생성하는 데도 사용할 수 있습니다.

!!! info

    **참고**: 대부분의 평가 작업에는 일반적으로 수치 평점보다 범주형 레이블을 권장합니다. LLM은 수치 추론 능력에 본질적인 한계가 있으며, 수치 점수는 사람의 판단과 상관관계가 낮습니다. 이 주제에 대한 자세한 결과는 이 [기술 보고서](https://arize.com/blog/testing-binary-vs-score-llm-evals-on-the-latest-models/)를 참고하세요.

다음은 어떤 입력 컨텍스트의 철자/문법 정확성을 1-10 척도로 평가하도록 LLM에 요청하는 프롬프트입니다.

```python
SCORE_TEMPLATE = """
You are an expert copy editor that checks for grammatical, spelling and typing errors
in a document context. You are going to return a rating for the
document based on the percent of grammatical and typing errors. The score should be
between 1 and 10, where 1 means no words have errors and 10 means all words have errors.

Example Scoring Rubric
1: no grammatical errors in any word
2: 20% of words have errors
5: 50% of words have errors
7: 70% of words have errors
10: all of the words in the context have errors

#CONTEXT
{context}
#END CONTEXT

#QUESTION
Please rate the percentage of errors in the context on a scale from 1 to 10.
"""
```

이 수치 평점 작업은 레이블 집합이 평점 척도의 숫자 집합(여기서는 1-10)인 분류 작업으로 볼 수 있습니다. 그러면 위에서 한 것과 비슷하게 평가 작업을 위한 사용자 지정 `ClassificationEvaluator`를 만들 수 있습니다. 이 작업에서는 점수가 낮을수록(철자 오류가 적을수록) 좋으므로 최적화 방향을 `direction = "minimize"`로 설정하세요.

```python
from phoenix.evals import ClassificationEvaluator
from phoenix.evals.llm import LLM

choices = {str(i): i for i in range(1, 11)} # choices are {"1": 1, "2": 2, etc...}

spelling_classifier = ClassificationEvaluator(
    name="spelling",
    prompt_template=SCORE_TEMPLATE,
    llm=LLM(provider="openai", model="gpt-4o"),
    choices=choices,
    direction="minimize",  # lower scores = better, so direction = minimize
)
spelling_classifier.evaluate({"context": "This is a test. There are is some typo in this sentence."})
>>> [Score(name='spelling', score=2, label="2", explanation="There is one grammatical error ('There are is') and one typo ('typo' instead of 'typos'), which roughly represents 20% of the 10 words in the document.", metadata={'model': 'gpt-4o'}, kind='llm', direction='minimize')]
```

### 대안: 완전한 사용자 지정 LLM 평가자

분류 패러다임에 맞지 않는 LLM-as-a-judge 작업에는 기본 [`LLMEvaluator`](https://arize-phoenix.readthedocs.io/projects/evals/api/evals.html#llmevaluator) 클래스를 구현하는 사용자 지정 평가자를 만들 수도 있습니다. 분류 유형에 맞지 않는 거의 모든 복잡한 평가를 위해 자체 `LLMEvaluator`를 구현할 수 있습니다.

이 예제에서는 위의 철자 평가자와 같은 평가자를 완전한 사용자 지정 `LLMEvaluator.`로 구현합니다.

#### 사용자 지정 평가자를 만드는 단계:

1. 기본 클래스(`LLMEvaluator`)를 상속하는 새 클래스를 만듭니다

2. 프롬프트 템플릿과 구조화된 출력을 위한 JSON 스키마를 정의합니다.

3. 이름, LLM, 프롬프트 템플릿, 방향으로 기본 클래스를 초기화합니다.

4. `eval_input`을 받아 `Score` 객체의 리스트를 반환하는 `_evaluate` 메서드를 구현합니다. 기본 클래스가 `input_mapping` 로직을 처리하므로 여기의 입력에는 필요한 입력 필드가 있다고 가정할 수 있습니다.

```python
from phoenix.evals.evaluators import LLMEvaluator, EvalInput, Score

class SpellingEvaluator(LLMEvaluator):

    PROMPT = SCORE_TEMPLATE # use the prompt defined above

    TOOL_SCHEMA = {
        "type": "object",
        "properties": {
            "rating": {
            "type": "integer",
            "minimum": 1,
            "maximum": 10,
            "description": "An integer rating between 1 and 10"
            },
            "explanation": {
            "type": "string",
            "description": "A brief explanation for the rating"
            }
        },
        "required": ["rating", "explanation"]
    }

    def __init__(
        self,
        llm: LLM, # define LLM at instantiation
    ):
        super().__init__(
            name="spelling_evaluator",
            llm=llm,
            prompt_template=self.PROMPT,
            direction="minimize", # lower scores = better, so direction = minimize
        )

    def _evaluate(self, eval_input: EvalInput) -> List[Score]:
        prompt_filled = self.prompt_template.render(variables=eval_input)

        response = self.llm.generate_object(
            prompt=prompt_filled,
            schema=self.TOOL_SCHEMA,
        ) # will use either structured output or tool calling depending on model capabilities
        rating = response["rating"]
        explanation = response.get("explanation", None)
        return [
            Score(
                score=rating,
                name=self.name,
                explanation=explanation,
                metadata={"model": self.llm.model},  # could add more metadata here if you want
                kind=self.kind,
                direction=self.direction,
            )
        ]
```

이제 다른 LLM 기반 평가자처럼 사용자 지정 평가자를 사용할 수 있습니다.

```python
spelling_evaluator = SpellingEvaluator(llm=LLM(provider="openai", model="gpt-6-luna"))
spelling_evaluator.evaluate(
    eval_input={"context": "This is a test. There are is some typo in this sentence."}
)
>>> [Score(name='spelling_evaluator', score=2, label=None, explanation="There is one grammatical error ('There are is') and one typo ('typo' instead of 'typos'), which roughly represents 20% of the 10 words in the document.", metadata={'model': 'gpt-6-luna'}, kind='llm', direction='minimize')]
```

#### 사용자 지정 평가 개선하기

모든 평가와 마찬가지로, 사용자 지정 평가자를 대규모로 신뢰하기 전에 예상대로 동작하는지 테스트하는 것이 중요합니다. 평가를 테스트할 때는 애플리케이션을 테스트할 때와 같은 기법을 많이 사용합니다.

1. 레이블이 붙은 정답 데이터 집합으로 시작합니다. 각 입력은 예제이고, 레이블이 붙은 각 출력은 올바른 심사자 레이블입니다.
2. 레이블이 붙은 예제 집합에서 평가를 테스트하고 정답과 비교해 F1, 정밀도, 재현율 점수를 계산합니다.
3. 프롬프트를 조정하고 다시 테스트합니다.

## 다음 단계

- [실험](../../datasets-and-experiments/overview-datasets.md): 데이터셋을 만들고 그 데이터셋에서 애플리케이션의 버전을 비교합니다.
- [심사 모델 설정하기](configuring-the-llm.md): 심사자가 사용할 수 있는 제공자와 모델입니다.
