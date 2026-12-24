<!-- 원문: https://redis.io/docs/latest/develop/ai/redisvl/user_guide/how_to_guides/vectorizers/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# 벡터라이저로 임베딩 만들기

이 안내서에서는 RedisVL의 기본 제공 텍스트 벡터라이저를 사용하여 임베딩을 만드는 방법을 보여 줍니다. RedisVL은 OpenAI, HuggingFace, Ollama, Google(Vertex AI와 Gemini Developer API), Cohere, Mistral AI, Amazon Bedrock, VoyageAI, 사용자 정의 벡터라이저 등 여러 임베딩 프로바이더를 지원합니다.

## 필수 조건

시작하기 전에 다음을 갖추었는지 확인하세요.

- RedisVL 설치: `pip install redisvl`
- 실행 중인 Redis 인스턴스([Redis 8+](https://redis.io/downloads/) 또는 [Redis Cloud](https://redis.io/cloud))
- 사용할 임베딩 프로바이더의 API 키 또는 로컬 모델 서버

## 배울 내용

이 안내서를 마치면 다음을 할 수 있습니다.

- 여러 프로바이더(OpenAI, HuggingFace, Ollama, Cohere 등)를 사용하여 임베딩 만들기
- 동기 및 비동기 임베딩 메서드 사용하기
- 여러 텍스트를 효율적으로 배치 임베딩하기
- 자체 임베딩 함수를 위한 사용자 정의 벡터라이저 만들기
- 시맨틱 검색을 위해 벡터라이저를 RedisVL 인덱스와 통합하기

```python
# import necessary modules
import os
```

## 텍스트 임베딩 만들기

이 예제에서는 RedisVL의 여러 텍스트 벡터라이저로 3개의 간단한 문장에서 임베딩을 만드는 방법을 보여 줍니다.

- "That is a happy dog"
- "That is a happy person"
- "Today is a nice day"

### OpenAI

``OpenAITextVectorizer``를 사용하면 OpenAI의 임베딩 모델과 함께 RedisVL을 간단하게 사용할 수 있습니다. 이를 위해 ``openai``를 설치해야 합니다.

```bash
pip install openai
```

```python
import getpass

# setup the API Key
api_key = os.environ.get("OPENAI_API_KEY") or getpass.getpass("Enter your OpenAI API key: ")
```

```python
from redisvl.utils.vectorize import OpenAITextVectorizer

# create a vectorizer
oai = OpenAITextVectorizer(
    model="text-embedding-ada-002",
    api_config={"api_key": api_key},
)

test = oai.embed("This is a test sentence.")
print("Vector dimensions: ", len(test))
test[:10]
```

```
Vector dimensions:  1536

[-0.0011391325388103724,
 -0.003206387162208557,
 0.002380132209509611,
 -0.004501554183661938,
 -0.010328996926546097,
 0.012922565452754498,
 -0.005491119809448719,
 -0.0029864837415516376,
 -0.007327961269766092,
 -0.03365817293524742]
```

```python
# Create many embeddings at once
sentences = [
    "That is a happy dog",
    "That is a happy person",
    "Today is a sunny day"
]

embeddings = oai.embed_many(sentences)
embeddings[0][:10]
```

```
[-0.017466850578784943,
 1.8471690054866485e-05,
 0.00129731057677418,
 -0.02555876597762108,
 -0.019842341542243958,
 0.01603139191865921,
 -0.0037347301840782166,
 0.0009670283179730177,
 0.006618348415941,
 -0.02497442066669464]
```

```python
# openai also supports asynchronous requests, which we can use to speed up the vectorization process.
embeddings = await oai.aembed_many(sentences)
print("Number of Embeddings:", len(embeddings))

```

```
Number of Embeddings: 3
```

### Azure OpenAI

``AzureOpenAITextVectorizer``는 Azure 안에서 OpenAI 모델을 호출하는 OpenAI 벡터라이저의 변형입니다. 이미 ``openai``를 설치했다면 Azure OpenAI를 사용할 준비가 된 것입니다.

OpenAI와 Azure OpenAI의 유일한 실질적인 차이는 API를 호출하는 데 필요한 변수입니다.

```python
# NBVAL_SKIP
# additionally to the API Key, setup the API endpoint and version
api_key = os.environ.get("AZURE_OPENAI_API_KEY") or getpass.getpass("Enter your AzureOpenAI API key: ")
api_version = os.environ.get("OPENAI_API_VERSION") or getpass.getpass("Enter your AzureOpenAI API version: ")
azure_endpoint = os.environ.get("AZURE_OPENAI_ENDPOINT") or getpass.getpass("Enter your AzureOpenAI API endpoint: ")
deployment_name = os.environ.get("AZURE_OPENAI_DEPLOYMENT_NAME", "text-embedding-ada-002")

# Skip Azure examples when required values are missing (e.g. Run All without Azure configured).
_azure_configured = bool(azure_endpoint and api_key and api_version)

```

```python
# NBVAL_SKIP
# Depends on the Azure OpenAI cell above, which is not executed in CI.
from redisvl.utils.vectorize import AzureOpenAITextVectorizer

if not _azure_configured:
    print("Skipping Azure OpenAI example: set AZURE_OPENAI_ENDPOINT, AZURE_OPENAI_API_KEY and OPENAI_API_VERSION")
    az_oai = None
else:
    az_oai = AzureOpenAITextVectorizer(
        model=deployment_name,  # Must be your CUSTOM deployment name
        api_config={
            "api_key": api_key,
            "api_version": api_version,
            "azure_endpoint": azure_endpoint,
        },
    )

    test = az_oai.embed("This is a test sentence.")
    print("Vector dimensions: ", len(test))
    test[:10]

```

```python
# NBVAL_SKIP
# Depends on the Azure OpenAI cell above, which is not executed in CI.
# Just like OpenAI, AzureOpenAI supports batching embeddings and asynchronous requests.
sentences = [
    "That is a happy dog",
    "That is a happy person",
    "Today is a sunny day",
]

if _azure_configured and az_oai is not None:
    embeddings = await az_oai.aembed_many(sentences)
    embeddings[0][:10]
else:
    print("Skipping: run the Azure cells above with valid configuration.")

```

### Huggingface

[Huggingface](https://huggingface.co/models)는 바로 사용할 수 있는 사전 학습 모델이 많은 널리 사용되는 NLP 플랫폼입니다. RedisVL은 Huggingface "Sentence Transformers"를 사용하여 텍스트에서 임베딩을 만드는 것을 지원합니다. Huggingface를 사용하려면 ``sentence-transformers`` 라이브러리를 설치해야 합니다.

```bash
pip install sentence-transformers
```

```python
os.environ["TOKENIZERS_PARALLELISM"] = "false"
from redisvl.utils.vectorize import HFTextVectorizer

# create a vectorizer
# choose your model from the huggingface website
hf = HFTextVectorizer(model="sentence-transformers/all-mpnet-base-v2")

# embed a sentence
test = hf.embed("This is a test sentence.")
test[:10]
```

```python
# You can also create many embeddings at once
embeddings = hf.embed_many(sentences, as_buffer=True)

```

### Ollama

[Ollama](https://ollama.com/)를 사용하면 임베딩 모델을 로컬에서 실행할 수 있습니다. RedisVL은 `OllamaTextVectorizer`를 통해 Ollama를 지원합니다.

이 예제를 실행하기 전에 Python 클라이언트를 설치하고 임베딩 모델을 가져옵니다.

```bash
pip install 'redisvl[ollama]'
ollama pull nomic-embed-text
```

`ollama serve`로 Ollama 데몬이 실행 중인지 확인하세요. 기본적으로 Ollama 클라이언트는 `OLLAMA_HOST`가 설정되어 있으면 이를 사용하고, 그렇지 않으면 `http://localhost:11434`에 연결합니다. 사용자 정의 Ollama 서버에 명시적으로 연결하려면 벡터라이저를 만들 때 `host="http://your-host:11434"`를 전달하세요.

```python
# NBVAL_SKIP
# No Ollama server in CI, so this only burns time on connection retries.
from redisvl.utils.vectorize import OllamaTextVectorizer

ollama_model = os.environ.get("OLLAMA_MODEL", "nomic-embed-text")

try:
    ollama = OllamaTextVectorizer(model=ollama_model)

    test = ollama.embed("This is a test sentence.")
    print("Vector dimensions:", len(test))
    print(test[:10])
except (ImportError, ConnectionError, ValueError) as exc:
    print("Skipping Ollama example:", exc)
    ollama = None

```

```python
# NBVAL_SKIP
# Depends on the Ollama cell above, which is not executed in CI.
if ollama is not None:
    embeddings = ollama.embed_many(sentences, batch_size=2)
    print("Number of embeddings:", len(embeddings))
    print("Vector dimensions:", len(embeddings[0]))
else:
    print("Skipping: run the Ollama cell above with a running Ollama server and pulled model.")

```

```python
# NBVAL_SKIP
# Depends on the Ollama cell above, which is not executed in CI.
if ollama is not None:
    embeddings = await ollama.aembed_many(sentences, batch_size=2)
    print("Number of async embeddings:", len(embeddings))
else:
    print("Skipping: run the Ollama cell above with a running Ollama server and pulled model.")

```

**⚠️ 사용 중단됨.** `VertexAIVectorizer`는 Google의 Vertex AI model-garden SDK를 사용하며, Google은 제거 일정과 함께 이 SDK를 사용 중단했습니다. 대신 지원되는 `google-genai` SDK를 기반으로 다음 절에 나오는 **Google Gen AI** 벡터라이저(`GoogleGenAIVectorizer`)를 텍스트 임베딩에 사용하고, `gemini-embedding-2`와 함께 이미지 및 동영상 임베딩에도 사용하세요.

### VertexAI

[VertexAI](https://cloud.google.com/vertex-ai/docs/generative-ai/embeddings/get-text-embeddings)는 여러 사전 학습 LLM을 포함한 GCP의 완전한 기능을 갖춘 AI 플랫폼입니다. RedisVL은 VertexAI를 사용하여 이러한 모델에서 임베딩을 만드는 것을 지원합니다. VertexAI를 사용하려면 먼저 ``google-cloud-aiplatform`` 라이브러리를 설치해야 합니다.

```bash
pip install google-cloud-aiplatform>=1.26
```

1. 그런 다음 [Google Cloud 프로젝트](https://cloud.google.com/gcp?hl=en)에 대한 접근 권한을 얻고 [자격 증명에 대한 접근](https://cloud.google.com/docs/authentication/application-default-credentials)을 제공해야 합니다. GCP의 서비스 계정에서 다운로드한 JSON 키 파일의 경로를 가리키도록 `GOOGLE_APPLICATION_CREDENTIALS` 환경 변수를 설정하면 됩니다.
2. 마지막으로 [프로젝트 ID](https://support.google.com/googleapi/answer/7014113?hl=en)와 [VertexAI의 지리적 리전](https://cloud.google.com/vertex-ai/docs/general/locations)을 확인해야 합니다.

**다음 환경 변수가 설정되어 있는지 확인하세요.**

```
GOOGLE_APPLICATION_CREDENTIALS=<path to your gcp JSON creds>
GCP_PROJECT_ID=<your gcp project id>
GCP_LOCATION=<your gcp geo region for vertex ai>
```

```python
# NBVAL_SKIP
# Deprecated vectorizer; not executed in CI so notebook validation makes no API calls.
from redisvl.utils.vectorize import VertexAIVectorizer

# create a vectorizer
vtx = VertexAIVectorizer(api_config={
    "project_id": os.environ.get("GCP_PROJECT_ID") or getpass.getpass("Enter your GCP Project ID: "),
    "location": os.environ.get("GCP_LOCATION") or getpass.getpass("Enter your GCP Location: "),
    "google_application_credentials": os.environ.get("GOOGLE_APPLICATION_CREDENTIALS") or getpass.getpass("Enter your Google App Credentials path: ")
})

# embed a sentence
test = vtx.embed("This is a test sentence.")
test[:10]
```

### Google Gen AI

`GoogleGenAIVectorizer`는 사용 중단된 Vertex AI model-garden SDK를 대체하는 지원 대상인 Google의 [`google-genai`](https://pypi.org/project/google-genai/) SDK를 사용합니다. 단일 클라이언트에서 **두** Google 임베딩 백엔드에 모두 접근합니다.

- **Vertex AI / Gemini Enterprise**: GCP 프로젝트 인증(`project_id` + `location`, ADC를 통한 자격 증명)입니다.
- **Gemini Developer API**: 단일 `api_key`입니다.

`pip install redisvl[google-genai]`로 설치합니다.

**`VertexAIVectorizer`에서 마이그레이션하기:**

| | `VertexAIVectorizer`(사용 중단됨) | `GoogleGenAIVectorizer` |
|---|---|---|
| SDK | `google-cloud-aiplatform`(사용 중단됨) | `google-genai`(지원됨) |
| 기본 모델 | `textembedding-gecko`(768차원) | `gemini-embedding-001`(3072차원) |
| 백엔드 | Vertex AI만 | Vertex AI **및** Gemini Developer API |
| 비동기 | 아니요 | 예(`aembed`, `aembed_many`) |
| 이미지와 동영상 | `multimodalembedding@001` | 두 백엔드 모두에서 `gemini-embedding-2` |

기본 모델과 차원이 다르므로 임베딩은 서로 **호환되지 않습니다**. 전환할 때 다시 인덱싱하세요. 줄어든 `output_dimensionality`를 요청하면 벡터라이저가 결과를 L2 정규화하므로 Redis COSINE / 내적 검색에 계속 유효합니다.

**이미지와 동영상:** `model="gemini-embedding-2"`를 사용하면 `embed`와 `embed_many`는 `PIL.Image.Image`, 이미지 또는 동영상 파일에 대한 `pathlib.Path`, `google.genai.types.Part`도 받으며, 다른 멀티모달 벡터라이저와 마찬가지로 `embed_image(path)` / `embed_video(path)` 도우미를 사용할 수 있습니다. 각 입력은 자체 벡터를 갖습니다. `gemini-embedding-001` 같은 텍스트 전용 모델은 이러한 입력에 대해 API를 호출하기 전에 `TypeError`를 발생시킵니다. Vertex AI에서 `gemini-embedding-2`는 `global`, `us`, `eu` 위치에서 제공되며, `us`와 `eu`에는 `google-genai` 1.72.0 이상이 필요합니다.

**다음 중 하나를 설정하세요.**

```
# Gemini Developer API
GEMINI_API_KEY=<your gemini api key>

# or Vertex AI
GOOGLE_CLOUD_PROJECT=<your gcp project id>
GOOGLE_CLOUD_LOCATION=<your gcp region>
GOOGLE_APPLICATION_CREDENTIALS=<path to your gcp JSON creds>
```

```python
# NBVAL_SKIP
# Docs example; not executed in CI so notebook validation makes no API calls.
from redisvl.utils.vectorize import GoogleGenAIVectorizer

# Auto-detects the backend: GEMINI_API_KEY -> Gemini, else GCP project/location -> Vertex AI.
# Guarded so this notebook still runs when Google credentials aren't configured.
try:
    genai_vectorizer = GoogleGenAIVectorizer(model="gemini-embedding-001")
    print(f"backend={genai_vectorizer.backend}, dims={genai_vectorizer.dims}")
    genai_test = genai_vectorizer.embed("This is a test sentence.")
    print(genai_test[:10])
except (ImportError, ValueError) as e:
    print(f"Skipping GoogleGenAIVectorizer demo: {e}")
    genai_vectorizer = None

```

### Cohere

[Cohere](https://dashboard.cohere.ai/)를 사용하면 제품에 언어 AI를 구현할 수 있습니다. `CohereTextVectorizer`를 사용하면 Cohere의 임베딩 모델과 함께 RedisVL을 간단하게 사용할 수 있습니다. 이를 위해 `cohere`를 설치해야 합니다.

```bash
pip install cohere
```

```python
import getpass
# setup the API Key
api_key = os.environ.get("COHERE_API_KEY") or getpass.getpass("Enter your Cohere API key: ")
```

각 `embed` 호출의 `input_type` 매개변수에 특별히 주의해야 합니다. 예를 들어 쿼리를 임베딩할 때는
`input_type='search_query'`로 설정하고, 문서를 임베딩할 때는 `input_type='search_document'`로 설정해야 합니다. 자세한
내용은 [여기](https://docs.cohere.com/reference/embed)를 참고하세요

```python
from redisvl.utils.vectorize import CohereTextVectorizer

# create a vectorizer
co = CohereTextVectorizer(
    model="embed-english-v3.0",
    api_config={"api_key": api_key},
)

# embed a search query
test = co.embed("This is a test sentence.", input_type='search_query')
print("Vector dimensions: ", len(test))
print(test[:10])

# embed a document
test = co.embed("This is a test sentence.", input_type='search_document')
print("Vector dimensions: ", len(test))
print(test[:10])
```

RedisVL과 Cohere를 함께 사용하는 방법에 대한 자세한 내용은 [이 전용 사용자 안내서](https://docs.cohere.com/docs/redis-and-cohere)를 참고하세요.

### VoyageAI

[VoyageAI](https://dash.voyageai.com/)를 사용하면 제품에 언어 AI를 구현할 수 있습니다. `VoyageAIVectorizer`를 사용하면 VoyageAI의 임베딩 모델과 함께 RedisVL을 간단하게 사용할 수 있습니다. 이를 위해 `voyageai`를 설치해야 합니다.

```bash
pip install voyageai
```

```python
import getpass
# setup the API Key
api_key = os.environ.get("VOYAGE_API_KEY") or getpass.getpass("Enter your VoyageAI API key: ")
```

각 `embed` 호출의 `input_type` 매개변수에 특별히 주의해야 합니다. 예를 들어 쿼리를 임베딩할 때는
`input_type='query'`로 설정하고, 문서를 임베딩할 때는 `input_type='document'`로 설정해야 합니다. 자세한
내용은 [여기](https://docs.voyageai.com/docs/embeddings)를 참고하세요

```python
from redisvl.utils.vectorize import VoyageAIVectorizer

# create a vectorizer
vo = VoyageAIVectorizer(
    model="voyage-law-2",  # Please check the available models at https://docs.voyageai.com/docs/embeddings
    api_config={"api_key": api_key},
)

# embed a search query
test = vo.embed("This is a test sentence.", input_type='query')
print("Vector dimensions: ", len(test))
print(test[:10])

# embed a document
test = vo.embed("This is a test sentence.", input_type='document')
print("Vector dimensions: ", len(test))
print(test[:10])
```

#### 문맥화된 임베딩

VoyageAI의 `voyage-context-*` 모델은 *문맥화된* 청크 임베딩을 지원합니다. `VoyageAIVectorizer`는 `voyage-context-*` 모델을 문맥화된 임베딩 API로 자동으로 라우팅합니다. 청크 문자열 목록을 `embed_many`에 전달하면 청크마다 임베딩을 하나씩 돌려받습니다. 각 입력 문자열은 자동으로 청크로 나뉘는 자체 문서로 전송되므로 입력은 **독립적으로** 임베딩됩니다(청크의 임베딩은 목록의 다른 문자열에 의존하지 않습니다). 이는 입력당 임베딩 하나라는 계약을 유지하고 임베딩 캐시를 결정론적으로 유지합니다.

```python
# NBVAL_SKIP
# Contextualized embeddings (voyage-context-* models). Each input string is sent
# as its own auto-chunked document and embedded independently, so the vectorizer
# returns exactly one embedding per input string. Requires voyageai>=0.5.0.
context_vo = VoyageAIVectorizer(
    model="voyage-context-4",  # See https://docs.voyageai.com/docs/contextualized-chunk-embeddings
    api_config={"api_key": api_key},
)

chunks = [
    "That is a happy dog",
    "That is a happy person",
    "Today is a sunny day",
]
context_embeddings = context_vo.embed_many(chunks, input_type="document")
print("Number of embeddings:", len(context_embeddings))
print("Vector dimensions:", len(context_embeddings[0]))
```

### Mistral AI

[Mistral](https://console.mistral.ai/)은 제품에 구현할 수 있는 LLM 및 임베딩 API를 제공합니다. `MistralAITextVectorizer`를 사용하면 Mistral의 임베딩 모델과 함께 RedisVL을 간단하게 사용할 수 있습니다.
`mistralai`를 설치해야 합니다.

```bash
pip install mistralai
```

```python
from redisvl.utils.vectorize import MistralAITextVectorizer

mistral = MistralAITextVectorizer()

# embed a sentence using their asynchronous method
test = await mistral.aembed("This is a test sentence.")
print("Vector dimensions: ", len(test))
print(test[:10])
```

### Amazon Bedrock

Amazon Bedrock은 텍스트 임베딩을 위한 완전 관리형 파운데이션 모델을 제공합니다. 필요한 의존성을 설치합니다.

```bash
pip install 'redisvl[bedrock]'  # Installs boto3
```

#### AWS 자격 증명 구성하기:

```python
import os
import getpass

if "AWS_ACCESS_KEY_ID" not in os.environ:
    os.environ["AWS_ACCESS_KEY_ID"] = getpass.getpass("Enter AWS Access Key ID: ")
if "AWS_SECRET_ACCESS_KEY" not in os.environ:
    os.environ["AWS_SECRET_ACCESS_KEY"] = getpass.getpass("Enter AWS Secret Key: ")

os.environ["AWS_REGION"] = "us-east-1"  # Change as needed
```

#### 임베딩 만들기:

```python
from redisvl.utils.vectorize import BedrockVectorizer

bedrock = BedrockVectorizer(
    model="amazon.titan-embed-text-v2:0"
)

# Single embedding
text = "This is a test sentence."
embedding = bedrock.embed(text)
print(f"Vector dimensions: {len(embedding)}")

# Multiple embeddings
sentences = [
    "That is a happy dog",
    "That is a happy person",
    "Today is a sunny day"
]
embeddings = bedrock.embed_many(sentences)
```

### 사용자 정의 벡터라이저

RedisVL은 다른 벡터라이저의 사용을 지원하며, 문자열 데이터에서 하나 이상의 벡터를 생성하는 모든 함수와 호환되게 하는 클래스를 제공합니다

```python
from redisvl.utils.vectorize import CustomVectorizer

def generate_embeddings(text_input, **kwargs):
    return [0.101] * 768

custom_vectorizer = CustomVectorizer(generate_embeddings)

custom_vectorizer.embed("This is a test sentence.")[:10]
```

이를 통해 사용자 정의 벡터라이저를 다른 RedisVL 구성 요소와 함께 사용할 수 있습니다

```python
from redisvl.extensions.cache.llm import SemanticCache

cache = SemanticCache(name="custom_cache", vectorizer=custom_vectorizer)

cache.store("this is a test prompt", "this is a test response")
cache.check("this is also a test prompt")
```

## 프로바이더 임베딩으로 검색하기

이제 임베딩을 만들었으므로 이를 사용하여 비슷한 문장을 검색할 수 있습니다. 위와 같은 3개의 문장을 사용하여 비슷한 문장을 검색합니다.

먼저 인덱스의 스키마를 만들어야 합니다.

HuggingFace 벡터라이저에 대한 예제의 스키마를 yaml로 나타내면 다음과 같습니다.

```yaml
version: '0.1.0'

index:
    name: vectorizers
    prefix: doc
    storage_type: hash

fields:
    - name: sentence
      type: text
    - name: embedding
      type: vector
      attrs:
        dims: 768
        algorithm: flat
        distance_metric: cosine
```

```python
from redisvl.index import SearchIndex

# construct a search index from the schema
index = SearchIndex.from_yaml("./schema.yaml", redis_url="redis://localhost:6379")

# create the index (no data yet)
index.create(overwrite=True)
```

```python
# use the CLI to see the created index
!rvl index listall
```

RedisVL에 데이터를 로드하는 것은 쉽습니다. 딕셔너리의 목록을 기대하며, 벡터는 바이트로 저장됩니다.

```python
from redisvl.redis.utils import array_to_buffer

embeddings = hf.embed_many(sentences)

data = [{"text": t,
         "embedding": array_to_buffer(v, dtype="float32")}
        for t, v in zip(sentences, embeddings)]

index.load(data)
```

```python
from redisvl.query import VectorQuery

# use the HuggingFace vectorizer again to create a query embedding
query_embedding = hf.embed("That is a happy cat")

query = VectorQuery(
    vector=query_embedding,
    vector_field_name="embedding",
    return_fields=["text"],
    num_results=3
)

results = index.query(query)
for doc in results:
    print(doc["text"], doc["vector_distance"])
```

## float 데이터 타입 선택하기

텍스트를 바이트 배열로 임베딩할 때 RedisVL은 `float16`, `float32`, `float64`, `bfloat16`의 4가지 부동 소수점 데이터 타입과 `int8`, `uint8`의 2가지 정수 타입을 지원합니다.
벡터라이저에 설정한 dtype은 검색 인덱스에 정의된 것과 일치해야 합니다. 명시적으로 설정하지 않으면 기본값은 `float32`입니다.

```python
vectorizer = HFTextVectorizer(dtype="float16")

# subsequent calls to embed('', as_buffer=True) and embed_many('', as_buffer=True) will now encode as float16
float16_bytes = vectorizer.embed('test sentence', as_buffer=True)

# to generate embeddings with different dtype instantiate a new vectorizer
vectorizer_64 = HFTextVectorizer(dtype='float64')
float64_bytes = vectorizer_64.embed('test sentence', as_buffer=True)

float16_bytes != float64_bytes
```

## 다음 단계

이제 임베딩을 만드는 방법을 이해했으므로 다음 관련 안내서를 살펴보세요.

- [시작하기](../getting_started.md) - 인덱스와 쿼리의 기초 알아보기
- [결과 재순위화하기](rerankers.md) - 재순위화 모델로 검색 품질 개선하기
- [임베딩 캐싱하기](embeddings_cache.md) - 반복되는 계산을 더 빠르게 하기 위해 임베딩 벡터 캐싱하기

## 정리

```python
index.delete()
```
