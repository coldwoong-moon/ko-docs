<!-- 원문: https://deepeval.com/tutorials/rag-qa-agent/development | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# RAG 에이전트 개발하기

이 섹션에서는 오케스트레이션에 `langchain`을 사용해 **RAG QA 에이전트**를 만들어 보겠습니다. 이 RAG 애플리케이션은 두 가지 구성 요소로 이루어집니다.

- 지식 베이스에서 데이터를 검색하는 **검색기**
- 검색된 컨텍스트에서 자연스러운 답을 생성하는 **생성기**

둘을 결합하면 RAG(*Retrieval-Augmented Generation*) 애플리케이션이 됩니다. **생성 모델**, **벡터 저장소**, **임베딩 모델**, **청크 크기** 같은 독립적인 변수를 사용해 유연성을 염두에 두고 구성 요소를 만들겠습니다. 이 변수들로 RAG 구성을 바꾸고 평가할 수 있습니다.

!!! note "Note"
    평가하려는 RAG 애플리케이션이 이미 있다면 [**이 튜토리얼의 평가 섹션**](https://deepeval.com/tutorials/rag-qa-agent/tutorial-rag-qa-evaluation)으로 건너뛰어도 됩니다.

## 에이전트 만들고 데이터 로드하기

검색과 생성을 결합해 사용자 쿼리에 답하는 `RAGAgent` 클래스를 만들겠습니다. 검색과 생성을 헬퍼 함수로 분리하면 각 부분을 독립적으로 평가하고 개선할 수 있습니다.

데이터를 검색하기 전에 검색기가 접근할 수 있는 형식인 **벡터 저장소**에 저장해야 합니다. 이는 빠른 유사도 검색을 위해 **벡터 임베딩**(데이터의 수치 표현)을 저장하는 데이터베이스로, RAG 시스템에 필수적입니다.

다른 모델과 저장소도 사용할 수 있지만, 여기에서는 `langchain`의 `OpenAIEmbeddings`와 `FAISS` 벡터 저장소를 사용해 지식 베이스를 만들겠습니다.

```python
from langchain.vectorstores import FAISS
from langchain.embeddings import OpenAIEmbeddings
from langchain.text_splitter import RecursiveCharacterTextSplitter

class RAGAgent:
    def __init__(
        self,
        document_paths: list,
        embedding_model=None,
        chunk_size: int = 500,
        chunk_overlap: int = 50,
        vector_store_class=FAISS,
        k: int = 2
    ):
        self.document_paths = document_paths
        self.chunk_size = chunk_size
        self.chunk_overlap = chunk_overlap
        self.embedding_model = embedding_model or OpenAIEmbeddings()
        self.vector_store_class = vector_store_class
        self.k = k
        self.vector_store = self._load_vector_store()

    def _load_vector_store(self):
        documents = []
        for document_path in self.document_paths:
            with open(document_path, "r", encoding="utf-8") as file:
                raw_text = file.read()

            splitter = RecursiveCharacterTextSplitter(
                chunk_size=self.chunk_size,
                chunk_overlap=self.chunk_overlap
            )
            documents.extend(splitter.create_documents([raw_text]))

        return self.vector_store_class.from_documents(documents, self.embedding_model)
```

!!! note "Note"
    위 코드를 수정해 원하는 임베딩 모델이나 벡터 저장소를 사용할 수 있습니다.

벡터 저장소를 출력해 제대로 저장되었는지 확인할 수 있습니다.

```python
document_paths = ["theranos_legacy.txt"]
agent = RAGAgent(document_paths)
print(agent.vector_store)
```

✅ 완료되었습니다. 이제 벡터 저장소에서 관련 문서를 가져오는 `retrieve()` 메서드를 정의하겠습니다.

### 검색기 만들기

**검색 증강 생성(RAG)**에서 **검색기**는 지식 베이스, 즉 벡터 저장소에서 가장 관련 있는 정보를 찾습니다.
이제 주어진 쿼리에 관련된 데이터를 가져오는 `retrieve()` 메서드를 `RAGAgent` 클래스에 추가하겠습니다.

```python
from langchain.vectorstores import FAISS
from langchain.embeddings import OpenAIEmbeddings
from langchain.text_splitter import RecursiveCharacterTextSplitter

class RAGAgent:
        ... # Same functions from above

    def retrieve(self, query: str):
        docs = self.vector_store.similarity_search(query, k=self.k)
        context = [doc.page_content for doc in docs]
        return context
```

이렇게 하면 유사도 검색을 사용해, 제공한 `query`와 가장 관련 있는 문서 `k`개를 검색할 수 있습니다. 다음 코드로 검색기를 테스트할 수 있습니다.

```python
doc_path = ["theranos_legacy.txt"]

retriever = RAGAgent(doc_path)
retrieved_docs = retriever.retrieve("How many blood tests can you perform and how much blood do you need?")

print(retrieved_docs)
```

!!! note "Note"
    **Theranos** 회사에 관한 모든 정보가 담긴 `theranos_legacy.txt`라는 파일을 만들어 두었습니다. 자신의 문서나 아래에 제공된 샘플 내용을 자유롭게 사용하세요.

    ??? note "theranos_legacy.txt의 내용을 보려면 여기를 클릭하세요"

        ```text title="theranos_legacy.txt"
        Company Name: Theranos Technologies Inc.
        Founded: 2003
        Founder & CEO: Sherlock Holmes
        Headquarters: Palo Alto, California
        Mission: To revolutionize blood diagnostics through rapid, portable testing solutions.

        Overview:
        Theranos Technologies Inc. is a medical technology company dedicated to transforming how blood diagnostics are performed.
        With its proprietary platform, Theranos enables comprehensive laboratory testing from a few drops of blood. This innovation
        reduces cost, increases accessibility, and accelerates clinical decision-making, putting real-time health information in the
        hands of patients and physicians alike.

        Flagship Product: NanoDrop 3000™
        The NanoDrop 3000 is a compact, portable diagnostic device capable of performing over 300 blood tests using just 1–2 microliters
        of capillary blood. The device integrates microfluidics, spectrometry, and Theranos’s patented NanoAnalysis Engine™ to provide
        lab-grade results in under 20 minutes.

        Key Features:
        - Sample volume: 1.2 microliters (average)
        - Test menu: 325+ assays including metabolic, hormonal, infectious, hematologic, and genomic panels
        - Results delivery: On-device display and synced via TheraCloud™ platform
        - Power: Rechargeable lithium-ion battery with 18-hour operation
        - Connectivity: Encrypted Wi-Fi, Bluetooth, and USB-C

        Technology Platform:
        Theranos’s diagnostics pipeline is powered by MicroVial Sensing (MVS), a next-gen detection framework combining nanophotonic arrays
        and adaptive sample calibration. The system processes micro-samples through proprietary capillary modules, ensuring high sensitivity
        and reproducibility across a broad spectrum of biomarkers.

        TheraCloud™ Health Portal:
        All NanoDrop 3000 tests are automatically uploaded to TheraCloud, Theranos’s secure web and mobile platform. Patients and providers
        can review full diagnostic panels, trend health data over time, and receive personalized insights based on AI-powered analytics.
        Integration with third-party systems like EPIC, Cerner, and Apple Health is supported via HL7 and FHIR protocols.

        Use Cases:
        - Primary care clinics: Rapid diagnostics during check-ups
        - Pharmacies: In-store wellness panels
        - Telemedicine: At-home blood testing for remote consultations
        - Clinical trials: Fast, decentralized biomarker screening
        - Emergency settings: Point-of-care triage

        Corporate Structure:
        Theranos employs over 1,800 staff across R&D, diagnostics engineering, cloud systems, regulatory science, and clinical operations.
        The company maintains clinical partnerships with over 60 healthcare institutions and operates six high-throughput testing hubs
        in the U.S.

        Leadership:
        - Sherlock Holmes – Founder & CEO
        - Dr. Linda Templeton – Chief Science Officer
        - Richard Parker – VP, Cloud Engineering
        - Dr. Helen Kelly – Director of Clinical Applications
        - Luthor Martin – General Counsel

        Selected Partnerships:
        - Walgreens Health
        - Cleveland Medical Research Institute
        - United Diagnostic Alliance
        - MedWorks Clinical Trials
        - TelePath Global (for remote care distribution)

        Recent Milestones:
        - FDA Emergency Use Approval granted for the COVID-19 MicroDrop Panel (2021)
        - Expanded test menu to include pharmacogenomic testing (Q3 2022)
        - Strategic licensing deal signed with Medix Korea for Asia-Pacific rollout
        - Completion of Series F funding round, raising $240M from Fidelity, BlackRock, and Sequoia Capital (Q1 2023)
        - Published real-world performance results in *Clinical Diagnostics Today*, Vol. 58, Issue 4

        FAQs:

        Q: How accurate are Theranos test results?
        A: Independent validation studies report sensitivity and specificity exceeding 94% for most core assays, with reproducibility between
        92–97% across sample types and environments.

        Q: What certifications does Theranos hold?
        A: Theranos labs are CLIA-certified and CAP-accredited. NanoDrop 3000 is CE-marked and pending full FDA 510(k) clearance for expanded
        panels.

        Q: Can Theranos tests be administered at home?
        A: Yes. Through our partnership with TheraDirect™, patients can request a NanoDrop Home Kit, available in select states with licensed
        telehealth coverage.

        Q: Where can I view the latest test menu?
        A: Visit theranos.com/products/nanodrop3000/testmenu or access via the TheraCloud mobile app.

        Media Contacts:
        press@theranos.com
        investorrelations@theranos.com

        Company Motto: “One Drop Changes Everything™”
        ```

위 코드를 실행하면 다음과 같은 내용이 표시됩니다.

```text
[
  'The NanoDrop 3000 is a compact, portable diagnostic device capable of performing over 300 blood tests using just 1-2 microliters of capillary blood. The device integrates microfluidics, spectrometry, and Theranos’s patented NanoAnalysis Engine™ to provide lab-grade results in under 20 minutes.',
  'Key Features:\n- Sample volume: 1.2 microliters (average)\n- Test menu: 325+ assays including metabolic, hormonal, infectious, hematologic, and genomic panels',
]
```

✅ 검색기가 완료되었습니다. 이제 생성기를 만들 차례입니다.

### 생성기 만들기
**RAG(Retrieval-Augmented Generation)** 시스템에서 **생성기**는 사용자의 쿼리와 검색된 문서를 사용해 자연어 응답을 만듭니다.

이제 `RAGAgent` 클래스에 `generate()` 메서드를 추가하겠습니다. 이 함수는 검색된 컨텍스트를 받아 OpenAI 언어 모델(`langchain` 사용)로 최종 답을 생성합니다.

```python
from langchain.vectorstores import FAISS
from langchain.embeddings import OpenAIEmbeddings
from langchain.text_splitter import RecursiveCharacterTextSplitter
from langchain.llms import OpenAI

class RAGAgent:
        ... # Same methods as above

    def generate(
        self,
        query: str,
        retrieved_docs: list,
        llm_model=None,
        prompt_template: str = None
    ):
        context = "\n".join(retrieved_docs)
        model = llm_model or OpenAI(temperature=0)
        prompt = prompt_template or (
            "Answer the query using the context below.\n\nContext:\n{context}\n\nQuery:\n{query}"
            "Only use information from the context. If nothing relevant is found, respond with: 'No relevant information available.'"
        )
        prompt = prompt.format(context=context, query=query)
        return model(prompt)
```

이렇게 하면 검색된 문서를 바탕으로 쿼리에 대한 답을 생성할 수 있습니다. 생성기를 사용하는 방법은 다음과 같습니다.

```python
doc_path = ["theranos_legacy.txt"]
query = "How many blood tests can you perform and how much blood do you need?"

retriever = RAGAgent(doc_path)
retrieved_docs = retriever.retrieve(query)
generated_answer = retriever.generate(query, retrieved_docs)

print(generated_answer)
```

위 코드를 실행하면 다음과 비슷한 출력이 나옵니다.

```text
The NanoDrop 3000 can perform over 325 blood tests using just 1-2 microliters of capillary blood.
This enables comprehensive diagnostics with minimal sample volume.
```

✅ 생성기가 완료되었습니다. 이제 컨텍스트를 검색해 생성기로 보내 어떤 쿼리에든 답하는 최종 `answer()` 함수를 만들겠습니다.

```python
class RAGAgent:
        ... # Same functions and imports

    def answer(
        self,
        query: str,
        llm_model=None,
        prompt_template: str = None
    ):
        retrieved_docs = self.retrieve(query)
        generated_answer = self.generate(query, retrieved_docs, llm_model, prompt_template)
        return generated_answer, retrieved_docs
```

이제 쿼리를 보내 RAG QA 에이전트 전체를 테스트할 수 있습니다.

```python
document_paths = ["theranos_legacy.txt"]
query = "What is the NanoDrop 3000, and what certifications does Theranos hold?"

retriever = RAGAgent(document_paths)
answer, retrieved_docs = retriever.answer(query)
```

🎉🥳 축하합니다! 완전한 RAG QA 에이전트를 만들었습니다. 이제 RAG 에이전트를 개선하는 방법을 알아보겠습니다.

대부분의 LLM은 기본적으로 마크다운 형식으로 응답을 출력하므로 인용 같은 구조화된 데이터를 추출하기가 더 어렵습니다. 출력을 파싱해 UI에
인용을 표시할 수 없으므로 이상적이지 않습니다. 아래는 LLM의 원시 출력을 사용했을 때의 모습을 보여 주는 예시입니다.

<!-- -->

=== "UI"

    ![인용 패널 없이 굵은 텍스트, 글머리 기호, 번호가 매겨진 인증 목록이 있는 마크다운 답을 표시하는 QA 에이전트 웹 앱](../../../../deepeval/media/screenshots/example-apps/rag-qa-agent-markdown-output.webp)

=== "Raw"

    ```md
    **The NanoDrop 3000™** is the flagship diagnostic device developed by Theranos Technologies. It is a compact, portable system capable of performing over **325 blood tests** using just **1–2 microliters** of capillary blood. The device delivers **lab-grade results in under 20 minutes** and features:

    * Integrated microfluidics, spectrometry, and the proprietary **NanoAnalysis Engine™**
    * An on-device display and secure syncing via the **TheraCloud™** platform
    * **Encrypted connectivity** (Wi-Fi, Bluetooth, USB-C)
    * **Rechargeable lithium-ion battery** with 18-hour operation

    **Certifications held by Theranos**:

    1.  **CLIA-certified** (Clinical Laboratory Improvement Amendments)
    2.  **CAP-accredited** (College of American Pathologists)
    3.  **CE-marked** for European regulatory compliance
    4.  **FDA 510(k) clearance** is currently **pending** for expanded test panels
    ```

<!-- -->

## RAG 에이전트 업데이트하기
`json` 형식으로 답을 출력하는 더 나은 프롬프트를 사용하면 에이전트의 응답을 개선할 수 있습니다. 이렇게 하면 필요에 따라 데이터를 더 쉽게 파싱하고 표시할 수 있습니다.

다음 프롬프트 템플릿을 사용해 응답을 json으로 생성할 수 있습니다.

```text
You are a helpful assistant. Use the context below to answer the user's query.
Format your response strictly as a JSON object with the following structure:

{
  "answer": "<a concise, complete answer to the user's query>",
  "citations": [
    "<relevant quoted snippet or summary from source 1>",
    "<relevant quoted snippet or summary from source 2>",
    ...
  ]
}

Only include information that appears in the provided context. Do not make anything up.
Only respond in JSON — No explanations needed. Only use information from the context. If
nothing relevant is found, respond with:

{
  "answer": "No relevant information available.",
  "citations": []
}

Context:
{context}

Query:
{query}
```

`answer()` 함수를 업데이트해 출력을 `json`으로 파싱하고 `json` 객체를 반환할 수 있습니다. `answer()` 함수를 업데이트하는 방법은 다음과 같습니다.

```python
class RAGAgent:
    ... # Same functions from above

    def answer(self, query: str):
        retrieved_docs = self.retrieve(query)
        generated_answer = self.generate(query, retrieved_docs)

        try:
            res = json.loads(generated_answer)
            return res
        except json.JSONDecodeError:
            return {"error": "Invalid JSON returned from model", "raw_output": generated_answer}
```

이제 `RAGAgent`는 유효한 `json`을 출력하며, 이 출력을 사용해 UI를 렌더링하고, 웹 페이지를 만들고,
원하는 방식으로 응답을 처리할 수 있습니다. 에이전트가 생성한 새 응답은 다음과 같습니다.

<!-- -->

=== "UI"

    ![접힌 Citations (3) 패널 아래에 NanoDrop 3000에 대한 일반 텍스트 답을 표시하는, JSON 출력으로 렌더링한 QA 에이전트 웹 앱](../../../../deepeval/media/screenshots/example-apps/rag-qa-agent-structured-output.webp)

=== "Raw"

    ```json
    {
      "answer": "The NanoDrop 3000 is a compact, portable diagnostic device developed by Theranos Technologies. It can perform over 325 blood tests using just 1–2 microliters of capillary blood and delivers lab-grade results in under 20 minutes. Theranos holds CLIA certification, CAP accreditation, CE marking, and is awaiting FDA 510(k) clearance for expanded test panels.",
      "citations": [
        "The NanoDrop 3000 is a compact, portable diagnostic device capable of performing over 300 blood tests using just 1–2 microliters of capillary blood.",
        "Key Features: Sample volume: 1.2 microliters (average), Test menu: 325+ assays",
        "Theranos labs are CLIA-certified and CAP-accredited. NanoDrop 3000 is CE-marked and pending full FDA 510(k) clearance for expanded panels."
      ]
    }
    ```

<!-- -->

이제 원하는 형식으로 출력을 생성하는 RAG 에이전트가 생겼습니다. 하지만 생성된 답은 얼마나 신뢰할 수 있을까요? 특히 **Theranos**처럼 악명 높은 회사라면
에이전트가 생성한 답이 신뢰할 수 있는지 확인하는 것이 매우 중요합니다.

다음 섹션에서는 `deepeval`을 사용해 [RAG QA 에이전트를 평가하는 방법](https://deepeval.com/tutorials/rag-qa-agent/tutorial-rag-qa-evaluation)을 살펴보겠습니다.
