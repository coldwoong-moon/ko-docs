<!-- 원문: https://redis.io/docs/latest/develop/ai/redisvl/api/vectorizer/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# 벡터라이저

!!! note "참고"

    **이전 버전과의 호환성:** 이전 버전과의 호환성을 위해 여러 벡터라이저의 사용 중단된 별칭을 `redisvl.utils.vectorize.text` 모듈에서 사용할 수 있습니다.

    - `VoyageAITextVectorizer` → 대신 `VoyageAIVectorizer`를 사용하세요
    - `VertexAITextVectorizer` → 대신 `GoogleGenAIVectorizer`를 사용하세요(`VertexAIVectorizer` 자체도 사용 중단되었습니다. 아래를 참고하세요)
    - `BedrockTextVectorizer` → 대신 `BedrockVectorizer`를 사용하세요
    - `CustomTextVectorizer` → 대신 `CustomVectorizer`를 사용하세요

    이 별칭은 버전 0.13.0부터 사용 중단되었으며 향후 메이저 릴리스에서 제거됩니다.

## HFTextVectorizer

<a id="hftextvectorizer-api"></a>

### `class HFTextVectorizer(model='sentence-transformers/all-mpnet-base-v2', dtype='float32', cache=None, *, dims=None)`

기반 클래스: `BaseVectorizer`

HFTextVectorizer 클래스는 Hugging Face의 Sentence Transformers를 활용하여 텍스트 입력에서 벡터 임베딩을 생성합니다.

이 벡터라이저는 고급 자연어 처리와 이해가 필요한 시나리오에서 특히 유용하며, 사용료 없이 자체 하드웨어에서 실행하기에 적합합니다.

반복되는 텍스트 입력의 임베딩을 생성할 때 성능을 높이기 위해 선택적으로 캐싱을 활성화할 수 있습니다.

이 벡터라이저를 사용하려면 Hugging Face의 방대한 Sentence Transformers 컬렉션에서 사전 학습된 모델을 지정해야 합니다. 이러한 모델은 다양한 데이터 집합과 작업으로 학습되어, 여러 임베딩 요구에 대해 다재다능함과 견고한 성능을 보장합니다.

!!! note "참고"

    일부 멀티모달 모델은 문자열 대신 PIL Image 객체를 전달하여 sentence-transformers를 사용할 수 있습니다(예: CLIP). 이러한 사용 사례를 지원하기 위해 이 클래스는 문자열 입력을 기대한다는 힌트를 주되 강제하지는 않는 SentenceTransformer 규칙을 따릅니다.

요구 사항:
: - pip로 sentence-transformers 라이브러리를 설치해야 합니다.

```python
# Basic usage
vectorizer = HFTextVectorizer(model="sentence-transformers/all-mpnet-base-v2")
embedding = vectorizer.embed("Hello, world!")

# With caching enabled
from redisvl.extensions.cache.embeddings import EmbeddingsCache
cache = EmbeddingsCache(name="my_embeddings_cache")

vectorizer = HFTextVectorizer(
    model="sentence-transformers/all-mpnet-base-v2",
    cache=cache
)

# First call will compute and cache the embedding
embedding1 = vectorizer.embed("Hello, world!")

# Second call will retrieve from cache
embedding2 = vectorizer.embed("Hello, world!")

# Batch processing
embeddings = vectorizer.embed_many(
    ["Hello, world!", "How are you?"],
    batch_size=2
)

# Multimodal usage
from PIL import Image
vectorizer = HFTextVectorizer(model="sentence-transformers/clip-ViT-L-14")
embeddings1 = vectorizer.embed("Hello, world!")
embeddings2 = vectorizer.embed(Image.open("path/to/your/image.jpg"))
```

Hugging Face 텍스트 벡터라이저를 초기화합니다.

- **매개변수:**

    - **model** (*str*): 임베딩에 사용할 Hugging Face Sentence Transformers의 사전 학습된 모델입니다. 기본값은 ‘sentence-transformers/all-mpnet-base-v2’입니다.
    - **dtype** (*str*): 텍스트를 바이트 배열로 임베딩할 때 사용할 기본 데이터 타입입니다. embed()와 embed_many() 호출에서 as_buffer=True를 설정할 때 사용됩니다. 기본값은 ‘float32’입니다.
    - **cache** (*Optional* *[*[*EmbeddingsCache*](cache.md#embeddings-cache) *]*): 반복되는 텍스트의 성능을 높이기 위해 임베딩을 캐싱하는 선택적 EmbeddingsCache 인스턴스입니다. 기본값은 None입니다.
    - **\*\*kwargs**: SentenceTransformer 생성자에 전달할 추가 매개변수입니다.
    - **dims** (*Annotated* *[* *int* *|* *None* *,* *FieldInfo* *(* *annotation=NoneType* *,* *required=True* *,* *metadata=* *[* *Strict* *(* *strict=True* *)* *,* *Gt* *(* *gt=0* *)* *]* *)* *]*)

- **예외:**

    - **ImportError**: sentence-transformers 라이브러리가 설치되지 않은 경우
    - **ValueError**: 임베딩 모델 차원을 설정하는 중 오류가 발생한 경우
    - **ValueError**: 유효하지 않은 dtype이 제공된 경우

#### `model_post_init(context, /)`

이 함수는 비공개 어트리뷰트를 초기화하는 BaseModel 메서드처럼 동작하도록 만들어졌습니다.

pydantic-core가 호출할 때 context를 전달하므로 이 함수는 context를 인수로 받습니다.

- **매개변수:**

    - **self** (*BaseModel*): BaseModel 인스턴스입니다.
    - **context** (*Any*): 컨텍스트입니다.

- **반환 타입:**
    None

#### `model_config: ClassVar[ConfigDict] = {'arbitrary_types_allowed': True}`

모델의 구성으로, [ConfigDict](../../../../../pydantic/api/config.md#pydantic.config.ConfigDict)를 따르는 딕셔너리여야 합니다.

#### `property type: str`

벡터라이저의 타입을 반환합니다.

## OpenAITextVectorizer

<a id="openaitextvectorizer-api"></a>

### `class OpenAITextVectorizer(model='text-embedding-ada-002', api_config=None, dtype='float32', cache=None, *, dims=None)`

기반 클래스: `BaseVectorizer`

OpenAITextVectorizer 클래스는 OpenAI의 API를 활용하여 텍스트 데이터의 임베딩을 생성합니다.

이 벡터라이저는 OpenAI의 임베딩 API와 상호 작용하도록 설계되었으며 인증에 API 키가 필요합니다. 키는 api_config 딕셔너리에 직접 제공하거나 OPENAI_API_KEY 환경 변수를 통해 제공할 수 있습니다. 사용자는 OpenAI 웹사이트([https://api.openai.com/](https://api.openai.com/))에서 API 키를 받아야 합니다. 또한 pip install openai>=1.13.0으로 openai Python 클라이언트를 설치해야 합니다.

이 벡터라이저는 동기 작업과 비동기 작업을 모두 지원하여 텍스트를 배치로 처리하고 전처리 작업을 유연하게 다룰 수 있습니다.

반복되는 텍스트 입력의 임베딩을 생성할 때 성능을 높이기 위해 선택적으로 캐싱을 활성화할 수 있습니다.

```python
# Basic usage with OpenAI embeddings
vectorizer = OpenAITextVectorizer(
    model="text-embedding-ada-002",
    api_config={"api_key": "your_api_key"} # OR set OPENAI_API_KEY in your env
)
embedding = vectorizer.embed("Hello, world!")

# With caching enabled
from redisvl.extensions.cache.embeddings import EmbeddingsCache
cache = EmbeddingsCache(name="openai_embeddings_cache")

vectorizer = OpenAITextVectorizer(
    model="text-embedding-ada-002",
    api_config={"api_key": "your_api_key"},
    cache=cache
)

# First call will compute and cache the embedding
embedding1 = vectorizer.embed("Hello, world!")

# Second call will retrieve from cache
embedding2 = vectorizer.embed("Hello, world!")

# Asynchronous batch embedding of multiple texts
embeddings = await vectorizer.aembed_many(
    ["Hello, world!", "How are you?"],
    batch_size=2
)
```

OpenAI 벡터라이저를 초기화합니다.

- **매개변수:**

    - **model** (*str*): 임베딩에 사용할 모델입니다. 기본값은 ‘text-embedding-ada-002’입니다.
    - **api_config** (*Optional* *[* *Dict* *]* *,* *optional*): API 키와 추가 OpenAI API 옵션이 들어 있는 딕셔너리입니다. API 키가 없거나 비어 있으면 `OPENAI_API_KEY` 환경 변수로 대체됩니다. 기본값은 None입니다.
    - **dtype** (*str*): 텍스트를 바이트 배열로 임베딩할 때 사용할 기본 데이터 타입입니다. embed()와 embed_many() 호출에서 as_buffer=True를 설정할 때 사용됩니다. 기본값은 ‘float32’입니다.
    - **cache** (*Optional* *[*[*EmbeddingsCache*](cache.md#embeddings-cache) *]*): 반복되는 텍스트의 성능을 높이기 위해 임베딩을 캐싱하는 선택적 EmbeddingsCache 인스턴스입니다. 기본값은 None입니다.
    - **dims** (*Annotated* *[* *int* *|* *None* *,* *FieldInfo* *(* *annotation=NoneType* *,* *required=True* *,* *metadata=* *[* *Strict* *(* *strict=True* *)* *,* *Gt* *(* *gt=0* *)* *]* *)* *]*)

- **예외:**

    - **ImportError**: openai 라이브러리가 설치되지 않은 경우
    - **ValueError**: OpenAI API 키가 제공되지 않은 경우
    - **ValueError**: 유효하지 않은 dtype이 제공된 경우

#### `model_config: ClassVar[ConfigDict] = {'arbitrary_types_allowed': True}`

모델의 구성으로, [ConfigDict](../../../../../pydantic/api/config.md#pydantic.config.ConfigDict)를 따르는 딕셔너리여야 합니다.

#### `property type: str`

벡터라이저의 타입을 반환합니다.

## AzureOpenAITextVectorizer

<a id="azureopenaitextvectorizer-api"></a>

### `class AzureOpenAITextVectorizer(model='text-embedding-ada-002', api_config=None, dtype='float32', cache=None, *, dims=None)`

기반 클래스: `BaseVectorizer`

AzureOpenAITextVectorizer 클래스는 AzureOpenAI의 API를 활용하여 텍스트 데이터의 임베딩을 생성합니다.

이 벡터라이저는 AzureOpenAI의 임베딩 API와 상호 작용하도록 설계되었으며 API 키, AzureOpenAI 배포 엔드포인트, API 버전이 필요합니다. 이 값은 api_config 딕셔너리에 ‘azure_endpoint’, ‘api_version’, ‘api_key’ 매개변수로 직접 제공하거나 ‘AZURE_OPENAI_ENDPOINT’, ‘OPENAI_API_VERSION’, ‘AZURE_OPENAI_API_KEY’ 환경 변수를 통해 제공할 수 있습니다. 사용자는 Azure OpenAI 서비스의 ‘Keys and Endpoints’ 섹션에서 이 값을 받아야 합니다. 또한 pip install openai>=1.13.0으로 openai Python 클라이언트를 설치해야 합니다.

이 벡터라이저는 동기 작업과 비동기 작업을 모두 지원하여 텍스트를 배치로 처리하고 전처리 작업을 유연하게 다룰 수 있습니다.

반복되는 텍스트 입력의 임베딩을 생성할 때 성능을 높이기 위해 선택적으로 캐싱을 활성화할 수 있습니다.

```python
# Basic usage
vectorizer = AzureOpenAITextVectorizer(
    model="text-embedding-ada-002",
    api_config={
        "api_key": "your_api_key", # OR set AZURE_OPENAI_API_KEY in your env
        "api_version": "your_api_version", # OR set OPENAI_API_VERSION in your env
        "azure_endpoint": "your_azure_endpoint", # OR set AZURE_OPENAI_ENDPOINT in your env
    }
)
embedding = vectorizer.embed("Hello, world!")

# With caching enabled
from redisvl.extensions.cache.embeddings import EmbeddingsCache
cache = EmbeddingsCache(name="azureopenai_embeddings_cache")

vectorizer = AzureOpenAITextVectorizer(
    model="text-embedding-ada-002",
    api_config={
        "api_key": "your_api_key",
        "api_version": "your_api_version",
        "azure_endpoint": "your_azure_endpoint",
    },
    cache=cache
)

# First call will compute and cache the embedding
embedding1 = vectorizer.embed("Hello, world!")

# Second call will retrieve from cache
embedding2 = vectorizer.embed("Hello, world!")

# Asynchronous batch embedding of multiple texts
embeddings = await vectorizer.aembed_many(
    ["Hello, world!", "How are you?"],
    batch_size=2
)
```

AzureOpenAI 벡터라이저를 초기화합니다.

- **매개변수:**

    - **model** (*str*): 임베딩에 사용할 배포입니다. ‘Model name’이 아니라 ‘Deployment name’이어야 합니다. 기본값은 ‘text-embedding-ada-002’입니다.
    - **api_config** (*Optional* *[* *Dict* *]* *,* *optional*): API 키, API 버전, Azure 엔드포인트, 그 밖의 API 옵션이 들어 있는 딕셔너리입니다. 기본값은 None입니다.
    - **dtype** (*str*): 텍스트를 바이트 배열로 임베딩할 때 사용할 기본 데이터 타입입니다. embed()와 embed_many() 호출에서 as_buffer=True를 설정할 때 사용됩니다. 기본값은 ‘float32’입니다.
    - **cache** (*Optional* *[*[*EmbeddingsCache*](cache.md#embeddings-cache) *]*): 반복되는 텍스트의 성능을 높이기 위해 임베딩을 캐싱하는 선택적 EmbeddingsCache 인스턴스입니다. 기본값은 None입니다.
    - **dims** (*Annotated* *[* *int* *|* *None* *,* *FieldInfo* *(* *annotation=NoneType* *,* *required=True* *,* *metadata=* *[* *Strict* *(* *strict=True* *)* *,* *Gt* *(* *gt=0* *)* *]* *)* *]*)

- **예외:**

    - **ImportError**: openai 라이브러리가 설치되지 않은 경우
    - **ValueError**: AzureOpenAI API 키, 버전 또는 엔드포인트가 제공되지 않은 경우
    - **ValueError**: 유효하지 않은 dtype이 제공된 경우

#### `model_config: ClassVar[ConfigDict] = {'arbitrary_types_allowed': True}`

모델의 구성으로, [ConfigDict](../../../../../pydantic/api/config.md#pydantic.config.ConfigDict)를 따르는 딕셔너리여야 합니다.

#### `property type: str`

벡터라이저의 타입을 반환합니다.

## VertexAIVectorizer

<a id="vertexaivectorizer-api"></a>

!!! note "참고"

    `VertexAIVectorizer`는 **사용 중단**되었습니다. 이 클래스는 Google이 사용 중단하고 제거를 예정한 Google의 Vertex AI 모델 가든 SDK를 사용합니다. 대신 지원되는 `google-genai` SDK 기반의 [GoogleGenAIVectorizer](#googlegenaivectorizer)를 텍스트 임베딩에 사용하고, `gemini-embedding-2`로 이미지와 비디오 임베딩에도 사용하세요. 별칭 `VertexAITextVectorizer`(`redisvl.utils.vectorize.text`에 있음)도 마찬가지로 사용 중단되었습니다.

### `class VertexAIVectorizer(model='textembedding-gecko', api_config=None, dtype='float32', cache=None, *, dims=None)`

기반 클래스: `BaseVectorizer`

VertexAIVectorizer는 Google의 VertexAI 임베딩 모델 API를 사용하여 임베딩을 만듭니다.

이 벡터라이저는 Google Cloud Platform(GCP) 서비스와의 통합이 핵심 요구 사항인 환경에 맞춰져 있습니다.

이 벡터라이저를 사용하려면 활성 GCP 프로젝트와 위치(리전), 그리고 적절한 애플리케이션 자격 증명이 필요합니다. 이는 api_config 딕셔너리를 통해 제공하거나 GOOGLE_APPLICATION_CREDENTIALS 환경 변수로 설정할 수 있습니다. 또한 pip install google-cloud-aiplatform>=1.26으로 vertexai Python 클라이언트를 설치해야 합니다.

반복되는 입력의 임베딩을 생성할 때 성능을 높이기 위해 선택적으로 캐싱을 활성화할 수 있습니다.

```python
# Basic usage
vectorizer = VertexAIVectorizer(
    model="textembedding-gecko",
    api_config={
        "project_id": "your_gcp_project_id", # OR set GCP_PROJECT_ID
        "location": "your_gcp_location",     # OR set GCP_LOCATION
    })
embedding = vectorizer.embed("Hello, world!")

# With caching enabled
from redisvl.extensions.cache.embeddings import EmbeddingsCache
cache = EmbeddingsCache(name="vertexai_embeddings_cache")

vectorizer = VertexAIVectorizer(
    model="textembedding-gecko",
    api_config={
        "project_id": "your_gcp_project_id",
        "location": "your_gcp_location",
    },
    cache=cache
)

# First call will compute and cache the embedding
embedding1 = vectorizer.embed("Hello, world!")

# Second call will retrieve from cache
embedding2 = vectorizer.embed("Hello, world!")

# Batch embedding of multiple texts
embeddings = vectorizer.embed_many(
    ["Hello, world!", "Goodbye, world!"],
    batch_size=2
)

# Multimodal usage
from vertexai.vision_models import Image, Video

vectorizer = VertexAIVectorizer(
    model="multimodalembedding@001",
    api_config={
        "project_id": "your_gcp_project_id", # OR set GCP_PROJECT_ID
        "location": "your_gcp_location",     # OR set GCP_LOCATION
    }
)
text_embedding = vectorizer.embed("Hello, world!")
image_embedding = vectorizer.embed(Image.load_from_file("path/to/your/image.jpg"))
video_embedding = vectorizer.embed(Video.load_from_file("path/to/your/video.mp4"))
```

VertexAI 벡터라이저를 초기화합니다.

- **매개변수:**

    - **model** (*str*): 임베딩에 사용할 모델입니다. 기본값은 ‘textembedding-gecko’입니다.
    - **api_config** (*Optional* *[* *Dict* *]* *,* *optional*): API 구성 세부 정보가 들어 있는 딕셔너리입니다. `project_id`와 `location`은 없거나 비어 있으면 `GCP_PROJECT_ID`와 `GCP_LOCATION` 환경 변수로 대체됩니다. 기본값은 None입니다.
    - **dtype** (*str*): 텍스트를 바이트 배열로 임베딩할 때 사용할 기본 데이터 타입입니다. embed()와 embed_many() 호출에서 as_buffer=True를 설정할 때 사용됩니다. 기본값은 ‘float32’입니다.
    - **cache** (*Optional* *[*[*EmbeddingsCache*](cache.md#embeddings-cache) *]*): 반복되는 텍스트의 성능을 높이기 위해 임베딩을 캐싱하는 선택적 EmbeddingsCache 인스턴스입니다. 기본값은 None입니다.
    - **dims** (*Annotated* *[* *int* *|* *None* *,* *FieldInfo* *(* *annotation=NoneType* *,* *required=True* *,* *metadata=* *[* *Strict* *(* *strict=True* *)* *,* *Gt* *(* *gt=0* *)* *]* *)* *]*)

- **예외:**

    - **ImportError**: google-cloud-aiplatform 라이브러리가 설치되지 않은 경우
    - **ValueError**: API 키가 제공되지 않은 경우
    - **ValueError**: 유효하지 않은 dtype이 제공된 경우

#### `embed_image(image_path, **kwargs)`

VertexAI 멀티모달 모델을 사용하여 (디스크 경로에 있는) 이미지를 임베딩합니다.

- **매개변수:**
    **image_path** (*str*)
- **반환 타입:**
    list[float] | bytes

#### `embed_video(video_path, **kwargs)`

VertexAI 멀티모달 모델을 사용하여 (디스크 경로에 있는) 비디오를 임베딩합니다.

- **매개변수:**
    **video_path** (*str*)
- **반환 타입:**
    list[float] | bytes

#### `property is_multimodal: bool`

멀티모달 모델이 구성되었는지 여부입니다.

#### `model_config: ClassVar[ConfigDict] = {'arbitrary_types_allowed': True}`

모델의 구성으로, [ConfigDict](../../../../../pydantic/api/config.md#pydantic.config.ConfigDict)를 따르는 딕셔너리여야 합니다.

#### `property type: str`

벡터라이저의 타입을 반환합니다.

## GoogleGenAIVectorizer

<a id="googlegenaivectorizer-api"></a>

### `class GoogleGenAIVectorizer(model='gemini-embedding-001', api_config=None, dtype='float32', cache=None, task_type=None, output_dimensionality=None, *, dims=None)`

기반 클래스: `BaseVectorizer`

GoogleGenAIVectorizer는 Google의 google-genai SDK로 임베딩을 만듭니다. 이 SDK는 `VertexAIVectorizer`가 사용하는 사용 중단된 Vertex AI 모델 가든 SDK를 대체하는, 지원되는 SDK입니다.

클라이언트는 하나, 백엔드는 둘입니다. google-genai는 Google의 임베딩 백엔드 두 곳에 모두 연결할 수 있으며, 이 벡터라이저는 구성/환경(또는 명시적 재정의)에 따라 하나를 자동으로 선택합니다.

- **Vertex AI / Gemini Enterprise**(GCP 프로젝트 인증): 기존 Vertex 사용자를 위한 백엔드입니다.
- **Gemini Developer API**(단일 API 키): 시작하는 가장 간단한 방법입니다.

자격 증명은 다음 순서로 확인됩니다(명시적 값이 환경의 값보다 우선합니다).

1. 명시적 재정의: `api_config={"backend": "vertex" | "gemini"}`.
2. `api_config`의 명시적 자격 증명: `api_key`는 Gemini를 선택하고, `project_id`(+ `location`)는 Vertex를 선택합니다.
3. 환경: 프로젝트(`GOOGLE_CLOUD_PROJECT` | `GCP_PROJECT_ID`와 `GOOGLE_CLOUD_LOCATION` | `GCP_LOCATION`, 그리고 `GOOGLE_APPLICATION_CREDENTIALS`를 통한 Application Default Credentials)는 Vertex를 선택합니다. 그렇지 않으면 `GEMINI_API_KEY` | `GOOGLE_API_KEY`가 Gemini를 선택합니다. 프로젝트와 키가 모두 있으면 Vertex가 우선합니다.

`pip install redisvl[google-genai]`로 클라이언트를 설치하세요.

!!! note "참고"

    기본 모델 `gemini-embedding-001`은 **3072차원** 벡터를 반환합니다(기존 `textembedding-gecko`의 약 4배 너비이므로 인덱스 메모리도 약 4배입니다). `output_dimensionality`를 줄이면 Google이 다시 정규화하지 **않는** 더 짧은 벡터가 반환됩니다. 이는 (스케일에 불변인) COSINE 지표에서는 드러나지 않지만 내적 / L2에서는 중요하므로, 인덱스에 필요하다면 직접 정규화하세요. 서로 다른 모델(또는 차원)의 임베딩은 서로 바꿔 쓸 수 없으므로, 이를 변경하면 다시 인덱싱하세요.

```python
# Vertex AI backend
from redisvl.utils.vectorize import GoogleGenAIVectorizer

vectorizer = GoogleGenAIVectorizer(
    model="gemini-embedding-001",
    api_config={
        "project_id": "your-gcp-project",  # or set GOOGLE_CLOUD_PROJECT
        "location": "us-central1",         # or set GOOGLE_CLOUD_LOCATION
    },
)
embedding = vectorizer.embed("Hello, world!")

# Gemini Developer API backend
vectorizer = GoogleGenAIVectorizer(
    model="gemini-embedding-001",
    api_config={"api_key": "your-gemini-api-key"},  # or set GEMINI_API_KEY
)

# Reduced dimensions (Matryoshka) + caching
from redisvl.extensions.cache.embeddings import EmbeddingsCache

vectorizer = GoogleGenAIVectorizer(
    model="gemini-embedding-001",
    output_dimensionality=768,
    cache=EmbeddingsCache(name="genai_embeddings_cache"),
)

# Asynchronous batch embedding
embeddings = await vectorizer.aembed_many(
    ["Hello, world!", "How are you?"], batch_size=2
)
```

멀티모달 모델(`gemini-embedding-2`)은 두 백엔드 모두에서 이미지와 비디오도 임베딩합니다. 각 입력은 하나의 모달리티이며 자체 벡터를 가집니다.

- `PIL.Image.Image`(PNG로 전송되며 `pip install pillow`가 필요함),
- 이미지 또는 비디오 파일을 가리키는 `pathlib.Path`(파일의 바이트로 전송되며 MIME 타입은 파일 확장자로 추측함),
- 그대로 전달되는 `google.genai.types.Part`(예: Vertex AI의 `gs://` 파일에 대한 `Part.from_uri(...)`).

텍스트 전용 모델은 이러한 입력에 대해 API를 호출하기 전에 `TypeError`를 발생시킵니다. Vertex AI에서 `gemini-embedding-2`는 `global`, `us`, `eu` 위치에서 제공됩니다. `us`와 `eu`에는 google-genai 1.72.0 이상이 필요한데, 이전 릴리스는 요청을 거부하는 호스트로 보내기 때문입니다. 3.4.0보다 오래된 google-genai에서는 각 입력이 별도의 요청으로 전송됩니다. 이러한 릴리스는 Vertex AI에서 이 모델에 대해 요청당 하나의 콘텐츠만 받기 때문입니다. Google의 제한은 각 입력에 적용됩니다. 예를 들어 비디오는 최대 120초이며, Vertex AI에서 오디오가 있으면 80초입니다. 클라이언트 측 청킹은 없습니다. `gemini-embedding-2`에서는 기본 `batch_size`로 여러 이미지나 비디오를 `embed_many`에 별도의 입력으로 전달할 수 있으며, 각 입력은 자체 임베딩을 받습니다.

```python
vectorizer = GoogleGenAIVectorizer(model="gemini-embedding-2")

image_embedding = vectorizer.embed_image("path/to/your/image.png")
video_embedding = vectorizer.embed_video("path/to/your/video.mp4")

from pathlib import Path
from PIL import Image

embeddings = vectorizer.embed_many(
    ["a photo of a cat", Image.open("cat.jpg"), Path("cat.mp4")]
)
```

Google GenAI 벡터라이저를 초기화합니다.

- **매개변수:**

    - **model** (*str*): 사용할 임베딩 모델입니다. 기본값은 두 백엔드 모두에서 작동하는 ‘gemini-embedding-001’입니다.
    - **api_config** (*Optional* *[* *Dict* *]*): 인증/클라이언트 구성입니다. 인식되는 키는 `backend`("vertex"|"gemini"), `project_id`, `location`, `credentials`(Vertex), `api_key`(Gemini)입니다. 모델 동작 옵션은 `api_config` 키가 아니라 아래의 `task_type`/`output_dimensionality` 인수입니다. 기본값은 None입니다.
    - **dtype** (*str*): 텍스트를 바이트 배열로 임베딩할 때 사용할 기본 데이터 타입입니다. `as_buffer=True`를 설정할 때 사용됩니다. 기본값은 ‘float32’입니다.
    - **cache** (*Optional* *[*[*EmbeddingsCache*](cache.md#embeddings-cache) *]*): 반복되는 입력을 위한 선택적 캐시입니다.
    - **task_type** (*Optional* *[* *str* *]*): 기본 임베딩 작업 유형입니다(예: ‘RETRIEVAL_DOCUMENT’, ‘RETRIEVAL_QUERY’). 호출별로 재정의할 수 있습니다. Google은 `task_type`이 `gemini-embedding-2`에서 지원되지 않는다고 문서화하고 있으므로, 이 모델에 설정하면 경고가 로그로 기록됩니다. 대신 작업 지시를 텍스트에 넣으세요.
    - **output_dimensionality** (*Optional* *[* *int* *]*): 이 너비의 더 짧은(Matryoshka) 임베딩을 요청하며, 그에 맞게 `dims`를 설정합니다. 벡터라이저의 수명 동안 고정됩니다(호출별로 재정의할 수 없음). Google은 축소된 벡터를 다시 정규화하지 않는다는 점에 유의하세요.
    - **\*\*kwargs**: `google.genai.Client`에 전달되는 추가 인수입니다(예: `http_options`).
    - **dims** (*Annotated* *[* *int* *|* *None* *,* *FieldInfo* *(* *annotation=NoneType* *,* *required=True* *,* *metadata=* *[* *Strict* *(* *strict=True* *)* *,* *Gt* *(* *gt=0* *)* *]* *)* *]*)

- **예외:**

    - **ImportError**: google-genai 라이브러리가 설치되지 않은 경우
    - **ValueError**: 백엔드를 확인할 수 없거나 유효하지 않은 dtype이 주어진 경우

#### `embed_image(image_path, **kwargs)`

멀티모달 모델을 사용하여 (디스크 경로에 있는) 이미지를 임베딩합니다.

- **예외:**

    - **TypeError**: 모델이 멀티모달이 아니거나 파일 확장자가 이미지 타입이 아닌 경우
    - **FileNotFoundError**: `image_path`에 파일이 없는 경우

- **매개변수:**
    **image_path** (*str*)
- **반환 타입:**
    list[float] | bytes

#### `embed_video(video_path, **kwargs)`

멀티모달 모델을 사용하여 (디스크 경로에 있는) 비디오를 임베딩합니다.

- **예외:**

    - **TypeError**: 모델이 멀티모달이 아니거나 파일 확장자가 비디오 타입이 아닌 경우
    - **FileNotFoundError**: `video_path`에 파일이 없는 경우

- **매개변수:**
    **video_path** (*str*)
- **반환 타입:**
    list[float] | bytes

#### `property backend: str`

‘vertex’ 또는 ‘gemini’입니다.

- **타입:** 확인된 백엔드

#### `property is_multimodal: bool`

구성된 모델이 이미지와 비디오를 임베딩하는지 여부입니다.

#### `model_config: ClassVar[ConfigDict] = {'arbitrary_types_allowed': True}`

모델의 구성으로, [ConfigDict](../../../../../pydantic/api/config.md#pydantic.config.ConfigDict)를 따르는 딕셔너리여야 합니다.

#### `property type: str`

벡터라이저의 타입을 반환합니다.

## CohereTextVectorizer

<a id="coheretextvectorizer-api"></a>

### `class CohereTextVectorizer(model='embed-english-v3.0', api_config=None, dtype='float32', cache=None, *, dims=None)`

기반 클래스: `BaseVectorizer`

CohereTextVectorizer 클래스는 Cohere의 API를 활용하여 텍스트 데이터의 임베딩을 생성합니다.

이 벡터라이저는 Cohere의 /embed API와 상호 작용하도록 설계되었으며 인증에 API 키가 필요합니다. 키는 api_config 딕셔너리에 직접 제공하거나 COHERE_API_KEY 환경 변수를 통해 제공할 수 있습니다. 사용자는 Cohere 웹사이트([https://dashboard.cohere.com/](https://dashboard.cohere.com/))에서 API 키를 받아야 합니다. 또한 pip install cohere로 cohere Python 클라이언트를 설치해야 합니다.

이 벡터라이저는 동기 작업과 비동기 작업을 모두 지원하며, 텍스트를 배치로 처리하고 전처리 작업을 유연하게 다룰 수 있습니다.

반복되는 텍스트 입력의 임베딩을 생성할 때 성능을 높이기 위해 선택적으로 캐싱을 활성화할 수 있습니다.

```python
from redisvl.utils.vectorize import CohereTextVectorizer

# Basic usage
vectorizer = CohereTextVectorizer(
    model="embed-english-v3.0",
    api_config={"api_key": "your-cohere-api-key"} # OR set COHERE_API_KEY in your env
)
query_embedding = vectorizer.embed(
    text="your input query text here",
    input_type="search_query"
)
doc_embeddings = vectorizer.embed_many(
    texts=["your document text", "more document text"],
    input_type="search_document"
)

# With caching enabled
from redisvl.extensions.cache.embeddings import EmbeddingsCache
cache = EmbeddingsCache(name="cohere_embeddings_cache")

vectorizer = CohereTextVectorizer(
    model="embed-english-v3.0",
    api_config={"api_key": "your-cohere-api-key"},
    cache=cache
)

# First call will compute and cache the embedding
embedding1 = vectorizer.embed(
    text="your input query text here",
    input_type="search_query"
)

# Second call will retrieve from cache
embedding2 = vectorizer.embed(
    text="your input query text here",
    input_type="search_query"
)
```

Cohere 벡터라이저를 초기화합니다.

임베딩에 대해 알아보려면 [https://cohere.ai/embed](https://cohere.ai/embed)를 방문하세요.

- **매개변수:**

    - **model** (*str*): 임베딩에 사용할 모델입니다. 기본값은 ‘embed-english-v3.0’입니다.
    - **api_config** (*Optional* *[* *Dict* *]* *,* *optional*): API 키가 들어 있는 딕셔너리입니다. 키가 없거나 비어 있으면 `COHERE_API_KEY` 환경 변수로 대체됩니다. 기본값은 None입니다.
    - **dtype** (*str*): 텍스트를 바이트 배열로 임베딩할 때 사용할 기본 데이터 타입입니다. embed()와 embed_many() 호출에서 as_buffer=True를 설정할 때 사용됩니다. ‘float32’는 Cohere의 float 임베딩을 사용하고, ‘int8’과 ‘uint8’은 해당하는 Cohere의 임베딩 타입에 매핑됩니다. 기본값은 ‘float32’입니다.
    - **cache** (*Optional* *[*[*EmbeddingsCache*](cache.md#embeddings-cache) *]*): 반복되는 텍스트의 성능을 높이기 위해 임베딩을 캐싱하는 선택적 EmbeddingsCache 인스턴스입니다. 기본값은 None입니다.
    - **\*\*kwargs**: Cohere `Client`와 `AsyncClient`에 전달됩니다. 예를 들어 `timeout`이나 `base_url`이 있습니다. 사용자 지정 `httpx_client`는 동기식이므로 동기 클라이언트에만 전달되고 비동기 메서드는 동기 클라이언트로 대체됩니다. 비동기 클라이언트에 자체 클라이언트를 제공하려면 `async_httpx_client`(`httpx.AsyncClient`)를 전달하세요.
    - **dims** (*Annotated* *[* *int* *|* *None* *,* *FieldInfo* *(* *annotation=NoneType* *,* *required=True* *,* *metadata=* *[* *Strict* *(* *strict=True* *)* *,* *Gt* *(* *gt=0* *)* *]* *)* *]*)

- **예외:**

    - **ImportError**: cohere 라이브러리가 설치되지 않은 경우
    - **ValueError**: API 키가 제공되지 않은 경우
    - **ValueError**: 유효하지 않은 dtype이 제공된 경우

#### `model_config: ClassVar[ConfigDict] = {'arbitrary_types_allowed': True}`

모델의 구성으로, [ConfigDict](../../../../../pydantic/api/config.md#pydantic.config.ConfigDict)를 따르는 딕셔너리여야 합니다.

#### `property type: str`

벡터라이저의 타입을 반환합니다.

## BedrockVectorizer

<a id="bedrockvectorizer-api"></a>

!!! note "참고"

    이전 버전과의 호환성을 위해 `redisvl.utils.vectorize.text` 모듈에서 별칭 `BedrockTextVectorizer`를 사용할 수 있습니다. 이 별칭은 버전 0.13.0부터 사용 중단되었으며 향후 메이저 릴리스에서 제거됩니다.

### `class BedrockVectorizer(model='amazon.titan-embed-text-v2:0', api_config=None, dtype='float32', cache=None, *, dims=None)`

기반 클래스: `BaseVectorizer`

BedrockVectorizer 클래스는 Amazon Bedrock의 API를 활용하여 텍스트 또는 이미지 데이터의 임베딩을 생성합니다.

api_config나 생성자 키워드 인수로 명시적 AWS 자격 증명을 제공하세요. 명시적 자격 증명을 생략하면 각 벡터라이저는 새 boto3 세션과 그 기본 자격 증명 체인을 사용합니다. 이 체인은 환경 변수, 공유 프로필, AWS IAM Identity Center(SSO), 위임받은 IAM 역할, 컨테이너 또는 인스턴스 메타데이터에서 자격 증명을 확인할 수 있으며, 지원되는 경우 갱신은 SDK가 처리합니다. aws_region과 AWS_REGION이 모두 설정되지 않으면 리전의 기본값은 us-east-1입니다.

이 벡터라이저는 배치 처리와 전처리 기능이 있는 동기 작업을 지원합니다.

반복되는 입력의 임베딩을 생성할 때 성능을 높이기 위해 선택적으로 캐싱을 활성화할 수 있습니다.

```python
# Explicit temporary credentials
vectorizer = BedrockVectorizer(
    model="amazon.titan-embed-text-v2:0",
    api_config={
        "aws_access_key_id": "your_access_key",
        "aws_secret_access_key": "your_secret_key",
        "aws_session_token": "your_session_token",
        "aws_region": "us-east-1"
    }
)

# With environment variables and caching
from redisvl.extensions.cache.embeddings import EmbeddingsCache
cache = EmbeddingsCache(name="bedrock_embeddings_cache")

vectorizer = BedrockVectorizer(
    model="amazon.titan-embed-text-v2:0",
    cache=cache
)

# First call will compute and cache the embedding
embedding1 = vectorizer.embed("Hello, world!")

# Second call will retrieve from cache
embedding2 = vectorizer.embed("Hello, world!")

# Generate batch embeddings
embeddings = vectorizer.embed_many(["Hello", "World"], batch_size=2)

# Multimodal usage
from pathlib import Path
vectorizer = BedrockVectorizer(
    model="amazon.titan-embed-image-v1:0",
    api_config={
        "aws_access_key_id": "your_access_key",
        "aws_secret_access_key": "your_secret_key",
        "aws_region": "us-east-1"
    }
)
image_embedding = vectorizer.embed(Path("path/to/your/image.jpg"))

# Embedding a list of mixed modalities
embeddings = vectorizer.embed_many(
    ["Hello", "world!", Path("path/to/your/image.jpg")],
    batch_size=2
)
```

AWS Bedrock 벡터라이저를 초기화합니다.

- **매개변수:**

    - **model** (*str*): 사용할 Bedrock 모델 ID입니다. 기본값은 amazon.titan-embed-text-v2:0입니다.
    - **api_config** (*Optional* *[* *Dict* *[* *str* *,* *str* *]* *]*): AWS 자격 증명과 구성입니다. aws_access_key_id, aws_secret_access_key, aws_session_token, aws_region을 포함할 수 있습니다. 명시적 자격 증명을 생략하면 boto3는 기본 자격 증명 체인을 사용합니다.
    - **dtype** (*str*): 텍스트를 바이트 배열로 임베딩할 때 사용할 기본 데이터 타입입니다. embed()와 embed_many() 호출에서 as_buffer=True를 설정할 때 사용됩니다. 기본값은 ‘float32’입니다.
    - **cache** (*Optional* *[*[*EmbeddingsCache*](cache.md#embeddings-cache) *]*): 반복되는 텍스트의 성능을 높이기 위해 임베딩을 캐싱하는 선택적 EmbeddingsCache 인스턴스입니다. 기본값은 None입니다.
    - **dims** (*Annotated* *[* *int* *|* *None* *,* *FieldInfo* *(* *annotation=NoneType* *,* *required=True* *,* *metadata=* *[* *Strict* *(* *strict=True* *)* *,* *Gt* *(* *gt=0* *)* *]* *)* *]*)

- **예외:**

    - **ValueError**: 명시적 키 쌍이 불완전하거나 비어 있거나, 두 키 없이 세션 토큰이 제공되거나, api_config와 키워드 인수 사이에 자격 증명 값이 충돌하거나, dtype이 유효하지 않은 경우
    - **ImportError**: boto3가 설치되지 않은 경우
    - **botocore.exceptions.NoCredentialsError**: SDK가 자격 증명을 찾을 수 없는 경우
    - **botocore.exceptions.CredentialRetrievalError**: 공급자가 자격 증명을 가져오지 못한 경우. 그 밖의 SDK 자격 증명 오류와 로그인 오류도 그대로 전파됩니다.

#### `embed_image(image_path, **kwargs)`

Bedrock 멀티모달 모델을 사용하여 (디스크 경로에 있는) 이미지를 임베딩합니다.

- **매개변수:**
    **image_path** (*str*)
- **반환 타입:**
    list[float] | bytes

#### `model_config: ClassVar[ConfigDict] = {'arbitrary_types_allowed': True}`

모델의 구성으로, [ConfigDict](../../../../../pydantic/api/config.md#pydantic.config.ConfigDict)를 따르는 딕셔너리여야 합니다.

#### `property type: str`

벡터라이저의 타입을 반환합니다.

## CustomVectorizer

<a id="customvectorizer-api"></a>

!!! note "참고"

    이전 버전과의 호환성을 위해 `redisvl.utils.vectorize.text` 모듈에서 별칭 `CustomTextVectorizer`를 사용할 수 있습니다. 이 별칭은 버전 0.13.0부터 사용 중단되었으며 향후 메이저 릴리스에서 제거됩니다.

### `class CustomVectorizer(embed, embed_many=None, aembed=None, aembed_many=None, dtype='float32', cache=None)`

기반 클래스: `BaseVectorizer`

CustomVectorizer 클래스는 사용자 정의 임베딩 메서드를 감싸 데이터의 임베딩을 만듭니다.

이 벡터라이저는 제공된 콜러블 벡터라이저를 받도록 설계되었으며 RedisVL과 호환되도록 클래스 정의를 제공합니다. 벡터라이저는 입력을 배치로 처리할 수 있게 하는 동기 작업과 비동기 작업을 모두 지원할 수 있지만, 최소한 ‘embed()’ 메서드를 충족하기 위한 동기 임베딩만 있으면 됩니다.

반복되는 입력의 임베딩을 생성할 때 성능을 높이기 위해 선택적으로 캐싱을 활성화할 수 있습니다.

```python
# Basic usage with a custom embedding function
vectorizer = CustomVectorizer(
    embed = my_vectorizer.generate_embedding
)
embedding = vectorizer.embed("Hello, world!")

# With caching enabled
from redisvl.extensions.cache.embeddings import EmbeddingsCache
cache = EmbeddingsCache(name="my_embeddings_cache")

vectorizer = CustomVectorizer(
    embed=my_vectorizer.generate_embedding,
    cache=cache
)

# First call will compute and cache the embedding
embedding1 = vectorizer.embed("Hello, world!")

# Second call will retrieve from cache
embedding2 = vectorizer.embed("Hello, world!")

# Asynchronous batch embedding of multiple texts
embeddings = await vectorizer.aembed_many(
    ["Hello, world!", "How are you?"],
    batch_size=2
)
```

사용자 정의 벡터라이저를 초기화합니다.

- **매개변수:**

    - **embed** (*Callable*): 객체를 받아 float 리스트를 반환하는 콜러블 함수입니다.
    - **embed_many** (*Optional* *[* *Callable* *]*): 객체 리스트를 받아 float 리스트들이 들어 있는 리스트를 반환하는 콜러블 함수입니다. 기본값은 None입니다.
    - **aembed** (*Optional* *[* *Callable* *]*): 객체를 받아 float 리스트를 반환하는 비동기 콜러블 함수입니다. 기본값은 None입니다.
    - **aembed_many** (*Optional* *[* *Callable* *]*): 객체 리스트를 받아 float 리스트들이 들어 있는 리스트를 반환하는 비동기 콜러블 함수입니다. 기본값은 None입니다.
    - **dtype** (*str*): 입력을 바이트 배열로 임베딩할 때 사용할 기본 데이터 타입입니다. embed()와 embed_many() 호출에서 as_buffer=True를 설정할 때 사용됩니다. 기본값은 ‘float32’입니다.
    - **cache** (*Optional* *[*[*EmbeddingsCache*](cache.md#embeddings-cache) *]*): 반복되는 입력의 성능을 높이기 위해 임베딩을 캐싱하는 선택적 EmbeddingsCache 인스턴스입니다. 기본값은 None입니다.

- **예외:**
    **ValueError**: 임베딩 유효성 검사가 실패한 경우

#### `model_config: ClassVar[ConfigDict] = {'arbitrary_types_allowed': True}`

모델의 구성으로, [ConfigDict](../../../../../pydantic/api/config.md#pydantic.config.ConfigDict)를 따르는 딕셔너리여야 합니다.

#### `property type: str`

벡터라이저의 타입을 반환합니다.

## VoyageAIVectorizer

<a id="voyageaivectorizer-api"></a>

!!! note "참고"

    이전 버전과의 호환성을 위해 `redisvl.utils.vectorize.text` 모듈에서 별칭 `VoyageAITextVectorizer`를 사용할 수 있습니다. 이 별칭은 버전 0.13.0부터 사용 중단되었으며 향후 메이저 릴리스에서 제거됩니다.

### `class VoyageAIVectorizer(model='voyage-3-large', api_config=None, dtype='float32', cache=None, *, dims=None)`

기반 클래스: `BaseVectorizer`

VoyageAIVectorizer 클래스는 VoyageAI의 API를 활용하여 텍스트 및 멀티모달(텍스트 / 이미지 / 비디오) 데이터의 임베딩을 생성합니다.

이 벡터라이저는 VoyageAI의 /embed, /multimodal_embed, /contextualized_embed API와 상호 작용하도록 설계되었습니다. VoyageAI가 받는 모든 모델 식별자를 `model`로 전달할 수 있습니다. 예를 들어 범용 `voyage-4-large` / `voyage-4` / `voyage-4-lite` / `voyage-4-nano` 제품군, `voyage-code-4` 같은 도메인 모델, 문맥화된 `voyage-context-4` / `voyage-context-3` 모델, 멀티모달 `voyage-multimodal-*` 모델이 있습니다. 현재 카탈로그는 [https://docs.voyageai.com/docs/embeddings](https://docs.voyageai.com/docs/embeddings)를 참고하세요.

인증에 API 키가 필요합니다. 키는 api_config 딕셔너리에 직접 제공하거나 VOYAGE_API_KEY 환경 변수를 통해 제공할 수 있습니다. 사용자는 VoyageAI 웹사이트([https://dash.voyageai.com/](https://dash.voyageai.com/))에서 API 키를 받아야 합니다. 또한 pip install voyageai로 voyageai Python 클라이언트를 설치해야 합니다. 이미지 임베딩을 사용하려면 pip install pillow로 Pillow 라이브러리도 설치해야 합니다.

이 벡터라이저는 동기 작업과 비동기 작업을 모두 지원하며, 콘텐츠를 배치로 처리하고 전처리 작업을 유연하게 다룰 수 있습니다.

반복되는 텍스트 입력의 임베딩을 생성할 때 성능을 높이기 위해 선택적으로 캐싱을 활성화할 수 있습니다.

```python
from redisvl.utils.vectorize import VoyageAIVectorizer

# Basic usage
vectorizer = VoyageAIVectorizer(
    model="voyage-3-large",
    api_config={"api_key": "your-voyageai-api-key"} # OR set VOYAGE_API_KEY in your env
)
query_embedding = vectorizer.embed(
    content="your input query text here",
    input_type="query"
)
doc_embeddings = vectorizer.embed_many(
    contents=["your document text", "more document text"],
    input_type="document"
)

# Contextualized embeddings (voyage-context-* models) - requires voyageai>=0.5.0
# Each input string is treated as its own document (auto-chunked) and
# embedded independently: inputs do not influence one another, which keeps
# the one-embedding-per-input contract and cache determinism intact.
context_vectorizer = VoyageAIVectorizer(
    model="voyage-context-4",
    api_config={"api_key": "your-voyageai-api-key"}
)
context_embeddings = context_vectorizer.embed_many(
    contents=["chunk one", "chunk two", "chunk three"],
    input_type="document"
)
# Retrieval queries use input_type="query"; auto-chunking is a
# document-only feature, so query inputs are embedded as-is.
context_query = context_vectorizer.embed(
    content="your query text here",
    input_type="query"
)

# Multimodal usage - requires Pillow and voyageai>=0.3.6

vectorizer = VoyageAIVectorizer(
    model="voyage-multimodal-3.5",
    api_config={"api_key": "your-voyageai-api-key"} # OR set VOYAGE_API_KEY in your env
)
image_embedding = vectorizer.embed_image(
    "path/to/your/image.jpg",
    input_type="query"
)
video_embedding = vectorizer.embed_video(
    "path/to/your/video.mp4",
    input_type="document"
)

# With caching enabled
from redisvl.extensions.cache.embeddings import EmbeddingsCache
cache = EmbeddingsCache(name="voyageai_embeddings_cache")

vectorizer = VoyageAIVectorizer(
    model="voyage-3-large",
    api_config={"api_key": "your-voyageai-api-key"},
    cache=cache
)

# First call will compute and cache the embedding
embedding1 = vectorizer.embed(
    content="your input query text here",
    input_type="query"
)

# Second call will retrieve from cache
embedding2 = vectorizer.embed(
    content="your input query text here",
    input_type="query"
)
```

VoyageAI 벡터라이저를 초기화합니다.

임베딩에 대해 알아보고 사용 가능한 모델을 확인하려면 [https://docs.voyageai.com/docs/embeddings](https://docs.voyageai.com/docs/embeddings)를 방문하세요.

- **매개변수:**

    - **model** (*str*): 임베딩에 사용할 모델입니다. 기본값은 "voyage-3-large"입니다.
    - **api_config** (*Optional* *[* *Dict* *]* *,* *optional*): API 키가 들어 있는 딕셔너리입니다. 키가 없거나 비어 있으면 `VOYAGE_API_KEY` 환경 변수로 대체됩니다. 기본값은 None입니다.
    - **dtype** (*str*): 콘텐츠를 바이트 배열로 임베딩할 때 사용할 기본 데이터 타입입니다. embed()와 embed_many() 호출에서 as_buffer=True를 설정할 때 사용됩니다. 기본값은 ‘float32’입니다.
    - **cache** (*Optional* *[*[*EmbeddingsCache*](cache.md#embeddings-cache) *]*): 반복되는 항목의 성능을 높이기 위해 임베딩을 캐싱하는 선택적 EmbeddingsCache 인스턴스입니다. 기본값은 None입니다.
    - **dims** (*Annotated* *[* *int* *|* *None* *,* *FieldInfo* *(* *annotation=NoneType* *,* *required=True* *,* *metadata=* *[* *Strict* *(* *strict=True* *)* *,* *Gt* *(* *gt=0* *)* *]* *)* *]*)

- **예외:**

    - **ImportError**: voyageai 라이브러리가 설치되지 않은 경우
    - **ValueError**: API 키가 제공되지 않은 경우

### `Notes`

- 멀티모달 모델의 비디오 임베딩에는 voyageai>=0.3.6이 설치되어 있어야 하며 시스템에 ffmpeg도 설치되어 있어야 합니다. 이미지 임베딩에는 pillow가 설치되어 있어야 합니다.
- 문맥화된(`voyage-context-*`) 모델에는 voyageai>=0.5.0이 필요합니다. 각 입력 문자열은 자동 청킹과 함께 자체 문서로 전송되므로, 입력은 독립적으로 임베딩되며(입력 간 문맥화 없음) 입력당 임베딩 하나라는 계약과 캐시의 결정성이 유지됩니다. `chunk_size`(32000 토큰)보다 긴 문서는 자동으로 여러 청크로 나뉘지만 첫 번째 청크의 임베딩만 유지되고 나머지는 버려집니다. 문맥화 API는 `truncation`을 받지 않아 이 값이 전달되지 않으므로, 이러한 모델에서는 조용히 무시됩니다.
- 일반 텍스트 임베딩 경로(비문맥, 비멀티모달 모델의 `embed`/`embed_many`)는 토큰을 고려한 배치 처리를 사용합니다. 입력은 모델별 항목 상한과 모델의 요청당 토큰 제한을 모두 넘지 않는 요청으로 묶이므로, 큰 입력이 VoyageAI의 토큰 예산을 초과하지 않고 효율적으로 채워집니다.

#### `embed_image(image_path, **kwargs)`

VoyageAI의 멀티모달 API를 사용하여 (디스크 경로에 있는) 이미지를 임베딩합니다. pillow가 설치되어 있어야 합니다.

- **매개변수:**
    **image_path** (*str*)
- **반환 타입:**
    list[float] | bytes

#### `embed_video(video_path, **kwargs)`

VoyageAI의 멀티모달 API를 사용하여 (디스크 경로에 있는) 비디오를 임베딩합니다.

voyageai>=0.3.6이 설치되어 있어야 하며 시스템에 ffmpeg도 설치되어 있어야 합니다.

- **매개변수:**
    **video_path** (*str*)
- **반환 타입:**
    list[float] | bytes

#### `property is_context: bool`

문맥화된 임베딩 모델이 구성되었는지 여부입니다(voyage-context-

```
*
```

).

#### `property is_multimodal: bool`

멀티모달 모델이 구성되었는지 여부입니다.

#### `model_config: ClassVar[ConfigDict] = {'arbitrary_types_allowed': True}`

모델의 구성으로, [ConfigDict](../../../../../pydantic/api/config.md#pydantic.config.ConfigDict)를 따르는 딕셔너리여야 합니다.

#### `property type: str`

벡터라이저의 타입을 반환합니다.

## MistralAITextVectorizer

<a id="mistralaitextvectorizer-api"></a>

### `class MistralAITextVectorizer(model='mistral-embed', api_config=None, dtype='float32', cache=None, *, dims=None)`

기반 클래스: `BaseVectorizer`

MistralAITextVectorizer 클래스는 MistralAI의 API를 활용하여 텍스트 데이터의 임베딩을 생성합니다.

이 벡터라이저는 Mistral의 임베딩 API와 상호 작용하도록 설계되었으며 인증에 API 키가 필요합니다. 키는 api_config 딕셔너리에 직접 제공하거나 MISTRAL_API_KEY 환경 변수를 통해 제공할 수 있습니다. 사용자는 Mistral 웹사이트([https://console.mistral.ai/](https://console.mistral.ai/))에서 API 키를 받아야 합니다. 또한 pip install mistralai로 mistralai Python 클라이언트를 설치해야 합니다.

이 벡터라이저는 동기 작업과 비동기 작업을 모두 지원하여 텍스트를 배치로 처리하고 전처리 작업을 유연하게 다룰 수 있습니다.

반복되는 텍스트 입력의 임베딩을 생성할 때 성능을 높이기 위해 선택적으로 캐싱을 활성화할 수 있습니다.

```python
# Basic usage
vectorizer = MistralAITextVectorizer(
    model="mistral-embed",
    api_config={"api_key": "your_api_key"} # OR set MISTRAL_API_KEY in your env
)
embedding = vectorizer.embed("Hello, world!")

# With caching enabled
from redisvl.extensions.cache.embeddings import EmbeddingsCache
cache = EmbeddingsCache(name="mistral_embeddings_cache")

vectorizer = MistralAITextVectorizer(
    model="mistral-embed",
    api_config={"api_key": "your_api_key"},
    cache=cache
)

# First call will compute and cache the embedding
embedding1 = vectorizer.embed("Hello, world!")

# Second call will retrieve from cache
embedding2 = vectorizer.embed("Hello, world!")

# Asynchronous batch embedding of multiple texts
embeddings = await vectorizer.aembed_many(
    ["Hello, world!", "How are you?"],
    batch_size=2
)
```

MistralAI 벡터라이저를 초기화합니다.

- **매개변수:**

    - **model** (*str*): 임베딩에 사용할 모델입니다. 기본값은 ‘mistral-embed’입니다.
    - **api_config** (*Optional* *[* *Dict* *]* *,* *optional*): API 키가 들어 있는 딕셔너리입니다. 키가 없거나 비어 있으면 `MISTRAL_API_KEY` 환경 변수로 대체됩니다. 기본값은 None입니다.
    - **dtype** (*str*): 텍스트를 바이트 배열로 임베딩할 때 사용할 기본 데이터 타입입니다. embed()와 embed_many() 호출에서 as_buffer=True를 설정할 때 사용됩니다. 기본값은 ‘float32’입니다.
    - **cache** (*Optional* *[*[*EmbeddingsCache*](cache.md#embeddings-cache) *]*): 반복되는 텍스트의 성능을 높이기 위해 임베딩을 캐싱하는 선택적 EmbeddingsCache 인스턴스입니다. 기본값은 None입니다.
    - **dims** (*Annotated* *[* *int* *|* *None* *,* *FieldInfo* *(* *annotation=NoneType* *,* *required=True* *,* *metadata=* *[* *Strict* *(* *strict=True* *)* *,* *Gt* *(* *gt=0* *)* *]* *)* *]*)

- **예외:**

    - **ImportError**: mistralai 라이브러리가 설치되지 않은 경우
    - **ValueError**: Mistral API 키가 제공되지 않은 경우
    - **ValueError**: 유효하지 않은 dtype이 제공된 경우

#### `model_config: ClassVar[ConfigDict] = {'arbitrary_types_allowed': True}`

모델의 구성으로, [ConfigDict](../../../../../pydantic/api/config.md#pydantic.config.ConfigDict)를 따르는 딕셔너리여야 합니다.

#### `property type: str`

벡터라이저의 타입을 반환합니다.
