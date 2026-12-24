<!-- 원문: https://bge-model.com/API/finetune/embedder/encoder_only/base/modeling.html | FlagEmbedding, BGE-M3 1.4.2 | 라이선스: MIT | 번역 상태: 완료 -->

# 모델링

### `BiEncoderOnlyEmbedderModel` {#FlagEmbedding.finetune.embedder.encoder_only.base.BiEncoderOnlyEmbedderModel}

```python
class FlagEmbedding.finetune.embedder.encoder_only.base.BiEncoderOnlyEmbedderModel(
    base_model: PreTrainedModel,
    tokenizer: PreTrainedTokenizer = None,
    negatives_cross_device: bool = False,
    temperature: float = 1.0,
    sub_batch_size: int = -1,
    kd_loss_type: str = 'kl_div',
    use_mrl: bool = False,
    mrl_dims: List[int] = [],
    sentence_pooling_method: str = 'cls',
    normalize_embeddings: bool = False,
)
```

기반 클래스: `AbsEmbedderModel`

인코더 전용 모델의 임베더 클래스입니다.

**매개변수**

- **`base_model`** (`PreTrainedModel`): 학습할 베이스 모델입니다.
- **`tokenizer`** (`PreTrainedTokenizer, optional`): 사용할 토크나이저입니다. 기본값은 `None`입니다.
- **`negatives_cross_device`** (`bool, optional`): True이면 장치 간 네거티브 손실을 계산합니다. 기본값은 `False`입니다.
- **`temperature`** (`float, optional`): 점수의 스케일을 조절하는 온도입니다. 기본값은 `1.0`입니다.
- **`sub_batch_size`** (`int, optional`): 인코딩할 때의 하위 배치 크기입니다. 음수이면 하위 배치로 나누지 않습니다. 기본값은 `-1`입니다.
- **`kd_loss_type`** (`str, optional`): 지식 증류 손실의 유형입니다. 기본값은 `"kl_div"`입니다.
- **`use_mrl`** (`bool, optional`): 학습에 MRL을 사용할지 여부입니다. 기본값은 `False`입니다.
- **`mrl_dims`** (`List[int], optional`): MRL 계층의 차원입니다. 기본값은 `[]`입니다.
- **`sentence_pooling_method`** (`str, optional`): 문장 임베딩을 얻는 풀링 방법입니다. 기본값은 `'cls'`입니다.
- **`normalize_embeddings`** (`bool, optional`): True이면 임베딩 벡터를 정규화합니다. 기본값은 `False`입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/finetune/embedder/encoder_only/base/modeling.py#L12-L206)

## 메서드

### `encode` {#FlagEmbedding.finetune.embedder.encoder_only.base.BiEncoderOnlyEmbedderModel.encode}

```python
encode(features)
```

인코딩해 임베딩을 얻습니다.

**매개변수**

- **`features`** (`Union[list, dict]`): 모델에 입력하는 특성입니다.

**반환값**

- (`Union[torch.Tensor, List[torch.Tensor]]`): 임베딩 벡터입니다. MRL을 사용하면 임베딩 벡터의 리스트입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/finetune/embedder/encoder_only/base/modeling.py#L57-L106)

### `compute_score` {#FlagEmbedding.finetune.embedder.encoder_only.base.BiEncoderOnlyEmbedderModel.compute_score}

```python
compute_score(q_reps, p_reps)
```

쿼리 표현과 구절 표현 사이의 점수를 계산합니다.

**매개변수**

- **`q_reps`** (`torch.Tensor`): 쿼리 표현입니다.
- **`p_reps`** (`torch.Tensor`): 구절 표현입니다.

**반환값**

- (`torch.Tensor`): 온도로 조정한 계산된 점수입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/finetune/embedder/encoder_only/base/modeling.py#L143-L155)

### `compute_loss` {#FlagEmbedding.finetune.embedder.encoder_only.base.BiEncoderOnlyEmbedderModel.compute_loss}

```python
compute_loss(scores, target)
```

교차 엔트로피로 손실을 계산합니다.

**매개변수**

- **`scores`** (`torch.Tensor`): 계산된 점수입니다.
- **`target`** (`torch.Tensor`): 목표 값입니다.

**반환값**

- (`torch.Tensor`): 계산된 교차 엔트로피 손실입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/finetune/embedder/encoder_only/base/modeling.py#L171-L181)

### `gradient_checkpointing_enable` {#FlagEmbedding.finetune.embedder.encoder_only.base.BiEncoderOnlyEmbedderModel.gradient_checkpointing_enable}

```python
gradient_checkpointing_enable(**kwargs)
```

현재 모델의 그레이디언트 체크포인팅을 활성화합니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/finetune/embedder/encoder_only/base/modeling.py#L183-L187)

### `enable_input_require_grads` {#FlagEmbedding.finetune.embedder.encoder_only.base.BiEncoderOnlyEmbedderModel.enable_input_require_grads}

```python
enable_input_require_grads(**kwargs)
```

입력 임베딩의 그레이디언트를 활성화합니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/finetune/embedder/encoder_only/base/modeling.py#L189-L193)

### `save` {#FlagEmbedding.finetune.embedder.encoder_only.base.BiEncoderOnlyEmbedderModel.save}

```python
save(output_dir: str)
```

모델을 디렉터리에 저장합니다.

**매개변수**

- **`output_dir`** (`str`): 모델을 저장할 디렉터리입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/finetune/embedder/encoder_only/base/modeling.py#L195-L206)

### `_sentence_embedding` {#FlagEmbedding.finetune.embedder.encoder_only.base.BiEncoderOnlyEmbedderModel._sentence_embedding}

```python
_sentence_embedding(last_hidden_state, attention_mask)
```

풀링 방법을 사용해 문장 임베딩을 얻습니다.

**매개변수**

- **`last_hidden_state`** (`torch.Tensor`): 모델 출력의 마지막 은닉 상태입니다.
- **`attention_mask`** (`torch.Tensor`): 풀링할 때 패딩 토큰을 마스킹합니다.

**예외**

- **`NotImplementedError`**: 지정한 풀링 방법이 구현되지 않았습니다.

**반환값**

- (`torch.Tensor`): 문장 임베딩입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/finetune/embedder/encoder_only/base/modeling.py#L108-L141)

### `_compute_similarity` {#FlagEmbedding.finetune.embedder.encoder_only.base.BiEncoderOnlyEmbedderModel._compute_similarity}

```python
_compute_similarity(q_reps, p_reps)
```

내적을 사용해 쿼리 표현과 구절 표현 사이의 유사도를 계산합니다.

**매개변수**

- **`q_reps`** (`torch.Tensor`): 쿼리 표현입니다.
- **`p_reps`** (`torch.Tensor`): 구절 표현입니다.

**반환값**

- (`torch.Tensor`): 계산된 유사도 행렬입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/finetune/embedder/encoder_only/base/modeling.py#L157-L169)
