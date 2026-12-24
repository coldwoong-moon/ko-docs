<!-- 원문: https://bge-model.com/API/inference/embedder/encoder_only/M3Embedder.html | FlagEmbedding, BGE-M3 1.4.2 | 라이선스: MIT | 번역 상태: 완료 -->

# M3Embedder

### `M3Embedder` {#FlagEmbedding.inference.embedder.encoder_only.m3.M3Embedder}

```python
class FlagEmbedding.inference.embedder.encoder_only.m3.M3Embedder(
    model_name_or_path: str,
    normalize_embeddings: bool = True,
    use_fp16: bool = True,
    use_bf16: bool = False,
    query_instruction_for_retrieval: Optional[str] = None,
    query_instruction_format: str = '{}{}',
    devices: Optional[Union[str, List[str]]] = None,
    pooling_method: str = 'cls',
    trust_remote_code: bool = False,
    cache_dir: Optional[str] = None,
    colbert_dim: int = -1,
    batch_size: int = 256,
    query_max_length: int = 512,
    passage_max_length: int = 512,
    return_dense: bool = True,
    return_sparse: bool = False,
    return_colbert_vecs: bool = False,
    truncate_dim: Optional[int] = None,
    **kwargs: Any,
)
```

기반 클래스: `AbsEmbedder`

BGE-M3의 임베더 클래스입니다.

**매개변수**

- **`model_name_or_path`** (`str`): 로컬 모델의 경로이면 그 경로에서 모델을 로드합니다. 그렇지 않으면 HuggingFace Hub에서 해당 이름의 모델을 내려받아 로드합니다.
- **`normalize_embeddings`** (`bool, optional`): True이면 밀집 임베딩 벡터를 정규화합니다. 기본값은 `True`입니다.
- **`use_fp16`** (`bool, optional`): True이면 반정밀도 부동소수점을 사용해 계산 속도를 높입니다. 대신 성능이 약간 떨어집니다. 기본값은 `True`입니다.
- **`query_instruction_for_retrieval`**: (Optional[str], optional): 검색 태스크용 쿼리 지시문으로, `query_instruction_format`과 함께 사용됩니다. 기본값은 `None`입니다.
- **`query_instruction_format`**: (str, optional): `query_instruction_for_retrieval`의 템플릿입니다. 기본값은 `"{}{}"`입니다.
- **`devices`** (`Optional[Union[str, int, List[str], List[int]]], optional`): 모델 추론에 사용할 장치입니다. 기본값은 `None`입니다.
- **`pooling_method`** (`str, optional`): 마지막 은닉 상태에서 임베딩 벡터를 얻는 풀링 방법입니다. 기본값은 `"cls"`입니다.
- **`trust_remote_code`** (`bool, optional`): HF 데이터세트나 모델에 대한 trust_remote_code입니다. 기본값은 `False`입니다.
- **`cache_dir`** (`Optional[str], optional`): 모델의 캐시 디렉터리입니다. 기본값은 `None`입니다.
- **`cobert_dim`** (`int, optional`): colbert 선형 계층의 차원입니다. -1이면 hidden_size를 반환합니다. 기본값은 `-1`입니다.
- **`batch_size`** (`int, optional`): 추론의 배치 크기입니다. 기본값은 `256`입니다.
- **`query_max_length`** (`int, optional`): 쿼리의 최대 길이입니다. 기본값은 `512`입니다.
- **`passage_max_length`** (`int, optional`): 구절의 최대 길이입니다. 기본값은 `512`입니다.
- **`return_dense`** (`bool, optional`): True이면 밀집 임베딩을 반환합니다. 기본값은 `True`입니다.
- **`return_sparse`** (`bool, optional`): True이면 희소 임베딩을 반환합니다. 기본값은 `False`입니다.
- **`return_colbert_vecs`** (`bool, optional`): True이면 colbert 벡터를 반환합니다. 기본값은 `False`입니다.

**어트리뷰트**

- **`DEFAULT_POOLING_METHOD`**: 모델을 실행할 때의 기본 풀링 방법입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/inference/embedder/encoder_only/m3.py#L21-L795)

## 메서드

### `encode_queries` {#FlagEmbedding.inference.embedder.encoder_only.m3.M3Embedder.encode_queries}

```python
encode_queries(
    queries: Union[List[str], str],
    batch_size: Optional[int] = None,
    max_length: Optional[int] = None,
    return_dense: Optional[bool] = None,
    return_sparse: Optional[bool] = None,
    return_colbert_vecs: Optional[bool] = None,
    **kwargs: Any,
) -> Dict[Literal['dense_vecs', 'lexical_weights', 'colbert_vecs'], Union[np.ndarray, List[Dict[str, float]], List[np.ndarray]]]
```

지정한 방식으로 쿼리를 인코딩합니다.

**매개변수**

- **`queries`** (`Union[List[str], str]`): 인코딩할 입력 쿼리입니다.
- **`batch_size`** (`Optional[int], optional`): 반복마다 처리할 문장 수입니다. 기본값은 `None`입니다.
- **`max_length`** (`Optional[int], optional`): 토큰의 최대 길이입니다. 기본값은 `None`입니다.
- **`return_dense`** (`Optional[bool], optional`): True이면 밀집 임베딩을 계산해 반환합니다. 기본값은 `None`입니다.
- **`return_sparse`** (`Optional[bool], optional`): True이면 희소 임베딩을 계산해 반환합니다. 기본값은 `None`입니다.
- **`return_colbert_vecs`** (`Optional[bool], optional`): True이면 colbert 벡터를 계산해 반환합니다. 기본값은 `None`입니다.

**반환값**

- Dict[Literal["dense_vecs", "lexical_weights", "colbert_vecs"], Union[np.ndarray, List[Dict[str, float]], List[np.ndarray]]

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/inference/embedder/encoder_only/m3.py#L185-L225)

### `encode_corpus` {#FlagEmbedding.inference.embedder.encoder_only.m3.M3Embedder.encode_corpus}

```python
encode_corpus(
    corpus: Union[List[str], str],
    batch_size: Optional[int] = None,
    max_length: Optional[int] = None,
    return_dense: Optional[bool] = None,
    return_sparse: Optional[bool] = None,
    return_colbert_vecs: Optional[bool] = None,
    **kwargs: Any,
) -> Dict[Literal['dense_vecs', 'lexical_weights', 'colbert_vecs'], Union[np.ndarray, List[Dict[str, float]], List[np.ndarray]]]
```

지정한 방식으로 말뭉치를 인코딩합니다.

**매개변수**

- **`corpus`** (`Union[List[str], str]`): 인코딩할 입력 말뭉치입니다.
- **`batch_size`** (`Optional[int], optional`): 반복마다 처리할 문장 수입니다. 기본값은 `None`입니다.
- **`max_length`** (`Optional[int], optional`): 토큰의 최대 길이입니다. 기본값은 `None`입니다.
- **`return_dense`** (`Optional[bool], optional`): True이면 밀집 임베딩을 계산해 반환합니다. 기본값은 `None`입니다.
- **`return_sparse`** (`Optional[bool], optional`): True이면 희소 임베딩을 계산해 반환합니다. 기본값은 `None`입니다.
- **`return_colbert_vecs`** (`Optional[bool], optional`): True이면 colbert 벡터를 계산해 반환합니다. 기본값은 `None`입니다.

**반환값**

- Dict[Literal["dense_vecs", "lexical_weights", "colbert_vecs"], Union[np.ndarray, List[Dict[str, float]], List[np.ndarray]]

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/inference/embedder/encoder_only/m3.py#L227-L267)

### `encode` {#FlagEmbedding.inference.embedder.encoder_only.m3.M3Embedder.encode}

```python
encode(
    sentences: Union[List[str], str],
    batch_size: Optional[int] = None,
    max_length: Optional[int] = None,
    return_dense: Optional[bool] = None,
    return_sparse: Optional[bool] = None,
    return_colbert_vecs: Optional[bool] = None,
    **kwargs: Any,
) -> Dict[Literal['dense_vecs', 'lexical_weights', 'colbert_vecs'], Union[np.ndarray, List[Dict[str, float]], List[np.ndarray]]]
```

지정한 방식으로 문장을 인코딩합니다.

**매개변수**

- **`sentences`** (`Union[List[str], str]`): 인코딩할 입력 문장입니다.
- **`batch_size`** (`Optional[int], optional`): 반복마다 처리할 문장 수입니다. 기본값은 `None`입니다.
- **`max_length`** (`Optional[int], optional`): 토큰의 최대 길이입니다. 기본값은 `None`입니다.
- **`return_dense`** (`Optional[bool], optional`): True이면 밀집 임베딩을 계산해 반환합니다. 기본값은 `None`입니다.
- **`return_sparse`** (`Optional[bool], optional`): True이면 희소 임베딩을 계산해 반환합니다. 기본값은 `None`입니다.
- **`return_colbert_vecs`** (`Optional[bool], optional`): True이면 colbert 벡터를 계산해 반환합니다. 기본값은 `None`입니다.

**반환값**

- Dict[Literal["dense_vecs", "lexical_weights", "colbert_vecs"], Union[np.ndarray, List[Dict[str, float]], List[np.ndarray]]

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/inference/embedder/encoder_only/m3.py#L269-L309)

### `convert_id_to_token` {#FlagEmbedding.inference.embedder.encoder_only.m3.M3Embedder.convert_id_to_token}

```python
convert_id_to_token(lexical_weights: List[Dict])
```

id를 다시 토큰으로 변환합니다.

**매개변수**

- **`lexical_weights`** (`List[Dict]`): id와 가중치 딕셔너리의 리스트입니다.

**반환값**

- (`List[Dict]`): 토큰과 가중치 딕셔너리의 리스트입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/inference/embedder/encoder_only/m3.py#L112-L133)

### `compute_lexical_matching_score` {#FlagEmbedding.inference.embedder.encoder_only.m3.M3Embedder.compute_lexical_matching_score}

```python
compute_lexical_matching_score(
    lexical_weights_1: Union[Dict[str, float], List[Dict[str, float]]],
    lexical_weights_2: Union[Dict[str, float], List[Dict[str, float]]],
) -> Union[np.ndarray, float]
```

주어진 두 어휘 가중치의 어휘 일치 점수를 계산합니다.

**매개변수**

- **`lexical_weights_1`** (`Union[Dict[str, float], List[Dict[str, float]]]`): 첫 번째 어휘 가중치 배열입니다.
- **`lexical_weights_2`** (`Union[Dict[str, float], List[Dict[str, float]]]`): 두 번째 어휘 가중치 배열입니다.

**반환값**

- (`Union[np.ndarray, float]`): 두 어휘 가중치 배열에 대해 계산된 어휘 가중치입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/inference/embedder/encoder_only/m3.py#L135-L167)

### `colbert_score` {#FlagEmbedding.inference.embedder.encoder_only.m3.M3Embedder.colbert_score}

```python
colbert_score(q_reps, p_reps)
```

입력 쿼리와 구절의 colbert 점수를 계산합니다.

**매개변수**

- **`q_reps`** (`np.ndarray`): 쿼리의 다중 벡터 임베딩입니다.
- **`p_reps`** (`np.ndarray`): 구절 또는 말뭉치의 다중 벡터 임베딩입니다.

**반환값**

- (`torch.Tensor`): 계산된 colbert 점수입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/inference/embedder/encoder_only/m3.py#L169-L183)

### `encode_single_device` {#FlagEmbedding.inference.embedder.encoder_only.m3.M3Embedder.encode_single_device}

```python
encode_single_device(
    sentences: Union[List[str], str],
    batch_size: int = 256,
    max_length: int = 512,
    return_dense: bool = True,
    return_sparse: bool = False,
    return_colbert_vecs: bool = False,
    device: Optional[str] = None,
    **kwargs: Any,
)
```

단일 장치를 사용해 입력 문장을 인코딩합니다.

**매개변수**

- **`sentences`** (`Union[List[str], str]`): 인코딩할 입력 문장입니다.
- **`batch_size`** (`Optional[int], optional`): 반복마다 처리할 문장 수입니다. 기본값은 `256`입니다.
- **`max_length`** (`Optional[int], optional`): 토큰의 최대 길이입니다. 기본값은 `512`입니다.
- **`return_dense`** (`Optional[bool], optional`): True이면 밀집 임베딩을 계산해 반환합니다. 기본값은 `True`입니다.
- **`return_sparse`** (`Optional[bool], optional`): True이면 희소 임베딩을 계산해 반환합니다. 기본값은 `False`입니다.
- **`return_colbert_vecs`** (`Optional[bool], optional`): True이면 colbert 벡터를 계산해 반환합니다. 기본값은 `False`입니다.
- **`device`** (`Optional[str], optional`): _description_. 기본값은 `None`입니다.

**반환값**

- Dict[Literal["dense_vecs", "lexical_weights", "colbert_vecs"], Union[np.ndarray, List[Dict[str, float]], List[np.ndarray]]

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/inference/embedder/encoder_only/m3.py#L311-L489)

### `compute_score` {#FlagEmbedding.inference.embedder.encoder_only.m3.M3Embedder.compute_score}

```python
compute_score(
    sentence_pairs: Union[List[Tuple[str, str]], Tuple[str, str]],
    batch_size: Optional[int] = None,
    max_query_length: Optional[int] = None,
    max_passage_length: Optional[int] = None,
    weights_for_different_modes: Optional[List[float]] = None,
    **kwargs: Any,
) -> Dict[Literal['colbert', 'sparse', 'dense', 'sparse+dense', 'colbert+sparse+dense'], List[float]]
```

서로 다른 속성의 관련성 점수를 계산합니다.

**매개변수**

- **`sentence_pairs`** (`Union[List[Tuple[str, str]], Tuple[str, str]]`): _description_
- **`batch_size`** (`Optional[int], optional`): _description_. 기본값은 None입니다.
- **`max_query_length`** (`Optional[int], optional`): _description_. 기본값은 None입니다.
- **`max_passage_length`** (`Optional[int], optional`): _description_. 기본값은 None입니다.
- **`weights_for_different_modes`** (`Optional[List[float]], optional`): _description_. 기본값은 None입니다.

**반환값**

- Dict[Literal["colbert", "sparse", "dense", "sparse+dense", "colbert+sparse+dense"], List[float]]

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/inference/embedder/encoder_only/m3.py#L491-L541)

### `compute_score_multi_process` {#FlagEmbedding.inference.embedder.encoder_only.m3.M3Embedder.compute_score_multi_process}

```python
compute_score_multi_process(
    sentence_pairs: List[Tuple[str, str]],
    pool: Dict[Literal['input', 'output', 'processes'], Any],
    **kwargs,
)
```

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/inference/embedder/encoder_only/m3.py#L544-L576)

### `compute_score_single_device` {#FlagEmbedding.inference.embedder.encoder_only.m3.M3Embedder.compute_score_single_device}

```python
compute_score_single_device(
    sentence_pairs: Union[List[Tuple[str, str]], Tuple[str, str]],
    batch_size: int = 256,
    max_query_length: int = 512,
    max_passage_length: int = 512,
    weights_for_different_modes: Optional[List[float]] = None,
    device: Optional[str] = None,
    **kwargs: Any,
) -> Dict[Literal['colbert', 'sparse', 'dense', 'sparse+dense', 'colbert+sparse+dense'], List[float]]
```

서로 다른 속성의 관련성 점수를 계산합니다.

**매개변수**

- **`sentence_pairs`** (`Union[List[Tuple[str, str]], Tuple[str, str]]`): 점수를 계산할 문장 쌍입니다.
- **`batch_size`** (`Optional[int], optional`): _description_. 기본값은 `None`입니다.
- **`max_query_length`** (`Optional[int], optional`): _description_. 기본값은 `None`입니다.
- **`max_passage_length`** (`Optional[int], optional`): _description_. 기본값은 `None`입니다.
- **`weights_for_different_modes`** (`Optional[List[float]], optional`): 각 방법의 가중치입니다. 기본값은 `None`입니다.
- **`device`** (`Optional[str], optional`): 사용할 장치입니다. 기본값은 `None`입니다.

**반환값**

- Dict[Literal["colbert", "sparse", "dense", "sparse+dense", "colbert+sparse+dense"], List[float]]

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/inference/embedder/encoder_only/m3.py#L601-L735)
