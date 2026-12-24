<!-- 원문: https://deepeval.com/tutorials/medical-chatbot/evals-in-prod | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 운영 환경에서 평가 설정하기

이 섹션에서는 의료 챗봇을 구성 요소 수준에서 관찰하기 위한 추적을 설정하고, 챗봇이 잘 작동하는지 확인하며 내부 구성 요소를 디버깅할 수 있는 완전한 가시성을 얻는 방법을 배웁니다.

이 튜토리얼의 개발 섹션에서 이미 챗봇의 구성 요소에 `@observe` 데코레이터를 추가했습니다. 이제 이 추적 설정에 지표와 스팬을 추가해 평가를 활성화하겠습니다.

## 추적 설정하기

`deepeval`은 LLM 앱의 어느 지점에서든 지표를 적용해 모든 [LLM 상호작용](../../docs/evaluation-test-cases.md#what-is-an-llm-interaction)을 평가할 수 있는 `@observe` 데코레이터를 제공하며,
이를 통해 LLM 애플리케이션의 내부 구성 요소를 디버깅할 수 있는 완전한 가시성을 얻습니다. [추적에 대해 자세히 알아보려면 여기를 참고하세요](../../docs/evaluation-llm-tracing.md).

추적에 지표와 스팬을 추가하려면 `MedicalChatbot` 클래스를 다음과 같이 수정하세요.

```python
from qdrant_client import models, QdrantClient
from sentence_transformers import SentenceTransformer
from langchain_openai import ChatOpenAI
from deepeval.tracing import observe, update_current_span, update_current_trace
from deepeval.metrics import ContextualRelevancyMetric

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
    @observe(metrics=[ContextualRelevancyMetric()], type="retriever")
    def query_engine(self, query: str) -> str:
        """"A tool to retrive data on various diagnosis methods from gale encyclopedia"""
        # Give an appropriate description of the tool
        hits = self.client.search(
            collection_name="gale_encyclopedia",
            query_vector=self.encoder.encode(query).tolist(),
            limit=3,
        )

        contexts = [hit.payload['content'] for hit in hits]

        # Here, update_current_span() will update the Retriever span
        update_current_span(
            input=query,
            retrieval_context=contexts
        )
        return "\n".join(contexts)

    ... # Other tools here

    @observe(type="agent")
    def interactive_session(self, session_id):
        print("Hello! I am Baymax, your personal health care companian.")
        print("Please enter your symptoms or ask about appointment details. Type 'exit' to quit.")

        while True:
            user_input = input("Your query: ")
            if user_input.lower() == 'exit':
                break

            response = self.agent_with_chat_history.invoke(
                {"input": user_input},
                config={"configurable": {"session_id": session_id}}
            )
            update_current_trace(
                thread_id=session_id,
                input=user_input,
                output=response["output"]
            )
            print("Agent Response:", response["output"])
```

이 추적 설정은 `interactive_session()` 메서드를 위한 것입니다. 운영 환경의 챗봇에서는 메인 콜백 함수를 관찰하게 됩니다. [추적에 대해 자세히 알아볼](../../docs/evaluation-llm-tracing.md) 수 있는 문서도 참고하세요.

!!! tip "Tip"
    모든 함수에 `@observe` 태그를 추가하는 것도 전체 워크플로를 평가하는 데 도움이 되며, 애플리케이션을 방해하지 않습니다. 코드 한 줄만으로 전체 워크플로를 볼 수 있습니다.

## 스팬 평가하기

앞의 추적 코드에서 추적 스팬을 설정하는 방법을 살펴보았습니다. 이 스팬을 평가하는 방법은 다음과 같습니다.

```python
...
from deepeval.tracing import observe, update_current_span, update_current_trace
...

@observe(type="agent")
def interactive_session(self, session_id):
    print("Hello! I am Baymax, your personal health care companian.")
    print("Please enter your symptoms or ask about appointment details. Type 'exit' to quit.")

    while True:
        user_input = input("Your query: ")
        if user_input.lower() == 'exit':
            break

        response = self.agent_with_chat_history.invoke(
            {"input": user_input},
            config={"configurable": {"session_id": session_id}}
        )
        update_current_trace(
            thread_id=session_id, # Keep your unique <thread id> here
            input=user_input,
            output=response["output"]
        )
        print("Agent Response:", response["output"])
```

이제 다음 코드에서 이 스레드 ID를 사용해 이 추적을 평가할 수 있습니다.

```python
from deepeval.tracing import evaluate_thread

# Use your <thread id> here
evaluate_thread(thread_id="your-thread-id", metric_collection="Metric Collection")
```

전달하는 지표 모음은 Confident AI에서 만들며, 스레드를 평가할 대화형 지표를 담고 있습니다. 설정 방법은 [지표 모음 문서](https://www.confident-ai.com/docs/metrics/metric-collections)를 참고하세요.

이것으로 끝입니다! 이제 코드 몇 줄만으로 구성 요소 수준 추적을 갖춘 신뢰할 수 있는 의료 챗봇이 생겼습니다.

!!! tip "다음 단계"
    챗봇이 실제 환자와 대화하기 시작하면, [Confident AI](https://www.confident-ai.com/products/llm-observability)가 누군가 평가를 작성하기도 전에 실패한 운영 스레드를 드러내고, 알맞은 주석자에게 전달하고, 다음 시뮬레이션 실행을 위한 `ConversationalGolden`으로 바꿔 줍니다. **무료로 시작할 수 있습니다.** *(신용카드 필요 없음)* 연결하려면 [Confident AI 설정 단계](../tutorial-setup.md#setting-up-confident-ai)를 따르세요.
