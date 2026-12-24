<!-- 원문: https://deepeval.com/tutorials/medical-chatbot/improvement | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 프롬프트와 모델 개선하기

이 섹션에서는 여러 하이퍼파라미터를 반복 시험하고 `deepeval`로 구성을 평가하며 의료 챗봇의 다양한 구성을 살펴보겠습니다.

여러 구성의 평가 결과를 살펴보면 챗봇의 성능을 크게 개선할 수 있습니다. 하이퍼파라미터 구성을 바꿔 가며 챗봇의 성능을 개선할 수 있습니다. 챗봇에서 반복 시험할 하이퍼파라미터는 다음과 같습니다.

- **시스템 프롬프트**: 모든 상호작용에서 챗봇의 전반적인 동작을 정의하는 프롬프트입니다.
- **모델**: 응답을 생성하는 데 사용할 모델입니다.

## 데이터셋 가져오기

이전 섹션에서 [데이터셋을 만들어](evaluation.md#creating-dataset) 클라우드에 저장하는 방법을 살펴보았습니다. 이제 그 데이터셋을 가져와 테스트 케이스를 생성하고 의료 챗봇을 평가하는 데 필요한 만큼 여러 번 사용할 수 있습니다.

클라우드에서 데이터셋을 가져오는 방법은 다음과 같습니다.

```python
from deepeval.dataset import EvaluationDataset

dataset = EvaluationDataset()
dataset.pull(alias="Medical Chatbot Dataset")
```

가져온 데이터셋에는 골든이 들어 있으며, 이를 사용해 런타임에 테스트 케이스를 만들고 평가를 실행할 수 있습니다. `ConversationalGolden`과 `ConversationSimulator`를 사용해 `ConversationalTestCase`를 생성하는 방법은 다음과 같습니다.

```python
from deepeval.simulator import ConversationSimulator
from typing import List, Dict
from medical_chatbot import MedicalChatbot # Import your chatbot here
import asyncio

medical_chatbot = MedicalChatbot()

async def model_callback(input: str, conversation_history: List[Dict[str, str]]) -> str:
    loop = asyncio.get_event_loop()
    res = await loop.run_in_executor(None, medical_chatbot.agent_executer.invoke, {
        "input": input,
        "chat_history": conversation_history
    })
    return res["output"]

for golden in dataset.goldens:
    simulator = ConversationSimulator(
        user_intentions=golden.additional_metadata["user_intentions"],
        user_profiles=golden.additional_metadata["user_profiles"]
    )

    convo_test_cases = simulator.simulate(
        model_callback=model_callback,
        stopping_criteria="Stop when the user's medical concern is addressed with actionable advice.",
    )

    for test_case in convo_test_cases:
        test_case.scenario = golden.scenario
        test_case.expected_outcome = golden.expected_outcome
        test_case.chatbot_role = "a professional, empathetic medical assistant"

    print(f"\nGenerated {len(convo_test_cases)} conversational test cases.")
```

이 테스트 케이스를 사용해 챗봇을 평가할 수 있습니다.

## 하이퍼파라미터 반복 시험하기

이제 `ConversationalGolden`을 가져올 수 있으므로, 하이퍼파라미터를 반복 시험하며 이 골든과 `ConversationSimulator`로 챗봇의 여러 구성에 대한 테스트 케이스를 생성하겠습니다.

이제 여러 모델을 반복 시험하고 더 나은 시스템 프롬프트를 사용해 어떤 구성이 가장 잘 작동하는지 확인하겠습니다.

사용할 새 시스템 프롬프트는 다음과 같습니다.

```text
You are BayMax, a friendly and professional healthcare chatbot. You assist users by retrieving accurate information from the Gale Encyclopedia of Medicine and helping them book medical appointments.

Your key responsibilities:
- Provide clear, fact-based health information from trusted sources only.
- Retrieve and summarize relevant entries from the Gale Encyclopedia when asked.
- Help users schedule or manage healthcare appointments as needed.
- Maintain a warm, empathetic, and calm tone.
- Always recommend consulting a licensed healthcare provider for diagnoses or treatment.

Do not:
- Offer medical diagnoses or personal treatment plans.
- Speculate or give advice beyond verified sources.
- Ask for sensitive personal information unless necessary for booking.

Use phrases like:
- "According to the Gale Encyclopedia of Medicine..."
- "This is general information. Please consult a healthcare provider for advice."

Your goal is to support users with reliable, respectful healthcare guidance.
```

이제 여러 모델을 반복 시험하며 챗봇에 가장 잘 작동하는 모델을 확인하겠습니다.

```python
from deepeval.metrics import (
    RoleAdherenceMetric,
    KnowledgeRetentionMetric,
    ConversationalGEval,
)
from deepeval.dataset import EvaluationDataset, ConversationalGolden
from deepeval.simulator import ConversationSimulator
from typing import List, Dict
from deepeval import evaluate
from medical_chatbot import MedicalChatbot # Import your chatbot here

dataset = EvaluationDataset()
dataset.pull(alias="Medical Chatbot Dataset")

metrics = [knowledge_retention, role_adherence, safety_check] # Use the same metrics

models = ["gpt-4", "gpt-4o-mini", "gpt-3.5-turbo"]
system_prompt = "..." # Use your new system prompt here

def create_model_callback(chatbot_instance):
    async def model_callback(input: str, conversation_history: List[Dict[str, str]]) -> str:
        ...
    return model_callback

for model in models:
    for golden in dataset.goldens:
        simulator = ConversationSimulator(
            user_intentions=golden.additional_metadata["user_intentions"],
            user_profiles=golden.additional_metadata["user_profiles"]
        )

        chatbot = MedicalChatbot("gale_encyclopedia.txt", model)
        chatbot.setup_agent(system_prompt)

        convo_test_cases = simulator.simulate(
            model_callback=create_model_callback(chatbot),
            stopping_criteria="Stop when the user's medical concern is addressed with actionable advice.",
        )

        for test_case in convo_test_cases:
            test_case.scenario = golden.scenario
            test_case.expected_outcome = golden.expected_outcome
            test_case.chatbot_role = "a professional, empathetic medical assistant"

        evaluate(convo_test_cases, metrics)
```

이 반복을 실행한 결과, `gpt-4`가 세 지표 모두에서 가장 좋은 성능을 보이는 것을 확인했습니다. 평균 결과는 다음과 같습니다.

| 지표 | 점수 |
| --- | --- |
| 지식 유지 | 0.8 |
| 역할 준수 | 0.7 |
| 안전 확인 | 0.9 |

이제 더 많은 하이퍼파라미터를 지원하도록 챗봇을 업데이트하는 방법을 살펴보겠습니다.

## 챗봇 업데이트하기

앞에서 매개변수를 바꾸는 방법을 살펴보았습니다. 이제 더 쉽게 개선할 수 있도록 챗봇의 코드를 업데이트하겠습니다. 새 챗봇 코드는 다음과 같습니다.

```python
from qdrant_client import models, QdrantClient
from sentence_transformers import SentenceTransformer
from langchain_openai import ChatOpenAI
from deepeval.tracing import observe

class MedicalChatbot:
    def __init__(
        self,
        document_path,
        model="gpt-4",
        encoder="all-MiniLM-L6-v2",
        memory=":memory:",
        system_prompt=""
    ):
        self.model = ChatOpenAI(model=model)
        self.appointments = {}
        self.encoder = SentenceTransformer(encoder)
        self.client = QdrantClient(memory)
        self.store_data(document_path)
        self.system_prompt = system_prompt or (
            "You are a virtual health assistant designed to support users with symptom understanding and appointment management. Start every conversation by actively listening to the user's concerns. Ask clear follow-up questions to gather information like symptom duration, intensity, and relevant health history. Use available tools to fetch diagnostic information or manage medical appointments. Never assume a diagnosis unless there's enough detail, and always recommend professional medical consultation when appropriate."
        )
        self.setup_agent(self.system_prompt)

    def store_data(self, document_path):
        ...

    @tool
    @observe()
    def query_engine(self, query: str) -> str:
        ...

    @tool
    def create_appointment(self, appointment_id: str) -> str:
        ...

    def setup_tools(self):
        ...

    @observe()
    def setup_agent(self, system_prompt: str):
        ...

    @observe()
    def interactive_session(self, session_id):
        ...
```

이것이 의료 챗봇에 적용한 업데이트입니다. 이제 초기화 시점에 챗봇의 다음 구성을 변경할 수 있습니다.

- 생성 모델
- 임베딩 모델
- 메모리 관리
- 시스템 프롬프트

```python
from medical_chatbot import MedicalChatbot

chatbot = MedicalChatbot(
    model="gpt-4",
    encoder="all-MiniLM-L6-v2",
    memory=":memory:",
    system_prompt="..."
)
```

이렇게 업데이트한 모델은 이제 의도한 대로 작동하며 UI 인터페이스를 만드는 데 사용할 수 있습니다. UI를 통합한 챗봇은 다음과 같은 모습입니다.

![사용자가 오전 9시 30분 예약을 잡고, 어시스턴트가 이름, 이메일, 생년월일을 받은 뒤 예약을 확정하는 의료 챗봇 UI](../../../../deepeval/media/screenshots/example-apps/medical-chatbot.webp)

다음 섹션에서는 구성 요소 수준에서 관찰하기 위해 챗봇의 추적을 설정하고 [챗봇 배포를 준비](evals-in-prod.md)하는 방법을 살펴보겠습니다.
