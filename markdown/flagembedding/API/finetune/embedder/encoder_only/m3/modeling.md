<!-- 원문: https://bge-model.com/API/finetune/embedder/encoder_only/m3/modeling.html | FlagEmbedding, BGE-M3 1.4.2 | 라이선스: MIT | 번역 상태: 완료 -->

# 모델링

## EncoderOnlyEmbedderM3Model

### `EncoderOnlyEmbedderM3Model` {#FlagEmbedding.finetune.embedder.encoder_only.m3.EncoderOnlyEmbedderM3Model}

```python
class FlagEmbedding.finetune.embedder.encoder_only.m3.EncoderOnlyEmbedderM3Model(
    base_model: Dict[str, Any],
    tokenizer: PreTrainedTokenizer = None,
    negatives_cross_device: bool = False,
    temperature: float = 1,
    sub_batch_size: int = -1,
    kd_loss_type: str = 'm3_kd_loss',
    use_mrl: bool = False,
    mrl_dims: List[int] = [],
    sentence_pooling_method: str = 'cls',
    normalize_embeddings: bool = False,
    unified_finetuning: bool = True,
    use_self_distill: bool = False,
    self_distill_start_step: int = -1,
)
```

기반 클래스: `AbsEmbedderModel`

M3 모델의 임베더 클래스입니다.

**매개변수**

- **`base_model`** (`dict[str, Any]`): 학습할 베이스 모델입니다.
- **`tokenizer`** (`PreTrainedTokenizer, optional`): 사용할 토크나이저입니다. 기본값은 `None`입니다.
- **`negatives_cross_device`** (`bool, optional`): True이면 장치 간 네거티브 손실을 계산합니다. 기본값은 `False`입니다.
- **`temperature`** (`float, optional`): 점수의 스케일을 조절하는 온도입니다. 기본값은 `1.0`입니다.
- **`sub_batch_size`** (`int, optional`): 인코딩할 때의 하위 배치 크기입니다. 음수이면 하위 배치로 나누지 않습니다. 기본값은 `-1`입니다.
- **`kd_loss_type`** (`str, optional`): 지식 증류 손실의 유형입니다. 기본값은 `'m3_kd_loss'`입니다.
- **`use_mrl`** (`bool, optional`): 학습에 MRL을 사용할지 여부입니다. 기본값은 `False`입니다.
- **`mrl_dims`** (`List[int], optional`): MRL 계층의 차원입니다. 기본값은 `[]`입니다.
- **`sentence_pooling_method`** (`str, optional`): 문장 임베딩을 얻는 풀링 방법입니다. 기본값은 `'cls'`입니다.
- **`normalize_embeddings`** (`bool, optional`): True이면 임베딩 벡터를 정규화합니다. 기본값은 `False`입니다.
- **`unified_finetuning`** (`bool, optional`): True이면 colbert 벡터와 희소 임베딩을 파인튜닝합니다. 기본값은 `True`입니다.
- **`use_self_distill`** (`bool, optional`): True이면 자기 증류를 수행합니다. 기본값은 `False`입니다.
- **`self_distill_start_step`** (`int, optional`): 자기 증류를 시작할 스텝 번호입니다. 기본값은 `-1`입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/finetune/embedder/encoder_only/m3/modeling.py#L15-L521)

### 메서드

### `encode` {#FlagEmbedding.finetune.embedder.encoder_only.m3.EncoderOnlyEmbedderM3Model.encode}

```python
encode(features)
```

인코딩해 임베딩을 얻습니다.

**매개변수**

- **`features`** (`Union[list, dict]`): 모델에 입력하는 특성입니다.

**반환값**

- (`torch.Tensor`): 밀집 임베딩입니다. torch.Tensor: 희소 임베딩입니다. torch.Tensor: Colbert 벡터입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/finetune/embedder/encoder_only/m3/modeling.py#L282-L332)

### `compute_score` {#FlagEmbedding.finetune.embedder.encoder_only.m3.EncoderOnlyEmbedderM3Model.compute_score}

```python
compute_score(
    q_reps,
    p_reps,
    q_mask: torch.Tensor,
    dense_weight: float = 1.0,
    sparse_weight: float = 0.3,
    colbert_weight: float = 1.0,
)
```

_summary_

**매개변수**

- **`q_reps`** (`_type_`): 쿼리 표현입니다.
- **`p_reps`** (`_type_`): 구절 표현입니다.
- **`q_mask`** (`torch.Tensor`): _description_
- **`dense_weight`** (`float, optional`): _description_. 기본값은 1.0입니다.
- **`sparse_weight`** (`float, optional`): _description_. 기본값은 0.3입니다.
- **`colbert_weight`** (`float, optional`): _description_. 기본값은 1.0입니다.

**반환값**

- (`_type_`): _description_

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/finetune/embedder/encoder_only/m3/modeling.py#L173-L193)

### `compute_dense_score` {#FlagEmbedding.finetune.embedder.encoder_only.m3.EncoderOnlyEmbedderM3Model.compute_dense_score}

```python
compute_dense_score(q_reps, p_reps)
```

밀집 점수를 계산합니다.

**매개변수**

- **`q_reps`** (`torch.Tensor`): 쿼리 표현입니다.
- **`p_reps`** (`torch.Tensor`): 구절 표현입니다.

**반환값**

- (`torch.Tensor`): 온도로 조정한 계산된 밀집 점수입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/finetune/embedder/encoder_only/m3/modeling.py#L195-L207)

### `compute_sparse_score` {#FlagEmbedding.finetune.embedder.encoder_only.m3.EncoderOnlyEmbedderM3Model.compute_sparse_score}

```python
compute_sparse_score(q_reps, p_reps)
```

희소 점수를 계산합니다.

**매개변수**

- **`q_reps`** (`torch.Tensor`): 쿼리 표현입니다.
- **`p_reps`** (`torch.Tensor`): 구절 표현입니다.

**반환값**

- (`torch.Tensor`): 온도로 조정한 계산된 희소 점수입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/finetune/embedder/encoder_only/m3/modeling.py#L209-L221)

### `compute_colbert_score` {#FlagEmbedding.finetune.embedder.encoder_only.m3.EncoderOnlyEmbedderM3Model.compute_colbert_score}

```python
compute_colbert_score(q_reps, p_reps, q_mask: torch.Tensor = None)
```

colbert 점수를 계산합니다.

**매개변수**

- **`q_reps`** (`torch.Tensor`): 쿼리 표현입니다.
- **`p_reps`** (`torch.Tensor`): 구절 표현입니다.

**반환값**

- (`torch.Tensor`): 온도로 조정한 계산된 colbert 점수입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/finetune/embedder/encoder_only/m3/modeling.py#L223-L237)

### `ensemble_score` {#FlagEmbedding.finetune.embedder.encoder_only.m3.EncoderOnlyEmbedderM3Model.ensemble_score}

```python
ensemble_score(
    q_reps,
    p_reps,
    dense_scores=None,
    sparse_scores=None,
    colbert_scores=None,
)
```

세 가지 방법의 앙상블 점수를 계산합니다.

**매개변수**

- **`q_reps`** (`torch.Tensor`): 쿼리 표현입니다.
- **`p_reps`** (`torch.Tensor`): 구절 표현입니다.
- **`dense_scores`** (`torch.Tensor, optional`): 밀집 점수입니다. 기본값은 `None`입니다.
- **`sparse_scores`** (`torch.Tensor, optional`): 희소 점수입니다. 기본값은 `None`입니다.
- **`colbert_scores`** (`torch.Tensor, optional`): colbert 점수입니다. 기본값은 `None`입니다.

**예외**

- **`ValueError`**: dense_scores, sparse_scores, colbert_scores를 제공해야 합니다.

**반환값**

- (`_type_`): 세 가지 방법의 앙상블 점수입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/finetune/embedder/encoder_only/m3/modeling.py#L239-L257)

### `forward` {#FlagEmbedding.finetune.embedder.encoder_only.m3.EncoderOnlyEmbedderM3Model.forward}

```python
forward(
    queries: Union[Dict[str, Tensor], List[Dict[str, Tensor]]] = None,
    passages: Union[Dict[str, Tensor], List[Dict[str, Tensor]]] = None,
    teacher_scores: Union[None, List[float]] = None,
    no_in_batch_neg_flag: bool = False,
)
```

호출할 때마다 수행되는 계산입니다.

**매개변수**

- **`queries`** (`Union[Dict[str, Tensor], List[Dict[str, Tensor]]], optional`): 입력 쿼리입니다. 기본값은 `None`입니다.
- **`passages`** (`Union[Dict[str, Tensor], List[Dict[str, Tensor]]], optional`): 입력 구절입니다. 기본값은 `None`입니다.
- **`teacher_scores`** (`Union[None, List[float]], optional`): 증류를 위한 교사 점수입니다. 기본값은 `None`입니다.
- **`no_in_batch_neg_flag`** (`bool, optional`): True이면 배치 내 네거티브와 장치 간 네거티브를 사용하지 않습니다. 기본값은 `False`입니다.

**반환값**

- (`EmbedderOutput`): 모델 순전파 호출의 출력입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/finetune/embedder/encoder_only/m3/modeling.py#L374-L476)

### `compute_loss` {#FlagEmbedding.finetune.embedder.encoder_only.m3.EncoderOnlyEmbedderM3Model.compute_loss}

```python
compute_loss(scores, target)
```

교차 엔트로피로 손실을 계산합니다.

**매개변수**

- **`scores`** (`torch.Tensor`): 계산된 점수입니다.
- **`target`** (`torch.Tensor`): 목표 값입니다.

**반환값**

- (`torch.Tensor`): 계산된 교차 엔트로피 손실입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/finetune/embedder/encoder_only/m3/modeling.py#L478-L488)

### `gradient_checkpointing_enable` {#FlagEmbedding.finetune.embedder.encoder_only.m3.EncoderOnlyEmbedderM3Model.gradient_checkpointing_enable}

```python
gradient_checkpointing_enable(**kwargs)
```

현재 모델의 그레이디언트 체크포인팅을 활성화합니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/finetune/embedder/encoder_only/m3/modeling.py#L490-L494)

### `enable_input_require_grads` {#FlagEmbedding.finetune.embedder.encoder_only.m3.EncoderOnlyEmbedderM3Model.enable_input_require_grads}

```python
enable_input_require_grads(**kwargs)
```

입력 임베딩의 그레이디언트를 활성화합니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/finetune/embedder/encoder_only/m3/modeling.py#L496-L500)

### `save` {#FlagEmbedding.finetune.embedder.encoder_only.m3.EncoderOnlyEmbedderM3Model.save}

```python
save(output_dir: str)
```

모델을 디렉터리에 저장합니다.

**매개변수**

- **`output_dir`** (`str`): 모델을 저장할 디렉터리입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/finetune/embedder/encoder_only/m3/modeling.py#L502-L521)

### `_dense_embedding` {#FlagEmbedding.finetune.embedder.encoder_only.m3.EncoderOnlyEmbedderM3Model._dense_embedding}

```python
_dense_embedding(last_hidden_state, attention_mask)
```

풀링 방법을 사용해 밀집 임베딩을 얻습니다.

**매개변수**

- **`last_hidden_state`** (`torch.Tensor`): 모델 출력의 마지막 은닉 상태입니다.
- **`attention_mask`** (`torch.Tensor`): 풀링할 때 패딩 토큰을 마스킹합니다.

**예외**

- **`NotImplementedError`**: 지정한 풀링 방법이 구현되지 않았습니다.

**반환값**

- (`torch.Tensor`): 밀집 임베딩입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/finetune/embedder/encoder_only/m3/modeling.py#L81-L114)

### `_sparse_embedding` {#FlagEmbedding.finetune.embedder.encoder_only.m3.EncoderOnlyEmbedderM3Model._sparse_embedding}

```python
_sparse_embedding(hidden_state, input_ids, return_embedding: bool = True)
```

희소 임베딩을 계산해 반환합니다.

**매개변수**

- **`hidden_state`** (`torch.Tensor`): 모델 출력의 마지막 은닉 상태입니다.
- **`input_ids`** (`_type_`): 입력 특성의 id입니다.
- **`return_embedding`** (`bool, optional`): True이면 계산된 임베딩을 반환하고, 그렇지 않으면 토큰 가중치만 반환합니다. 기본값은 `True`입니다.

**반환값**

- (`torch.Tensor`): 희소 임베딩 또는 토큰 가중치입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/finetune/embedder/encoder_only/m3/modeling.py#L116-L157)

### `_colbert_embedding` {#FlagEmbedding.finetune.embedder.encoder_only.m3.EncoderOnlyEmbedderM3Model._colbert_embedding}

```python
_colbert_embedding(last_hidden_state, mask)
```

colbert 벡터를 구합니다.

**매개변수**

- **`last_hidden_state`** (`torch.Tensor`): 모델 출력의 마지막 은닉 상태입니다.
- **`attention_mask`** (`torch.Tensor`): 풀링할 때 패딩 토큰을 마스킹합니다.

**반환값**

- (`torch.Tensor`): colbert 벡터입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/finetune/embedder/encoder_only/m3/modeling.py#L159-L171)

### `_encode` {#FlagEmbedding.finetune.embedder.encoder_only.m3.EncoderOnlyEmbedderM3Model._encode}

```python
_encode(features)
```

입력 특성을 사용해 인코딩하는 도우미 함수입니다.

**매개변수**

- **`features`** (`Union[list, dict]`): 모델에 입력하는 특성입니다.

**반환값**

- (`torch.Tensor`): 밀집 임베딩입니다. torch.Tensor: 희소 임베딩입니다. torch.Tensor: Colbert 벡터입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/finetune/embedder/encoder_only/m3/modeling.py#L259-L280)

### `_compute_similarity` {#FlagEmbedding.finetune.embedder.encoder_only.m3.EncoderOnlyEmbedderM3Model._compute_similarity}

```python
_compute_similarity(q_reps, p_reps)
```

내적을 사용해 쿼리 표현과 구절 표현 사이의 유사도를 계산합니다.

**매개변수**

- **`q_reps`** (`torch.Tensor`): 쿼리 표현입니다.
- **`p_reps`** (`torch.Tensor`): 구절 표현입니다.

**반환값**

- (`torch.Tensor`): 계산된 유사도 행렬입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/finetune/embedder/encoder_only/m3/modeling.py#L334-L346)

### `_get_queries_attention_mask` {#FlagEmbedding.finetune.embedder.encoder_only.m3.EncoderOnlyEmbedderM3Model._get_queries_attention_mask}

```python
_get_queries_attention_mask(queries: Union[Dict[str, Tensor], List[Dict[str, Tensor]]])
```

colbert를 위해 어텐션 마스크를 패딩합니다.

**매개변수**

- **`queries`** (`Union[Dict[str, Tensor], List[Dict[str, Tensor]]]`): 입력 쿼리입니다.

**반환값**

- (`torch.Tensor`): 쿼리 어텐션 마스크입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/finetune/embedder/encoder_only/m3/modeling.py#L348-L372)

## EncoderOnlyEmbedderM3ModelForInference

### `EncoderOnlyEmbedderM3ModelForInference` {#FlagEmbedding.finetune.embedder.encoder_only.m3.EncoderOnlyEmbedderM3ModelForInference}

```python
class FlagEmbedding.finetune.embedder.encoder_only.m3.EncoderOnlyEmbedderM3ModelForInference(
    base_model: Dict[str, Any],
    tokenizer: PreTrainedTokenizer = None,
    negatives_cross_device: bool = False,
    temperature: float = 1,
    sub_batch_size: int = -1,
    kd_loss_type: str = 'm3_kd_loss',
    use_mrl: bool = False,
    mrl_dims: List[int] = [],
    sentence_pooling_method: str = 'cls',
    normalize_embeddings: bool = False,
    unified_finetuning: bool = True,
    use_self_distill: bool = False,
    self_distill_start_step: int = -1,
)
```

기반 클래스: `EncoderOnlyEmbedderM3Model`

M3 모델의 추론 클래스입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/finetune/embedder/encoder_only/m3/modeling.py#L524-L583)

#### `forward` {#FlagEmbedding.finetune.embedder.encoder_only.m3.EncoderOnlyEmbedderM3ModelForInference.forward}

```python
forward(
    text_input: Dict[str, Tensor] = None,
    return_dense: bool = True,
    return_sparse: bool = False,
    return_colbert_vecs: bool = False,
    return_sparse_embedding: bool = False,
    truncate_dim: Optional[int] = None,
)
```

선택한 방식으로 텍스트 입력을 인코딩합니다.

**매개변수**

- **`text_input`** (`Dict[str, Tensor], optional`): 텍스트 입력입니다. 기본값은 `None`입니다.
- **`return_dense`** (`bool, optional`): True이면 밀집 임베딩을 반환합니다. 기본값은 `True`입니다.
- **`return_sparse`** (`bool, optional`): True이면 희소 임베딩을 반환합니다. 기본값은 `False`입니다.
- **`return_colbert_vecs`** (`bool, optional`): True이면 colbert 벡터를 반환합니다. 기본값은 `False`입니다.
- **`return_sparse_embedding`** (`bool, optional`): `_sparse_embedding()`의 매개변수입니다. True이면 희소 임베딩을 반환하고, 그렇지 않으면 토큰 가중치를 반환합니다. 기본값은 `False`입니다.
- **`truncate_dim`** (`Optional[int], optional`): 출력 임베딩을 잘라 낼 차원입니다. 마트료시카 표현 학습(Matryoshka Representation Learning) 모델에 유용합니다. None이면 잘라 내지 않습니다. 기본값은 `None`입니다.

**반환값**

- (`dict`): 세 가지 유형의 임베딩을 담은 딕셔너리입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/finetune/embedder/encoder_only/m3/modeling.py#L528-L583)
