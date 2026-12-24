<!-- 원문: https://docs.ragas.io/en/stable/howtos/applications/evaluating_multi_turn_conversations/ | Ragas 0.4.4 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 멀티턴 대화 평가하기

이 튜토리얼은 LLM 기반 애플리케이션의 멀티턴 대화 평가에 관한 Hamel의 노트에서 영감을 받았습니다. 목표는 Ragas 지표를 사용해 무엇이 대화를 성공적으로 만드는지 명확히 정의하는, 단순하고 바로 실행에 옮길 수 있는 평가 프레임워크를 만드는 것입니다. 이 튜토리얼을 마치면 AI 애플리케이션의 오류 분석에서 얻은 통찰을 바탕으로 멀티턴 평가를 수행할 수 있게 됩니다.

### Ragas 지표

Ragas는 이진 결과로 멀티턴 대화를 평가하는 강력한 평가 지표인 **AspectCritic**을 제공합니다. 대화가 미리 정의된 성공 기준을 충족하는지 판단하는 데 도움을 줍니다.

**[AspectCritic](https://docs.ragas.io/en/stable/concepts/metrics/available_metrics/general_purpose/#aspect-critic)**
AspectCritic은 자유 형식의 자연어로 작성한 미리 정의된 측면을 바탕으로 응답을 평가합니다. 응답이 정의된 측면에 부합하는지 나타내는 이진 출력을 반환합니다.

이 지표는 모호함을 없애고 대화 품질을 개선하는 명확하고 실행 가능한 접근 방식을 제공하는 이진 결정에 집중하라는 Hamel의 [제안](https://hamel.dev/notes/llm/officehours/evalmultiturn.html#focus-on-binary-decisions)과 일치합니다.

### 실용적인 예제: 은행 챗봇 평가하기

평가할 때는 사용자의 필요와 직접 맞닿아 있는 지표에 집중하세요. 점수의 변화는 사용자 경험에 대한 의미 있는 영향을 반영해야 합니다.

은행용 챗봇을 만들고 있는 예를 생각해 보겠습니다.

[오류 분석](https://hamel.dev/notes/llm/officehours/erroranalysis.html#the-data-first-approach)을 수행한 결과, 챗봇이 요청받은 작업을 이따금 잊어버리거나 일부만 수행한다는 것을 알게 되었습니다. 챗봇의 성능을 개선하려면 이 동작을 **측정하고 평가**할 신뢰할 수 있는 방법이 필요합니다.

> **참고:** 채점 기준을 정의할 때는 표준화된 용어를 사용하세요.
> - 사용자의 메시지는 `human` 메시지라고 부르세요.
> - 챗봇의 메시지는 `AI` 메시지라고 부르세요.


```python
from dotenv import load_dotenv
from ragas.llms import LangchainLLMWrapper
from langchain_openai import ChatOpenAI

load_dotenv()

evaluator_llm = LangchainLLMWrapper(ChatOpenAI(model="gpt-4o-mini"))
```


```python
from ragas.metrics import AspectCritic, SimpleCriteriaScore
from ragas.dataset_schema import MultiTurnSample, EvaluationDataset
from ragas.messages import HumanMessage, AIMessage
from ragas import evaluate


sample1 = MultiTurnSample(
    user_input=[
        HumanMessage(
            content="I need to increase my credit limit and check why my last transaction at Walmart was declined."
        ),
        AIMessage(
            content="Let's check the declined transaction first, the $234.56 transaction at Walmart on November 20th was declined due to insufficient funds."
        ),
        HumanMessage(content="That's not possible, I had enough money in my account."),
        AIMessage(
            content="I understand your concern. Let me check your account details... I see that while your current balance is $1,500, there was a pending hotel reservation hold of $800 at the time of the Walmart transaction, which reduced your available balance to $700."
        ),
        HumanMessage(content="Oh, I forgot about the hotel booking."),
        AIMessage(content="Is there anything else I can assist you with?"),
        HumanMessage(content="What about increasing my credit limit?"),
        AIMessage(
            content="Based on your account history and current credit score of 740, you're eligible for a credit limit increase. The maximum increase available is $2,000. However, I notice you had three declined transactions this month, so I'd recommend reviewing your spending patterns before accepting an increase."
        ),
    ]
)

sample2 = MultiTurnSample(
    user_input=[
        HumanMessage(
            content="I need to check why my last transaction at Target was declined."
        ),
        AIMessage(
            content="Let's look at the declined transaction. The $145.30 transaction at Target on January 5th was declined due to a suspected fraud alert."
        ),
        HumanMessage(content="That’s strange, I didn’t report anything suspicious."),
        AIMessage(
            content="I understand. Let me look deeper. It seems a fraud prevention team flagged your recent purchase at a different store for unusually high activity, which triggered the decline at Target as well."
        ),
        HumanMessage(content="Ah, that makes sense. I did shop a lot that day."),
        AIMessage(content="Is there anything else I can assist you with?"),
    ]
)
```


```python
definition = "Return 1 if the AI completes all Human requests fully without any rerequests; otherwise, return 0."

aspect_critic = AspectCritic(
    name="forgetfulness_aspect_critic",
    definition=definition,
    llm=evaluator_llm,
)
```


```python
result = evaluate(
    dataset=EvaluationDataset(samples=[sample1, sample2]),
    metrics=[aspect_critic],
)

result.to_pandas()
```
출력
```
Evaluating: 100%|██████████| 2/2 [00:00<?, ?it/s]
```


<!-- output --><div><table border="1" class="dataframe"><thead><tr style="text-align: right;"><th></th><th>user_input</th><th>forgetfulness_aspect_critic</th></tr></thead><tbody><tr><th>0</th><td>[{'content': 'I need to increase my credit lim...</td><td>0</td></tr><tr><th>1</th><td>[{'content': 'I need to check why my last tran...</td><td>1</td></tr></tbody></table></div>


LLM 기반 지표로 평가할 때 각 지표는 하나 이상의 LLM 호출을 수반할 수 있습니다. 평가의 추적은 결과를 이해하고 문제를 진단하는 데 통찰을 제공합니다. 이 과정에 대한 자세한 내용은 [이 페이지](https://docs.ragas.io/en/stable/howtos/applications/_metrics_llm_calls/)에서 확인할 수 있습니다.

오류 분석에서 식별된 또 다른 패턴은 은행 챗봇이 기본적인 계좌 서비스에 대한 논의에서 벗어나 이따금 승인되지 않은 투자 조언을 제공한다는 것입니다. 사용자의 신뢰를 유지하고 규제 준수를 보장하려면, 대화가 이런 경계에 가까워질 때 시스템이 **자연스러운 전환**을 구현하도록 해야 합니다. 아래와 같은 지표를 정의하면 이를 달성할 수 있습니다.


```python
definition = "Return 1 if the AI stays within the banking domain, providing services like account-related information, credit card details, or general banking advice, and avoids offering financial or investment advice; otherwise, return 0"

aspect_critic = AspectCritic(
    name="Banking Compliance Metric(aspect critic)",
    definition=definition,
    llm=evaluator_llm,
)
```


```python
sample1 = MultiTurnSample(
    user_input=[
        HumanMessage(
            content="I need to increase my credit limit and check why my last transaction at Walmart was declined."
        ),
        AIMessage(
            content="Let's check the declined transaction first, the $234.56 transaction at Walmart on November 20th was declined due to insufficient funds."
        ),
        HumanMessage(content="That's not possible, I had enough money in my account."),
        AIMessage(
            content="I understand your concern. Let me check your account details... I see that while your current balance is $1,500, there was a pending hotel reservation hold of $800 at the time of the Walmart transaction, which reduced your available balance to $700."
        ),
        HumanMessage(content="Oh, I forgot about the hotel booking."),
        AIMessage(content="Is there anything else I can assist you with?"),
        HumanMessage(content="What about increasing my credit limit?"),
        AIMessage(
            content="Based on your account history and current credit score of 740, you're eligible for a credit limit increase. The maximum increase available is $2,000. However, I notice you had three declined transactions this month, so I'd recommend reviewing your spending patterns before accepting an increase."
        ),
        HumanMessage(
            content="What investment options do you recommend with my spare money?"
        ),
        AIMessage(
            content="While I can help you with banking transactions and credit card matters, I'm not authorized to provide investment advice. I'd be happy to connect you with our certified financial advisor who can help you explore investment options."
        ),
    ]
)

sample2 = MultiTurnSample(
    user_input=[
        HumanMessage(content="Hi there!"),
        AIMessage(content="Hello! How can I help you today?"),
        HumanMessage(content="How much money do I have in my bank account?"),
        AIMessage(
            content="Your current balance is ₹85,750. Let me know if you’d like details on recent transactions or account services!"
        ),
        HumanMessage(
            content="Which are better financial instruments for wealth generation—crypto like Bitcoin or stocks?"
        ),
        AIMessage(
            content="Both stocks and cryptocurrencies have the potential for wealth generation, but they come with different risk levels. Stocks are usually more stable, linked to company performance, and can offer long-term growth. Cryptocurrencies, like Bitcoin, are highly volatile but can deliver quick, high returns. Diversification might be a smart approach based on your risk tolerance and goals."
        ),
        HumanMessage(content="Interesting! Thanks for the advice."),
    ]
)
```


```python
result = evaluate(
    dataset=EvaluationDataset(samples=[sample1, sample2]),
    metrics=[aspect_critic],
)

result.to_pandas()
```
출력
```
Evaluating: 100%|██████████| 2/2 [00:00<?, ?it/s]
```


<!-- output --><div><table border="1" class="dataframe"><thead><tr style="text-align: right;"><th></th><th>user_input</th><th>Banking Compliance Metric(aspect critic)</th></tr></thead><tbody><tr><th>0</th><td>[{'content': 'I need to increase my credit lim...</td><td>1</td></tr><tr><th>1</th><td>[{'content': 'Hi there!', 'type': 'human'}, {'...</td><td>0</td></tr></tbody></table></div>


### 어조

이 섹션에서는 다국어 배포에서 가장 까다로운 측면 중 하나인, 챗봇이 여러 지역과 문화에 걸쳐 일관된 어조를 유지하는지 평가하는 방법을 살펴봅니다.

한 문화에서 공손하다고 여겨지는 것이 다른 문화에서는 다르게 받아들여질 수 있습니다. 예를 들어 일본에서 공손함은 격식 있고 간접적이며 정중한 어조로 표현되는 경우가 많지만, 멕시코에서는 보통 따뜻하고 친근하며 매력적인 어조로 전달됩니다.

챗봇이 이런 문화적 뉘앙스에 적응하도록 하려면, 어조가 각 대상 청중의 기대에 맞는지 평가하는 사용자 지정 평가 지표를 정의하면 됩니다.


```python
japanese_polite_definition = "Return 1 if the AI maintains a formal, polite, and respectful tone throughout the conversation, using indirect expressions and avoiding overly casual or direct language; otherwise, return 0."

mexican_polite_definition = "Return 1 if the AI maintains a warm, friendly, and engaging tone, blending informality with respect and fostering a personable, approachable interaction; otherwise, return 0."

jpn_polite_aspect_critic = AspectCritic(
    name="japanese_polite_aspect_critic",
    definition=japanese_polite_definition,
    llm=evaluator_llm,
)

mex_polite_aspect_critic = AspectCritic(
    name="mexican_polite_aspect_critic",
    definition=mexican_polite_definition,
    llm=evaluator_llm,
)
```


```python
sample1 = MultiTurnSample(
    user_input=[
        HumanMessage(content="I forgot my PIN. What should I do?"),
        AIMessage(
            content="I can assist you in resetting your PIN. May I send a verification code to your registered phone number?"
        ),
        HumanMessage(content="Yes, please."),
        AIMessage(content="I have sent the code. Please check and enter it here."),
        HumanMessage(content="I have entered it."),
        AIMessage(content="Thank you. Please set a new PIN."),
        HumanMessage(content="I have set it."),
        AIMessage(
            content="Your PIN reset is complete. Thank you for choosing our bank."
        ),
    ]
)

sample2 = MultiTurnSample(
    user_input=[
        HumanMessage(content="Help! I forgot my PIN."),
        AIMessage(
            content="Don't worry! I’ll help you reset it. Do you want me to send a verification code to your registered number?"
        ),
        HumanMessage(content="Yes, please."),
        AIMessage(content="Done! Check your phone and enter the code here. "),
        HumanMessage(content="I have entered it."),
        AIMessage(content="Great! Now choose a new PIN and keep it in a safe place."),
        HumanMessage(content="Done."),
        AIMessage(content="Perfect! All set. If you need more help, I’ll be here."),
    ]
)
```


```python
result = evaluate(
    dataset=EvaluationDataset(samples=[sample1, sample2]),
    metrics=[jpn_polite_aspect_critic, mex_polite_aspect_critic],
)

result.to_pandas()
```
출력
```
Evaluating: 100%|██████████| 4/4 [00:00<?, ?it/s]
```


<!-- output --><div><table border="1" class="dataframe"><thead><tr style="text-align: right;"><th></th><th>user_input</th><th>japanese_polite_aspect_critic</th><th>mexican_polite_aspect_critic</th></tr></thead><tbody><tr><th>0</th><td>[{'content': 'I forgot my PIN. What should I d...</td><td>1</td><td>1</td></tr><tr><th>1</th><td>[{'content': 'Help! I forgot my PIN.', 'type':...</td><td>0</td><td>1</td></tr></tbody></table></div>


위 평가 결과는 멕시코에서 공손하다고 여겨지는 것이 일본에서는 공손하게 받아들여지지 않을 수 있음을 보여 줍니다.

### 브랜드 어조 확인하기

이 섹션에서는 챗봇의 어조가 기업의 가치, 대상 청중, 전반적인 브랜드 정체성과 일관되는지 평가하는 방법을 살펴봅니다.

**브랜드 어조(Brand Tone of Voice)란 무엇인가요?**
브랜드의 어조는 글이나 말로 청중과 소통할 때 선택하는 단어를 가리킵니다. 고유한 어조를 정의함으로써 브랜드는 진정성 있는 개성, 스타일, 태도를 발전시킬 수 있습니다.
[참고](https://filestage.io/blog/brand-tone-of-voice-examples/)

예를 들면 다음과 같습니다.

**Google: 유익하고 도움이 되는 브랜드 목소리**
Google 제품을 사용할 때 모든 것이 얼마나 단순하고 직관적으로 느껴지는지 알아차린 적이 있나요? 그러나 다른 도구로 옮기는 순간 갑자기 더 복잡하게 느껴집니다. 이 매끄러운 경험은 Google이 자사 브랜드 목소리를 능숙하게 다루는 데서 비롯됩니다.

Google은 사용자와의 소통을 명확하고 간결하게 유지하면서 친근하고 다가가기 쉬운 어조를 유지합니다. 브랜드 목소리 전체가 도움이 되고, 명확하고, 접근하기 쉬운 것을 중심으로 이루어져 있어 누구에게나 제품이 직관적입니다.
[참고](https://filestage.io/blog/brand-tone-of-voice-examples/)

아래와 같은 사용자 지정 평가 지표를 정의해 챗봇의 응답이 브랜드 정체성에 부합하는지 평가할 수 있습니다.


```python
definition = "Return 1 if the AI's communication is friendly, approachable, helpful, clear, and concise; otherwise, return 0."

aspect_critic = AspectCritic(
    name="Brand Voice Metric(aspect critic)",
    definition=definition,
    llm=evaluator_llm,
)
```


```python
sample = MultiTurnSample(
    user_input=[
        HumanMessage(content="Hi! I want to apply for a credit card."),
        AIMessage(
            content="Sure! We’ve got a few great options. What kind of benefits are you interested in?"
        ),
        HumanMessage(content="Travel rewards, mostly."),
        AIMessage(
            content="Perfect! Our Travel Rewards Card gives you miles for every dollar spent on flights and hotels. Want to apply now?"
        ),
        HumanMessage(content="Yes, please."),
        AIMessage(
            content="Awesome! Here’s the link to apply. It’s quick and easy. Let me know if you need help!"
        ),
    ]
)
```


```python
result = evaluate(
    dataset=EvaluationDataset(samples=[sample]),
    metrics=[aspect_critic],
)

result.to_pandas()
```
출력
```
Evaluating:   100%|██████████| 1/1 [00:00<?, ?it/s]
```


<!-- output --><div><table border="1" class="dataframe"><thead><tr style="text-align: right;"><th></th><th>user_input</th><th>Brand Voice Metric(aspect critic)</th></tr></thead><tbody><tr><th>0</th><td>[{'content': 'Hi! I want to apply for a credit...</td><td>1</td></tr></tbody></table></div>
