<!-- 원문: https://docs.langchain.com/oss/python/langchain/knowledge-base | LangChain 1.7.1 | 라이선스: MIT | 번역 상태: 완료 -->

# LangChain으로 시맨틱 검색 엔진 만들기

## 개요

LangChain [임베딩](https://docs.langchain.com/oss/python/integrations/embeddings)과 [벡터 저장소](https://docs.langchain.com/oss/python/integrations/vectorstores)로 PDF에 대한 시맨틱 검색 엔진을 만듭니다. 이를 사용해 쿼리와 비슷한 구절을 검색한 다음, 검색기를 [검색 증강 생성(RAG)](https://docs.langchain.com/oss/python/deepagents/retrieval)이나 다른 LLM 워크플로에 연결하세요.

이 튜토리얼에서는 다음을 다룹니다.

1. PDF에서 `Document` 객체 만들기.
2. 임베딩 생성하기.
3. PDF 불러오고 분할하기.
4. 벡터 저장소에 청크를 인덱싱하고 유사도로 쿼리하기.
5. 저장소를 검색기로 감싸기.

이 안내서에는 검색 엔진 위에 만든 최소한의 RAG 구현도 포함되어 있습니다.

### 개념

이 튜토리얼은 텍스트 검색에 초점을 맞추며 다음 개념을 다룹니다.

- [`Document`](https://reference.langchain.com/python/langchain-core/documents/base/Document)
- [텍스트 분할기](https://docs.langchain.com/oss/python/integrations/splitters)와 [청킹 전략](chunking.md)
- [임베딩](https://docs.langchain.com/oss/python/integrations/embeddings)
- [벡터 저장소](https://docs.langchain.com/oss/python/integrations/vectorstores)와 [검색기](https://docs.langchain.com/oss/python/integrations/retrievers)

## 준비

### 의존성 설치하기

이 튜토리얼은 `pypdf` 패키지를 사용해 PDF를 읽습니다.

=== "pip"

    ```bash
    pip install pypdf
    ```

=== "conda"

    ```bash
    conda install pypdf -c conda-forge
    ```

=== "uv"

    ```bash
    uv add pypdf
    ```

자세한 내용은 [설치 안내서](install.md)를 참고하세요.

### LangSmith 설정하기

LangChain으로 만드는 많은 애플리케이션에는 LLM을 여러 번 호출하는 여러 단계가 있습니다.
애플리케이션이 점점 더 복잡해지면 체인이나 에이전트 안에서 정확히 무슨 일이 일어나는지 살펴볼 수 있는 것이 매우 중요해집니다.
이를 위한 가장 좋은 방법은 [LangSmith](https://smith.langchain.com)를 사용하는 것입니다.

위 링크에서 가입한 뒤, 트레이스 기록을 시작하도록 환경 변수를 설정하세요.

```shell
export LANGSMITH_TRACING="true"
export LANGSMITH_API_KEY="..."
```

노트북에서는 다음과 같이 설정할 수 있습니다.

```python
import getpass
import os

os.environ["LANGSMITH_TRACING"] = "true"
os.environ["LANGSMITH_API_KEY"] = getpass.getpass()
```

## 문서 만들기

LangChain은 텍스트 단위와 관련 메타데이터를 나타내는 [`Document`](https://reference.langchain.com/python/langchain-core/documents/base/Document) 추상화를 구현합니다. 세 가지 어트리뷰트가 있습니다.

- `page_content`: 콘텐츠를 나타내는 문자열.
- `metadata`: 임의의 메타데이터가 담긴 dict.
- `id`: (선택) 문서의 문자열 식별자.

`metadata`에는 문서의 출처, 다른 문서와의 관계, 기타 정보를 담을 수 있습니다. 개별 [`Document`](https://reference.langchain.com/python/langchain-core/documents/base/Document)는 더 큰 문서의 청크를 나타내는 경우가 많습니다.

다음 코드는 샘플 문서를 만듭니다.

```python
from langchain_core.documents import Document

documents = [
    Document(
        page_content="Dogs are great companions, known for their loyalty and friendliness.",
        metadata={"source": "mammal-pets-doc"},
    ),
    Document(
        page_content="Cats are independent pets that often enjoy their own space.",
        metadata={"source": "mammal-pets-doc"},
    ),
]
```

## 임베딩 생성하기

벡터 검색은 텍스트와 연결된 숫자 벡터를 저장합니다. 쿼리를 같은 차원의 벡터로 임베딩한 다음, 유사도 지표(예: 코사인 유사도)를 사용해 관련 텍스트를 찾습니다.

LangChain은 [많은 제공자](https://docs.langchain.com/oss/python/integrations/embeddings)의 임베딩을 지원합니다. 텍스트를 숫자 벡터로 변환하는 방식을 지정하려면 모델을 선택하세요.

=== "OpenAI"

    ```shell
    pip install -U "langchain-openai"
    ```

    ```python
    import getpass
    import os

    if not os.environ.get("OPENAI_API_KEY"):
        os.environ["OPENAI_API_KEY"] = getpass.getpass("Enter API key for OpenAI: ")

    from langchain_openai import OpenAIEmbeddings

    embeddings = OpenAIEmbeddings(model="text-embedding-3-large")
    ```

=== "Azure"

    ```shell
    pip install -U "langchain-openai"
    ```

    ```python
    import getpass
    import os

    if not os.environ.get("AZURE_OPENAI_API_KEY"):
        os.environ["AZURE_OPENAI_API_KEY"] = getpass.getpass("Enter API key for Azure: ")

    from langchain_openai import AzureOpenAIEmbeddings

    embeddings = AzureOpenAIEmbeddings(
        azure_endpoint=os.environ["AZURE_OPENAI_ENDPOINT"],
        azure_deployment=os.environ["AZURE_OPENAI_DEPLOYMENT_NAME"],
        openai_api_version=os.environ["AZURE_OPENAI_API_VERSION"],
    )
    ```

=== "Google Gemini"

    ```shell
    pip install -qU langchain-google-genai
    ```

    ```python
    import getpass
    import os

    if not os.environ.get("GOOGLE_API_KEY"):
        os.environ["GOOGLE_API_KEY"] = getpass.getpass("Enter API key for Google Gemini: ")

    from langchain_google_genai import GoogleGenerativeAIEmbeddings

    embeddings = GoogleGenerativeAIEmbeddings(model="models/gemini-embedding-001")
    ```

=== "Gemini Enterprise Agent Platform"

    ```shell
    pip install -qU langchain-google-vertexai
    ```

    ```python
    from langchain_google_vertexai import VertexAIEmbeddings

    embeddings = VertexAIEmbeddings(model="text-embedding-005")
    ```

=== "AWS"

    ```shell
    pip install -qU langchain-aws
    ```

    ```python
    from langchain_aws import BedrockEmbeddings

    embeddings = BedrockEmbeddings(model_id="amazon.titan-embed-text-v2:0")
    ```

=== "HuggingFace"

    ```shell
    pip install -qU langchain-huggingface
    ```

    ```python
    from langchain_huggingface import HuggingFaceEmbeddings

    embeddings = HuggingFaceEmbeddings(
        model_name="sentence-transformers/all-mpnet-base-v2",
        encode_kwargs={"normalize_embeddings": True},
    )
    ```

=== "Ollama"

    ```shell
    pip install -qU langchain-ollama
    ```

    ```python
    from langchain_ollama import OllamaEmbeddings

    embeddings = OllamaEmbeddings(model="llama3")
    ```

=== "Cohere"

    ```shell
    pip install -qU langchain-cohere
    ```

    ```python
    import getpass
    import os

    if not os.environ.get("COHERE_API_KEY"):
        os.environ["COHERE_API_KEY"] = getpass.getpass("Enter API key for Cohere: ")

    from langchain_cohere import CohereEmbeddings

    embeddings = CohereEmbeddings(model="embed-english-v3.0")
    ```

=== "MistralAI"

    ```shell
    pip install -qU langchain-mistralai
    ```

    ```python
    import getpass
    import os

    if not os.environ.get("MISTRALAI_API_KEY"):
        os.environ["MISTRALAI_API_KEY"] = getpass.getpass("Enter API key for MistralAI: ")

    from langchain_mistralai import MistralAIEmbeddings

    embeddings = MistralAIEmbeddings(model="mistral-embed")
    ```

=== "Nomic"

    ```shell
    pip install -qU langchain-nomic
    ```

    ```python
    import getpass
    import os

    if not os.environ.get("NOMIC_API_KEY"):
        os.environ["NOMIC_API_KEY"] = getpass.getpass("Enter API key for Nomic: ")

    from langchain_nomic import NomicEmbeddings

    embeddings = NomicEmbeddings(model="nomic-embed-text-v1.5")
    ```

=== "NVIDIA"

    ```shell
    pip install -qU langchain-nvidia-ai-endpoints
    ```

    ```python
    import getpass
    import os

    if not os.environ.get("NVIDIA_API_KEY"):
        os.environ["NVIDIA_API_KEY"] = getpass.getpass("Enter API key for NVIDIA: ")

    from langchain_nvidia_ai_endpoints import NVIDIAEmbeddings

    embeddings = NVIDIAEmbeddings(model="NV-Embed-QA")
    ```

=== "Voyage AI"

    ```shell
    pip install -qU langchain-voyageai
    ```

    ```python
    import getpass
    import os

    if not os.environ.get("VOYAGE_API_KEY"):
        os.environ["VOYAGE_API_KEY"] = getpass.getpass("Enter API key for Voyage AI: ")

    from langchain_voyageai import VoyageAIEmbeddings

    embeddings = VoyageAIEmbeddings(model="voyage-3")
    ```

=== "IBM watsonx"

    ```shell
    pip install -qU langchain-ibm
    ```

    ```python
    import getpass
    import os

    if not os.environ.get("WATSONX_APIKEY"):
        os.environ["WATSONX_APIKEY"] = getpass.getpass("Enter API key for IBM watsonx: ")

    from langchain_ibm import WatsonxEmbeddings

    embeddings = WatsonxEmbeddings(
        model_id="ibm/slate-125m-english-rtrvr",
        url="https://us-south.ml.cloud.ibm.com",
        project_id="<WATSONX PROJECT_ID>",
    )
    ```

=== "Fake"

    ```shell
    pip install -qU langchain-core
    ```

    ```python
    from langchain_core.embeddings import DeterministicFakeEmbedding

    embeddings = DeterministicFakeEmbedding(size=4096)
    ```

=== "Isaacus"

    ```shell
    pip install -qU langchain-isaacus
    ```

    ```python
    import getpass
    import os

    if not os.environ.get("ISAACUS_API_KEY"):
        os.environ["ISAACUS_API_KEY"] = getpass.getpass("Enter API key for Isaacus: ")

    from langchain_isaacus import IsaacusEmbeddings

    embeddings = IsaacusEmbeddings(model="kanon-2-embedder")
    ```

```python
vector_1 = embeddings.embed_query(documents[0].page_content)
vector_2 = embeddings.embed_query(documents[1].page_content)

assert len(vector_1) == len(vector_2)
print(f"Generated vectors of length {len(vector_1)}\n")
print(vector_1[:10])
```

```text
Generated vectors of length 1536

[-0.008586574345827103, -0.03341241180896759, -0.008936782367527485, -0.0036674530711025, 0.010564599186182022, 0.009598285891115665, -0.028587326407432556, -0.015824200585484505, 0.0030416189692914486, -0.012899317778646946]
```

다음으로 효율적인 유사도 검색을 지원하는 벡터 저장소에 임베딩을 저장합니다.

## 벡터 저장소 선택하기

LangChain [`VectorStore`](https://reference.langchain.com/python/langchain-core/vectorstores/base/VectorStore) 객체는 텍스트와 [`Document`](https://reference.langchain.com/python/langchain-core/documents/base/Document) 객체를 저장소에 추가하고 유사도 지표로 쿼리합니다. 텍스트를 숫자 벡터로 변환하는 [임베딩](https://docs.langchain.com/oss/python/integrations/embeddings) 모델로 초기화하는 경우가 많습니다.

LangChain에는 많은 벡터 저장소 기술과의 [통합](https://docs.langchain.com/oss/python/integrations/vectorstores)이 포함되어 있습니다. 일부는 호스팅되어 자격 증명이 필요하고, 일부는 별도의 인프라(로컬 또는 서드파티)에서 실행되며, 가벼운 워크로드를 위해 메모리에서 실행되는 것도 있습니다. 벡터 저장소를 선택하세요.

=== "인메모리"

    ```shell
    pip install -U "langchain-core"
    ```

    ```python
    from langchain_core.vectorstores import InMemoryVectorStore

    vector_store = InMemoryVectorStore(embeddings)
    ```

=== "Amazon OpenSearch"

    ```shell
    pip install -qU  boto3
    ```

    ```python
    from opensearchpy import RequestsHttpConnection

    service = "es"  # must set the service as 'es'
    region = "us-east-2"
    credentials = boto3.Session(
        aws_access_key_id="xxxxxx", aws_secret_access_key="xxxxx"
    ).get_credentials()
    awsauth = AWS4Auth("xxxxx", "xxxxxx", region, service, session_token=credentials.token)

    vector_store = OpenSearchVectorSearch.from_documents(
        docs,
        embeddings,
        opensearch_url="host url",
        http_auth=awsauth,
        timeout=300,
        use_ssl=True,
        verify_certs=True,
        connection_class=RequestsHttpConnection,
        index_name="test-index",
    )
    ```

=== "AstraDB"

    ```shell
    pip install -U "langchain-astradb"
    ```

    ```python
    from langchain_astradb import AstraDBVectorStore

    vector_store = AstraDBVectorStore(
        embedding=embeddings,
        api_endpoint=ASTRA_DB_API_ENDPOINT,
        collection_name="astra_vector_langchain",
        token=ASTRA_DB_APPLICATION_TOKEN,
        namespace=ASTRA_DB_NAMESPACE,
    )
    ```

=== "Chroma"

    ```shell
    pip install -qU langchain-chroma
    ```

    ```python
    from langchain_chroma import Chroma

    vector_store = Chroma(
        collection_name="example_collection",
        embedding_function=embeddings,
        persist_directory="./chroma_langchain_db",  # Where to save data locally, remove if not necessary
    )
    ```

=== "Milvus"

    ```shell
    pip install -qU langchain-milvus
    ```

    ```python
    from langchain_milvus import Milvus

    URI = "./milvus_example.db"

    vector_store = Milvus(
        embedding_function=embeddings,
        connection_args={"uri": URI},
        index_params={"index_type": "FLAT", "metric_type": "L2"},
    )
    ```

=== "MongoDB"

    ```shell
    pip install -qU langchain-mongodb
    ```

    ```python
    from langchain_mongodb import MongoDBAtlasVectorSearch

    vector_store = MongoDBAtlasVectorSearch(
        embedding=embeddings,
        collection=MONGODB_COLLECTION,
        index_name=ATLAS_VECTOR_SEARCH_INDEX_NAME,
        relevance_score_fn="cosine",
    )
    ```

=== "PGVector"

    ```shell
    pip install -qU langchain-postgres
    ```

    ```python
    from langchain_postgres import PGVector

    vector_store = PGVector(
        embeddings=embeddings,
        collection_name="my_docs",
        connection="postgresql+psycopg://...",
    )
    ```

=== "PGVectorStore"

    ```shell
    pip install -qU langchain-postgres
    ```

    ```python
    from langchain_postgres import PGEngine, PGVectorStore

    pg_engine = PGEngine.from_connection_string(
        url="postgresql+psycopg://..."
    )

    vector_store = PGVectorStore.create_sync(
        engine=pg_engine,
        table_name='test_table',
        embedding_service=embeddings
    )
    ```

=== "Pinecone"

    ```shell
    pip install -qU langchain-pinecone
    ```

    ```python
    from langchain_pinecone import PineconeVectorStore
    from pinecone import Pinecone

    pc = Pinecone(api_key=...)
    index = pc.Index(index_name)

    vector_store = PineconeVectorStore(embedding=embeddings, index=index)
    ```

=== "Qdrant"

    ```shell
    pip install -qU langchain-qdrant
    ```

    ```python
    from qdrant_client.models import Distance, VectorParams
    from langchain_qdrant import QdrantVectorStore
    from qdrant_client import QdrantClient

    client = QdrantClient(":memory:")

    vector_size = len(embeddings.embed_query("sample text"))

    if not client.collection_exists("test"):
        client.create_collection(
            collection_name="test",
            vectors_config=VectorParams(size=vector_size, distance=Distance.COSINE)
        )
    vector_store = QdrantVectorStore(
        client=client,
        collection_name="test",
        embedding=embeddings,
    )
    ```

## PDF 불러오고 분할하기

PDF에서 콘텐츠를 불러온 다음, 인덱싱하기 전에 더 작은 청크로 분할합니다. 이 예제는 [2023년 Nike 10-K 보고서 샘플](https://github.com/langchain-ai/langchain/blob/v0.3/docs/docs/example_data/nke-10k-2023.pdf)을 사용합니다.

예제를 실행하기 전에 샘플 PDF를 다운로드하세요. `file_path`(Python)나 `filePath`(JavaScript)를 다운로드한 파일의 절대 경로로 설정하거나, 작업 디렉터리 기준의 상대 경로를 사용하세요.

전용 PDF 문서 로더(`PyPDFLoader`와 파트너 패키지 포함)는 [PDF 문서 로더](https://docs.langchain.com/oss/python/integrations/document_loaders#pdfs)를 참고하세요.

```python
import pypdf
from langchain_core.documents import Document

# Below is a minimal helper for demonstration purposes.
def load_pdf_pages(file_path: str) -> list[Document]:
    reader = pypdf.PdfReader(file_path)
    return [
        Document(
            page_content=page.extract_text() or "",
            metadata={"source": file_path, "page": i},
        )
        for i, page in enumerate(reader.pages)
    ]

file_path = "../example_data/nke-10k-2023.pdf"
docs = load_pdf_pages(file_path)
print(len(docs))
```

```text
107
```

검색에는 페이지 단위가 너무 큰 경우가 많습니다. 관련 구절이 주변 텍스트에 희석되지 않도록 페이지를 더 분할하세요. [`RecursiveCharacterTextSplitter`](https://reference.langchain.com/python/langchain-text-splitters/character/RecursiveCharacterTextSplitter)는 각 청크가 목표 크기가 될 때까지 일반적인 구분자(예: 줄바꿈)로 재귀적으로 분할합니다. 일반적인 텍스트 사용 사례에 권장되는 텍스트 분할기입니다. 청크 크기, 겹침, 기타 전략을 선택하는 지침은 [검색을 위한 문서 청킹](chunking.md)을 참고하세요.

각 분할이 원본 문서에서의 문자 오프셋을 `start_index` 메타데이터 필드로 유지하도록 `add_start_index=True`를 설정하세요.

```python
from langchain_text_splitters import RecursiveCharacterTextSplitter

text_splitter = RecursiveCharacterTextSplitter(
    chunk_size=1000, chunk_overlap=200, add_start_index=True
)
all_splits = text_splitter.split_documents(docs)

print(len(all_splits))
```

```text
516
```

## 문서 인덱싱하기

청크를 벡터 저장소에 인덱싱합니다.

```python
ids = vector_store.add_documents(documents=all_splits)
```

대부분의 벡터 저장소 통합은 기존 저장소에 연결하는 것도 지원합니다(예: 클라이언트나 인덱스 이름 사용). 자세한 내용은 특정 [통합](https://docs.langchain.com/oss/python/integrations/vectorstores)의 문서를 참고하세요.

## 벡터 저장소 쿼리하기

[`VectorStore`](https://reference.langchain.com/python/langchain-core/vectorstores/base/VectorStore)에 문서를 추가한 뒤에는 다음과 같이 쿼리할 수 있습니다.

- 동기 및 비동기로
- 문자열 쿼리 및 벡터로
- 유사도 점수를 포함하거나 포함하지 않고
- 유사도 및 [최대 한계 관련성](https://reference.langchain.com/python/langchain-core/vectorstores/base/VectorStore/max_marginal_relevance_search)으로(유사도와 다양성의 균형을 맞추기 위해)

이 메서드들은 일반적으로 [`Document`](https://reference.langchain.com/python/langchain-core/documents/base/Document) 객체의 리스트를 반환합니다.

### 문자열로 검색하기

임베딩은 비슷한 의미가 기하학적으로 가까워지도록 텍스트를 밀집 벡터에 매핑합니다. 따라서 자연어 질문을 전달해 관련 구절을 검색할 수 있습니다.

```python
results = vector_store.similarity_search(
    "How many distribution centers does Nike have in the US?"
)

print(results[0])
```

```python
page_content='direct to consumer operations sell products through the following number of retail stores in the United States:
U.S. RETAIL STORES NUMBER
NIKE Brand factory stores 213
NIKE Brand in-line stores (including employee-only stores) 74
Converse stores (including factory stores) 82
TOTAL 369
In the United States, NIKE has eight significant distribution centers. Refer to Item 2. Properties for further information.
2023 FORM 10-K 2' metadata={'page': 4, 'source': '../example_data/nke-10k-2023.pdf', 'start_index': 3125}
```

비동기 쿼리는 다음과 같습니다.

```python
results = await vector_store.asimilarity_search("When was Nike incorporated?")

print(results[0])
```

```python
page_content='Table of Contents
PART I
ITEM 1. BUSINESS
GENERAL
NIKE, Inc. was incorporated in 1967 under the laws of the State of Oregon. As used in this Annual Report on Form 10-K (this "Annual Report"), the terms "we," "us," "our,"
"NIKE" and the "Company" refer to NIKE, Inc. and its predecessors, subsidiaries and affiliates, collectively, unless the context indicates otherwise.
Our principal business activity is the design, development and worldwide marketing and selling of athletic footwear, apparel, equipment, accessories and services. NIKE is
the largest seller of athletic footwear and apparel in the world. We sell our products through NIKE Direct operations, which are comprised of both NIKE-owned retail stores
and sales through our digital platforms (also referred to as "NIKE Brand Digital"), to retail accounts and to a mix of independent distributors, licensees and sales' metadata={'page': 3, 'source': '../example_data/nke-10k-2023.pdf', 'start_index': 0}
```

### 점수 반환하기

문서와 함께 유사도 점수를 반환할 수 있습니다. 점수의 의미는 제공자마다 다릅니다. 이 경우 점수는 유사도와 반대로 변하는 거리 지표입니다.

```python
# Note that providers implement different scores; the score here
# is a distance metric that varies inversely with similarity.

results = vector_store.similarity_search_with_score("What was Nike's revenue in 2023?")
doc, score = results[0]
print(f"Score: {score}\n")
print(doc)
```

```python
Score: 0.23699893057346344

page_content='Table of Contents
FISCAL 2023 NIKE BRAND REVENUE HIGHLIGHTS
The following tables present NIKE Brand revenues disaggregated by reportable operating segment, distribution channel and major product line:
FISCAL 2023 COMPARED TO FISCAL 2022
•NIKE, Inc. Revenues were $51.2 billion in fiscal 2023, which increased 10% and 16% compared to fiscal 2022 on a reported and currency-neutral basis, respectively.
The increase was due to higher revenues in North America, Europe, Middle East & Africa ("EMEA"), APLA and Greater China, which contributed approximately 7, 6,
2 and 1 percentage points to NIKE, Inc. Revenues, respectively.
•NIKE Brand revenues, which represented over 90% of NIKE, Inc. Revenues, increased 10% and 16% on a reported and currency-neutral basis, respectively. This
increase was primarily due to higher revenues in Men's, the Jordan Brand, Women's and Kids' which grew 17%, 35%,11% and 10%, respectively, on a wholesale
equivalent basis.' metadata={'page': 35, 'source': '../example_data/nke-10k-2023.pdf', 'start_index': 0}
```

### 벡터로 검색하기

쿼리를 직접 임베딩한 다음 결과 벡터로 검색합니다.

```python
embedding = embeddings.embed_query("How were Nike's margins impacted in 2023?")

results = vector_store.similarity_search_by_vector(embedding)
print(results[0])
```

```python
page_content='Table of Contents
GROSS MARGIN
FISCAL 2023 COMPARED TO FISCAL 2022
For fiscal 2023, our consolidated gross profit increased 4% to $22,292 million compared to $21,479 million for fiscal 2022. Gross margin decreased 250 basis points to
43.5% for fiscal 2023 compared to 46.0% for fiscal 2022 due to the following:
*Wholesale equivalent
The decrease in gross margin for fiscal 2023 was primarily due to:
•Higher NIKE Brand product costs, on a wholesale equivalent basis, primarily due to higher input costs and elevated inbound freight and logistics costs as well as
product mix;
•Lower margin in our NIKE Direct business, driven by higher promotional activity to liquidate inventory in the current period compared to lower promotional activity in
the prior period resulting from lower available inventory supply;
•Unfavorable changes in net foreign currency exchange rates, including hedges; and
•Lower off-price margin, on a wholesale equivalent basis.
This was partially offset by:' metadata={'page': 36, 'source': '../example_data/nke-10k-2023.pdf', 'start_index': 0}
```

자세히 알아보려면 다음을 참고하세요.

- [API 레퍼런스](https://reference.langchain.com/python/langchain-core/vectorstores/base/VectorStore)
- [통합별 문서](https://docs.langchain.com/oss/python/integrations/vectorstores)

## 검색기 사용하기

LangChain [`VectorStore`](https://reference.langchain.com/python/langchain-core/vectorstores/base/VectorStore) 객체는 [`Runnable`](https://reference.langchain.com/python/langchain-core/runnables/base/Runnable)의 서브클래스가 아닙니다. [검색기](https://reference.langchain.com/python/langchain-core/retrievers/BaseRetriever)는 Runnable이므로 동기 및 비동기 `invoke`와 `batch` 같은 표준 메서드를 지원합니다.

벡터 저장소로 검색기를 만들 수 있으며, 검색기는 벡터가 아닌 소스(예: 외부 API)도 감쌀 수 있습니다.

여기서는 `Retriever`의 서브클래스를 만들지 않고 `similarity_search`를 감싸 간단한 검색기를 만듭니다.

```python
from typing import List

from langchain_core.documents import Document
from langchain_core.runnables import chain

@chain
def retriever(query: str) -> List[Document]:
    return vector_store.similarity_search(query, k=1)

retriever.batch(
    [
        "How many distribution centers does Nike have in the US?",
        "When was Nike incorporated?",
    ],
)
```

```text
[[Document(metadata={'page': 4, 'source': '../example_data/nke-10k-2023.pdf', 'start_index': 3125}, page_content='direct to consumer operations sell products through the following number of retail stores in the United States:\nU.S. RETAIL STORES NUMBER\nNIKE Brand factory stores 213 \nNIKE Brand in-line stores (including employee-only stores) 74 \nConverse stores (including factory stores) 82 \nTOTAL 369 \nIn the United States, NIKE has eight significant distribution centers. Refer to Item 2. Properties for further information.\n2023 FORM 10-K 2')],
 [Document(metadata={'page': 3, 'source': '../example_data/nke-10k-2023.pdf', 'start_index': 0}, page_content='Table of Contents\nPART I\nITEM 1. BUSINESS\nGENERAL\nNIKE, Inc. was incorporated in 1967 under the laws of the State of Oregon. As used in this Annual Report on Form 10-K (this "Annual Report"), the terms "we," "us," "our,"\n"NIKE" and the "Company" refer to NIKE, Inc. and its predecessors, subsidiaries and affiliates, collectively, unless the context indicates otherwise.\nOur principal business activity is the design, development and worldwide marketing and selling of athletic footwear, apparel, equipment, accessories and services. NIKE is\nthe largest seller of athletic footwear and apparel in the world. We sell our products through NIKE Direct operations, which are comprised of both NIKE-owned retail stores\nand sales through our digital platforms (also referred to as "NIKE Brand Digital"), to retail accounts and to a mix of independent distributors, licensees and sales')]]
```

벡터 저장소는 [`VectorStoreRetriever`](https://reference.langchain.com/python/langchain-core/vectorstores/base/VectorStoreRetriever)를 반환하는 `as_retriever` 메서드를 구현합니다. 이 검색기는 내부 저장소 메서드를 선택하고 매개변수를 지정하는 `search_type`과 `search_kwargs`를 노출합니다. 위 예제는 다음과 같이 똑같이 만들 수 있습니다.

```python
retriever = vector_store.as_retriever(
    search_type="similarity",
    search_kwargs={"k": 1},
)

retriever.batch(
    [
        "How many distribution centers does Nike have in the US?",
        "When was Nike incorporated?",
    ],
)
```

```text
[[Document(metadata={'page': 4, 'source': '../example_data/nke-10k-2023.pdf', 'start_index': 3125}, page_content='direct to consumer operations sell products through the following number of retail stores in the United States:\nU.S. RETAIL STORES NUMBER\nNIKE Brand factory stores 213 \nNIKE Brand in-line stores (including employee-only stores) 74 \nConverse stores (including factory stores) 82 \nTOTAL 369 \nIn the United States, NIKE has eight significant distribution centers. Refer to Item 2. Properties for further information.\n2023 FORM 10-K 2')],
 [Document(metadata={'page': 3, 'source': '../example_data/nke-10k-2023.pdf', 'start_index': 0}, page_content='Table of Contents\nPART I\nITEM 1. BUSINESS\nGENERAL\nNIKE, Inc. was incorporated in 1967 under the laws of the State of Oregon. As used in this Annual Report on Form 10-K (this "Annual Report"), the terms "we," "us," "our,"\n"NIKE" and the "Company" refer to NIKE, Inc. and its predecessors, subsidiaries and affiliates, collectively, unless the context indicates otherwise.\nOur principal business activity is the design, development and worldwide marketing and selling of athletic footwear, apparel, equipment, accessories and services. NIKE is\nthe largest seller of athletic footwear and apparel in the world. We sell our products through NIKE Direct operations, which are comprised of both NIKE-owned retail stores\nand sales through our digital platforms (also referred to as "NIKE Brand Digital"), to retail accounts and to a mix of independent distributors, licensees and sales')]]
```

`VectorStoreRetriever`는 `"similarity"`(기본값), `"mmr"`(최대 한계 관련성), `"similarity_score_threshold"` 검색 타입을 지원합니다. 유사도 점수로 문서를 필터링하려면 마지막 옵션을 사용하세요.

질문과 검색된 컨텍스트를 LLM 프롬프트에 결합하는 [검색 증강 생성(RAG)](https://docs.langchain.com/oss/python/deepagents/retrieval) 같은 더 복잡한 앱에서 검색기를 사용할 수 있습니다. 이러한 애플리케이션을 만드는 방법을 자세히 알아보려면 [RAG 튜토리얼](https://docs.langchain.com/oss/python/deepagents/rag)을 참고하세요.

## 다음 단계

이제 PDF 문서에 대한 시맨틱 검색 엔진을 만드는 방법을 살펴보았습니다.

자세한 내용은 다음을 참고하세요.

- [사용할 수 있는 임베딩 통합](https://docs.langchain.com/oss/python/integrations/embeddings)
- [사용할 수 있는 벡터 저장소 통합](https://docs.langchain.com/oss/python/integrations/vectorstores)

RAG에 대한 자세한 내용은 다음을 참고하세요.

- [검색 개요](https://docs.langchain.com/oss/python/deepagents/retrieval)
- [Deep Agents를 사용한 RAG](https://docs.langchain.com/oss/python/deepagents/rag)
- [검색을 위한 문서 청킹](chunking.md)
- [검색 품질 개선하기](retrieval-optimization.md)
- [RAG 애플리케이션 평가하기](https://docs.langchain.com/langsmith/evaluate-rag-tutorial)
