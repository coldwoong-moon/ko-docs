<!-- 원문: https://bge-model.com/API/inference/embedder/encoder_only/BaseEmbedder.html | FlagEmbedding, BGE-M3 1.4.2 | 라이선스: MIT | 번역 상태: 완료 -->

# BaseEmbedder

### `BaseEmbedder` {#FlagEmbedding.inference.embedder.encoder_only.base.BaseEmbedder}

```python
class FlagEmbedding.inference.embedder.encoder_only.base.BaseEmbedder(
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
    batch_size: int = 256,
    query_max_length: int = 512,
    passage_max_length: int = 512,
    convert_to_numpy: bool = True,
    truncate_dim: Optional[int] = None,
    **kwargs: Any,
)
```

기반 클래스: `AbsEmbedder`

인코더 전용 모델의 기반 임베더입니다.

**매개변수**

- **`model_name_or_path`** (`str`): 로컬 모델의 경로이면 그 경로에서 모델을 로드합니다. 그렇지 않으면 HuggingFace Hub에서 해당 이름의 모델을 내려받아 로드합니다.
- **`normalize_embeddings`** (`bool, optional`): True이면 임베딩 벡터를 정규화합니다. 기본값은 `True`입니다.
- **`use_fp16`** (`bool, optional`): True이면 반정밀도 부동소수점을 사용해 계산 속도를 높입니다. 대신 성능이 약간 떨어집니다. 기본값은 `True`입니다.
- **`query_instruction_for_retrieval`** (`Optional[str], optional`): 검색 태스크용 쿼리 지시문으로, `query_instruction_format`과 함께 사용됩니다. 기본값은 `None`입니다.
- **`query_instruction_format`** (`str, optional`): `query_instruction_for_retrieval`의 템플릿입니다. 기본값은 `"{}{}"`입니다.
- **`devices`** (`Optional[Union[str, int, List[str], List[int]]], optional`): 모델 추론에 사용할 장치입니다. 기본값은 `None`입니다.
- **`pooling_method`** (`str, optional`): 마지막 은닉 상태에서 임베딩 벡터를 얻는 풀링 방법입니다. 기본값은 `"cls"`입니다.
- **`trust_remote_code`** (`bool, optional`): HF 데이터세트나 모델에 대한 trust_remote_code입니다. 기본값은 `False`입니다.
- **`cache_dir`** (`Optional[str], optional`): 모델의 캐시 디렉터리입니다. 기본값은 `None`입니다.
- **`batch_size`** (`int, optional`): 추론의 배치 크기입니다. 기본값은 `256`입니다.
- **`query_max_length`** (`int, optional`): 쿼리의 최대 길이입니다. 기본값은 `512`입니다.
- **`passage_max_length`** (`int, optional`): 구절의 최대 길이입니다. 기본값은 `512`입니다.
- **`convert_to_numpy`** (`bool, optional`): True이면 출력 임베딩이 Numpy 배열이고, 그렇지 않으면 Torch 텐서입니다. 기본값은 `True`입니다.

**어트리뷰트**

- **`DEFAULT_POOLING_METHOD`**: 모델을 실행할 때의 기본 풀링 방법입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/inference/embedder/encoder_only/base.py#L12-L311)

## 메서드

### `encode_queries` {#FlagEmbedding.inference.embedder.encoder_only.base.BaseEmbedder.encode_queries}

```python
encode_queries(
    queries: Union[List[str], str],
    batch_size: Optional[int] = None,
    max_length: Optional[int] = None,
    convert_to_numpy: Optional[bool] = None,
    **kwargs: Any,
) -> Union[np.ndarray, torch.Tensor]
```

쿼리를 인코딩합니다.

**매개변수**

- **`queries`** (`Union[List[str], str]`): 인코딩할 입력 쿼리입니다.
- **`batch_size`** (`Optional[int], optional`): 반복마다 처리할 문장 수입니다. 기본값은 `None`입니다.
- **`max_length`** (`Optional[int], optional`): 토큰의 최대 길이입니다. 기본값은 `None`입니다.
- **`convert_to_numpy`** (`Optional[bool], optional`): True이면 출력 임베딩이 Numpy 배열이고, 그렇지 않으면 Torch 텐서입니다. 기본값은 `None`입니다.

**반환값**

- (`Union[torch.Tensor, np.ndarray]`): 임베딩 벡터를 numpy 배열이나 텐서로 반환합니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/inference/embedder/encoder_only/base.py#L91-L117)

### `encode_corpus` {#FlagEmbedding.inference.embedder.encoder_only.base.BaseEmbedder.encode_corpus}

```python
encode_corpus(
    corpus: Union[List[str], str],
    batch_size: Optional[int] = None,
    max_length: Optional[int] = None,
    convert_to_numpy: Optional[bool] = None,
    **kwargs: Any,
) -> Union[np.ndarray, torch.Tensor]
```

지시문이 제공되면 이를 사용해 말뭉치를 인코딩합니다.

**매개변수**

- **`corpus`** (`Union[List[str], str]`): 인코딩할 입력 말뭉치입니다.
- **`batch_size`** (`Optional[int], optional`): 반복마다 처리할 문장 수입니다. 기본값은 `None`입니다.
- **`max_length`** (`Optional[int], optional`): 토큰의 최대 길이입니다. 기본값은 `None`입니다.
- **`convert_to_numpy`** (`Optional[bool], optional`): True이면 출력 임베딩이 Numpy 배열이고, 그렇지 않으면 Torch 텐서입니다. 기본값은 `None`입니다.

**반환값**

- (`Union[torch.Tensor, np.ndarray]`): 임베딩 벡터를 numpy 배열이나 텐서로 반환합니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/inference/embedder/encoder_only/base.py#L119-L145)

### `encode` {#FlagEmbedding.inference.embedder.encoder_only.base.BaseEmbedder.encode}

```python
encode(
    sentences: Union[List[str], str],
    batch_size: Optional[int] = None,
    max_length: Optional[int] = None,
    convert_to_numpy: Optional[bool] = None,
    **kwargs: Any,
) -> Union[np.ndarray, torch.Tensor]
```

임베딩 모델로 입력 문장을 인코딩합니다.

**매개변수**

- **`sentences`** (`Union[List[str], str]`): 인코딩할 입력 문장입니다.
- **`batch_size`** (`Optional[int], optional`): 반복마다 처리할 문장 수입니다. 기본값은 `None`입니다.
- **`max_length`** (`Optional[int], optional`): 토큰의 최대 길이입니다. 기본값은 `None`입니다.
- **`convert_to_numpy`** (`Optional[bool], optional`): True이면 출력 임베딩이 Numpy 배열이고, 그렇지 않으면 Torch 텐서입니다. 기본값은 `None`입니다.

**반환값**

- (`Union[torch.Tensor, np.ndarray]`): 임베딩 벡터를 numpy 배열이나 텐서로 반환합니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/inference/embedder/encoder_only/base.py#L147-L173)

### `encode_single_device` {#FlagEmbedding.inference.embedder.encoder_only.base.BaseEmbedder.encode_single_device}

```python
encode_single_device(
    sentences: Union[List[str], str],
    batch_size: int = 256,
    max_length: int = 512,
    convert_to_numpy: bool = True,
    device: Optional[str] = None,
    **kwargs: Any,
)
```

단일 장치로 입력 문장을 인코딩합니다.

**매개변수**

- **`sentences`** (`Union[List[str], str]`): 인코딩할 입력 문장입니다.
- **`batch_size`** (`int, optional`): 반복마다 처리할 문장 수입니다. 기본값은 `256`입니다.
- **`max_length`** (`int, optional`): 토큰의 최대 길이입니다. 기본값은 `512`입니다.
- **`convert_to_numpy`** (`bool, optional`): True이면 출력 임베딩이 Numpy 배열이고, 그렇지 않으면 Torch 텐서입니다. 기본값은 `True`입니다.
- **`device`** (`Optional[str], optional`): 인코딩에 사용할 장치입니다. 기본값은 None입니다.

**반환값**

- (`Union[torch.Tensor, np.ndarray]`): 임베딩 벡터를 numpy 배열이나 텐서로 반환합니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/inference/embedder/encoder_only/base.py#L175-L285)

### `pooling` {#FlagEmbedding.inference.embedder.encoder_only.base.BaseEmbedder.pooling}

```python
pooling(last_hidden_state: torch.Tensor, attention_mask: Optional[torch.Tensor] = None)
```

풀링 함수입니다.

**매개변수**

- **`last_hidden_state`** (`torch.Tensor`): 모델의 마지막 은닉 상태입니다.
- **`attention_mask`** (`Optional[torch.Tensor], optional`): 어텐션 마스크입니다. 기본값은 `None`입니다.

**예외**

- **`NotImplementedError`**: 풀링 방법이 구현되지 않았습니다.

**반환값**

- (`torch.Tensor`): 풀링한 뒤의 임베딩 벡터입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/inference/embedder/encoder_only/base.py#L287-L311)
