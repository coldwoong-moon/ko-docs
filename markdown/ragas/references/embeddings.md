<!-- 원문: https://docs.ragas.io/en/stable/references/embeddings/ | Ragas 0.4.4 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->


<a id="ragas.embeddings"></a>

<a id="ragas.embeddings.openai_provider.OpenAIEmbeddings"></a>

## `OpenAIEmbeddings` {#ragas.embeddings.OpenAIEmbeddings}

```python
OpenAIEmbeddings(
    client: t.Any,
    model: str = 'text-embedding-3-small',
    cache: t.Optional[CacheInterface] = None,
)
```

기반 클래스: `BaseRagasEmbedding`

배치 최적화를 갖춘 OpenAI 임베딩 구현입니다.

동기 및 비동기 OpenAI 클라이언트를 자동으로 감지해 모두 지원합니다. 더 나은 성능을 위해 최적화된 배치 처리를 제공합니다.

[`ragas/embeddings/openai_provider.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/embeddings/openai_provider.py#L21-L30)의 소스 코드

<a id="ragas.embeddings.openai_provider.OpenAIEmbeddings.embed_text"></a>

### `embed_text` {#ragas.embeddings.OpenAIEmbeddings.embed_text}

```python
embed_text(text: str, **kwargs: t.Any) -> t.List[float]
```

OpenAI를 사용해 단일 텍스트를 임베딩합니다.

비동기 클라이언트의 경우 적절한 이벤트 루프에서 비동기 메서드를 실행합니다.

[`ragas/embeddings/openai_provider.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/embeddings/openai_provider.py#L32-L55)의 소스 코드

<a id="ragas.embeddings.openai_provider.OpenAIEmbeddings.aembed_text"></a>

### `aembed_text` {#ragas.embeddings.OpenAIEmbeddings.aembed_text}

`async`

```python
aembed_text(text: str, **kwargs: t.Any) -> t.List[float]
```

OpenAI를 사용해 단일 텍스트를 비동기로 임베딩합니다.

[`ragas/embeddings/openai_provider.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/embeddings/openai_provider.py#L57-L79)의 소스 코드

<a id="ragas.embeddings.openai_provider.OpenAIEmbeddings.embed_texts"></a>

### `embed_texts` {#ragas.embeddings.OpenAIEmbeddings.embed_texts}

```python
embed_texts(texts: t.List[str], **kwargs: t.Any) -> t.List[t.List[float]]
```

최적화를 위해 OpenAI의 배치 API를 사용해 여러 텍스트를 임베딩합니다.

[`ragas/embeddings/openai_provider.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/embeddings/openai_provider.py#L81-L106)의 소스 코드

<a id="ragas.embeddings.openai_provider.OpenAIEmbeddings.aembed_texts"></a>

### `aembed_texts` {#ragas.embeddings.OpenAIEmbeddings.aembed_texts}

`async`

```python
aembed_texts(texts: t.List[str], **kwargs: t.Any) -> t.List[t.List[float]]
```

OpenAI의 배치 API를 사용해 여러 텍스트를 비동기로 임베딩합니다.

[`ragas/embeddings/openai_provider.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/embeddings/openai_provider.py#L108-L136)의 소스 코드

<a id="ragas.embeddings.huggingface_provider.HuggingFaceEmbeddings"></a>

## `HuggingFaceEmbeddings` {#ragas.embeddings.HuggingFaceEmbeddings}

```python
HuggingFaceEmbeddings(
    model: str,
    use_api: bool = False,
    api_key: t.Optional[str] = None,
    device: t.Optional[str] = None,
    normalize_embeddings: bool = True,
    batch_size: int = 32,
    cache: t.Optional[CacheInterface] = None,
    **model_kwargs: t.Any,
)
```

기반 클래스: `BaseRagasEmbedding`

로컬 모델과 API 기반 모델을 모두 지원하는 HuggingFace 임베딩입니다.

로컬 모델에는 sentence-transformers를, 호스팅된 모델에는 HuggingFace API를 지원합니다. 효율적인 배치 처리와 캐싱을 제공합니다.

[`ragas/embeddings/huggingface_provider.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/embeddings/huggingface_provider.py#L21-L44)의 소스 코드

<a id="ragas.embeddings.huggingface_provider.HuggingFaceEmbeddings.embed_text"></a>

### `embed_text` {#ragas.embeddings.HuggingFaceEmbeddings.embed_text}

```python
embed_text(text: str, **kwargs: t.Any) -> t.List[float]
```

HuggingFace를 사용해 단일 텍스트를 임베딩합니다.

[`ragas/embeddings/huggingface_provider.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/embeddings/huggingface_provider.py#L75-L80)의 소스 코드

<a id="ragas.embeddings.huggingface_provider.HuggingFaceEmbeddings.aembed_text"></a>

### `aembed_text` {#ragas.embeddings.HuggingFaceEmbeddings.aembed_text}

`async`

```python
aembed_text(text: str, **kwargs: t.Any) -> t.List[float]
```

HuggingFace를 사용해 단일 텍스트를 비동기로 임베딩합니다.

[`ragas/embeddings/huggingface_provider.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/embeddings/huggingface_provider.py#L97-L102)의 소스 코드

<a id="ragas.embeddings.huggingface_provider.HuggingFaceEmbeddings.embed_texts"></a>

### `embed_texts` {#ragas.embeddings.HuggingFaceEmbeddings.embed_texts}

```python
embed_texts(texts: t.List[str], **kwargs: t.Any) -> t.List[t.List[float]]
```

HuggingFace를 사용해 여러 텍스트를 배치로 임베딩합니다.

[`ragas/embeddings/huggingface_provider.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/embeddings/huggingface_provider.py#L109-L118)의 소스 코드

<a id="ragas.embeddings.huggingface_provider.HuggingFaceEmbeddings.aembed_texts"></a>

### `aembed_texts` {#ragas.embeddings.HuggingFaceEmbeddings.aembed_texts}

`async`

```python
aembed_texts(texts: t.List[str], **kwargs: t.Any) -> t.List[t.List[float]]
```

HuggingFace를 사용해 여러 텍스트를 비동기로 임베딩합니다.

[`ragas/embeddings/huggingface_provider.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/embeddings/huggingface_provider.py#L152-L163)의 소스 코드

<a id="ragas.embeddings.litellm_provider.LiteLLMEmbeddings"></a>

## `LiteLLMEmbeddings` {#ragas.embeddings.LiteLLMEmbeddings}

```python
LiteLLMEmbeddings(
    model: str,
    api_key: t.Optional[str] = None,
    api_base: t.Optional[str] = None,
    api_version: t.Optional[str] = None,
    timeout: int = 600,
    max_retries: int = 3,
    batch_size: t.Optional[int] = None,
    cache: t.Optional[CacheInterface] = None,
    **litellm_params: t.Any,
)
```

기반 클래스: `BaseRagasEmbedding`

LiteLLM을 사용하는 범용 임베딩 인터페이스입니다.

OpenAI, Azure, Google, Cohere, Anthropic 등 100개가 넘는 모델을 지원합니다. 지능형 배치 처리와 제공자별 최적화를 제공합니다.

[`ragas/embeddings/litellm_provider.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/embeddings/litellm_provider.py#L21-L42)의 소스 코드

<a id="ragas.embeddings.litellm_provider.LiteLLMEmbeddings.embed_text"></a>

### `embed_text` {#ragas.embeddings.LiteLLMEmbeddings.embed_text}

```python
embed_text(text: str, **kwargs: t.Any) -> t.List[float]
```

LiteLLM을 사용해 단일 텍스트를 임베딩합니다.

[`ragas/embeddings/litellm_provider.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/embeddings/litellm_provider.py#L63-L67)의 소스 코드

<a id="ragas.embeddings.litellm_provider.LiteLLMEmbeddings.aembed_text"></a>

### `aembed_text` {#ragas.embeddings.LiteLLMEmbeddings.aembed_text}

`async`

```python
aembed_text(text: str, **kwargs: t.Any) -> t.List[float]
```

LiteLLM을 사용해 단일 텍스트를 비동기로 임베딩합니다.

[`ragas/embeddings/litellm_provider.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/embeddings/litellm_provider.py#L69-L73)의 소스 코드

<a id="ragas.embeddings.litellm_provider.LiteLLMEmbeddings.embed_texts"></a>

### `embed_texts` {#ragas.embeddings.LiteLLMEmbeddings.embed_texts}

```python
embed_texts(texts: t.List[str], **kwargs: t.Any) -> t.List[t.List[float]]
```

LiteLLM을 사용해 지능형 배치 처리로 여러 텍스트를 임베딩합니다.

[`ragas/embeddings/litellm_provider.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/embeddings/litellm_provider.py#L75-L89)의 소스 코드

<a id="ragas.embeddings.litellm_provider.LiteLLMEmbeddings.aembed_texts"></a>

### `aembed_texts` {#ragas.embeddings.LiteLLMEmbeddings.aembed_texts}

`async`

```python
aembed_texts(texts: t.List[str], **kwargs: t.Any) -> t.List[t.List[float]]
```

LiteLLM을 사용해 지능형 배치 처리로 여러 텍스트를 비동기로 임베딩합니다.

[`ragas/embeddings/litellm_provider.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/embeddings/litellm_provider.py#L91-L107)의 소스 코드

<a id="ragas.embeddings.google_provider.GoogleEmbeddings"></a>

## `GoogleEmbeddings` {#ragas.embeddings.GoogleEmbeddings}

```python
GoogleEmbeddings(
    client: t.Optional[t.Any] = None,
    model: str = 'gemini-embedding-001',
    use_vertex: bool = False,
    project_id: t.Optional[str] = None,
    location: t.Optional[str] = 'us-central1',
    cache: t.Optional[CacheInterface] = None,
    **kwargs: t.Any,
)
```

기반 클래스: `BaseRagasEmbedding`

Vertex AI 또는 Google AI(Gemini)를 사용하는 Google 임베딩입니다.

Vertex AI와 Google AI(Gemini) 임베딩 모델을 모두 지원합니다. Vertex AI에는 google-cloud-aiplatform 패키지가 필요합니다. Google AI의 경우 다음 두 가지를 모두 지원합니다.

- 새 SDK(google-genai): 권장됩니다. genai.Client()를 사용합니다
- 이전 SDK(google-generativeai): 사용 중단되었습니다(지원 종료 2025년 8월)

client 매개변수는 유연합니다.

- 새 SDK의 경우: genai.Client(api_key="...") 인스턴스
- 이전 SDK의 경우: None(자동 임포트), genai 모듈 또는 GenerativeModel 인스턴스
- Vertex의 경우: 구성된 vertex 클라이언트여야 합니다

참고: LLM 생성과 달리 임베딩은 두 SDK 모두에서 올바르게 작동합니다. 알려진 instructor 안전 설정 문제(github.com/567-labs/instructor/issues/1658)는 LLM 생성에만 영향을 미치며 임베딩에는 영향을 미치지 않습니다.

예제:

    # New SDK (google-genai) - recommended
    from google import genai
    client = genai.Client(api_key="...")
    embeddings = GoogleEmbeddings(client=client, model="gemini-embedding-001")

```python
# Old SDK (google-generativeai) - deprecated
import google.generativeai as genai
genai.configure(api_key="...")
embeddings = GoogleEmbeddings(client=genai, model="text-embedding-004")

# Auto-import (tries new SDK first, falls back to old)
embeddings = GoogleEmbeddings(model="text-embedding-004")
```

[`ragas/embeddings/google_provider.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/embeddings/google_provider.py#L49-L71)의 소스 코드

<a id="ragas.embeddings.google_provider.GoogleEmbeddings.embed_text"></a>

### `embed_text` {#ragas.embeddings.GoogleEmbeddings.embed_text}

```python
embed_text(text: str, **kwargs: t.Any) -> t.List[float]
```

Google의 임베딩 서비스를 사용해 단일 텍스트를 임베딩합니다.

[`ragas/embeddings/google_provider.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/embeddings/google_provider.py#L206-L211)의 소스 코드

<a id="ragas.embeddings.google_provider.GoogleEmbeddings.aembed_text"></a>

### `aembed_text` {#ragas.embeddings.GoogleEmbeddings.aembed_text}

`async`

```python
aembed_text(text: str, **kwargs: t.Any) -> t.List[float]
```

Google의 임베딩 서비스를 사용해 단일 텍스트를 비동기로 임베딩합니다.

Google의 SDK는 네이티브 비동기 지원을 제공하지 않으므로 ThreadPoolExecutor를 사용합니다.

[`ragas/embeddings/google_provider.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/embeddings/google_provider.py#L249-L254)의 소스 코드

<a id="ragas.embeddings.google_provider.GoogleEmbeddings.embed_texts"></a>

### `embed_texts` {#ragas.embeddings.GoogleEmbeddings.embed_texts}

```python
embed_texts(texts: t.List[str], **kwargs: t.Any) -> t.List[t.List[float]]
```

Google의 임베딩 서비스를 사용해 여러 텍스트를 임베딩합니다.

[`ragas/embeddings/google_provider.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/embeddings/google_provider.py#L256-L265)의 소스 코드

<a id="ragas.embeddings.google_provider.GoogleEmbeddings.aembed_texts"></a>

### `aembed_texts` {#ragas.embeddings.GoogleEmbeddings.aembed_texts}

`async`

```python
aembed_texts(texts: t.List[str], **kwargs: t.Any) -> t.List[t.List[float]]
```

Google의 임베딩 서비스를 사용해 여러 텍스트를 비동기로 임베딩합니다.

[`ragas/embeddings/google_provider.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/embeddings/google_provider.py#L303-L311)의 소스 코드

<a id="ragas.embeddings.haystack_wrapper.HaystackEmbeddingsWrapper"></a>

## `HaystackEmbeddingsWrapper` {#ragas.embeddings.HaystackEmbeddingsWrapper}

```python
HaystackEmbeddingsWrapper(
    embedder: t.Union[AzureOpenAITextEmbedder, HuggingFaceAPITextEmbedder, OpenAITextEmbedder, SentenceTransformersTextEmbedder],
    run_config: t.Optional[RunConfig] = None,
    cache: t.Optional[CacheInterface] = None,
)
```

기반 클래스: `BaseRagasEmbeddings`

Ragas 프레임워크 안에서 Haystack 임베더를 사용하기 위한 래퍼입니다.

이 클래스를 사용하면 동기 메서드와 비동기 메서드(`embed_query`/`embed_documents`와 `aembed_query`/`aembed_documents`)를 모두 사용해 Haystack 임베더로 임베딩을 생성할 수 있습니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `embedder` | `AzureOpenAITextEmbedder \| HuggingFaceAPITextEmbedder \| OpenAITextEmbedder \| SentenceTransformersTextEmbedder` | 지원되는 Haystack 임베더 클래스의 인스턴스입니다. | *필수* |
| `run_config` | `RunConfig` | 임베딩 실행 설정을 관리하는 구성 객체입니다. 기본값은 None입니다. | `None` |
| `cache` | `CacheInterface` | 임베딩 결과를 저장하고 가져오기 위한 캐시 인스턴스입니다. 기본값은 None입니다. | `None` |

[`ragas/embeddings/haystack_wrapper.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/embeddings/haystack_wrapper.py#L43-L101)의 소스 코드

<a id="ragas.embeddings.base.BaseRagasEmbedding"></a>

## `BaseRagasEmbedding` {#ragas.embeddings.BaseRagasEmbedding}

```python
BaseRagasEmbedding(cache: t.Optional[CacheInterface] = None)
```

기반 클래스: `ABC`

Ragas 임베딩 구현을 위한 최신 추상 기반 클래스입니다.

이 클래스는 다양한 제공자를 사용해 텍스트를 임베딩하기 위한 일관된 인터페이스를 제공합니다. 구현은 단일 텍스트를 임베딩하는 동기 메서드와 비동기 메서드를 모두 제공해야 하며, 배치 메서드는 자동으로 제공됩니다.

인수:  
    cache: 임베딩을 캐시하기 위한 선택적 캐시 백엔드입니다. 영구 캐싱에는 DiskCacheBackend()를 사용하세요.

[`ragas/embeddings/base.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/embeddings/base.py#L37-L48)의 소스 코드

<a id="ragas.embeddings.base.BaseRagasEmbedding.embed_text"></a>

### `embed_text` {#ragas.embeddings.BaseRagasEmbedding.embed_text}

`abstractmethod`

```python
embed_text(text: str, **kwargs: t.Any) -> t.List[float]
```

단일 텍스트를 임베딩합니다.

인수:  
    text: 임베딩할 텍스트  
    **kwargs: 임베딩 호출에 사용할 추가 인수

반환:  
    임베딩을 나타내는 float 리스트

[`ragas/embeddings/base.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/embeddings/base.py#L50-L61)의 소스 코드

<a id="ragas.embeddings.base.BaseRagasEmbedding.aembed_text"></a>

### `aembed_text` {#ragas.embeddings.BaseRagasEmbedding.aembed_text}

`abstractmethod` `async`

```python
aembed_text(text: str, **kwargs: t.Any) -> t.List[float]
```

단일 텍스트를 비동기로 임베딩합니다.

인수:  
    text: 임베딩할 텍스트  
    **kwargs: 임베딩 호출에 사용할 추가 인수

반환:  
    임베딩을 나타내는 float 리스트

[`ragas/embeddings/base.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/embeddings/base.py#L63-L74)의 소스 코드

<a id="ragas.embeddings.base.BaseRagasEmbedding.embed_texts"></a>

### `embed_texts` {#ragas.embeddings.BaseRagasEmbedding.embed_texts}

```python
embed_texts(texts: t.List[str], **kwargs: t.Any) -> t.List[t.List[float]]
```

여러 텍스트를 임베딩합니다.

기본 구현은 텍스트를 하나씩 처리합니다. 배치 최적화를 하려면 재정의하세요.

인수:  
    texts: 임베딩할 텍스트의 리스트  
    **kwargs: 임베딩 호출에 사용할 추가 인수

반환:  
    입력 텍스트마다 하나씩 있는 임베딩의 리스트

[`ragas/embeddings/base.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/embeddings/base.py#L76-L90)의 소스 코드

<a id="ragas.embeddings.base.BaseRagasEmbedding.aembed_texts"></a>

### `aembed_texts` {#ragas.embeddings.BaseRagasEmbedding.aembed_texts}

`async`

```python
aembed_texts(texts: t.List[str], **kwargs: t.Any) -> t.List[t.List[float]]
```

여러 텍스트를 비동기로 임베딩합니다.

기본 구현은 텍스트를 동시에 처리합니다. 배치 최적화를 하려면 재정의하세요.

인수:  
    texts: 임베딩할 텍스트의 리스트  
    **kwargs: 임베딩 호출에 사용할 추가 인수

반환:  
    입력 텍스트마다 하나씩 있는 임베딩의 리스트

[`ragas/embeddings/base.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/embeddings/base.py#L92-L109)의 소스 코드

<a id="ragas.embeddings.base.BaseRagasEmbeddings"></a>

## `BaseRagasEmbeddings` {#ragas.embeddings.BaseRagasEmbeddings}

```python
BaseRagasEmbeddings(cache: t.Optional[CacheInterface] = None)
```

기반 클래스: `Embeddings`, `ABC`

Ragas 임베딩의 추상 기반 클래스입니다.

이 클래스는 Embeddings 클래스를 확장하며, 텍스트를 임베딩하고 실행 구성을 관리하는 메서드를 제공합니다.

어트리뷰트:  
    run_config (RunConfig): 임베딩 작업을 실행하기 위한 구성입니다.

[`ragas/embeddings/base.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/embeddings/base.py#L197-L208)의 소스 코드

<a id="ragas.embeddings.base.BaseRagasEmbeddings.embed_text"></a>

### `embed_text` {#ragas.embeddings.BaseRagasEmbeddings.embed_text}

`async`

```python
embed_text(text: str, is_async=True) -> t.List[float]
```

단일 텍스트 문자열을 임베딩합니다.

[`ragas/embeddings/base.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/embeddings/base.py#L210-L215)의 소스 코드

<a id="ragas.embeddings.base.BaseRagasEmbeddings.embed_texts"></a>

### `embed_texts` {#ragas.embeddings.BaseRagasEmbeddings.embed_texts}

`async`

```python
embed_texts(texts: t.List[str], is_async: bool = True) -> t.List[t.List[float]]
```

여러 텍스트를 임베딩합니다.

[`ragas/embeddings/base.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/embeddings/base.py#L217-L233)의 소스 코드

<a id="ragas.embeddings.base.BaseRagasEmbeddings.set_run_config"></a>

### `set_run_config` {#ragas.embeddings.BaseRagasEmbeddings.set_run_config}

```python
set_run_config(run_config: RunConfig)
```

임베딩 작업의 실행 구성을 설정합니다.

[`ragas/embeddings/base.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/embeddings/base.py#L241-L245)의 소스 코드

<a id="ragas.embeddings.base.HuggingfaceEmbeddings"></a>

## `HuggingfaceEmbeddings` {#ragas.embeddings.HuggingfaceEmbeddings}

```python
HuggingfaceEmbeddings(cache: t.Optional[CacheInterface] = None)
```

기반 클래스: `BaseRagasEmbeddings`

사전 훈련된 모델을 사용해 임베딩을 생성하는 Hugging Face 임베딩 클래스입니다.

이 클래스는 Hugging Face 모델을 로드하고 사용해 텍스트 입력의 임베딩을 생성하는 기능을 제공합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `model_name` | `str` | 사용할 사전 훈련된 모델의 이름입니다. 기본값은 DEFAULT_MODEL_NAME입니다. | *필수* |
| `cache_folder` | `str` | 다운로드한 모델을 저장할 경로입니다. SENTENCE_TRANSFORMERS_HOME 환경 변수로도 설정할 수 있습니다. | *필수* |
| `model_kwargs` | `dict` | 모델에 전달할 추가 키워드 인수입니다. | *필수* |
| `encode_kwargs` | `dict` | 인코딩 메서드에 전달할 추가 키워드 인수입니다. | *필수* |

**어트리뷰트:**

| 이름 | 타입 | 설명 |
| --- | --- | --- |
| `model` | `Union[SentenceTransformer, CrossEncoder]` | 로드된 Hugging Face 모델입니다. |
| `is_cross_encoder` | `bool` | 모델이 크로스 인코더인지 나타내는 플래그입니다. |

**함수:**

| 이름 | 설명 |
| --- | --- |
| `embed_query` | 단일 쿼리 텍스트를 임베딩합니다. |
| `embed_documents` | 여러 문서를 임베딩합니다. |
| `predict` | 크로스 인코더 모델을 사용해 예측합니다. |

!!! note "참고"
    이 클래스를 사용하려면 `sentence_transformers`와 `transformers` 패키지가 설치되어 있어야 합니다.

**예제:**

```pycon
>>> embeddings = HuggingfaceEmbeddings(model_name="bert-base-uncased")
>>> query_embedding = embeddings.embed_query("What is the capital of France?")
>>> doc_embeddings = embeddings.embed_documents(["Paris is the capital of France.", "London is the capital of the UK."])
```

[`ragas/embeddings/base.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/embeddings/base.py#L197-L208)의 소스 코드

<a id="ragas.embeddings.base.HuggingfaceEmbeddings.embed_query"></a>

### `embed_query` {#ragas.embeddings.HuggingfaceEmbeddings.embed_query}

```python
embed_query(text: str) -> t.List[float]
```

단일 쿼리 텍스트를 임베딩합니다.

[`ragas/embeddings/base.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/embeddings/base.py#L485-L489)의 소스 코드

<a id="ragas.embeddings.base.HuggingfaceEmbeddings.embed_documents"></a>

### `embed_documents` {#ragas.embeddings.HuggingfaceEmbeddings.embed_documents}

```python
embed_documents(texts: t.List[str]) -> t.List[t.List[float]]
```

여러 문서를 임베딩합니다.

[`ragas/embeddings/base.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/embeddings/base.py#L491-L506)의 소스 코드

<a id="ragas.embeddings.base.HuggingfaceEmbeddings.predict"></a>

### `predict` {#ragas.embeddings.HuggingfaceEmbeddings.predict}

```python
predict(texts: t.List[t.List[str]]) -> t.List[t.List[float]]
```

크로스 인코더 모델을 사용해 예측합니다.

[`ragas/embeddings/base.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/embeddings/base.py#L508-L522)의 소스 코드

## `embedding_factory` {#ragas.embeddings.embedding_factory}

```python
embedding_factory(*args, **kwargs)
```

사용 중단됨: base 모듈의 embedding_factory를 직접 사용하세요.

[`ragas/embeddings/__init__.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/embeddings/__init__.py#L39-L50)의 소스 코드

<a id="ragas.embeddings.utils.batch_texts"></a>

## `batch_texts` {#ragas.embeddings.batch_texts}

```python
batch_texts(texts: t.List[str], batch_size: int) -> t.List[t.List[str]]
```

텍스트 리스트를 더 작은 청크로 나누어 배치로 만듭니다.

인수:  
    texts: 배치로 만들 텍스트의 리스트  
    batch_size: 각 배치의 크기

반환:  
    배치의 리스트. 각 배치는 텍스트의 리스트입니다

[`ragas/embeddings/utils.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/embeddings/utils.py#L89-L105)의 소스 코드

<a id="ragas.embeddings.utils.get_optimal_batch_size"></a>

## `get_optimal_batch_size` {#ragas.embeddings.get_optimal_batch_size}

```python
get_optimal_batch_size(provider: str, model: str) -> int
```

제공자/모델 조합에 가장 적합한 배치 크기를 가져옵니다.

인수:  
    provider: 임베딩 제공자  
    model: 모델 이름

반환:  
    제공자/모델에 가장 적합한 배치 크기

[`ragas/embeddings/utils.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/embeddings/utils.py#L108-L130)의 소스 코드

<a id="ragas.embeddings.utils.validate_texts"></a>

## `validate_texts` {#ragas.embeddings.validate_texts}

```python
validate_texts(texts: t.Union[str, t.List[str]]) -> t.List[str]
```

텍스트 입력을 검증하고 정규화합니다.

인수:  
    texts: 단일 텍스트 또는 텍스트의 리스트

반환:  
    검증된 텍스트의 리스트

예외:  
    ValueError: 텍스트가 유효하지 않은 경우

[`ragas/embeddings/utils.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/embeddings/utils.py#L133-L160)의 소스 코드

