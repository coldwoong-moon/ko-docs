<!-- 원문: https://arize.com/docs/phoenix/evaluation/how-to-evals/prompt-formats | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 평가 프롬프트 템플릿

Phoenix 평가자는 문자열 템플릿과 메시지 목록 템플릿을 렌더링할 수 있습니다. 결정 모델 어댑터는 렌더링된 프롬프트가 제공자에 전달되는 방식을 바꿀 수 있습니다. 메시지 역할과 텍스트가 아닌 입력은 [분류 요청의 동작 방식](configuring-the-decision-model.md#how-classification-requests-work)을 참고하세요.

# 지원되는 형식

## 1. 문자열 프롬프트

변수 자리표시자가 있는 간단한 문자열 템플릿입니다.

=== "Python"

    ```python
    evaluator = ClassificationEvaluator(
        name="sentiment",
        llm=llm,
        prompt_template="Classify the sentiment: {text}",
        choices={"positive": 1.0, "negative": 0.0, "neutral": 0.5}
    )
    ```

## 2. 메시지 목록

`role`과 `content` 필드가 있는 메시지 객체의 배열입니다.

=== "Python"

    ```python
    evaluator = ClassificationEvaluator(
        name="helpfulness",
        llm=llm,
        prompt_template=[
            {"role": "system", "content": "Evaluate the answer helpfulness."},
            {"role": "user", "content": "Question: {question}\nAnswer: {answer}"}
        ],
        choices={"helpful": 1.0, "somewhat_helpful": 0.5, "not_helpful": 0.0}
    )
    ```

    **지원되는 역할:**

    * `"system"`(별칭 `"developer"`) - 모델에 대한 지시문.
    * `"user"`(별칭 `"human"`) - 사용자 메시지와 입력 컨텍스트.
    * `"assistant"`(별칭 `"ai"`, `"model"`) - 어시스턴트/모델 응답(멀티턴 대화나 퓨샷 예제용)

    역할 이름은 대소문자를 구분하지 않으므로 LangChain(`"human"`, `"ai"`)이나 Google(`"model"`)용으로 작성한 메시지 목록을 그대로 재사용할 수 있습니다.

## 3. 구조화된 콘텐츠 파트(Python 전용)

여러 콘텐츠 파트가 있는 메시지로, 서로 다른 컨텍스트 조각을 분리하는 데 유용합니다.

=== "Python"

    현재는 텍스트 콘텐츠만 지원됩니다.

    ```python
    evaluator = ClassificationEvaluator(
        name="relevance",
        llm=llm,
        prompt_template=[
            {
                "role": "user",
                "content": [
                    {"type": "text", "text": "Question: {question}"},
                    {"type": "text", "text": "Answer: {answer}"}
                ]
            }
        ],
        choices={"relevant": 1.0, "not_relevant": 0.0}
    )
    ```

# 템플릿 변수

모든 형식이 변수 치환을 지원합니다. Python은 f-string(`{variable}`)과 mustache(`{{variable}}`) 구문을 모두 지원하고, TypeScript는 mustache 구문만 지원합니다.

=== "Python"

    ```python
    # Variables are provided when calling .evaluate()
    result = evaluator.evaluate({
        "question": "What is Python?",
        "answer": "A programming language"
    })
    ```

# 프롬프트 템플릿 작성하기

좋은 심사자 프롬프트 템플릿에는 네 가지 요소가 있습니다.

## 심사자의 역할 정의하기

프롬프트의 첫 부분에서 심사자의 역할을 정의합니다. "you are an expert evaluator" 같은 표현은 피하세요. 거의 도움이 되지 않으며 때로는 결과를 더 나쁘게 만들 수 있습니다. 대신 심사자에게 컨텍스트를 제공하는 데 초점을 두세요. 어떤 유형의 시스템을 평가하는지, 그 시스템이 어떤 산업이나 도메인에서 동작하는지, 심사자의 작업이 무엇인지를 알려 줍니다. 예를 들어 심사자에게 "you are identifying issues with the relevance of an agent's responses so we can improve the experience for our users"라고 알려 주면 평가 대상 시스템, 관심 있는 품질 측면, 평가의 목표가 정해집니다.

## 명시적인 기준

"a good response"나 "a helpful answer"처럼 모호하거나 희망 사항에 가까운 지시는 피하세요. 응답의 어떤 구체적인 요소가 응답을 유용하게 만드는지 명시적인 지시에 초점을 두세요. 예를 들어 금융 에이전트라면 "Contains a specific buy/sell/hold recommendation"이 하나의 기준이 될 수 있고, 고객 서비스 에이전트라면 "mentions specific actions to take in the UI to resolve the issue"가 될 수 있습니다.

실패의 기준도 포함하세요. 무엇이 응답을 **유용하지 않게** 만듭니까? 이는 트레이스를 살펴보면서 도출하는 경우가 많습니다.

지나치게 구체적으로 지정하지 않도록 주의하세요. 최신 LLM은 지시를 매우 충실히 따르므로 엄격한 규칙의 긴 목록은 의도하지 않은 방식으로 심사자를 제약할 수 있습니다. "must contain a specific buy/sell/hold recommendation" 같은 기준은 "consider whether the response provides an appropriate next step when the user asks for advice on whether to buy, sell, or hold an asset" 같은 더 열린 목표에 비해 너무 엄격할 수 있습니다. 심사자가 금융 기관 내부의 시스템을 평가하고 있다는 컨텍스트를 이미 가지고 있을 때 특히 그렇습니다.

## 레이블이 붙은 데이터 포함하기

`{input}`과 `{output}`, 또는 `{question}`과 `{answer}`처럼 런타임에 확장될 변수 이름을 포함하세요(위 참고). 템플릿에서 이 변수를 명확한 레이블로 둘러싸서, 지시가 어디에서 끝나고 입력과 출력이 어디에서 시작하고 끝나는지 LLM이 이해할 수 있게 하세요. XML 태그는 각 블록의 시작과 끝을 표시하는 명확한 방법입니다.

```
<user_query>
{input}
</user_query>

<financial_report>
{output}
</financial_report>
```

## 출력 형식을 지정하지 않기

프롬프트에서 LLM에 어떤 레이블을 출력할지 알려 주거나 응답 형식을 설명할 필요가 없습니다. 가능한 응답은 평가자의 `choices`로 외부에서 정의하며(위 참고), Phoenix는 응답을 쉽게 파싱할 수 있도록 이 선택지로 출력 스키마를 만듭니다. Phoenix는 가능한 경우 모델의 구조화된 출력 모드를 사용하고, 그렇지 않으면 단일 도구를 정의해 모델이 이를 호출하도록 요구합니다. 모든 경우에 Phoenix는 LLM이 `choices` 중 하나로 응답하도록 보장하므로, 프롬프트는 출력 형식이 아니라 평가 기준에 집중할 수 있습니다.

# Phoenix 프롬프트 버전을 평가 템플릿으로 사용하기(Python)

프롬프트가 이미 Phoenix 프롬프트 관리에 저장되어 있으면 `phoenix_prompt_to_prompt_template`을 사용해 evals `PromptTemplate`으로 직접 변환할 수 있습니다.

```python
from phoenix.client import Client
from phoenix.evals import (
    ClassificationEvaluator,
    LLM,
    phoenix_prompt_to_prompt_template,
)

client = Client(base_url="http://localhost:6006")
prompt_version = client.prompts.get(prompt_identifier="test-prompt")

prompt_template = phoenix_prompt_to_prompt_template(prompt_version)

evaluator = ClassificationEvaluator(
    name="recipe_quality",
    llm=LLM(provider="openai", model="gpt-6-luna"),
    prompt_template=prompt_template,
    choices={"good": 1.0, "bad": 0.0},
)
```

참고:

* 이 유틸리티는 Phoenix `PromptVersion` 객체나 PromptVersionData와 비슷한 딕셔너리를 받습니다.
* 역할 정규화는 대소문자가 섞인 역할 이름을 포함해 Phoenix 역할 별칭(`ai`/`model` -> `assistant`, `developer` -> `system`)을 지원합니다.
* 구조화된 콘텐츠 파트의 경우 현재는 텍스트 파트만 지원됩니다(`{"type": "text", "text": ...}`).

# 클라이언트별 동작

=== "Python"

    모든 클라이언트는 같은 메시지 형식을 입력으로 받습니다. 어댑터가 필요에 따라 내부적으로 클라이언트별 변환을 처리합니다.

    ### OpenAI

    * 추론 모델에서는 system 역할이 developer 역할로 변환됩니다.
    * 그 외에는 메시지가 그대로 전달됩니다.

    ### Anthropic

    * system 메시지를 추출해 `system` 매개변수로 전달합니다
    * user/assistant 메시지는 messages 배열로 보냅니다

    ### Google GenAI

    * system 메시지를 추출해 config의 `system_instruction`으로 전달합니다
    * assistant 역할을 `model` 역할로 변환합니다
    * 메시지는 contents 배열로 보냅니다

    ### LiteLLM

    * 메시지를 OpenAI 형식으로 LiteLLM에 직접 전달합니다
    * LiteLLM이 제공자별 변환을 내부적으로 처리합니다

    ### LangChain

    * OpenAI 형식의 메시지를 LangChain 메시지 객체(`HumanMessage`, `AIMessage`, `SystemMessage`)로 변환합니다

# 전체 예제

평가자 설정과 사용법을 보여 주는 완전한 예제입니다.

=== "Python"

    ```python
    from phoenix.evals import ClassificationEvaluator, LLM

    llm = LLM(provider="openai", model="gpt-6-luna")

    evaluator = ClassificationEvaluator(
        name="helpfulness",
        llm=llm,
        prompt_template=[
            {"role": "system", "content": "You evaluate response helpfulness."},
            {"role": "user", "content": "Question: {question}\nAnswer: {answer}"}
        ],
        choices={"helpful": 1.0, "somewhat_helpful": 0.5, "not_helpful": 0.0}
    )

    result = evaluator.evaluate({
        "question": "How do I learn Python?",
        "answer": "Start with online tutorials and practice daily."
    })

    print(result[0].label)  # e.g., "helpful"
    ```

## 다음 단계

- [실험](../../datasets-and-experiments/overview-datasets.md): 데이터셋을 만들고 그 데이터셋에서 애플리케이션의 버전을 비교합니다.
- [LLM 심사자 작성하기](custom-llm-evaluators.md): 이 템플릿 중 하나로 심사자를 만듭니다.
