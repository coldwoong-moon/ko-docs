<!-- 원문: https://www.sbert.net/docs/package_reference/util/tensor.html | Sentence Transformers 6.3.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# tensor

#### `batch_to_device` {#sentence_transformers.util.tensor.batch_to_device}

```python
batch_to_device(batch: dict[str, Any], target_device: device) -> dict[str, Any]
```

PyTorch 배치(즉, 문자열 키를 텐서에 매핑한 딕셔너리)를 장치(예: "cpu", "cuda", "mps")로 보냅니다.

**매개변수**

- **`batch`** (`Dict[str, Tensor]`): 장치로 보낼 배치입니다.
- **`target_device`** (`torch.device`): 대상 장치입니다(예: "cpu", "cuda", "mps").

**반환값**

- (`Dict[str, Tensor]`): 텐서를 대상 장치로 보낸 배치입니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/util/tensor.py#L319-L333)

#### `cat_padded_token_embeddings` {#sentence_transformers.util.tensor.cat_padded_token_embeddings}

```python
cat_padded_token_embeddings(
    embeddings: list[Tensor],
    masks: list[Tensor],
) -> tuple[Tensor, Tensor]
```

각 청크를 청크 전체의 최대 토큰 수까지 패딩하여, `(B_i, T_i, D)` 토큰 임베딩 청크와 `(B_i, T_i)` 마스크 청크를 `dim=0`을 따라 연결합니다.

각 미니 배치를 독립적으로 인코딩하고, 그 결과인 미니 배치별 청크를 하나의 `(sum(B_i), T_max, D)` 텐서 + `(sum(B_i), T_max)` 마스크로 합쳐야 하는 GradCache 방식의 다중 벡터 손실에서 사용합니다. 네이티브 해상도 VLM(Qwen2-VL 계열)은 같은 열 안에서도 미니 배치마다 다른 `T`를 낼 수 있습니다.

모든 청크의 `T`가 이미 같으면(텍스트와 고정 해상도 VLM) 패딩을 완전히 건너뛰므로, 토큰 수가 고르지 않은 VLM에서만 패딩 비용이 듭니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/util/tensor.py#L300-L316)

#### `compute_count_vector` {#sentence_transformers.util.tensor.compute_count_vector}

```python
compute_count_vector(embeddings: torch.Tensor) -> torch.Tensor
```

희소 임베딩에서 각 차원마다 0이 아닌 값을 가진 샘플이 몇 개인지 나타내는 개수 벡터를 계산합니다.

**매개변수**

- **`embeddings`**: 형상이 (batch_size, vocab_size) 또는 (vocab_size,)인 희소 텐서입니다.

**반환값**

- 형상이 (vocab_size,)인 개수 벡터입니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/util/tensor.py#L388-L419)

#### `normalize_embeddings` {#sentence_transformers.util.tensor.normalize_embeddings}

```python
normalize_embeddings(embeddings: Tensor) -> Tensor
```

각 문장 임베딩의 길이가 1이 되도록 임베딩 행렬을 정규화합니다.

**매개변수**

- **`embeddings`** (`Tensor`): 밀집 또는 희소 임베딩 벡터나 임베딩 행렬입니다.

**반환값**

- (`Tensor`): 입력과 형상이 같은 정규화된 임베딩입니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/util/tensor.py#L120-L153)

#### `repad_flattened_features` {#sentence_transformers.util.tensor.repad_flattened_features}

```python
repad_flattened_features(features: dict[str, Any]) -> dict[str, Any]
```

특성 딕셔너리에서 FA2 입력 평탄화를 제자리에서 되돌립니다.

`Transformer`를 FA2 언패딩으로 실행하면, `DataCollatorWithFlattening`이 배치를 `token_embeddings: (1, sum_lens, D)` / `input_ids: (1, sum_lens)`로 평탄화하고, `attention_mask`를 제거하며, 시퀀스 경계를 표시하는 `cu_seq_lens_q`를 기록합니다. 이 함수는 그 과정을 되돌립니다. `token_embeddings`와 `input_ids`를 다시 `(B, T_max, ...)`로 패딩하고, 누적 길이에서 `attention_mask`를 다시 만들고, FA2 전용 키를 제거합니다. `cu_seq_lens_q in features`를 조건으로 호출하는 것은 호출자의 책임입니다.

**매개변수**

- **`features`**: 평탄화된 FA2 출력이 담긴 특성 딕셔너리입니다. 제자리에서 변경됩니다.

**반환값**

- 표준 `(B, T_max, ...)` 형상으로 복원한 같은 `features` 딕셔너리입니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/util/tensor.py#L247-L277)

#### `select_max_active_dims` {#sentence_transformers.util.tensor.select_max_active_dims}

```python
select_max_active_dims(
    embeddings: np.ndarray | torch.Tensor,
    max_active_dims: int | None,
) -> np.ndarray | torch.Tensor
```

각 임베딩에서 (절댓값 기준) 상위 k개 값만 남기고 나머지는 모두 0으로 설정한 새 텐서를 반환합니다.

입력 임베딩을 제자리에서 수정하는 일은 없습니다.

**매개변수**

- **`embeddings`** (`Union[np.ndarray, torch.Tensor]`): 가장 큰 값만 유지하여 희소화할 임베딩입니다.
- **`max_active_dims`** (`Optional[int]`): 임베딩마다 0이 아닌 값으로 유지할 값의 수입니다. `None`이면 모든 값을 유지하고 임베딩을 그대로 반환합니다.

**예외**

- **`ValueError`**: `max_active_dims`가 0이거나 음수인 경우 발생합니다.

**반환값**

- (`Union[np.ndarray, torch.Tensor]`): 형상이 같은 새로운 밀집 텐서로, 임베딩마다 상위 k개 값을 제외한 모든 값이 0으로 설정됩니다. `max_active_dims`가 `None`이면 임베딩이 변경 없이 반환됩니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/util/tensor.py#L208-L244)

#### `stack_padded_token_embeddings` {#sentence_transformers.util.tensor.stack_padded_token_embeddings}

```python
stack_padded_token_embeddings(
    embeddings: list[Tensor],
    masks: list[Tensor],
) -> tuple[Tensor, Tensor]
```

각 열을 배치 전체의 최대 토큰 수까지 패딩하여, `(B, T_i, D)` 토큰 임베딩의 리스트와 그 `(B, T_i)` 마스크를 `dim=1`을 따라 쌓습니다.

다중 벡터/후기 상호작용 손실에서 `(B, N, T_max, D)` 문서 텐서와 그에 맞는 `(B, N, T_max)` 마스크를 조립하는 데 사용합니다. 토큰 차원은 `F.pad`의 끝 축 패딩으로 처리합니다(임베딩 차원과 배치 차원은 그대로 둡니다). 패딩된 위치는 반환된 마스크를 사용하여 이후 단계에서 제외해야 합니다(MaxSim은 이미 이 마스크를 따릅니다).

모든 열의 `T`가 이미 같으면(예: 단일 문서 열) 패딩을 건너뛰고 단순히 쌓습니다. 독립적으로 패딩한 텍스트 열(열별로 배치에서 가장 긴 길이가 다름)이나 토큰 수가 고르지 않은 VLM(Qwen2-VL 계열)처럼 열이 서로 다르면 패딩합니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/util/tensor.py#L280-L297)

#### `to_scipy_coo` {#sentence_transformers.util.tensor.to_scipy_coo}

```python
to_scipy_coo(x: Tensor) -> coo_matrix
```

희소 PyTorch 텐서를 SciPy COO 희소 행렬로 변환합니다.

**매개변수**

- **`x`** (`torch.Tensor`): COO 레이아웃의 2차원 희소 PyTorch 텐서입니다.

**예제**

```python
>>> import torch
>>> from sentence_transformers.util import to_scipy_coo
>>> x = torch.sparse_coo_tensor([[0, 1], [1, 0]], [1.0, 2.0], (3, 3))
>>> to_scipy_coo(x).toarray()
array([[0., 1., 0.],
       [2., 0., 0.],
       [0., 0., 0.]], dtype=float32)
```

**반환값**

- (`scipy.sparse.coo_matrix`): 입력 텐서와 형상, 인덱스, 값이 같은 SciPy COO 행렬입니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/util/tensor.py#L363-L385)

#### `truncate_embeddings` {#sentence_transformers.util.tensor.truncate_embeddings}

```python
truncate_embeddings(
    embeddings: np.ndarray | torch.Tensor,
    truncate_dim: int | None,
) -> np.ndarray | torch.Tensor
```

임베딩 행렬을 잘라냅니다.

**매개변수**

- **`embeddings`** (`Union[np.ndarray, torch.Tensor]`): 잘라낼 임베딩입니다.
- **`truncate_dim`** (`Optional[int]`): 문장 임베딩을 잘라낼 차원입니다. `None`이면 잘라내지 않습니다.

**예제**

```python
>>> from sentence_transformers import SentenceTransformer
>>> from sentence_transformers.util import truncate_embeddings
>>> model = SentenceTransformer("tomaarsen/mpnet-base-nli-matryoshka")
>>> embeddings = model.encode(["It's so nice outside!", "Today is a beautiful day.", "He drove to work earlier"])
>>> embeddings.shape
(3, 768)
>>> model.similarity(embeddings, embeddings)
tensor([[1.0000, 0.8100, 0.1426],
        [0.8100, 1.0000, 0.2121],
        [0.1426, 0.2121, 1.0000]])
>>> truncated_embeddings = truncate_embeddings(embeddings, 128)
>>> truncated_embeddings.shape
>>> model.similarity(truncated_embeddings, truncated_embeddings)
tensor([[1.0000, 0.8092, 0.1987],
        [0.8092, 1.0000, 0.2716],
        [0.1987, 0.2716, 1.0000]])
```

**반환값**

- (`Union[np.ndarray, torch.Tensor]`): 잘라낸 임베딩입니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/util/tensor.py#L164-L193)
