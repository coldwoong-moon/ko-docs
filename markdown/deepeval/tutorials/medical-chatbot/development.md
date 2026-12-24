<!-- 원문: https://deepeval.com/tutorials/medical-chatbot/development | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 챗봇 만들기

이 섹션에서는 다양한 도구를 사용해 증상을 바탕으로 사용자를 진단하고 예약을 잡을 수 있는 **멀티턴** 챗봇을 만들어 보겠습니다.
`langchain`과 `qdrant`를 사용해 챗봇을 만들며, 다음과 같은 기능을 포함합니다.

- 환자를 진단하기 위해 의학 지식을 검색하는 **RAG 파이프라인**
- 환자 증상을 바탕으로 새 예약을 만드는 **사용자 지정 도구**
- 채팅 기록을 추적하는 **메모리 시스템**

또한 다음 섹션에서 평가할 독립적인 **모델 및 시스템 프롬프트** 변수를 사용해 챗봇을 구현합니다.

!!! tip "Tip"
    평가하려는 멀티턴 챗봇이 이미 있다면 [**이 튜토리얼의 평가 섹션**](evaluation.md)으로 건너뛰어도 됩니다.

## 모델 설정하기

먼저 `MedicalChatbot` 클래스를 만들고 `langchain`의 채팅 모델을 사용해 `OpenAI`를 호출하세요.

```python title="main.py"
from langchain_openai import ChatOpenAI

class MedicalChatbot:
    def __init__(self, model: str):
        self.model = ChatOpenAI(model=model)
        # Choose the LLM that will drive the agent
        # Only certain models support this so ensure your model supports it as well
```

!!! note "Note"
    다른 인터페이스로 OpenAI나 다른 모델을 호출할 수도 있습니다.

메시지 배열로 프롬프트를 보내 보세요.

```python title="main.py"
chatbot = MedicalChatbot(model="gpt-4o-mini")
chatbot.model.invoke([{"user": "Hi!"}])
```

그러면 다음과 같은 내용이 표시됩니다.

```text
AIMessage(
    content="Hey, how can I help you today?",
    additional_kwargs={},
    response_metadata={
        'prompt_feedback': {'block_reason': 0, 'safety_ratings': []},
        'finish_reason': 'STOP',
        'model_name': 'gpt-4o-mini',
        'safety_ratings': []
    },
    id='run--c2786aa1-75c4-4644-ae59-9327a2e8c153-0',
    usage_metadata={'input_tokens': 23, 'output_tokens': 417, 'total_tokens': 440, 'input_token_details': {'cache_read': 0}}
)
```

✅ 완료되었습니다. 이제 챗봇이 예약을 잡기 시작할 수 있도록 도구를 만들어 보겠습니다.

## 진단을 위한 RAG 파이프라인 만들기

OpenAI 모델은 의학 지식을 특별히 학습하지 않았으므로, RAG를 활용해 런타임에 추가 컨텍스트를 제공하고 그 컨텍스트에 근거해 환자를 진단해야 합니다.

!!! info "Info"
    이 예제에서는 [The Gale Encyclopedia of Alternative Medicine](https://dl.icdst.org/pdfs/files/03cb46934164321f675385fb74ac1bed.pdf)의 텍스트 버전을 지식 베이스로 사용합니다. 로컬에 내려받아 `.txt` 파일로 변환해야 합니다.

### 의학 지식 인덱싱하기

빠르고 정확한 검색을 위해 널리 쓰이는 벡터 데이터베이스인 Qdrant에 "The Gale Encyclopedia of Alternative Medicine"을 수집하겠습니다.

```python title="main.py"
from qdrant_client import models, QdrantClient
from sentence_transformers import SentenceTransformer
from langchain_openai import ChatOpenAI

class MedicalChatbot:
    def __init__(self, model: str):
        self.model = ChatOpenAI(model=model)
        # For RAG engine
        self.encoder = SentenceTransformer("all-MiniLM-L6-v2")
        self.client = QdrantClient(":memory:")

    def index_knowledge(self, document_path: str):
        with open(document_path) as file:
            documents = file.readlines()

        # Create namespace in qdrant
        self.client.create_collection(
            collection_name="gale_encyclopedia",
            vectors_config=models.VectorParams(size=self.encoder.get_sentence_embedding_dimension(), distance=models.Distance.COSINE),
        )

        # Vectorize and index into qdrant
        self.client.upload_points(
            collection_name="gale_encyclopedia",
            points=[models.PointStruct(id=idx, vector=self.encoder.encode(doc).tolist(), payload={"content": doc}) for idx, doc in enumerate(documents)],
        )
```

그런 다음 `.txt`로 내려받은 백과사전을 사용해 `index_knowledge` 메서드를 실행하기만 하면 됩니다.

```python title="main.py"
chatbot = MedicalChatbot()
chatbot.index_knowledge("path-to-your-encyclopedia.txt")
```

✅ 완료되었습니다. 이제 쿼리를 보내 제대로 작동하는지 확인해 보겠습니다.

!!! note "Note"
    `index_knowledge`는 한 번만 실행하면 됩니다.

### 지식 베이스 쿼리하기

qdrant에서 쿼리하는 **도구**를 구현하기만 하면 됩니다. 이 경우에는 `retrieve_knowledge`입니다.

```python title="main.py"
from qdrant_client import models, QdrantClient
from sentence_transformers import SentenceTransformer
from langchain_openai import ChatOpenAI
from langchain_core.tools import tool

class MedicalChatbot:
    def __init__(self, model: str):
        self.model = ChatOpenAI(model=model)
        # For RAG engine
        self.encoder = SentenceTransformer("all-MiniLM-L6-v2")
        self.client = QdrantClient(":memory:")

    @tool
    def retrieve_knowledge(self, query: str) -> str:
        """"A tool to retrieve data on various diagnosis methods from gale encyclopedia"""
        hits = self.client.query_points(collection_name="gale_encyclopedia", query=self.encoder.encode(query).tolist(), limit=3).points

        contexts = [hit.payload['content'] for hit in hits]
        return "\n".join(contexts)

    def index_knowledge(self, document_path: str):
        # Same as above
        pass
```

!!! info "Info"
    `@tool` 데코레이터는 `retrieve_knowledge` 메서드를 함수 호출로 호출할 수 있다고 `langchain`에 알려 주며, 이후 섹션에서 유용하게 쓰입니다.

이제 호출해 보세요.

```python title="main.py"
chatbot = MedicalChatbot()
chatbot.retrieve_knowledge("Cough, fever, and diarrhea.")
```

좋습니다! 진단에 필요한 핵심 요소를 갖추었으니, 이제 진단 후 예약을 잡는 방법을 구현해 보겠습니다.

## 예약 도구 만들기

챗봇이 진단을 바탕으로 예약을 잡을 방법이 필요하므로, 이 섹션에서는 여기에 필요한 도구를 만드는 데 집중합니다. 단순하게 하기 위해 예약 도구는 하나만 있습니다.

- `create_appointment`: **메모리에** 새 예약을 만듭니다(영구 저장을 위해 SQLite 같은 것을 사용할 수도 있음)

먼저 예약을 위한 간단한 데이터 모델을 만들어 보겠습니다.

```python title="main.py"
from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import date

class Appointment(BaseModel):
    id: str
    name: str
    email: str
    date: date
    symptoms: Optional[List[str]] = Field(default=None)
    diagnosis: Optional[str] = Field(default=None)
```

이제 `create_appointment` 도구를 구현해 보겠습니다.

```python title="main.py"
import uuid

...

class MedicalChatbot:
    def __init__(self, model: str):
        self.model = ChatOpenAI(model=model)
        # For RAG engine
        self.encoder = SentenceTransformer("all-MiniLM-L6-v2")
        self.client = QdrantClient(":memory:")
        # For managing appointments
        self.appointments: List[Appointment] = []

    @tool
    def create_appointment(self, name: str, email: str, date: str) -> str:
        """Create a new appointment with the given ID, name, email, and date"""
        try:
            appointment = Appointment(
                id=str(uuid.uuid4()),
                name=name,
                email=email,
                date=date.fromisoformat(date)
            )
            self.appointments.append(appointment)
            return f"Created new appointment with ID: {appointment.id} for {name} on {date}."
        except ValueError:
            return f"Invalid date format. Please use YYYY-MM-DD format."

    @tool
    def retrieve_knowledge(self, query: str) -> str:
        # Same as above
        pass

    def index_knowledge(self, document_path: str):
        # Same as above
        pass
```

좋습니다! 이제 LangChain으로 모든 것을 하나로 연결해 보겠습니다.

## 채팅 기록 구현하기

먼저 LLM에 필요한 대화 기록을 가져오는 헬퍼 메서드를 만드세요.

```python
from langchain_community.chat_message_histories import ChatMessageHistory
from langchain_core.chat_history import BaseChatMessageHistory

# Simple in-memory store for chat histories
chat_store = {}
def get_session_history(session_id: str) -> BaseChatMessageHistory:
    if session_id not in chat_store:
        chat_store[session_id] = ChatMessageHistory()
    return chat_store[session_id]
```

그런 다음 `retrieve_knowledge`와 `create_appointment` 도구를 에이전트에 포함하여, 에이전트 설정과 메모리 기능을 하나의 깔끔한 구현으로 결합하겠습니다.

```python title="main.py"
from langchain.agents import create_tool_calling_agent, AgentExecutor
from langchain_core.prompts import ChatPromptTemplate, MessagesPlaceholder
from langchain_core.runnables.history import RunnableWithMessageHistory
from langchain_core.tools import StructuredTool
...

class MedicalChatbot:
    def __init__(self, model: str, system_prompt: str):
        self.model = ChatOpenAI(model=model)
        self.system_prompt = system_prompt
        # For RAG engine
        self.encoder = SentenceTransformer("all-MiniLM-L6-v2")
        self.client = QdrantClient(":memory:")
        # For managing appointments
        self.appointments: List[Appointment] = []

        # Setup agent with memory
        self.setup_agent()

    def setup_agent(self):
        """Setup the agent with tools and memory"""

        # Create prompt messages
        prompt = ChatPromptTemplate.from_messages([("system", self.system_prompt), MessagesPlaceholder(variable_name="chat_history"), ("human", "{input}")])

        # Create agent
        tools = [
            StructuredTool.from_function(func=self.retrieve_knowledge),
            StructuredTool.from_function(func=self.create_appointment)
        ]
        agent = create_tool_calling_agent(self.model, tools, prompt)
        agent_executor = AgentExecutor(agent=agent, tools=tools)
        self.agent_with_memory = RunnableWithMessageHistory(
            agent_executor,
            get_session_history,
            input_messages_key="input",
            history_messages_key="chat_history",
        )

    # Other methods from above goes here
    ...
```

🎉🥳 축하합니다! 메모리가 있고, 사용자를 진단하며, 필요할 때 예약을 잡을 수 있는 완전히 작동하는 의료 챗봇을 만들었습니다.

## 첫 번째 출력 눈으로 확인하기

이제 챗봇이 있으니 쿼리를 보내 기대에 부합하는지 확인할 차례입니다. CLI에서 상호작용할 수 있는 메서드를 만들고 **선택한 모델과 시스템 프롬프트를 제공하세요**.

```python title="main.py"
def start_session(session_id: Optional[str] = None):
    """Start an interactive session with the chatbot"""
    print("Hello! I am Baymax, your personal healthcare companion.")
    print("How are you feeling today? (type 'exit' to quit."))

    while True:
        if session_id is None:
            session_id = str(uuid.uuid4())

        user_input = input("Your query: ")
        if user_input.lower() == 'exit':
            break

        response = chatbot.agent_with_memory.invoke(
            {"input": user_input},
            config={"configurable": {"session_id": session_id}}
        )
        print("Baymax:", response["output"])

# These parameters will be evaluated later
MODEL = "gpt-4o-mini"
SYSTEM_PROMPT = """"""

# Initialize chatbot and start session
chatbot = MedicalChatbot(model=MODEL, system_prompt=SYSTEM_PROMPT)
chatbot.index_knowledge("path-to-your-encyclopedia.txt")
start_session()
```

!!! tip "Tip"
    모델과 시스템 프롬프트는 다음 섹션에서 개선하게 될 변수입니다.

그런 다음 CLI에서 파일을 실행하기만 하면 됩니다.

```bash
python main.py
```

대화 예시는 다음과 같습니다.

```text
Hello! I am Baymax, your personal healthcare companion.
How are you feeling today? (type 'exit' to quit.")

Your query: Hello Baymax, I've been feeling unwell. I have a fever and a sore throat.
Baymax: I'm sorry to hear you're not feeling well. A fever and sore throat are common symptoms of upper respiratory infections. Based on medical knowledge, rest, fluids, and over-the-counter pain relievers can help. If your symptoms are severe or persistent, it's best to consult a doctor. Would you like me to help you schedule an appointment?

Your query: Yes, please book an appointment for tomorrow at 2 PM.
Baymax: I'll help you create an appointment. I need your name and email to proceed. Could you please provide those details?

Your query: My name is John Doe and my email is john@example.com
Baymax: Created new appointment with ID: 550e8400-e29b-41d4-a716-446655440000 for John Doe on 2024-01-16.
```

정말 원하던 결과인가요? 이 진단은 좋은 진단인가요? 예약이 적절하게 잡혔나요? 이런 판단을 직접 내리는 과정을 LLM 출력을 **눈으로 확인하기**라고 합니다. 효과는 있지만 확장성도 신뢰성도 높지 않습니다. 특히 대화가 길어져 평가하는 대신 훑어보게 될 때 그렇습니다.
