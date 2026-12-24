<!-- 원문: https://bge-model.com/API/inference/embedder/decoder_only/ICLLLMEmbedder.html | FlagEmbedding, BGE-M3 1.4.2 | 라이선스: MIT | 번역 상태: 완료 -->

# ICLLLMEmbedder

### `ICLLLMEmbedder` {#FlagEmbedding.inference.embedder.decoder_only.icl.ICLLLMEmbedder}

```python
class FlagEmbedding.inference.embedder.decoder_only.icl.ICLLLMEmbedder(
    model_name_or_path: str,
    normalize_embeddings: bool = True,
    use_fp16: bool = True,
    use_bf16: bool = False,
    query_instruction_for_retrieval: Optional[str] = None,
    query_instruction_format: str = '<instruct>{}\n<query>{}',
    suffix: str = '\n<response>',
    devices: Optional[Union[str, List[str]]] = None,
    examples_for_task: Optional[List[dict]] = None,
    examples_instruction_format: str = '<instruct>{}\n<query>{}\n<response>{}',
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

BGE-EN-icl의 임베더 클래스입니다.

**매개변수**

- **`model_name_or_path`** (`str`): 로컬 모델의 경로이면 그 경로에서 모델을 로드합니다. 그렇지 않으면 HuggingFace Hub에서 해당 이름의 모델을 내려받아 로드합니다.
- **`normalize_embeddings`** (`bool, optional`): True이면 임베딩 벡터를 정규화합니다. 기본값은 `True`입니다.
- use_fp16 (bool, optional) True이면 반정밀도 부동소수점을 사용해 계산 속도를 높입니다. 대신 성능이 약간 떨어집니다. 기본값은 `True`입니다.
- **`query_instruction_for_retrieval`** (`Optional[str], optional`): 검색 태스크용 쿼리 지시문으로, `query_instruction_format`과 함께 사용됩니다. 기본값은 `None`입니다.
- **`query_instruction_format`** (`str, optional`): `query_instruction_for_retrieval`의 템플릿입니다. 기본값은 `"{}{}"`입니다.
- **`devices`** (`Optional[Union[str, int, List[str], List[int]]], optional`): 모델 추론에 사용할 장치입니다. 기본값은 `None`입니다.
- **`examples_for_task`** (`Optional[List[dict]], optional`): 모델의 능력을 높이기 위한 퓨샷 예제입니다. 기본값은 `None`입니다.
- **`examples_instruction_format`** (`str, optional`): `examples_for_task`를 사용할 때의 예제 형식입니다.
- **`trust_remote_code`** (`bool, optional`): HF 데이터세트나 모델에 대한 trust_remote_code입니다. 기본값은 `False`입니다.
- **`cache_dir`** (`Optional[str], optional`): 모델의 캐시 디렉터리입니다. 기본값은 `None`입니다.
- **`batch_size`** (`int, optional`): 추론의 배치 크기입니다. 기본값은 `256`입니다.
- **`query_max_length`** (`int, optional`): 쿼리의 최대 길이입니다. 기본값은 `512`입니다.
- **`passage_max_length`** (`int, optional`): 구절의 최대 길이입니다. 기본값은 `512`입니다.
- **`convert_to_numpy`** (`bool, optional`): True이면 출력 임베딩이 Numpy 배열이고, 그렇지 않으면 Torch 텐서입니다. 기본값은 `True`입니다.

**어트리뷰트**

- **`DEFAULT_POOLING_METHOD`**: 모델을 실행할 때의 기본 풀링 방법입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/inference/embedder/decoder_only/icl.py#L37-L572)

## 메서드

### `encode_queries` {#FlagEmbedding.inference.embedder.decoder_only.icl.ICLLLMEmbedder.encode_queries}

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

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/inference/embedder/decoder_only/icl.py#L196-L241)

### `encode_corpus` {#FlagEmbedding.inference.embedder.decoder_only.icl.ICLLLMEmbedder.encode_corpus}

```python
encode_corpus(
    corpus: Union[List[str], str],
    batch_size: Optional[int] = None,
    max_length: Optional[int] = None,
    convert_to_numpy: Optional[bool] = None,
    **kwargs: Any,
) -> Union[np.ndarray, torch.Tensor]
```

말뭉치를 인코딩합니다.

**매개변수**

- **`corpus`** (`Union[List[str], str]`): 인코딩할 입력 말뭉치입니다.
- **`batch_size`** (`Optional[int], optional`): 반복마다 처리할 문장 수입니다. 기본값은 `None`입니다.
- **`max_length`** (`Optional[int], optional`): 토큰의 최대 길이입니다. 기본값은 `None`입니다.
- **`convert_to_numpy`** (`Optional[bool], optional`): True이면 출력 임베딩이 Numpy 배열이고, 그렇지 않으면 Torch 텐서입니다. 기본값은 `None`입니다.

**반환값**

- (`Union[torch.Tensor, np.ndarray]`): 임베딩 벡터를 numpy 배열이나 텐서로 반환합니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/inference/embedder/decoder_only/icl.py#L243-L270)

### `encode` {#FlagEmbedding.inference.embedder.decoder_only.icl.ICLLLMEmbedder.encode}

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

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/inference/embedder/decoder_only/icl.py#L272-L298)

### `set_examples` {#FlagEmbedding.inference.embedder.decoder_only.icl.ICLLLMEmbedder.set_examples}

```python
set_examples(examples_for_task: Optional[List[dict]] = None)
```

제공된 예제로 접두사를 설정합니다.

**매개변수**

- **`examples_for_task`** (`Optional[List[dict]], optional`): 모델의 능력을 높이기 위한 퓨샷 예제입니다. 기본값은 `None`입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/inference/embedder/decoder_only/icl.py#L134-L166)

### `get_detailed_example` {#FlagEmbedding.inference.embedder.decoder_only.icl.ICLLLMEmbedder.get_detailed_example}

```python
@staticmethod
get_detailed_example(
    instruction_format: str,
    instruction: str,
    query: str,
    response: str,
)
```

지시문 형식에 따라 지시문과 문장을 결합합니다.

**매개변수**

- **`instruction_format`** (`str`): 지시문의 형식입니다.
- **`instruction`** (`str`): 지시문의 텍스트입니다.
- **`query`** (`str`): 예제 쿼리의 텍스트입니다.
- **`response`** (`str`): 예제 응답의 텍스트입니다.

**반환값**

- (`str`): 주어진 형식에 맞춘 완전한 예제입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/inference/embedder/decoder_only/icl.py#L168-L183)

### `encode_queries_single_device` {#FlagEmbedding.inference.embedder.decoder_only.icl.ICLLLMEmbedder.encode_queries_single_device}

```python
encode_queries_single_device(
    queries: Union[List[str], str],
    batch_size: int = 256,
    max_length: int = 512,
    convert_to_numpy: bool = True,
    device: Optional[str] = None,
    **kwargs: Any,
)
```

단일 장치로 쿼리를 인코딩합니다.

**매개변수**

- **`queries`** (`Union[List[str], str]`): 인코딩할 입력 쿼리입니다.
- **`batch_size`** (`int, optional`): 반복마다 처리할 쿼리 수입니다. 기본값은 `256`입니다.
- **`max_length`** (`int, optional`): 토큰의 최대 길이입니다. 기본값은 `512`입니다.
- **`convert_to_numpy`** (`bool, optional`): True이면 출력 임베딩이 Numpy 배열이고, 그렇지 않으면 Torch 텐서입니다. 기본값은 `True`입니다.
- **`device`** (`Optional[str], optional`): 인코딩에 사용할 장치입니다. 기본값은 None입니다.

**반환값**

- (`Union[torch.Tensor, np.ndarray]`): 임베딩 벡터를 numpy 배열이나 텐서로 반환합니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/inference/embedder/decoder_only/icl.py#L323-L460)

### `encode_single_device` {#FlagEmbedding.inference.embedder.decoder_only.icl.ICLLLMEmbedder.encode_single_device}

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

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/inference/embedder/decoder_only/icl.py#L462-L572)
