<!-- 원문: https://bge-model.com/API/finetune/embedder/encoder_only/m3/runner.html | FlagEmbedding, BGE-M3 1.4.2 | 라이선스: MIT | 번역 상태: 완료 -->

# 러너

### `EncoderOnlyEmbedderM3Runner` {#FlagEmbedding.finetune.embedder.encoder_only.m3.EncoderOnlyEmbedderM3Runner}

```python
class FlagEmbedding.finetune.embedder.encoder_only.m3.EncoderOnlyEmbedderM3Runner(
    model_args: EncoderOnlyEmbedderM3ModelArguments,
    data_args: AbsEmbedderDataArguments,
    training_args: EncoderOnlyEmbedderM3TrainingArguments,
)
```

기반 클래스: `AbsEmbedderRunner`

파인튜닝을 위한 M3 모델 러너입니다.

**매개변수**

- **`model_args`** (`EncoderOnlyEmbedderM3ModelArguments`): 모델 인수입니다.
- **`data_args`** (`AbsEmbedderDataArguments`): 데이터 인수입니다.
- **`training_args`** (`EncoderOnlyEmbedderM3TrainingArguments`): 학습 인수입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/finetune/embedder/encoder_only/m3/runner.py#L22-L178)

#### `get_model` {#FlagEmbedding.finetune.embedder.encoder_only.m3.EncoderOnlyEmbedderM3Runner.get_model}

```python
@staticmethod
get_model(
    model_name_or_path: str,
    trust_remote_code: bool = False,
    colbert_dim: int = -1,
    cache_dir: str = None,
    torch_dtype: Optional[torch.dtype] = None,
)
```

모델을 가져옵니다.

**매개변수**

- **`model_name_or_path`** (`str`): 로컬 모델의 경로이면 그 경로에서 모델을 로드합니다. 그렇지 않으면 HuggingFace Hub에서 해당 이름의 모델을 내려받아 로드합니다.
- **`trust_remote_code`** (`bool, optional`): HF에서 모델을 로드할 때 사용할 trust_remote_code입니다. 기본값은 `False`입니다.
- **`colbert_dim`** (`int, optional`): 설정할 Colbert 차원입니다. 기본값은 `-1`입니다.
- **`cache_dir`** (`str, optional`): 모델을 저장할 HF 캐시 디렉터리입니다. 기본값은 `None`입니다.
- **`torch_dtype`** (`Optional[torch.dtype], optional`): 모델 가중치를 로드할 때 사용하는 Torch dtype입니다. 기본값은 `None`입니다.

**반환값**

- (`dict`): 모델, colbert 선형 계층, 희소 선형 계층을 담은 딕셔너리입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/finetune/embedder/encoder_only/m3/runner.py#L42-L103)

#### `load_tokenizer_and_model` {#FlagEmbedding.finetune.embedder.encoder_only.m3.EncoderOnlyEmbedderM3Runner.load_tokenizer_and_model}

```python
load_tokenizer_and_model() -> Tuple[PreTrainedTokenizer, AbsEmbedderModel]
```

토크나이저와 모델을 로드합니다.

**반환값**

- (`Tuple[PreTrainedTokenizer, AbsEmbedderModel]`): 토크나이저와 모델 인스턴스입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/finetune/embedder/encoder_only/m3/runner.py#L105-L161)

#### `load_trainer` {#FlagEmbedding.finetune.embedder.encoder_only.m3.EncoderOnlyEmbedderM3Runner.load_trainer}

```python
load_trainer() -> EncoderOnlyEmbedderM3Trainer
```

M3 트레이너를 로드합니다.

**반환값**

- (`EncoderOnlyEmbedderM3Trainer`): M3 트레이너 인스턴스입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/finetune/embedder/encoder_only/m3/runner.py#L163-L178)
