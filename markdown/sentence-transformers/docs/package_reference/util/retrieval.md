<!-- 원문: https://www.sbert.net/docs/package_reference/util/retrieval.html | Sentence Transformers 6.3.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# retrieval

#### `community_detection` {#sentence_transformers.util.retrieval.community_detection}

```python
community_detection(
    embeddings: torch.Tensor | np.ndarray,
    threshold: float = 0.75,
    min_community_size: int = 10,
    batch_size: int = 1024,
    show_progress_bar: bool = False,
) -> list[list[int]]
```

빠른 커뮤니티 탐지(Fast Community Detection) 함수입니다.

중심점과의 코사인 유사도가 threshold 이상인 임베딩의 커뮤니티를 찾습니다. min_community_size보다 큰 커뮤니티만 반환합니다. 커뮤니티는 내림차순으로 반환합니다. 각 리스트의 첫 번째 요소는 커뮤니티의 중심점입니다.

**매개변수**

- **`embeddings`** (`torch.Tensor or numpy.ndarray`): 입력 임베딩입니다.
- **`threshold`** (`float`): 두 임베딩이 가까운지 판단하는 임곗값입니다. 기본값은 0.75입니다.
- **`min_community_size`** (`int`): 고려할 커뮤니티의 최소 크기입니다. 기본값은 10입니다.
- **`batch_size`** (`int`): 코사인 유사도 점수를 계산할 배치 크기입니다. 기본값은 1024입니다.
- **`show_progress_bar`** (`bool`): 계산 중에 진행률 표시줄을 표시할지 여부입니다. 기본값은 False입니다.

**반환값**

- (`List[List[int]]`): 커뮤니티의 리스트이며, 각 커뮤니티는 인덱스의 리스트로 표현합니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/util/retrieval.py#L266-L347)

#### `information_retrieval` {#sentence_transformers.util.retrieval.information_retrieval}

```python
information_retrieval(*args, **kwargs) -> list[list[dict[str, int | float]]]
```

이 함수는 사용이 중단되었습니다. 대신 semantic_search를 사용하세요.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/util/retrieval.py#L169-L171)

#### `paraphrase_mining` {#sentence_transformers.util.retrieval.paraphrase_mining}

```python
paraphrase_mining(
    model: SentenceTransformer,
    sentences: list[str],
    show_progress_bar: bool = False,
    batch_size: int = 32,
    query_chunk_size: int = 5000,
    corpus_chunk_size: int = 100000,
    max_pairs: int = 500000,
    top_k: int = 100,
    score_function: Callable[[Tensor, Tensor], Tensor] = cos_sim,
    truncate_dim: int | None = None,
    prompt_name: str | None = None,
    prompt: str | None = None,
) -> list[list[float | int]]
```

문장/텍스트 리스트가 주어지면, 이 함수는 패러프레이즈 마이닝을 수행합니다. 모든 문장을 다른 모든 문장과 비교하여 코사인 유사도 점수가 가장 높은 쌍의 리스트를 반환합니다.

**매개변수**

- **`model`** (`SentenceTransformer`): 임베딩을 계산할 SentenceTransformer 모델입니다.
- **`sentences`** (`List[str]`): 문자열(텍스트 또는 문장)의 리스트입니다.
- **`show_progress_bar`** (`bool, optional`): 진행률 표시줄을 표시합니다. 기본값은 False입니다.
- **`batch_size`** (`int, optional`): 모델이 동시에 인코딩하는 텍스트의 수입니다. 기본값은 32입니다.
- **`query_chunk_size`** (`int, optional`): query_chunk_size개의 쿼리에 대해 가장 유사한 쌍을 동시에 검색합니다. 줄이면 메모리 사용량이 낮아집니다(실행 시간은 늘어남). 기본값은 5000입니다.
- **`corpus_chunk_size`** (`int, optional`): 한 문장을 corpus_chunk_size개의 다른 문장과 동시에 비교합니다. 줄이면 메모리 사용량이 낮아집니다(실행 시간은 늘어남). 기본값은 100000입니다.
- **`max_pairs`** (`int, optional`): 반환할 텍스트 쌍의 최대 개수입니다. 기본값은 500000입니다.
- **`top_k`** (`int, optional`): 문장마다 최대 top_k개의 다른 문장을 검색합니다. 기본값은 100입니다.
- **`score_function`** (`Callable[[Tensor, Tensor], Tensor], optional`): 점수를 계산하는 함수입니다. 쌍마다 한 방향의 점수만 유지하므로 대칭이라고 가정합니다. 기본적으로 코사인 유사도를 사용합니다. 기본값은 cos_sim입니다.
- **`truncate_dim`** (`int, optional`): 문장 임베딩을 잘라낼 차원입니다. None이면 모델의 값을 사용합니다. 기본값은 None입니다.
- **`prompt_name`** (`Optional[str], optional`): 문장을 인코딩할 때 사용할 미리 정의된 프롬프트의 이름입니다. 모델의 `prompts` 딕셔너리의 키와 일치해야 하며, 이 딕셔너리는 모델 초기화 중에 설정하거나 모델 설정에서 불러올 수 있습니다.

      `prompt`를 제공하면 무시합니다. 기본값은 None입니다.

- **`prompt`** (`Optional[str], optional`): 인코딩 중에 입력 문장 앞에 직접 붙일 원시 프롬프트 문자열입니다.

      예를 들어 `prompt="query: "`는 문장 "What is the capital of France?"를 "query: What is the capital of France?"로 변환합니다. 프롬프트 로직을 완전히 재정의하고 자체 접두사를 제공하려면 이 매개변수를 사용하세요. 이 값은 `prompt_name`보다 우선합니다. 기본값은 None입니다.


**반환값**

- (`List[List[Union[float, int]]]`): [score, id1, id2] 형식의 트리플렛 리스트를 반환합니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/util/retrieval.py#L24-L88)

#### `paraphrase_mining_embeddings` {#sentence_transformers.util.retrieval.paraphrase_mining_embeddings}

```python
paraphrase_mining_embeddings(
    embeddings: Tensor,
    query_chunk_size: int = 5000,
    corpus_chunk_size: int = 100000,
    max_pairs: int = 500000,
    top_k: int = 100,
    score_function: Callable[[Tensor, Tensor], Tensor] = cos_sim,
) -> list[list[float | int]]
```

문장/텍스트 리스트가 주어지면, 이 함수는 패러프레이즈 마이닝을 수행합니다. 모든 문장을 다른 모든 문장과 비교하여 코사인 유사도 점수가 가장 높은 쌍의 리스트를 반환합니다.

**매개변수**

- **`embeddings`** (`Tensor`): 임베딩이 담긴 텐서입니다.
- **`query_chunk_size`** (`int`): query_chunk_size개의 쿼리에 대해 가장 유사한 쌍을 동시에 검색합니다. 줄이면 메모리 사용량이 낮아집니다(실행 시간은 늘어남).
- **`corpus_chunk_size`** (`int`): 한 문장을 corpus_chunk_size개의 다른 문장과 동시에 비교합니다. 줄이면 메모리 사용량이 낮아집니다(실행 시간은 늘어남).
- **`max_pairs`** (`int`): 반환할 텍스트 쌍의 최대 개수입니다.
- **`top_k`** (`int`): 문장마다 최대 top_k개의 다른 문장을 검색합니다.
- **`score_function`** (`Callable[[Tensor, Tensor], Tensor]`): 점수를 계산하는 함수입니다. 쌍마다 한 방향의 점수만 유지하므로 대칭이라고 가정합니다. 기본적으로 코사인 유사도를 사용합니다.

**반환값**

- (`List[List[Union[float, int]]]`): [score, id1, id2] 형식의 트리플렛 리스트를 반환합니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/util/retrieval.py#L91-L166)

#### `semantic_search` {#sentence_transformers.util.retrieval.semantic_search}

```python
semantic_search(
    query_embeddings: Tensor,
    corpus_embeddings: Tensor,
    query_chunk_size: int = 100,
    corpus_chunk_size: int = 500000,
    top_k: int = 10,
    score_function: Callable[[Tensor, Tensor], Tensor] = cos_sim,
) -> list[list[dict[str, int | float]]]
```

이 함수는 기본적으로 쿼리 임베딩 리스트와 말뭉치 임베딩 리스트 사이의 코사인 유사도 검색을 수행합니다. 약 100만 개 항목까지의 말뭉치에 대한 정보 검색/시맨틱 검색에 사용할 수 있습니다.

**매개변수**

- **`query_embeddings`** (`Tensor`): 쿼리 임베딩이 담긴 2차원 텐서입니다. 희소 COO 텐서일 수 있습니다.
- **`corpus_embeddings`** (`Tensor`): 말뭉치 임베딩이 담긴 2차원 텐서입니다. 희소 COO 텐서일 수 있습니다.
- **`query_chunk_size`** (`int, optional`): 쿼리 100개를 동시에 처리합니다. 이 값을 늘리면 속도가 빨라지지만 메모리가 더 많이 필요합니다. 기본값은 100입니다.
- **`corpus_chunk_size`** (`int, optional`): 말뭉치를 한 번에 50만 개 항목씩 훑습니다. 이 값을 늘리면 속도가 빨라지지만 메모리가 더 많이 필요합니다. 기본값은 500000입니다.
- **`top_k`** (`int, optional`): 일치하는 상위 k개 항목을 검색합니다. 기본값은 10입니다.
- **`score_function`** (`Callable[[Tensor, Tensor], Tensor], optional`): 점수를 계산하는 함수입니다. 기본적으로 코사인 유사도를 사용합니다.

**반환값**

- (`List[List[Dict[str, Union[int, float]]]]`): 쿼리마다 항목이 하나씩 있는 리스트입니다. 각 항목은 'corpus_id'와 'score' 키를 가진 딕셔너리의 리스트이며, 코사인 유사도 점수의 내림차순으로 정렬됩니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/util/retrieval.py#L174-L263)
