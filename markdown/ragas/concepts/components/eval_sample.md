<!-- 원문: https://docs.ragas.io/en/stable/concepts/components/eval_sample/ | Ragas 0.4.4 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 평가 샘플

평가 샘플은 특정 시나리오에서 LLM 애플리케이션의 성능을 평가하고 측정하는 데 사용하는 단일 구조화된 데이터 인스턴스입니다. AI 애플리케이션이 처리해야 할 단일 상호 작용 단위나 특정 사용 사례를 나타냅니다. Ragas에서 평가 샘플은 `SingleTurnSample`과 `MultiTurnSample` 클래스로 표현됩니다.

## SingleTurnSample
SingleTurnSample은 평가를 위한 사용자, LLM, 기대 결과 사이의 단일 턴 상호 작용을 나타냅니다. 질문과 답변 한 쌍을 다루며 추가 컨텍스트나 참조 정보가 있을 수도 있는 평가에 적합합니다.


### 예제
다음 예제는 RAG 기반 애플리케이션의 단일 턴 상호 작용을 평가하기 위해 `SingleTurnSample` 인스턴스를 만드는 방법을 보여 줍니다. 이 시나리오에서는 사용자가 질문을 하고 AI가 답변을 제공합니다. 검색된 컨텍스트, 참조 답변, 평가 루브릭을 포함해 이 상호 작용을 나타내는 SingleTurnSample 인스턴스를 만들어 보겠습니다.
```python
from ragas import SingleTurnSample

# User's question
user_input = "What is the capital of France?"

# Retrieved contexts (e.g., from a knowledge base or search engine)
retrieved_contexts = ["Paris is the capital and most populous city of France."]

# AI's response
response = "The capital of France is Paris."

# Reference answer (ground truth)
reference = "Paris"

# Evaluation rubric
rubric = {"accuracy": "Correct", "completeness": "High", "fluency": "Excellent"}

# Create the SingleTurnSample instance
sample = SingleTurnSample(
    user_input=user_input,
    retrieved_contexts=retrieved_contexts,
    response=response,
    reference=reference,
    rubric=rubric,
)
```

## MultiTurnSample

MultiTurnSample은 평가를 위한 사람, AI, 그리고 선택적으로 도구 사이의 멀티턴 상호 작용과 기대 결과를 나타냅니다. 평가에서 더 복잡한 상호 작용을 하는 대화형 에이전트를 표현하는 데 적합합니다. `MultiTurnSample`에서 `user_input` 어트리뷰트는 사람 사용자와 AI 시스템 사이의 멀티턴 대화를 함께 이루는 메시지의 시퀀스를 나타냅니다. 이 메시지들은 `HumanMessage`, `AIMessage`, `ToolMessage` 클래스의 인스턴스입니다.


### 예제
다음 예제는 멀티턴 상호 작용을 평가하기 위해 `MultiTurnSample` 인스턴스를 만드는 방법을 보여 줍니다. 이 시나리오에서는 사용자가 뉴욕시의 현재 날씨를 알고 싶어 합니다. AI 어시스턴트는 날씨 API 도구를 사용해 정보를 가져와 사용자에게 응답합니다.


```python
from ragas.messages import HumanMessage, AIMessage, ToolMessage, ToolCall

# User asks about the weather in New York City
user_message = HumanMessage(content="What's the weather like in New York City today?")

# AI decides to use a weather API tool to fetch the information
ai_initial_response = AIMessage(
    content="Let me check the current weather in New York City for you.",
    tool_calls=[ToolCall(name="WeatherAPI", args={"location": "New York City"})],
)

# Tool provides the weather information
tool_response = ToolMessage(
    content="It's sunny with a temperature of 75°F in New York City."
)

# AI delivers the final response to the user
ai_final_response = AIMessage(
    content="It's sunny and 75 degrees Fahrenheit in New York City today."
)

# Combine all messages into a list to represent the conversation
conversation = [user_message, ai_initial_response, tool_response, ai_final_response]
```

이제 이 대화를 사용해 참조 응답과 평가 루브릭을 포함하는 MultiTurnSample 객체를 만듭니다.
```python
from ragas import MultiTurnSample

# Reference response for evaluation purposes
reference_response = "Provide the current weather in New York City to the user."


# Create the MultiTurnSample instance
sample = MultiTurnSample(
    user_input=conversation,
    reference=reference_response,
)
```
