<!-- 원문: https://bge-model.com/API/abc/finetune/embedder/AbsModeling.html | FlagEmbedding, BGE-M3 1.4.2 | 라이선스: MIT | 번역 상태: 완료 -->

# AbsModeling

## AbsEmbedderModel

### `AbsEmbedderModel` {#FlagEmbedding.abc.finetune.embedder.AbsEmbedderModel}

```python
class FlagEmbedding.abc.finetune.embedder.AbsEmbedderModel(
    base_model,
    tokenizer: PreTrainedTokenizer = None,
    negatives_cross_device: bool = False,
    temperature: float = 1.0,
    sub_batch_size: int = -1,
    kd_loss_type: str = 'kl_div',
    use_mrl: bool = False,
    mrl_dims: List[int] = [],
)
```

기반 클래스: `ABC`, `nn.Module`

학습용 임베딩 모델의 추상 클래스입니다.

**매개변수**

- **`base_model`**: 학습할 베이스 모델입니다.
- **`tokenizer`** (`PreTrainedTokenizer, optional`): 사용할 토크나이저입니다. 기본값은 `None`입니다.
- **`negatives_cross_device`** (`bool, optional`): True이면 장치 간 네거티브 손실을 계산합니다. 기본값은 `False`입니다.
- **`temperature`** (`float, optional`): 점수의 스케일을 조절하는 온도입니다. 기본값은 `1.0`입니다.
- **`sub_batch_size`** (`int, optional`): 인코딩할 때의 하위 배치 크기입니다. 음수이면 하위 배치로 나누지 않습니다. 기본값은 `-1`입니다.
- **`kd_loss_type`** (`str, optional`): 지식 증류 손실의 유형입니다. 기본값은 `"kl_div"`입니다.
- **`use_mrl`** (`bool, optional`): 학습에 MRL을 사용할지 여부입니다. 기본값은 `False`입니다.
- **`mrl_dims`** (`List[int], optional`): MRL 계층의 차원입니다. 기본값은 `[]`입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/abc/finetune/embedder/AbsModeling.py#L27-L364)

### 메서드

### `encode` {#FlagEmbedding.abc.finetune.embedder.AbsEmbedderModel.encode}

```python
@abstractmethod
encode(features)
```

인코딩해 임베딩을 얻는 추상 메서드입니다.

**매개변수**

- **`features`** (`Union[list, dict]`): 모델에 입력하는 특성입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/abc/finetune/embedder/AbsModeling.py#L72-L79)

### `compute_loss` {#FlagEmbedding.abc.finetune.embedder.AbsEmbedderModel.compute_loss}

```python
@abstractmethod
compute_loss(scores, target)
```

손실을 계산하는 추상 메서드입니다.

**매개변수**

- **`scores`** (`torch.Tensor`): 계산된 점수입니다.
- **`target`** (`torch.Tensor`): 목표 값입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/abc/finetune/embedder/AbsModeling.py#L81-L89)

### `compute_score` {#FlagEmbedding.abc.finetune.embedder.AbsEmbedderModel.compute_score}

```python
@abstractmethod
compute_score(q_reps, p_reps)
```

점수를 계산하는 추상 메서드입니다.

**매개변수**

- **`q_reps`** (`torch.Tensor`): 쿼리 표현입니다.
- **`p_reps`** (`torch.Tensor`): 구절 표현입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/abc/finetune/embedder/AbsModeling.py#L91-L99)

### `save` {#FlagEmbedding.abc.finetune.embedder.AbsEmbedderModel.save}

```python
@abstractmethod
save(output_dir: str)
```

모델을 저장하는 추상 메서드입니다.

**매개변수**

- **`output_dir`** (`str`): 모델을 저장할 디렉터리입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/abc/finetune/embedder/AbsModeling.py#L101-L108)

### `get_local_score` {#FlagEmbedding.abc.finetune.embedder.AbsEmbedderModel.get_local_score}

```python
get_local_score(q_reps, p_reps, all_scores)
```

쿼리와 구절의 로컬 점수를 구합니다.

**매개변수**

- **`q_reps`** (`torch.Tensor`): 쿼리 표현입니다.
- **`p_reps`** (`torch.Tensor`): 구절 표현입니다.
- **`all_scores`** (`torch.Tensor`): 계산된 모든 쿼리-구절 점수입니다.

**반환값**

- (`torch.Tensor`): 손실을 계산할 로컬 점수입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/abc/finetune/embedder/AbsModeling.py#L110-L128)

### `compute_local_score` {#FlagEmbedding.abc.finetune.embedder.AbsEmbedderModel.compute_local_score}

```python
compute_local_score(q_reps, p_reps, compute_score_func=None, **kwargs)
```

쿼리와 구절의 로컬 점수를 계산합니다.

**매개변수**

- **`q_reps`** (`torch.Tensor`): 쿼리 표현입니다.
- **`p_reps`** (`torch.Tensor`): 구절 표현입니다.
- **`compute_score_func`** (`function, optional`): 점수를 계산하는 함수입니다. 기본값은 `None`이며, 이때는 `self.compute_score`를 사용합니다.

**반환값**

- (`torch.Tensor`): 손실을 계산할 로컬 점수입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/abc/finetune/embedder/AbsModeling.py#L130-L147)

### `forward` {#FlagEmbedding.abc.finetune.embedder.AbsEmbedderModel.forward}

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

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/abc/finetune/embedder/AbsModeling.py#L243-L301)

### `distill_loss` {#FlagEmbedding.abc.finetune.embedder.AbsEmbedderModel.distill_loss}

```python
@staticmethod
distill_loss(kd_loss_type, teacher_targets, student_scores, group_size=None)
```

증류 손실을 계산합니다.

**매개변수**

- **`kd_loss_type`** (`str`): 지식 증류 손실의 유형입니다. "kl_div"와 "m3_kd_loss"를 지원합니다.
- **`teacher_targets`** (`torch.Tensor`): 교사 모델의 목표 값입니다.
- **`student_scores`** (`torch.Tensor`): 학생 모델의 점수입니다.
- **`group_size`** (`int, optional`): 그룹의 수입니다. 기본값은 `None`입니다.

**예외**

- **`ValueError`**: kd_loss_type이 유효하지 않습니다.

**반환값**

- (`torch.Tensor`): 계산된 증류 손실의 스칼라 값입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/abc/finetune/embedder/AbsModeling.py#L303-L342)

### `_compute_no_in_batch_neg_loss` {#FlagEmbedding.abc.finetune.embedder.AbsEmbedderModel._compute_no_in_batch_neg_loss}

```python
_compute_no_in_batch_neg_loss(
    q_reps,
    p_reps,
    teacher_targets=None,
    compute_score_func=None,
    **kwargs,
)
```

배치 내 네거티브와 장치 간 네거티브를 사용하지 않을 때의 손실을 계산합니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/abc/finetune/embedder/AbsModeling.py#L149-L169)

### `_compute_in_batch_neg_loss` {#FlagEmbedding.abc.finetune.embedder.AbsEmbedderModel._compute_in_batch_neg_loss}

```python
_compute_in_batch_neg_loss(
    q_reps,
    p_reps,
    teacher_targets=None,
    compute_score_func=None,
    **kwargs,
)
```

배치 내 네거티브만 사용할 때의 손실을 계산합니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/abc/finetune/embedder/AbsModeling.py#L171-L201)

### `_compute_cross_device_neg_loss` {#FlagEmbedding.abc.finetune.embedder.AbsEmbedderModel._compute_cross_device_neg_loss}

```python
_compute_cross_device_neg_loss(
    q_reps,
    p_reps,
    teacher_targets=None,
    compute_score_func=None,
    **kwargs,
)
```

배치 내 네거티브와 장치 간 네거티브를 모두 사용할 때의 손실을 계산합니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/abc/finetune/embedder/AbsModeling.py#L203-L241)

### `_dist_gather_tensor` {#FlagEmbedding.abc.finetune.embedder.AbsEmbedderModel._dist_gather_tensor}

```python
_dist_gather_tensor(t: Optional[torch.Tensor])
```

분산 환경에서 모든 프로세스의 텐서를 모읍니다.

**매개변수**

- **`t`** (`Optional[torch.Tensor]`): 모을 입력 텐서입니다. `None`이면 모으지 않습니다.

**반환값**

- (`Union[torch.Tensor, None]`): `t`가 `None`이 아니면 모든 프로세스의 텐서를 이어 붙인 텐서이고, 그렇지 않으면 `None`을 반환합니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/abc/finetune/embedder/AbsModeling.py#L344-L364)

## EmbedderOutput

### `EmbedderOutput` {#FlagEmbedding.abc.finetune.embedder.EmbedderOutput}

```python
class FlagEmbedding.abc.finetune.embedder.EmbedderOutput(
    q_reps: Optional[Tensor] = None,
    p_reps: Optional[Tensor] = None,
    loss: Optional[Tensor] = None,
    scores: Optional[Tensor] = None,
)
```

기반 클래스: `ModelOutput`

모델이 반환하는 출력 정보입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/abc/finetune/embedder/AbsModeling.py#L16-L24)
