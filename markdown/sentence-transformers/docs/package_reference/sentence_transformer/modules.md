<!-- 원문: https://www.sbert.net/docs/package_reference/sentence_transformer/modules.html | Sentence Transformers 6.3.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 모듈

`sentence_transformers.sentence_transformer.modules`는 SentenceTransformer 모델을 처음부터 만드는 데 사용할 수 있는 여러 구성 요소, 즉 모듈을 정의합니다. 자세한 내용은 [사용자 지정 모델 만들기](../../sentence_transformer/usage/custom_models.md)를 참고하세요.

[Base > 모듈](../base/modules.md)에 있는 `sentence_transformers.base.modules`의 모듈도 참고하세요.

## 주요 모듈


### `Pooling` {#sentence_transformers.sentence_transformer.modules.Pooling}

```python
class sentence_transformers.sentence_transformer.modules.Pooling(
    embedding_dimension: int,
    pooling_mode: PoolingMode | tuple[PoolingMode, ...] | list[PoolingMode] = 'mean',
    include_prompt: bool = True,
)
```

기반 클래스: `Module`

토큰 임베딩에 풀링을 수행해 고정 크기 문장 임베딩을 생성합니다.

가변 길이 토큰 임베딩에서 고정 크기 문장 임베딩을 생성합니다. 여러 풀링 전략을 지원하며, 모드 이름의 튜플을 전달해 전략을 결합할 수도 있습니다.

**매개변수**

- **`embedding_dimension`**: 입력 토큰 임베딩의 차원 수입니다.
- **`pooling_mode`**: 사용할 풀링 전략입니다. 단일 모드 이름(`str`)이거나, 여러 풀링 표현을 연결하기 위한 모드 이름의 튜플/리스트일 수 있습니다. 유효한 모드는 `"cls"`, `"max"`, `"mean"`, `"mean_sqrt_len_tokens"`, `"weightedmean"`, `"lasttoken"`입니다. 기본값은 `"mean"`입니다. `"weightedmean"`의 경우 위치 가중치는 패딩이 아닌 첫 번째 토큰에서 시작합니다. 프롬프트를 제외해도 나머지 토큰의 원래 위치 가중치는 유지됩니다.
- **`include_prompt`**: `False`이면 프롬프트 토큰을 풀링에서 제외합니다. 풀링된 표현에 프롬프트를 포함하지 않아야 하는 [INSTRUCTOR](https://huggingface.co/hkunlp/instructor-large) 같은 모델에 유용합니다. 기본값은 `True`입니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/sentence_transformer/modules/pooling.py#L70-L344)


### `Normalize` {#sentence_transformers.sentence_transformer.modules.Normalize}

```python
class sentence_transformers.sentence_transformer.modules.Normalize(
    module_input_name: str = 'sentence_embedding',
    module_output_name: str | None = None,
)
```

기반 클래스: `Module`

특징 키 중 하나에 있는 임베딩을 단위 길이가 되도록 L2 정규화합니다.

기본적으로 [`Pooling`](#sentence_transformers.sentence_transformer.modules.Pooling) 레이어가 생성한, 풀링된 `sentence_embedding`에 대해 작동합니다. 대신 토큰 수준 임베딩을 정규화하려면 `module_input_name="token_embeddings"`를 전달하세요. 이는 MaxSim으로 점수를 매기는 다중 벡터/ColBERT 스타일 모델에 유용합니다(MaxSim은 내적이 `[-1, 1]` 범위의 코사인 유사도가 되도록 L2 정규화된 행을 기대합니다).

**매개변수**

- **`module_input_name`**: 특징 딕셔너리에서 정규화할 키입니다. 기본값은 `"sentence_embedding"`입니다.
- **`module_output_name`**: 정규화된 텐서를 기록할 키입니다. 기본값은 `module_input_name`입니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/base/modules/normalize.py#L14-L71)


### `StaticEmbedding` {#sentence_transformers.sentence_transformer.modules.StaticEmbedding}

```python
class sentence_transformers.sentence_transformer.modules.StaticEmbedding(
    tokenizer: Tokenizer | PreTrainedTokenizerFast,
    embedding_weights: np.ndarray | torch.Tensor | None = None,
    embedding_dim: int | None = None,
    **kwargs,
)
```

기반 클래스: `InputModule`

[`sentence_transformers.base.modules.Module`](../base/modules.md#sentence_transformers.base.modules.Module)의 서브클래스이며, Sentence Transformers 라이브러리의 모든 입력 모듈, 즉 입력을 처리하는 데 사용되고 선택적으로 순전파에서 처리도 수행하는 모듈의 기반 클래스입니다.

이 클래스는 모듈의 설정과 가중치를 불러오고 저장하는 메서드와 입력 처리 메서드를 포함해 모든 입력 모듈에 공통 인터페이스를 제공합니다. 모듈의 순전파를 수행하는 메서드도 제공합니다.

두 개의 추상 메서드가 [`Module`](../base/modules.md#sentence_transformers.base.modules.Module)에서 상속되며, 서브클래스에서 구현해야 합니다.

- [`sentence_transformers.base.modules.Module.forward()`](../base/modules.md#sentence_transformers.base.modules.Module.forward): 모듈의 순전파입니다.
- [`sentence_transformers.base.modules.Module.save()`](../base/modules.md#sentence_transformers.base.modules.Module.save): 모듈을 디스크에 저장합니다.

또한 서브클래스는 다음을 재정의해야 합니다.

- [`sentence_transformers.base.modules.InputModule.preprocess()`](../base/modules.md#sentence_transformers.base.modules.InputModule.preprocess): 입력을 전처리하고 전처리된 특징의 딕셔너리를 반환합니다.

선택적으로 다음을 재정의해야 할 수도 있습니다.

- [`sentence_transformers.base.modules.InputModule.modalities`](../base/modules.md#sentence_transformers.base.modules.InputModule.modalities): 지원되는 입력 모달리티의 리스트입니다. 기본값은 `["text"]`입니다. 텍스트가 아닌 모달리티(예: `["text", "image"]`)를 지원함을 알리려면 재정의하세요.
- [`sentence_transformers.base.modules.Module.load()`](../base/modules.md#sentence_transformers.base.modules.Module.load): 디스크에서 모듈을 불러옵니다.

모듈을 불러오고 저장하는 것을 돕기 위해 다음과 같은 여러 유틸리티 메서드가 제공됩니다.

- [`sentence_transformers.base.modules.Module.load_config()`](../base/modules.md#sentence_transformers.base.modules.Module.load_config): JSON 파일에서 모듈의 설정을 불러옵니다.
- [`sentence_transformers.base.modules.Module.load_file_path()`](../base/modules.md#sentence_transformers.base.modules.Module.load_file_path): 모듈이 로컬에 저장되어 있든 Hugging Face에 저장되어 있든 관계없이 모듈의 디렉터리에서 파일을 불러옵니다.
- [`sentence_transformers.base.modules.Module.load_dir_path()`](../base/modules.md#sentence_transformers.base.modules.Module.load_dir_path): 모듈이 로컬에 저장되어 있든 Hugging Face에 저장되어 있든 관계없이 모듈의 디렉터리에서 디렉터리를 불러옵니다.
- [`sentence_transformers.base.modules.Module.load_torch_weights()`](../base/modules.md#sentence_transformers.base.modules.Module.load_torch_weights): 모듈이 로컬에 저장되어 있든 Hugging Face에 저장되어 있든 관계없이 모듈의 PyTorch 가중치를 불러옵니다.
- [`sentence_transformers.base.modules.Module.save_config()`](../base/modules.md#sentence_transformers.base.modules.Module.save_config): 모듈의 설정을 JSON 파일에 저장합니다.
- [`sentence_transformers.base.modules.Module.save_torch_weights()`](../base/modules.md#sentence_transformers.base.modules.Module.save_torch_weights): 모듈의 PyTorch 가중치를 저장합니다.
- [`sentence_transformers.base.modules.InputModule.save_tokenizer()`](../base/modules.md#sentence_transformers.base.modules.InputModule.save_tokenizer): 모듈이 사용하는 토크나이저를 저장합니다.
- [`sentence_transformers.base.modules.Module.get_config_dict()`](../base/modules.md#sentence_transformers.base.modules.Module.get_config_dict): 모듈의 설정을 딕셔너리로 가져옵니다.

그리고 모듈을 불러오고 저장하는 것을 돕기 위해 다음과 같은 여러 클래스 변수가 정의되어 있습니다.

- [`sentence_transformers.base.modules.Module.config_file_name`](../base/modules.md#sentence_transformers.base.modules.Module.config_file_name): 모듈의 설정을 저장하는 데 사용되는 설정 파일의 이름입니다.
- [`sentence_transformers.base.modules.Module.config_keys`](../base/modules.md#sentence_transformers.base.modules.Module.config_keys): 모듈의 설정을 저장하는 데 사용되는 키의 리스트입니다.
- [`sentence_transformers.base.modules.InputModule.save_in_root`](../base/modules.md#sentence_transformers.base.modules.InputModule.save_in_root): 모듈의 설정을 모델의 루트 디렉터리에 저장할지, 아니면 모듈 이름을 딴 하위 디렉터리에 저장할지 여부입니다.
- [`sentence_transformers.base.modules.InputModule.tokenizer`](../base/modules.md#sentence_transformers.base.modules.InputModule.tokenizer): 모듈이 사용하는 토크나이저입니다.

주어진 토크나이저로 StaticEmbedding 모델을 초기화합니다. 이 모델은 학습된 토큰별 임베딩의 평균을 취해 텍스트 임베딩을 계산하는 단순한 임베딩 백(embedding bag) 모델입니다.

**매개변수**

- **`tokenizer`** (`Tokenizer | PreTrainedTokenizerFast`): 사용할 토크나이저입니다. `transformers` 또는 `tokenizers`의 빠른(fast) 토크나이저여야 합니다.
- **`embedding_weights`** (`np.ndarray | torch.Tensor | None, optional`): 사전 학습된 임베딩 가중치입니다. 기본값은 None입니다.
- **`embedding_dim`** (`int | None, optional`): 임베딩의 차원입니다. embedding_weights를 제공하지 않으면 필수입니다. 기본값은 None입니다.

!!! tip

    이 모듈 아키텍처는 매우 효율적이므로, 입력을 GPU로 옮기는 오버헤드가 실제 계산 시간보다 클 수 있습니다. 따라서 추론과 학습에 CPU 장치를 사용하는 것을 고려하세요.

예제:

```python
from sentence_transformers import SentenceTransformer
from sentence_transformers.sentence_transformer.modules import StaticEmbedding
from tokenizers import Tokenizer

# Pre-distilled embeddings:
static_embedding = StaticEmbedding.from_model2vec("minishlab/potion-base-8M")
# or distill your own embeddings:
static_embedding = StaticEmbedding.from_distillation("BAAI/bge-base-en-v1.5", device="cuda")
# or start with randomized embeddings:
tokenizer = Tokenizer.from_pretrained("FacebookAI/xlm-roberta-base")
static_embedding = StaticEmbedding(tokenizer, embedding_dim=512)

model = SentenceTransformer(modules=[static_embedding])

embeddings = model.encode(["What are Pandas?", "The giant panda, also known as the panda bear or simply the panda, is a bear native to south central China."])
similarity = model.similarity(embeddings[0], embeddings[1])
# tensor([[0.8093]]) (If you use potion-base-8M)
# tensor([[0.6234]]) (If you use the distillation method)
# tensor([[-0.0693]]) (For example, if you use randomized embeddings)
```

**예외**

- **`ValueError`**: 토크나이저가 빠른 토크나이저가 아닌 경우.
- **`ValueError`**: `embedding_weights`와 `embedding_dim`을 모두 제공하지 않은 경우.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/sentence_transformer/modules/static_embedding.py#L28-L301)

#### `from_model2vec` {#sentence_transformers.sentence_transformer.modules.StaticEmbedding.from_model2vec}

```python
@classmethod
from_model2vec(model_id_or_path: str) -> StaticEmbedding
```

model2vec 모델에서 StaticEmbedding 인스턴스를 만듭니다. 이 메서드는 사전 학습된 model2vec 모델을 불러오고 임베딩 가중치와 토크나이저를 추출해 StaticEmbedding 인스턴스를 만듭니다.

**매개변수**

- **`model_id_or_path`** (`str`): 사전 학습된 model2vec 모델의 식별자 또는 경로입니다.

**반환값**

- (`StaticEmbedding`): model2vec 모델의 토크나이저와 임베딩 가중치로 초기화된 StaticEmbedding 인스턴스입니다.

**예외**

- **`ImportError`**: `model2vec` 패키지가 설치되어 있지 않은 경우.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/sentence_transformer/modules/static_embedding.py#L268-L301)

#### `from_distillation` {#sentence_transformers.sentence_transformer.modules.StaticEmbedding.from_distillation}

```python
@classmethod
from_distillation(
    model_name: str,
    vocabulary: list[str] | None = None,
    device: str | None = None,
    pca_dims: int | None = 256,
    apply_zipf: bool = True,
    sif_coefficient: float | None = 0.0001,
    token_remove_pattern: str | None = '\\[unused\\d+\\]',
    quantize_to: str = 'float32',
    use_subword: bool = True,
    **kwargs: Any,
) -> StaticEmbedding
```

`model2vec` 패키지를 사용한 증류 과정으로 StaticEmbedding 인스턴스를 만듭니다.

**매개변수**

- **`model_name`** (`str`): 증류할 모델의 이름입니다.
- **`vocabulary`** (`list[str] | None, optional`): 사용할 어휘 단어의 리스트입니다. 기본값은 None입니다.
- **`device`** (`str | None, optional`): 증류를 실행할 장치입니다(예: 'cpu', 'cuda'). None이면 `model2vec`가 자동으로 장치를 선택합니다. 기본값은 None입니다.
- **`pca_dims`** (`int | None, optional`): PCA 축소의 차원 수입니다. 기본값은 256입니다.
- **`apply_zipf`** (`bool`): 증류 중에 지프의 법칙(Zipf's law)을 적용할지 여부입니다. 기본값은 True입니다.
- **`sif_coefficient`** (`float | None, optional`): SIF 가중치 부여의 계수입니다. 기본값은 1e-4입니다.
- **`token_remove_pattern`** (`str | None, optional`): 어휘에서 토큰을 제거하기 위한 정규식 패턴입니다. 기본값은 r"\[unused\d+\]"입니다.
- **`quantize_to`** (`str`): 가중치를 양자화할 데이터 형입니다. 기본값은 'float32'입니다.
- **`use_subword`** (`bool`): 서브워드 토큰화를 사용할지 여부입니다. 기본값은 True입니다.

**반환값**

- (`StaticEmbedding`): 증류된 모델의 토크나이저와 임베딩 가중치로 초기화된 StaticEmbedding 인스턴스입니다.

**예외**

- **`ImportError`**: `model2vec` 패키지가 설치되어 있지 않은 경우.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/sentence_transformer/modules/static_embedding.py#L190-L266)


## 기타 모듈


### `BoW` {#sentence_transformers.sentence_transformer.modules.BoW}

```python
class sentence_transformers.sentence_transformer.modules.BoW(
    vocab: list[str],
    word_weights: dict[str, float] = {},
    unknown_word_weight: float = 1,
    cumulative_term_frequency: bool = True,
)
```

기반 클래스: `InputModule`

문장 임베딩을 도출하기 위한 단어 가방(Bag-of-Words, BoW) 모델을 구현합니다.

가중치를 추가해 tf-idf 벡터를 생성할 수 있습니다. 출력 벡터의 크기는 어휘 크기와 같습니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/sentence_transformer/modules/bow.py#L16-L90)


### `CNN` {#sentence_transformers.sentence_transformer.modules.CNN}

```python
class sentence_transformers.sentence_transformer.modules.CNN(
    in_embedding_dimension: int,
    out_channels: int = 256,
    kernel_sizes: list[int] = [1, 3, 5],
    stride_sizes: list[int] | None = None,
)
```

기반 클래스: `Module`

단어 임베딩에 여러 커널 크기를 적용하는 CNN 레이어입니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/sentence_transformer/modules/cnn.py#L15-L92)


### `LSTM` {#sentence_transformers.sentence_transformer.modules.LSTM}

```python
class sentence_transformers.sentence_transformer.modules.LSTM(
    embedding_dimension: int,
    hidden_dim: int,
    num_layers: int = 1,
    dropout: float = 0,
    bidirectional: bool = True,
)
```

기반 클래스: `Module`

단어 임베딩에 대해 실행되는 양방향 LSTM입니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/sentence_transformer/modules/lstm.py#L15-L101)


### `WeightedLayerPooling` {#sentence_transformers.sentence_transformer.modules.WeightedLayerPooling}

```python
class sentence_transformers.sentence_transformer.modules.WeightedLayerPooling(
    embedding_dimension,
    num_hidden_layers: int = 12,
    layer_start: int = 4,
    layer_weights=None,
)
```

기반 클래스: `Module`

토큰 임베딩은 서로 다른 은닉층 표현의 가중 평균입니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/sentence_transformer/modules/weighted_layer_pooling.py#L15-L75)


### `WordEmbeddings` {#sentence_transformers.sentence_transformer.modules.WordEmbeddings}

```python
class sentence_transformers.sentence_transformer.modules.WordEmbeddings(
    tokenizer: WordTokenizer | PreTrainedTokenizerBase,
    embedding_weights,
    update_embeddings: bool = False,
    max_seq_length: int = 1000000,
)
```

기반 클래스: `InputModule`

[`sentence_transformers.base.modules.Module`](../base/modules.md#sentence_transformers.base.modules.Module)의 서브클래스이며, Sentence Transformers 라이브러리의 모든 입력 모듈, 즉 입력을 처리하는 데 사용되고 선택적으로 순전파에서 처리도 수행하는 모듈의 기반 클래스입니다.

이 클래스는 모듈의 설정과 가중치를 불러오고 저장하는 메서드와 입력 처리 메서드를 포함해 모든 입력 모듈에 공통 인터페이스를 제공합니다. 모듈의 순전파를 수행하는 메서드도 제공합니다.

두 개의 추상 메서드가 [`Module`](../base/modules.md#sentence_transformers.base.modules.Module)에서 상속되며, 서브클래스에서 구현해야 합니다.

- [`sentence_transformers.base.modules.Module.forward()`](../base/modules.md#sentence_transformers.base.modules.Module.forward): 모듈의 순전파입니다.
- [`sentence_transformers.base.modules.Module.save()`](../base/modules.md#sentence_transformers.base.modules.Module.save): 모듈을 디스크에 저장합니다.

또한 서브클래스는 다음을 재정의해야 합니다.

- [`sentence_transformers.base.modules.InputModule.preprocess()`](../base/modules.md#sentence_transformers.base.modules.InputModule.preprocess): 입력을 전처리하고 전처리된 특징의 딕셔너리를 반환합니다.

선택적으로 다음을 재정의해야 할 수도 있습니다.

- [`sentence_transformers.base.modules.InputModule.modalities`](../base/modules.md#sentence_transformers.base.modules.InputModule.modalities): 지원되는 입력 모달리티의 리스트입니다. 기본값은 `["text"]`입니다. 텍스트가 아닌 모달리티(예: `["text", "image"]`)를 지원함을 알리려면 재정의하세요.
- [`sentence_transformers.base.modules.Module.load()`](../base/modules.md#sentence_transformers.base.modules.Module.load): 디스크에서 모듈을 불러옵니다.

모듈을 불러오고 저장하는 것을 돕기 위해 다음과 같은 여러 유틸리티 메서드가 제공됩니다.

- [`sentence_transformers.base.modules.Module.load_config()`](../base/modules.md#sentence_transformers.base.modules.Module.load_config): JSON 파일에서 모듈의 설정을 불러옵니다.
- [`sentence_transformers.base.modules.Module.load_file_path()`](../base/modules.md#sentence_transformers.base.modules.Module.load_file_path): 모듈이 로컬에 저장되어 있든 Hugging Face에 저장되어 있든 관계없이 모듈의 디렉터리에서 파일을 불러옵니다.
- [`sentence_transformers.base.modules.Module.load_dir_path()`](../base/modules.md#sentence_transformers.base.modules.Module.load_dir_path): 모듈이 로컬에 저장되어 있든 Hugging Face에 저장되어 있든 관계없이 모듈의 디렉터리에서 디렉터리를 불러옵니다.
- [`sentence_transformers.base.modules.Module.load_torch_weights()`](../base/modules.md#sentence_transformers.base.modules.Module.load_torch_weights): 모듈이 로컬에 저장되어 있든 Hugging Face에 저장되어 있든 관계없이 모듈의 PyTorch 가중치를 불러옵니다.
- [`sentence_transformers.base.modules.Module.save_config()`](../base/modules.md#sentence_transformers.base.modules.Module.save_config): 모듈의 설정을 JSON 파일에 저장합니다.
- [`sentence_transformers.base.modules.Module.save_torch_weights()`](../base/modules.md#sentence_transformers.base.modules.Module.save_torch_weights): 모듈의 PyTorch 가중치를 저장합니다.
- [`sentence_transformers.base.modules.InputModule.save_tokenizer()`](../base/modules.md#sentence_transformers.base.modules.InputModule.save_tokenizer): 모듈이 사용하는 토크나이저를 저장합니다.
- [`sentence_transformers.base.modules.Module.get_config_dict()`](../base/modules.md#sentence_transformers.base.modules.Module.get_config_dict): 모듈의 설정을 딕셔너리로 가져옵니다.

그리고 모듈을 불러오고 저장하는 것을 돕기 위해 다음과 같은 여러 클래스 변수가 정의되어 있습니다.

- [`sentence_transformers.base.modules.Module.config_file_name`](../base/modules.md#sentence_transformers.base.modules.Module.config_file_name): 모듈의 설정을 저장하는 데 사용되는 설정 파일의 이름입니다.
- [`sentence_transformers.base.modules.Module.config_keys`](../base/modules.md#sentence_transformers.base.modules.Module.config_keys): 모듈의 설정을 저장하는 데 사용되는 키의 리스트입니다.
- [`sentence_transformers.base.modules.InputModule.save_in_root`](../base/modules.md#sentence_transformers.base.modules.InputModule.save_in_root): 모듈의 설정을 모델의 루트 디렉터리에 저장할지, 아니면 모듈 이름을 딴 하위 디렉터리에 저장할지 여부입니다.
- [`sentence_transformers.base.modules.InputModule.tokenizer`](../base/modules.md#sentence_transformers.base.modules.InputModule.tokenizer): 모듈이 사용하는 토크나이저입니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/sentence_transformer/modules/word_embeddings.py#L27-L209)


### `WordWeights` {#sentence_transformers.sentence_transformer.modules.WordWeights}

```python
class sentence_transformers.sentence_transformer.modules.WordWeights(
    vocab: list[str],
    word_weights: dict[str, float],
    unknown_word_weight: float = 1,
)
```

기반 클래스: `Module`

이 모델은 예를 들어 idf 값으로 단어 임베딩에 가중치를 부여할 수 있습니다.

WordWeights 클래스를 초기화합니다.

**매개변수**

- **`vocab`** (`List[str]`): 토크나이저의 어휘입니다.
- **`word_weights`** (`Dict[str, float]`): 토큰을 실수 가중치 값에 매핑한 것입니다. 단어 임베딩에 이 실수 값을 곱합니다. word_weights의 토큰이 어휘와 같을 필요는 없습니다(값이 더 많거나 적을 수 있습니다).
- **`unknown_word_weight`** (`float, optional`): 어휘에는 있지만 word_weights 조회에 나타나지 않는 단어의 가중치입니다. 예를 들어 가중치가 없는, 어휘의 희귀 단어일 수 있습니다. 기본값은 1입니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/sentence_transformer/modules/word_weights.py#L13-L71)
