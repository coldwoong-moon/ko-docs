<!-- 원문: https://bge-model.com/API/abc/finetune/reranker/AbsModeling.html | FlagEmbedding, BGE-M3 1.4.2 | 라이선스: MIT | 번역 상태: 완료 -->

# AbsModeling

## AbsRerankerModel

### `AbsRerankerModel` {#FlagEmbedding.abc.finetune.reranker.AbsRerankerModel}

```python
class FlagEmbedding.abc.finetune.reranker.AbsRerankerModel(
    base_model: None,
    tokenizer: PreTrainedTokenizer = None,
    train_batch_size: int = 4,
)
```

기반 클래스: `ABC`, `nn.Module`

학습용 임베딩 모델의 추상 클래스입니다.

**매개변수**

- **`base_model`**: 학습할 베이스 모델입니다.
- **`tokenizer`** (`PreTrainedTokenizer, optional`): 사용할 토크나이저입니다. 기본값은 `None`입니다.
- **`train_batch_size`** (`int, optional`): 학습에 사용하는 배치 크기입니다. 기본값은 `4`입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/abc/finetune/reranker/AbsModeling.py#L20-L132)

### 메서드

### `encode` {#FlagEmbedding.abc.finetune.reranker.AbsRerankerModel.encode}

```python
@abstractmethod
encode(features)
```

인코딩을 위한 추상 메서드입니다.

**매개변수**

- **`features`** (`dict`): 모델에 전달할 특성입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/abc/finetune/reranker/AbsModeling.py#L59-L66)

### `gradient_checkpointing_enable` {#FlagEmbedding.abc.finetune.reranker.AbsRerankerModel.gradient_checkpointing_enable}

```python
gradient_checkpointing_enable(**kwargs)
```

현재 모델의 그레이디언트 체크포인팅을 활성화합니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/abc/finetune/reranker/AbsModeling.py#L47-L51)

### `enable_input_require_grads` {#FlagEmbedding.abc.finetune.reranker.AbsRerankerModel.enable_input_require_grads}

```python
enable_input_require_grads(**kwargs)
```

입력 임베딩의 그레이디언트를 활성화합니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/abc/finetune/reranker/AbsModeling.py#L53-L57)

### `forward` {#FlagEmbedding.abc.finetune.reranker.AbsRerankerModel.forward}

```python
forward(
    pair: Union[Dict[str, Tensor], List[Dict[str, Tensor]]] = None,
    teacher_scores: Optional[Tensor] = None,
)
```

호출할 때마다 수행되는 계산입니다.

**매개변수**

- **`pair`** (`Union[Dict[str, Tensor], List[Dict[str, Tensor]]], optional`): 쿼리-문서 쌍입니다. 기본값은 `None`입니다.
- **`teacher_scores`** (`Optional[Tensor], optional`): 지식 증류의 교사 점수입니다. 기본값은 None입니다.

**반환값**

- (`RerankerOutput`): 리랭커 모델의 출력입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/abc/finetune/reranker/AbsModeling.py#L68-L99)

### `compute_loss` {#FlagEmbedding.abc.finetune.reranker.AbsRerankerModel.compute_loss}

```python
compute_loss(scores, target)
```

손실을 계산합니다.

**매개변수**

- **`scores`** (`torch.Tensor`): 계산된 점수입니다.
- **`target`** (`torch.Tensor`): 목표 값입니다.

**반환값**

- (`torch.Tensor`): 계산된 손실입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/abc/finetune/reranker/AbsModeling.py#L101-L111)

### `save` {#FlagEmbedding.abc.finetune.reranker.AbsRerankerModel.save}

```python
save(output_dir: str)
```

모델을 저장합니다.

**매개변수**

- **`output_dir`** (`str`): 모델을 저장할 디렉터리입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/abc/finetune/reranker/AbsModeling.py#L113-L125)

### `save_pretrained` {#FlagEmbedding.abc.finetune.reranker.AbsRerankerModel.save_pretrained}

```python
save_pretrained(*args, **kwargs)
```

토크나이저와 모델을 저장합니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/abc/finetune/reranker/AbsModeling.py#L127-L132)

## RerankerOutput

### `RerankerOutput` {#FlagEmbedding.abc.finetune.reranker.RerankerOutput}

```python
class FlagEmbedding.abc.finetune.reranker.RerankerOutput(
    loss: Optional[Tensor] = None,
    scores: Optional[Tensor] = None,
)
```

기반 클래스: `ModelOutput`

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/abc/finetune/reranker/AbsModeling.py#L14-L17)
