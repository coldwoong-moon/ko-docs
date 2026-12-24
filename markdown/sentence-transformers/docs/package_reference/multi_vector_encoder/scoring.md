<!-- 원문: https://www.sbert.net/docs/package_reference/multi_vector_encoder/scoring.html | Sentence Transformers 6.3.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 점수 계산

`sentence_transformers.multi_vector_encoder.scoring`은 다중 벡터 손실의 `similarity_fct` 매개변수에 사용할 후기 상호작용 점수 계산 함수를 제공합니다. 커널화된 모델 점수 계산은 [커널 가속](../../multi_vector_encoder/usage/kernels.md)을 참고하세요.

## ColBERT 점수 계산

### `colbert_scores` {#sentence_transformers.multi_vector_encoder.scoring.colbert_scores}

```python
colbert_scores(
    queries_embeddings: list | np.ndarray | torch.Tensor,
    documents_embeddings: list | np.ndarray | torch.Tensor,
    queries_mask: torch.Tensor | None = None,
    documents_mask: torch.Tensor | None = None,
    chunk_elements: int | None = None,
    length_normalize: bool = False,
) -> torch.Tensor
```

배치 내 네거티브를 위한 ColBERT(MaxSim) 대조 점수 계산입니다.

`(Q_query, q_tokens, dim)` 쿼리 임베딩과 쿼리별로 쌓은 `(Q_doc, N, d_tokens, dim)` 문서 그룹을 받아 쿼리 우선 순서의 전체 `(Q_query, Q_doc * N)` 점수 행렬(입력 dtype과 관계없이 float32)을 반환합니다. `scores[i, j*N + n]`은 문서 그룹 `j`의 `n`번째 문서에 대한 쿼리 `i`의 MaxSim입니다. `Q_query == Q_doc`으로 짝을 맞춰 호출하면 쿼리 `i`의 포지티브는 열 `i*N`에 있습니다.

문서 축은 그룹 단위로 반복하므로 `(Q_query, Q_doc, q_tokens, d_tokens)` 중간 결과는 한 번에 하나만 유지됩니다. 이 함수를 `losses`의 손실에 `similarity_fct`로 전달하거나, XTR 방식의 점수 계산을 사용하려면 [`xtr_scores()`](#sentence_transformers.multi_vector_encoder.scoring.xtr_scores)를 전달하세요. `length_normalize=True`이면 각 점수를 실제 쿼리 토큰 수로 나누어(MeanMaxSim) 점수 스케일이 쿼리 길이에 의존하지 않게 합니다. `chunk_elements`는 [`maxsim()`](../util/similarity.md#sentence_transformers.util.similarity.maxsim)(정확한 형상은 이 함수의 독스트링에 있습니다)에서와 같이 한 그룹의 패딩된 문서와 4차원 점수 계산 중간 결과에 대한 예산입니다. 학습 메모리를 줄이려면 값을 낮추세요. 그룹은 한 번에 하나씩 채점되므로 그룹별 예산이 최대 사용량을 제한하며, 쿼리 쪽이 작을 때 중간 결과만 세면 메모리를 과소 산정하게 됩니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/multi_vector_encoder/scoring/colbert.py#L159-L194)


### `colbert_scores_pairwise` {#sentence_transformers.multi_vector_encoder.scoring.colbert_scores_pairwise}

```python
colbert_scores_pairwise(
    queries_embeddings: list | np.ndarray | torch.Tensor,
    documents_embeddings: list | np.ndarray | torch.Tensor,
    queries_mask: torch.Tensor | None = None,
    documents_mask: torch.Tensor | None = None,
    chunk_elements: int | None = None,
    length_normalize: bool = False,
) -> torch.Tensor
```

짝을 이룬 `(query_i, document_i)` 쌍에 대한 쌍별 ColBERT(MaxSim) 점수 계산입니다.

`(batch_size, q_tokens, dim)` 쿼리 임베딩과 `(batch_size, d_tokens, dim)` 문서 임베딩을 받아 쌍마다 MaxSim 점수 하나씩을 담은 `(batch_size,)` float32 점수 벡터를 반환합니다. 점수 계산 패키지의 키워드 규약을 따르면서 [`maxsim_pairwise()`](../util/similarity.md#sentence_transformers.util.similarity.maxsim_pairwise)에 단순히 위임하는 함수로, [`MultiVectorMarginMSELoss`](losses.md#sentence_transformers.multi_vector_encoder.losses.MultiVectorMarginMSELoss)의 `similarity_fct`로 [`xtr_scores_pairwise()`](#sentence_transformers.multi_vector_encoder.scoring.xtr_scores_pairwise)와 바꾸어 사용할 수 있습니다. `length_normalize=True`이면 각 점수를 실제 쿼리 토큰 수로 나누고(MeanMaxSim), `chunk_elements`는 패딩된 쿼리와 문서, 그리고 점수 계산 중간 결과에 대한 예산입니다(둘 다 [`maxsim_pairwise()`](../util/similarity.md#sentence_transformers.util.similarity.maxsim_pairwise)에서와 같으며, 정확한 형상은 이 함수의 독스트링에 있습니다). 쿼리 쪽이 작을 때는 언제나 패딩이 대부분을 차지하므로 중간 결과만 세면 메모리를 과소 산정하게 됩니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/multi_vector_encoder/scoring/colbert.py#L105-L135)


### `colbert_kd_scores` {#sentence_transformers.multi_vector_encoder.scoring.colbert_kd_scores}

```python
colbert_kd_scores(
    queries_embeddings: list | np.ndarray | torch.Tensor,
    documents_embeddings: list | np.ndarray | torch.Tensor,
    queries_mask: torch.Tensor | None = None,
    documents_mask: torch.Tensor | None = None,
    chunk_elements: int | None = None,
    length_normalize: bool = False,
) -> torch.Tensor
```

지식 증류를 위한 MaxSim 점수를 계산합니다.

쿼리 임베딩의 형상은 `(batch_size, q_tokens, dim)`입니다. 문서 임베딩은 쿼리별로 쌓은 `(batch_size, n_ways, d_tokens, dim)` 형상입니다. 즉, 쿼리마다 `n_ways`개의 후보 문서(일반적으로 포지티브 하나와 여러 네거티브)를 검색해 교사가 채점한 것입니다. 이 함수는 교사 점수에 대한 KL 증류에 알맞은 `(batch_size, n_ways)` MaxSim 점수를 반환합니다.

**매개변수**

- **`queries_embeddings`**:

      `(batch_size, q_tokens, dim)`.

- **`documents_embeddings`**:

      `(batch_size, n_ways, d_tokens, dim)`.

- **`queries_mask`**: 선택적 `(batch_size, q_tokens)` 마스크입니다.
- **`documents_mask`**: 선택적 `(batch_size, n_ways, d_tokens)` 마스크입니다.
- **`chunk_elements`**: 패딩된 `(chunk, q_tokens, dim)` 쿼리와 `(chunk, d_tokens, dim)` 문서, 그리고 `(chunk, q_tokens, d_tokens)` 점수 계산 중간 결과에 대한 요소 수 예산으로, n_ways 열마다 [`maxsim_pairwise()`](../util/similarity.md#sentence_transformers.util.similarity.maxsim_pairwise)에 전달됩니다. 쿼리 쪽이 작을 때는 언제나 패딩이 더 큰 부분을 차지하므로 중간 결과만으로 예산을 잡으면 메모리를 과소 산정하게 됩니다. 학습 메모리를 줄이려면 값을 낮추세요. 기본값은 None입니다(maxsim_pairwise의 요소 1억 개 예산).
- **`length_normalize`**: 각 점수를 실제 쿼리 토큰 수로 나눕니다(MeanMaxSim). 기본값은 False입니다.

**반환값**

- :

      `(batch_size, n_ways)` 점수 텐서이며, 입력 dtype과 관계없이 float32입니다.


[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/multi_vector_encoder/scoring/colbert.py#L26-L66)


## MeanMaxSim 점수 계산

각 쿼리의 실제 토큰 수로 나눈 MaxSim으로, 쿼리 길이가 달라도 점수를 비교할 수 있습니다. 한 쿼리 안에서의 순위는 바뀌지 않습니다. 평가와 모델 카드가 학습할 때와 같은 방식으로 점수를 매기도록 ``model.similarity_fn_name = "meanmaxsim"``과 함께 사용하세요.


### `mean_colbert_scores` {#sentence_transformers.multi_vector_encoder.scoring.mean_colbert_scores}

```python
mean_colbert_scores(
    queries_embeddings: list | np.ndarray | torch.Tensor,
    documents_embeddings: list | np.ndarray | torch.Tensor,
    queries_mask: torch.Tensor | None = None,
    documents_mask: torch.Tensor | None = None,
    chunk_elements: int | None = None,
    length_normalize: bool = True,
) -> torch.Tensor
```

MeanMaxSim 대조 점수 계산으로, `colbert_scores()`를 각 쿼리의 실제 토큰 수로 나눈 것입니다.

평가가 학습할 때와 같은 방식으로 점수를 매기도록 `model.similarity_fn_name = "meanmaxsim"`과 함께 사용하세요.

여기서 `length_normalize`의 기본값은 True입니다(이름의 Mean에 해당). False이면 일반 `colbert_scores()`와 같아지므로 ColBERT 계열 전체가 같은 키워드를 받습니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/multi_vector_encoder/scoring/colbert.py#L228-L250)


### `mean_colbert_scores_pairwise` {#sentence_transformers.multi_vector_encoder.scoring.mean_colbert_scores_pairwise}

```python
mean_colbert_scores_pairwise(
    queries_embeddings: list | np.ndarray | torch.Tensor,
    documents_embeddings: list | np.ndarray | torch.Tensor,
    queries_mask: torch.Tensor | None = None,
    documents_mask: torch.Tensor | None = None,
    chunk_elements: int | None = None,
    length_normalize: bool = True,
) -> torch.Tensor
```

MeanMaxSim 쌍별 점수 계산으로, `mean_colbert_scores()`에 대해 `colbert_scores_pairwise()`에 대응하는 함수입니다. `MultiVectorMarginMSELoss`의 `similarity_fct`로 사용하세요. 여기서 `length_normalize`의 기본값은 True이고, False이면 일반 `colbert_scores_pairwise()`와 같아집니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/multi_vector_encoder/scoring/colbert.py#L253-L272)


### `mean_colbert_kd_scores` {#sentence_transformers.multi_vector_encoder.scoring.mean_colbert_kd_scores}

```python
mean_colbert_kd_scores(
    queries_embeddings: list | np.ndarray | torch.Tensor,
    documents_embeddings: list | np.ndarray | torch.Tensor,
    queries_mask: torch.Tensor | None = None,
    documents_mask: torch.Tensor | None = None,
    chunk_elements: int | None = None,
    length_normalize: bool = True,
) -> torch.Tensor
```

MeanMaxSim 리스트 단위 KD 점수 계산으로, `mean_colbert_scores()`에 대해 `colbert_kd_scores()`에 대응하는 함수입니다. `MultiVectorDistillKLDivLoss`의 `similarity_fct`로 사용하세요. 여기서 `length_normalize`의 기본값은 True이고, False이면 일반 `colbert_kd_scores()`와 같아집니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/multi_vector_encoder/scoring/colbert.py#L275-L293)


## XTRScores

### `XTRScores` {#sentence_transformers.multi_vector_encoder.scoring.XTRScores}

```python
class sentence_transformers.multi_vector_encoder.scoring.XTRScores(
    top_k: int = 256,
    *,
    chunk_elements: int | None = None,
)
```

손실의 `similarity_fct`로 사용하기 위한, 구성을 담아 재사용할 수 있는 `xtr_scores()` 콜러블입니다.

`top_k` / `chunk_elements`를 저장하므로 호출할 때마다 다시 전달할 필요가 없습니다(함수를 그대로 쓰려면 `functools.partial()`이 필요합니다). 점수 계산 수식과 형상은 `xtr_scores()`를 참고하세요.

**매개변수**

- **`top_k`**: 전체 Q*N개 문서에 걸쳐 쿼리 토큰마다 유지할 상위 토큰 일치의 수로, 양수입니다.
- **`chunk_elements`**: 청크로 나눈 행렬 곱 단계의 요소 수 예산입니다. `xtr_scores()`를 참고하세요.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/multi_vector_encoder/scoring/xtr.py#L189-L222)


### `xtr_scores` {#sentence_transformers.multi_vector_encoder.scoring.xtr_scores}

```python
xtr_scores(
    queries_embeddings: list | np.ndarray | torch.Tensor,
    documents_embeddings: list | np.ndarray | torch.Tensor,
    queries_mask: torch.Tensor | None = None,
    documents_mask: torch.Tensor | None = None,
    top_k: int = 256,
    chunk_elements: int | None = None,
) -> torch.Tensor
```

전역 상위 k개 토큰 검색을 사용하는 XTR(eXtendable Token Retrieval) 대조 점수 계산입니다.

쿼리 토큰마다 배치 내 모든 문서 토큰에 걸쳐 전역으로 상위 k개의 일치를 선택합니다(인덱스에서의 검색을 모사합니다). 쿼리 우선 순서의 전체 `(Q, Q*N)` 교차곱 점수 행렬을 반환합니다. `scores[i, j*N + n]`은 쿼리 `j`의 `n`번째 문서에 대한 쿼리 `i`의 점수입니다. 쿼리 `i`의 포지티브는 열 `i*N`에 있습니다. [`maxsim()`](../util/similarity.md#sentence_transformers.util.similarity.maxsim)에서와 같이 행렬 곱은 입력 dtype으로 실행하고(정수 임베딩은 먼저 float32로 업캐스팅합니다), 쿼리 토큰별 누적과 반환되는 점수는 float32입니다.

각 점수는 쿼리에 대해 검색된 토큰별 최댓값의 합을, 문서의 토큰을 하나 이상 검색한 쿼리 토큰의 수인 `Z`로 나눈 값입니다(Lee et al. 2023, 식 5). 이는 양수인 토큰별 최댓값의 개수로 나누는 PyLate / PrimeQA와 다릅니다.

**매개변수**

- **`queries_embeddings`**:

      `(Q, q_tokens, dim)` 쿼리 임베딩입니다.

- **`documents_embeddings`**:

      쿼리별로 쌓은 `(Q, N, d_tokens, dim)` 문서 그룹입니다.

- **`queries_mask`**: 선택적 `(Q, q_tokens)` 마스크입니다. None이면 모두 0인 쿼리 행을 패딩으로 취급합니다.
- **`documents_mask`**: 선택적 `(Q, N, d_tokens)` 마스크입니다. None이면 ([`maxsim()`](../util/similarity.md#sentence_transformers.util.similarity.maxsim)처럼) 모두 0인 문서 행을 패딩으로 취급해 마스크를 만듭니다.
- **`top_k`**: 전체 Q*N개 문서에 걸쳐 쿼리 토큰마다 유지할 상위 토큰 일치의 수로, 양수입니다.
- **`chunk_elements`**: 행렬 곱 + `masked_fill` 단계의 요소 수 예산으로, [`maxsim()`](../util/similarity.md#sentence_transformers.util.similarity.maxsim)의 같은 이름 매개변수에 대응합니다. 문서는 예산을 넘지 않도록 채운 청크 단위로 채점합니다. 청크는 전역 상위 k개를 구하기 전에 이어 붙이므로 점수 계산의 의미는 바뀌지 않고 전체 점수 격자도 여전히 메모리에 만들어집니다. 즉, 전체 최대 사용량이 아니라 행렬 곱의 일시적인 최대 사용량을 줄입니다. 기본값은 None입니다(단일 행렬 곱).

!!! note "참고"

    PyLate / PrimeQA(Apache 2.0)를 변형한 것입니다. ColBERT 방식의 MaxSim 점수 계산에서 XTR 방식의 상위 k개 점수 계산으로 바꾸려면 이 함수(또는 구성을 담아 재사용할 수 있는 인스턴스인 `XTRScores`)를 `losses`의 아무 손실에나 `similarity_fct`로 전달하세요. 자주 실행되는 경로를 컴파일하려면 `similarity_fct=torch.compile(xtr_scores)`로 감싸세요.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/multi_vector_encoder/scoring/xtr.py#L10-L127)


### `xtr_scores_pairwise` {#sentence_transformers.multi_vector_encoder.scoring.xtr_scores_pairwise}

```python
xtr_scores_pairwise(
    queries_embeddings: list | np.ndarray | torch.Tensor,
    documents_embeddings: list | np.ndarray | torch.Tensor,
    queries_mask: torch.Tensor | None = None,
    documents_mask: torch.Tensor | None = None,
    top_k: int = 256,
    chunk_elements: int | None = None,
) -> torch.Tensor
```

쌍별 XTR 점수 계산으로, 짝을 이룬 `(query_i, document_i)` 쌍의 XTR 점수를 계산합니다.

길이가 `batch_size`인 float32 1차원 텐서를 반환합니다. XTR의 상위 k개 선택은 배치 전체의 문서 토큰을 모은 것에 대해 전역으로 이루어지므로, MaxSim과 달리 `top_k`가 모은 토큰 수보다 작으면 쌍의 점수가 배치 구성에 따라 달라집니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/multi_vector_encoder/scoring/xtr.py#L158-L186)


### `xtr_kd_scores` {#sentence_transformers.multi_vector_encoder.scoring.xtr_kd_scores}

```python
xtr_kd_scores(
    queries_embeddings: list | np.ndarray | torch.Tensor,
    documents_embeddings: list | np.ndarray | torch.Tensor,
    queries_mask: torch.Tensor | None = None,
    documents_mask: torch.Tensor | None = None,
    top_k: int = 256,
    chunk_elements: int | None = None,
) -> torch.Tensor
```

지식 증류를 위한 XTR 점수 계산입니다.

`xtr_scores()`와 같은 전역 상위 k개 점수 계산이지만, 전체 `(Q, Q*N)` 교차곱 대신 각 쿼리 자체의 N개 문서 점수 `(Q, N)`을 반환해 [`MultiVectorDistillKLDivLoss`](losses.md#sentence_transformers.multi_vector_encoder.losses.MultiVectorDistillKLDivLoss)가 기대하는 인터페이스에 맞춥니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/multi_vector_encoder/scoring/xtr.py#L130-L155)


## XTRKDScores

### `XTRKDScores` {#sentence_transformers.multi_vector_encoder.scoring.XTRKDScores}

```python
class sentence_transformers.multi_vector_encoder.scoring.XTRKDScores(
    top_k: int = 256,
    *,
    chunk_elements: int | None = None,
)
```

기반 클래스: `XTRScores`

구성을 담아 재사용할 수 있는 `xtr_kd_scores()` 콜러블입니다(KD `(Q, N)` 출력). `XTRScores`를 참고하세요.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/multi_vector_encoder/scoring/xtr.py#L225-L242)
