<!-- 원문: https://docs.ragas.io/en/stable/references/tokenizers/ | Ragas 0.4.4 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 토크나이저

Ragas는 지식 그래프 작업과 테스트 데이터 생성 중에 텍스트를 분할하기 위한 여러 토크나이저 구현을 지원합니다.

## 개요

지식 그래프 노드에서 프로퍼티를 추출할 때 텍스트는 토큰 한도에 따라 청크로 나뉩니다. 기본적으로 Ragas는 tiktoken(OpenAI의 토크나이저)을 사용하지만, 오픈 소스 모델과의 호환성을 높이기 위해 HuggingFace 토크나이저를 사용할 수도 있습니다.

## 사용할 수 있는 토크나이저

### TiktokenWrapper

OpenAI의 tiktoken 토크나이저를 위한 래퍼입니다. 기본 토크나이저입니다.

```python
from ragas import TiktokenWrapper

# Using default encoding (o200k_base)
tokenizer = TiktokenWrapper()

# Using a specific encoding
tokenizer = TiktokenWrapper(encoding_name="cl100k_base")

# Using encoding for a specific model
tokenizer = TiktokenWrapper(model_name="gpt-4")
```

### HuggingFaceTokenizer

HuggingFace transformers 토크나이저를 위한 래퍼입니다. 오픈 소스 모델로 작업할 때 사용하세요.

```python
from ragas import HuggingFaceTokenizer

# Load tokenizer for a specific model
tokenizer = HuggingFaceTokenizer(model_name="meta-llama/Llama-2-7b-hf")

# Use a pre-initialized tokenizer
from transformers import AutoTokenizer

hf_tokenizer = AutoTokenizer.from_pretrained("mistralai/Mistral-7B-v0.1")
tokenizer = HuggingFaceTokenizer(tokenizer=hf_tokenizer)
```

**참고:** HuggingFace 토크나이저에는 `transformers` 패키지가 필요합니다. 다음과 같이 설치하세요.
```sh
pip install transformers
# or
uv add transformers
```

### 팩토리 함수

토크나이저를 간단히 만들려면 `get_tokenizer()`를 사용하세요.

```python
from ragas import get_tokenizer

# Default tiktoken tokenizer
tokenizer = get_tokenizer()

# Tiktoken for a specific model
tokenizer = get_tokenizer("tiktoken", model_name="gpt-4")

# HuggingFace tokenizer
tokenizer = get_tokenizer("huggingface", model_name="meta-llama/Llama-2-7b-hf")
```

## 사용자 지정 토크나이저 사용하기

### LLM 기반 추출기와 함께 사용하기

모든 LLM 기반 추출기는 `tokenizer` 매개변수를 받습니다.

```python
from ragas import HuggingFaceTokenizer
from ragas.testset.transforms import (
    SummaryExtractor,
    KeyphrasesExtractor,
    HeadlinesExtractor,
)

# Create a HuggingFace tokenizer for your model
tokenizer = HuggingFaceTokenizer(model_name="meta-llama/Llama-2-7b-hf")

# Use it with extractors
summary_extractor = SummaryExtractor(llm=your_llm, tokenizer=tokenizer)
keyphrase_extractor = KeyphrasesExtractor(llm=your_llm, tokenizer=tokenizer)
headlines_extractor = HeadlinesExtractor(llm=your_llm, tokenizer=tokenizer)
```

### 사용자 지정 토크나이저 구현

`BaseTokenizer`를 확장해 자신만의 토크나이저를 만들 수 있습니다.

```python
from ragas.tokenizers import BaseTokenizer

class MyCustomTokenizer(BaseTokenizer):
    def __init__(self, ...):
        # Initialize your tokenizer
        pass

    def encode(self, text: str) -> list[int]:
        # Return token IDs
        pass

    def decode(self, tokens: list[int]) -> str:
        # Return decoded text
        pass
```

## API 레퍼런스

<a id="ragas.tokenizers"></a>

Ragas를 위한 토크나이저 추상화입니다.

이 모듈은 tiktoken(OpenAI) 토크나이저와 HuggingFace 토크나이저를 모두 지원하며, 여러 토크나이저 구현에 대한 통합된 인터페이스를 제공합니다.

## `BaseTokenizer` {#ragas.tokenizers.BaseTokenizer}

기반 클래스: `ABC`

토크나이저의 추상 기반 클래스입니다.

### `encode` {#ragas.tokenizers.BaseTokenizer.encode}

`abstractmethod`

```python
encode(text: str) -> t.List[int]
```

텍스트를 토큰 ID로 인코딩합니다.

[`ragas/tokenizers.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/tokenizers.py#L19-L22)의 소스 코드

### `decode` {#ragas.tokenizers.BaseTokenizer.decode}

`abstractmethod`

```python
decode(tokens: t.List[int]) -> str
```

토큰 ID를 다시 텍스트로 디코딩합니다.

[`ragas/tokenizers.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/tokenizers.py#L24-L27)의 소스 코드

### `count_tokens` {#ragas.tokenizers.BaseTokenizer.count_tokens}

```python
count_tokens(text: str) -> int
```

텍스트의 토큰 수를 셉니다.

[`ragas/tokenizers.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/tokenizers.py#L29-L31)의 소스 코드

## `TiktokenWrapper` {#ragas.tokenizers.TiktokenWrapper}

```python
TiktokenWrapper(
    encoding: t.Optional[tiktoken.Encoding] = None,
    model_name: t.Optional[str] = None,
    encoding_name: t.Optional[str] = None,
)
```

기반 클래스: `BaseTokenizer`

tiktoken 인코딩(OpenAI 토크나이저)을 위한 래퍼입니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `encoding` | `tiktoken.Encoding` | 미리 초기화된 tiktoken 인코딩입니다. | `None` |
| `model_name` | `str` | 인코딩을 가져올 모델 이름입니다(예: "gpt-4", "gpt-3.5-turbo"). | `None` |
| `encoding_name` | `str` | 인코딩 이름입니다(예: "cl100k_base", "o200k_base"). | `None` |
| `If` |  |  | *필수* |

[`ragas/tokenizers.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/tokenizers.py#L37-L64)의 소스 코드

### `encoding` {#ragas.tokenizers.TiktokenWrapper.encoding}

`property`

```python
encoding: tiktoken.Encoding
```

내부의 tiktoken 인코딩에 접근합니다.

## `HuggingFaceTokenizer` {#ragas.tokenizers.HuggingFaceTokenizer}

```python
HuggingFaceTokenizer(
    tokenizer: t.Optional[t.Any] = None,
    model_name: t.Optional[str] = None,
)
```

기반 클래스: `BaseTokenizer`

HuggingFace 토크나이저를 위한 래퍼입니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `tokenizer` | `PreTrainedTokenizer or PreTrainedTokenizerFast` | 미리 초기화된 HuggingFace 토크나이저입니다. | `None` |
| `model_name` | `str` | 토크나이저를 로드할 모델 이름 또는 경로입니다(예: "meta-llama/Llama-2-7b"). | `None` |
| `One` |  |  | *필수* |

[`ragas/tokenizers.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/tokenizers.py#L81-L110)의 소스 코드

### `tokenizer` {#ragas.tokenizers.HuggingFaceTokenizer.tokenizer}

`property`

```python
tokenizer: t.Any
```

내부의 HuggingFace 토크나이저에 접근합니다.

## `get_default_tokenizer` {#ragas.tokenizers.get_default_tokenizer}

```python
get_default_tokenizer() -> TiktokenWrapper
```

기본 토크나이저를 가져옵니다. 처음 접근할 때 지연 생성합니다.

[`ragas/tokenizers.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/tokenizers.py#L128-L133)의 소스 코드

## `get_tokenizer` {#ragas.tokenizers.get_tokenizer}

```python
get_tokenizer(
    tokenizer_type: str = 'tiktoken',
    model_name: t.Optional[str] = None,
    encoding_name: t.Optional[str] = None,
) -> BaseTokenizer
```

토크나이저 인스턴스를 가져오는 팩토리 함수입니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `tokenizer_type` | `str` | 토크나이저의 유형입니다. "tiktoken" 또는 "huggingface"입니다. | `'tiktoken'` |
| `model_name` | `str` | 토크나이저의 모델 이름입니다. | `None` |
| `encoding_name` | `str` | 인코딩 이름입니다(tiktoken에만 해당). | `None` |

**반환:**

| 타입 | 설명 |
| --- | --- |
| `BaseTokenizer` | 토크나이저 인스턴스입니다. |

**예제:**

```pycon
>>> # Get default tiktoken tokenizer
>>> tokenizer = get_tokenizer()
```

```pycon
>>> # Get tiktoken for a specific model
>>> tokenizer = get_tokenizer("tiktoken", model_name="gpt-4")
```

```pycon
>>> # Get HuggingFace tokenizer
>>> tokenizer = get_tokenizer("huggingface", model_name="meta-llama/Llama-2-7b")
```

[`ragas/tokenizers.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/tokenizers.py#L160-L200)의 소스 코드

