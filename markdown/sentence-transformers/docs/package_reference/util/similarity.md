<!-- 원문: https://www.sbert.net/docs/package_reference/util/similarity.html | Sentence Transformers 6.3.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# similarity

#### `SimilarityFunction` {#sentence_transformers.util.similarity.SimilarityFunction}

```python
class sentence_transformers.util.similarity.SimilarityFunction()
```

기반 클래스: `Enum`

지원하는 유사도 함수의 Enum 클래스입니다. 다음 함수를 지원합니다.

- `SimilarityFunction.COSINE`(`"cosine"`): 코사인 유사도
- `SimilarityFunction.DOT_PRODUCT`(`"dot"`, `dot_product`): 내적 유사도
- `SimilarityFunction.EUCLIDEAN`(`"euclidean"`): 유클리드 거리
- `SimilarityFunction.MANHATTAN`(`"manhattan"`): 맨해튼 거리
- `SimilarityFunction.MAXSIM`(`"maxsim"`): 후기 상호작용 MaxSim이며, [`MultiVectorEncoder`](../multi_vector_encoder/model.md#sentence_transformers.multi_vector_encoder.model.MultiVectorEncoder)(ColBERT 방식) 모델에서 사용합니다.
- `SimilarityFunction.MEAN_MAXSIM`(`"meanmaxsim"`): MaxSim을 쿼리의 토큰 수로 나눈 값이므로, 쿼리 길이가 달라도 점수를 비교할 수 있습니다. 한 쿼리 안에서의 순위는 같습니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/util/similarity.py#L854-L976)

#### `cos_sim` {#sentence_transformers.util.similarity.cos_sim}

```python
cos_sim(a: list | np.ndarray | Tensor, b: list | np.ndarray | Tensor) -> Tensor
```

두 텐서 사이의 코사인 유사도를 계산합니다.

**매개변수**

- **`a`** (`Union[list, np.ndarray, Tensor]`): 첫 번째 텐서입니다.
- **`b`** (`Union[list, np.ndarray, Tensor]`): 두 번째 텐서입니다.

**반환값**

- (`Tensor`): res[i][j] = cos_sim(a[i], b[j])인 행렬입니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/util/similarity.py#L59-L75)

#### `dot_score` {#sentence_transformers.util.similarity.dot_score}

```python
dot_score(a: list | np.ndarray | Tensor, b: list | np.ndarray | Tensor) -> Tensor
```

모든 i와 j에 대해 내적 dot_prod(a[i], b[j])를 계산합니다.

**매개변수**

- **`a`** (`Union[list, np.ndarray, Tensor]`): 첫 번째 텐서입니다.
- **`b`** (`Union[list, np.ndarray, Tensor]`): 두 번째 텐서입니다.

**반환값**

- (`Tensor`): res[i][j] = dot_prod(a[i], b[j])인 행렬입니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/util/similarity.py#L101-L115)

#### `euclidean_sim` {#sentence_transformers.util.similarity.euclidean_sim}

```python
euclidean_sim(a: list | np.ndarray | Tensor, b: list | np.ndarray | Tensor) -> Tensor
```

두 텐서 사이의 유클리드 유사도(즉, 음의 거리)를 계산합니다. 가능하면 밀집 텐서로 변환하지 않고 희소 텐서를 처리합니다.

**매개변수**

- **`a`** (`Union[list, np.ndarray, Tensor]`): 첫 번째 텐서입니다.
- **`b`** (`Union[list, np.ndarray, Tensor]`): 두 번째 텐서입니다.

**반환값**

- (`Tensor`): res[i][j] = -euclidean_distance(a[i], b[j])인 행렬입니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/util/similarity.py#L181-L210)

#### `manhattan_sim` {#sentence_transformers.util.similarity.manhattan_sim}

```python
manhattan_sim(a: list | np.ndarray | Tensor, b: list | np.ndarray | Tensor) -> Tensor
```

두 텐서 사이의 맨해튼 유사도(즉, 음의 거리)를 계산합니다. 가능하면 밀집 텐서로 변환하지 않고 희소 텐서를 처리합니다.

**매개변수**

- **`a`** (`Union[list, np.ndarray, Tensor]`): 첫 번째 텐서입니다.
- **`b`** (`Union[list, np.ndarray, Tensor]`): 두 번째 텐서입니다.

**반환값**

- (`Tensor`): res[i][j] = -manhattan_distance(a[i], b[j])인 행렬입니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/util/similarity.py#L135-L160)

#### `maxsim` {#sentence_transformers.util.similarity.maxsim}

```python
maxsim(
    a: list | np.ndarray | Tensor,
    b: list | np.ndarray | Tensor,
    a_mask: Tensor | None = None,
    b_mask: Tensor | None = None,
    chunk_elements: int | None = None,
    length_normalize: bool = False,
    device: str | torch.device | None = None,
) -> Tensor
```

다중 벡터 임베딩의 두 모음 사이의 MaxSim(후기 상호작용) 점수를 계산합니다.

`a`의 각 쿼리와 `b`의 각 문서에 대해, 점수는 쿼리 토큰마다 문서 토큰과의 최대 유사도를 구하여 모두 더한 값입니다: `sum_i max_j (a_i . b_j)`. 이는 ColBERT 방식 모델이 사용하는 점수 함수입니다.

**매개변수**

- **`a`** (`Union[list, np.ndarray, Tensor]`): 쿼리 임베딩입니다. 형상이 `(batch_a, num_query_tokens, embedding_dim)`인 (미리 패딩한) 3차원 텐서, 형상이 `(num_query_tokens_i, embedding_dim)`인 2차원 텐서의 리스트(가변 길이, 내부에서 패딩), 또는 단일 2차원 텐서나 배열(쿼리 하나, 예를 들어 단일 encode 호출의 결과이며 크기 1의 배치로 점수를 계산)입니다.
- **`b`** (`Union[list, np.ndarray, Tensor]`): 문서 임베딩입니다. 형상이 `(batch_b, num_doc_tokens, embedding_dim)`인 3차원 텐서, 형상이 `(num_doc_tokens_i, embedding_dim)`인 2차원 텐서의 리스트, 또는 단일 2차원 텐서나 배열(문서 하나, 크기 1의 배치로 점수를 계산)입니다.
- **`a_mask`** (`Tensor, optional`): 쿼리 토큰에 대한 불리언 또는 부동소수점 마스크입니다. 형상은 `(batch_a, num_query_tokens)`이거나, 단일 2차원 `a`와 함께 사용할 때는 `(num_query_tokens,)`이거나, 항목별 1차원 마스크의 리스트(배치에 맞춰 패딩)입니다. 값이 0 / False인 토큰은 합에서 제외합니다. 기본값은 None(모든 토큰 사용)입니다.
- **`b_mask`** (`Tensor, optional`): 문서 토큰에 대한 불리언 또는 부동소수점 마스크입니다. 형상은 `(batch_b, num_doc_tokens)`이거나, 단일 2차원 `b`와 함께 사용할 때는 `(num_doc_tokens,)`이거나, 항목별 1차원 마스크의 리스트입니다. 값이 0 / False인 토큰은 최댓값에서 제외합니다. 기본값은 None(모든 토큰 사용)입니다.
- **`chunk_elements`** (`int, optional`): 각 청크의 패딩된 쿼리 및 문서 임베딩과 토큰 유사도 텐서를 합한 요소 수의 한도입니다. 메모리 사용을 제한하기 위해 양쪽을 따로 청크로 나누고 패딩합니다. 단일 쿼리-문서 쌍은 한도를 넘을 수 있습니다. 기본값은 None이며, 이 경우 1억 개의 요소(fp32에서 약 400MB, bf16 / fp16에서는 그 절반)를 사용합니다.
- **`length_normalize`** (`bool, optional`): 각 점수를 실제(마스크되지 않은) 쿼리 토큰 수로 나누어 MeanMaxSim을 구합니다. 점수는 쿼리 길이와 무관하게 토큰별 유사도 범위(정규화된 임베딩에서 약 `[-1, 1]`)에 놓입니다. 기본값은 False입니다.
- **`device`** (`str, torch.device, optional`): 점수 계산에 사용할 장치이며, 입력을 한 번에 한 청크씩 그 장치로 옮깁니다. 반환된 점수는 문서가 있는 장치에 남습니다. 기본값은 None(문서가 있는 장치)입니다.

**반환값**

- (`Tensor`): `res[i][j]` = MaxSim(a[i], b[j])이고 형상이 `(batch_a, batch_b)`인 행렬입니다. 항상 float32이며(가까운 점수를 구별할 수 있도록 반정밀도 입력은 float32로 누적), 문서가 있는 장치에 있습니다. CPU에 있는 문서는 쿼리가 GPU에 있더라도 CPU에서 점수를 계산합니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/util/similarity.py#L390-L438)

#### `maxsim_pairwise` {#sentence_transformers.util.similarity.maxsim_pairwise}

```python
maxsim_pairwise(
    a: list | np.ndarray | Tensor,
    b: list | np.ndarray | Tensor,
    a_mask: Tensor | None = None,
    b_mask: Tensor | None = None,
    chunk_elements: int | None = None,
    length_normalize: bool = False,
    device: str | torch.device | None = None,
) -> Tensor
```

각 쿼리-문서 쌍 사이의 쌍별 MaxSim(후기 상호작용) 점수를 계산합니다.

각 `i`에 대해 `a[i]`와 `b[i]` 사이의 MaxSim 점수, 즉 쿼리 토큰마다 문서 토큰과의 최대 유사도를 구하여 모두 더한 값을 계산합니다. 이는 `maxsim()`에 대응하는 쌍별 버전입니다.

**매개변수**

- **`a`** (`Union[list, np.ndarray, Tensor]`): 쿼리 임베딩입니다. 형상이 `(batch, num_query_tokens, embedding_dim)`인 (미리 패딩한) 3차원 텐서, 형상이 `(num_query_tokens_i, embedding_dim)`인 2차원 텐서의 리스트, 또는 단일 2차원 텐서나 배열(쿼리 하나, 예를 들어 단일 encode 호출의 결과이며 크기 1의 배치로 점수를 계산)입니다.
- **`b`** (`Union[list, np.ndarray, Tensor]`): 문서 임베딩입니다. 형상이 `(batch, num_doc_tokens, embedding_dim)`인 3차원 텐서, 형상이 `(num_doc_tokens_i, embedding_dim)`인 2차원 텐서의 리스트, 또는 단일 2차원 텐서나 배열(문서 하나, 크기 1의 배치로 점수를 계산)입니다.
- **`a_mask`** (`Tensor, optional`): 쿼리 토큰에 대한 불리언 또는 부동소수점 마스크입니다. 형상은 `(batch, num_query_tokens)`이거나, 단일 2차원 `a`와 함께 사용할 때는 `(num_query_tokens,)`이거나, 항목별 1차원 마스크의 리스트(배치에 맞춰 패딩)입니다. 값이 0 / False인 토큰은 합에서 제외합니다. 기본값은 None(모든 토큰 사용)입니다.
- **`b_mask`** (`Tensor, optional`): 문서 토큰에 대한 불리언 또는 부동소수점 마스크입니다. 형상은 `(batch, num_doc_tokens)`이거나, 단일 2차원 `b`와 함께 사용할 때는 `(num_doc_tokens,)`이거나, 항목별 1차원 마스크의 리스트입니다. 값이 0 / False인 토큰은 최댓값에서 제외합니다. 기본값은 None(모든 토큰 사용)입니다.
- **`chunk_elements`** (`int, optional`): 패딩된 `(chunk, q_tokens, dim)` 쿼리와 `(chunk, d_tokens, dim)` 문서, 그리고 `(chunk, q_tokens, d_tokens)` 점수 계산 중간값을 합한 요소 수의 한도입니다. 쌍을 한도를 넘지 않는 청크로 탐욕적으로 묶으며(청크별로 패딩하므로 유난히 긴 항목은 자신의 청크 크기에만 영향을 줌), 청크마다 최소한 쌍 하나는 넣습니다. 기본값은 None이며, 이 경우 1억 개 요소의 한도(최대 약 400MB, bf16 / fp16에서는 그 절반)를 적용합니다.
- **`length_normalize`** (`bool, optional`): 각 점수를 실제(마스크되지 않은) 쿼리 토큰 수로 나누어 MeanMaxSim을 구합니다. 점수는 쿼리 길이와 무관하게 토큰별 유사도 범위(정규화된 임베딩에서 약 `[-1, 1]`)에 놓입니다. 기본값은 False입니다.
- **`device`** (`str, torch.device, optional`): 점수 계산을 실행할 장치이며, 전체를 옮기는 대신 한도 크기의 쌍 청크를 하나씩 그 장치로 옮깁니다. 어느 경우든 반환된 점수는 문서가 있는 장치에 남습니다. 기본값은 None(문서가 있는 장치)입니다.

**반환값**

- (`Tensor`): `res[i]` = MaxSim(a[i], b[i])이고 형상이 `(batch,)`인 벡터입니다. 항상 float32이며(가까운 점수를 구별할 수 있도록 반정밀도 입력은 float32로 누적), 문서가 있는 장치에 있습니다. CPU에 있는 문서는 쿼리가 GPU에 있더라도 CPU에서 점수를 계산합니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/util/similarity.py#L552-L602)

#### `mean_maxsim` {#sentence_transformers.util.similarity.mean_maxsim}

```python
mean_maxsim(
    a: list | np.ndarray | Tensor,
    b: list | np.ndarray | Tensor,
    a_mask: Tensor | None = None,
    b_mask: Tensor | None = None,
    chunk_elements: int | None = None,
    length_normalize: bool = True,
    device: str | torch.device | None = None,
) -> Tensor
```

다중 벡터 임베딩의 두 모음 사이의 MeanMaxSim 점수를 계산합니다. 즉, `maxsim()`을 각 쿼리의 실제 토큰 수로 나눈 값이며, 인수와 반환 형상은 `maxsim()`과 같습니다.

MaxSim은 쿼리 토큰마다 유사도 하나를 더하므로 점수의 크기가 쿼리 길이에 따라 커지고, 서로 다른 쿼리의 점수를 비교할 수 없습니다. MeanMaxSim은 합 대신 평균을 내므로 점수가 토큰별 유사도 범위(정규화된 임베딩에서 약 `[-1, 1]`)에 놓입니다. 나누는 값이 행마다 일정하므로 한 쿼리 안에서의 순위는 바뀌지 않습니다.

여기서는 `length_normalize`의 기본값이 True입니다(이름의 Mean이 뜻하는 바). False로 지정하면 일반 `maxsim()`과 같아지므로, MaxSim 계열 전체가 같은 키워드를 받습니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/util/similarity.py#L660-L689)

#### `mean_maxsim_pairwise` {#sentence_transformers.util.similarity.mean_maxsim_pairwise}

```python
mean_maxsim_pairwise(
    a: list | np.ndarray | Tensor,
    b: list | np.ndarray | Tensor,
    a_mask: Tensor | None = None,
    b_mask: Tensor | None = None,
    chunk_elements: int | None = None,
    length_normalize: bool = True,
    device: str | torch.device | None = None,
) -> Tensor
```

각 쿼리-문서 쌍의 쌍별 MeanMaxSim 점수를 계산합니다. 즉, `maxsim_pairwise()`를 각 쿼리의 실제 토큰 수로 나눈 값이며, 인수와 반환 형상은 그 함수와 같습니다. 이유는 `mean_maxsim()`을 참고하세요. 여기서는 `length_normalize`의 기본값이 True이며, False로 지정하면 일반 `maxsim_pairwise()`와 같아집니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/util/similarity.py#L692-L715)

#### `pairwise_angle_sim` {#sentence_transformers.util.similarity.pairwise_angle_sim}

```python
pairwise_angle_sim(
    x: list | np.ndarray | Tensor,
    y: list | np.ndarray | Tensor,
) -> Tensor
```

절대 AnglE 유사도를 계산합니다. L2 정규화 후의 `|cos_sim(x, y) + sin_sim(x, y)|`입니다. 사인 항에서는 차원 `i`와 `i + D/2`를 짝짓습니다. 자세한 내용은 [`AnglELoss`](../sentence_transformer/losses.md#sentence_transformers.sentence_transformer.losses.AnglELoss) 또는 https://huggingface.co/papers/2309.12871 을 참고하세요.

**매개변수**

- **`x`** (`Union[list, np.ndarray, Tensor]`): 첫 번째 텐서입니다.
- **`y`** (`Union[list, np.ndarray, Tensor]`): 두 번째 텐서입니다.

**반환값**

- (`Tensor`): res[i] = angle_sim(a[i], b[i])인 벡터입니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/util/similarity.py#L814-L851)

#### `pairwise_cos_sim` {#sentence_transformers.util.similarity.pairwise_cos_sim}

```python
pairwise_cos_sim(a: list | np.ndarray | Tensor, b: list | np.ndarray | Tensor) -> Tensor
```

쌍별 코사인 유사도 cos_sim(a[i], b[i])를 계산합니다.

**매개변수**

- **`a`** (`Union[list, np.ndarray, Tensor]`): 첫 번째 텐서입니다.
- **`b`** (`Union[list, np.ndarray, Tensor]`): 두 번째 텐서입니다.

**반환값**

- (`Tensor`): res[i] = cos_sim(a[i], b[i])인 벡터입니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/util/similarity.py#L78-L98)

#### `pairwise_dot_score` {#sentence_transformers.util.similarity.pairwise_dot_score}

```python
pairwise_dot_score(
    a: list | np.ndarray | Tensor,
    b: list | np.ndarray | Tensor,
) -> Tensor
```

쌍별 내적 dot_prod(a[i], b[i])를 계산합니다.

**매개변수**

- **`a`** (`Union[list, np.ndarray, Tensor]`): 첫 번째 텐서입니다.
- **`b`** (`Union[list, np.ndarray, Tensor]`): 두 번째 텐서입니다.

**반환값**

- (`Tensor`): res[i] = dot_prod(a[i], b[i])인 벡터입니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/util/similarity.py#L118-L132)

#### `pairwise_euclidean_sim` {#sentence_transformers.util.similarity.pairwise_euclidean_sim}

```python
pairwise_euclidean_sim(
    a: list | np.ndarray | Tensor,
    b: list | np.ndarray | Tensor,
) -> Tensor
```

텐서 쌍 사이의 유클리드 유사도(즉, 음의 거리)를 계산합니다.

**매개변수**

- **`a`** (`Union[list, np.ndarray, Tensor]`): 첫 번째 텐서입니다.
- **`b`** (`Union[list, np.ndarray, Tensor]`): 두 번째 텐서입니다.

**반환값**

- (`Tensor`): res[i] = -euclidean_distance(a[i], b[i])인 벡터입니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/util/similarity.py#L213-L231)

#### `pairwise_manhattan_sim` {#sentence_transformers.util.similarity.pairwise_manhattan_sim}

```python
pairwise_manhattan_sim(
    a: list | np.ndarray | Tensor,
    b: list | np.ndarray | Tensor,
) -> Tensor
```

텐서 쌍 사이의 맨해튼 유사도(즉, 음의 거리)를 계산합니다.

**매개변수**

- **`a`** (`Union[list, np.ndarray, Tensor]`): 첫 번째 텐서입니다.
- **`b`** (`Union[list, np.ndarray, Tensor]`): 두 번째 텐서입니다.

**반환값**

- (`Tensor`): res[i] = -manhattan_distance(a[i], b[i])인 벡터입니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/util/similarity.py#L163-L178)

#### `pytorch_cos_sim` {#sentence_transformers.util.similarity.pytorch_cos_sim}

```python
pytorch_cos_sim(a: Tensor, b: Tensor) -> Tensor
```

두 텐서 사이의 코사인 유사도를 계산합니다.

**매개변수**

- **`a`** (`Union[list, np.ndarray, Tensor]`): 첫 번째 텐서입니다.
- **`b`** (`Union[list, np.ndarray, Tensor]`): 두 번째 텐서입니다.

**반환값**

- (`Tensor`): res[i][j] = cos_sim(a[i], b[j])인 행렬입니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/util/similarity.py#L45-L56)
