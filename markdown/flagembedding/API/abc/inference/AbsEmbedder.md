<!-- 원문: https://bge-model.com/API/abc/inference/AbsEmbedder.html | FlagEmbedding, BGE-M3 1.4.2 | 라이선스: MIT | 번역 상태: 완료 -->

# AbsEmbedder

### `AbsEmbedder` {#FlagEmbedding.abc.inference.AbsEmbedder}

```python
class FlagEmbedding.abc.inference.AbsEmbedder(
    model_name_or_path: str,
    normalize_embeddings: bool = True,
    use_fp16: bool = True,
    use_bf16: bool = False,
    query_instruction_for_retrieval: Optional[str] = None,
    query_instruction_format: str = '{}{}',
    devices: Optional[Union[str, int, List[str], List[int]]] = None,
    batch_size: int = 256,
    query_max_length: int = 512,
    passage_max_length: int = 512,
    convert_to_numpy: bool = True,
    truncate_dim: Optional[int] = None,
    **kwargs: Any,
)
```

기반 클래스: `ABC`

임베더의 기반 클래스입니다. 사용자 정의 임베더를 만들려면 이 클래스를 확장하고 `encode_queries`, `encode_corpus`, `encode`를 구현하세요.

**매개변수**

- **`model_name_or_path`** (`str`): 로컬 모델의 경로이면 그 경로에서 모델을 로드합니다. 그렇지 않으면 HuggingFace Hub에서 해당 이름의 모델을 내려받아 로드합니다.
- **`normalize_embeddings`** (`bool, optional`): True이면 임베딩 벡터를 정규화합니다. 기본값은 `True`입니다.
- **`use_fp16`** (`bool, optional`): True이면 반정밀도 부동소수점을 사용해 계산 속도를 높입니다. 대신 성능이 약간 떨어집니다. 기본값은 `True`입니다.
- **`query_instruction_for_retrieval`**: (Optional[str], optional): 검색 태스크용 쿼리 지시문으로, `query_instruction_format`과 함께 사용됩니다. 기본값은 `None`입니다.
- **`query_instruction_format`**: (str, optional): `query_instruction_for_retrieval`의 템플릿입니다. 기본값은 `"{}{}"`입니다.
- **`devices`** (`Optional[Union[str, int, List[str], List[int]]], optional`): 모델 추론에 사용할 장치입니다. 기본값은 `None`입니다.
- **`batch_size`** (`int, optional`): 추론의 배치 크기입니다. 기본값은 `256`입니다.
- **`query_max_length`** (`int, optional`): 쿼리의 최대 길이입니다. 기본값은 `512`입니다.
- **`passage_max_length`** (`int, optional`): 구절의 최대 길이입니다. 기본값은 `512`입니다.
- **`convert_to_numpy`** (`bool, optional`): True이면 출력 임베딩이 Numpy 배열이고, 그렇지 않으면 Torch 텐서입니다. 기본값은 `True`입니다.
- **`truncate_dim`** (`Optional[int], optional`): 출력 임베딩을 잘라 낼 차원입니다. 마트료시카 표현 학습(Matryoshka Representation Learning) 모델에 유용합니다. None이면 잘라 내지 않습니다. 기본값은 `None`입니다.
- **`kwargs`** (`Dict[Any], optional`): HuggingFace Transformers 설정이나 자식 클래스에 전달할 추가 매개변수입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/abc/inference/AbsEmbedder.py#L24-L491)

## 메서드

### `get_target_devices` {#FlagEmbedding.abc.inference.AbsEmbedder.get_target_devices}

```python
@staticmethod
get_target_devices(devices: Union[str, int, List[str], List[int]]) -> List[str]
```

**매개변수**

- **`devices`** (`Union[str, int, List[str], List[int]]`): 지정한 장치로, `str`, `int`, `str`의 리스트, `int`의 리스트를 쓸 수 있습니다.

**예외**

- **`ValueError`**: 장치는 문자열, 정수, 문자열의 리스트 또는 정수의 리스트여야 합니다.

**반환값**

- (`List[str]`): 형식에 맞춘 대상 장치의 리스트입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/abc/inference/AbsEmbedder.py#L109-L154)

### `get_detailed_instruct` {#FlagEmbedding.abc.inference.AbsEmbedder.get_detailed_instruct}

```python
@staticmethod
get_detailed_instruct(instruction_format: str, instruction: str, sentence: str)
```

지시문 형식에 따라 지시문과 문장을 결합합니다.

**매개변수**

- **`instruction_format`** (`str`): 지시문의 형식입니다.
- **`instruction`** (`str`): 지시문의 텍스트입니다.
- **`sentence`** (`str`): 이어 붙일 문장입니다.

**반환값**

- (`str`): 지시문이 포함된 완전한 문장입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/abc/inference/AbsEmbedder.py#L156-L170)

### `encode_queries` {#FlagEmbedding.abc.inference.AbsEmbedder.encode_queries}

```python
encode_queries(
    queries: Union[List[str], str],
    batch_size: Optional[int] = None,
    max_length: Optional[int] = None,
    convert_to_numpy: Optional[bool] = None,
    **kwargs: Any,
)
```

지시문이 제공되면 이를 사용해 쿼리를 인코딩합니다.

**매개변수**

- **`queries`** (`Union[List[str], str]`): 인코딩할 입력 쿼리입니다.
- **`batch_size`** (`Optional[int], optional`): 반복마다 처리할 문장 수입니다. 기본값은 `None`입니다.
- **`max_length`** (`Optional[int], optional`): 토큰의 최대 길이입니다. 기본값은 `None`입니다.
- **`convert_to_numpy`** (`Optional[bool], optional`): True이면 출력 임베딩이 Numpy 배열이고, 그렇지 않으면 Torch 텐서입니다. 기본값은 `None`입니다.

**반환값**

- (`Union[torch.Tensor, np.ndarray]`): 임베딩 벡터를 numpy 배열이나 텐서로 반환합니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/abc/inference/AbsEmbedder.py#L172-L204)

### `encode_corpus` {#FlagEmbedding.abc.inference.AbsEmbedder.encode_corpus}

```python
encode_corpus(
    corpus: Union[List[str], str],
    batch_size: Optional[int] = None,
    max_length: Optional[int] = None,
    convert_to_numpy: Optional[bool] = None,
    **kwargs: Any,
)
```

지시문이 제공되면 이를 사용해 말뭉치를 인코딩합니다.

**매개변수**

- **`corpus`** (`Union[List[str], str]`): 인코딩할 입력 말뭉치입니다.
- **`batch_size`** (`Optional[int], optional`): 반복마다 처리할 문장 수입니다. 기본값은 `None`입니다.
- **`max_length`** (`Optional[int], optional`): 토큰의 최대 길이입니다. 기본값은 `None`입니다.
- **`convert_to_numpy`** (`Optional[bool], optional`): True이면 출력 임베딩이 Numpy 배열이고, 그렇지 않으면 Torch 텐서입니다. 기본값은 `None`입니다.

**반환값**

- (`Union[torch.Tensor, np.ndarray]`): 임베딩 벡터를 numpy 배열이나 텐서로 반환합니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/abc/inference/AbsEmbedder.py#L206-L241)

### `encode` {#FlagEmbedding.abc.inference.AbsEmbedder.encode}

```python
encode(
    sentences: Union[List[str], str],
    batch_size: Optional[int] = None,
    max_length: Optional[int] = None,
    convert_to_numpy: Optional[bool] = None,
    instruction: Optional[str] = None,
    instruction_format: Optional[str] = None,
    **kwargs: Any,
)
```

임베딩 모델로 입력 문장을 인코딩합니다.

**매개변수**

- **`sentences`** (`Union[List[str], str]`): 인코딩할 입력 문장입니다.
- **`batch_size`** (`Optional[int], optional`): 반복마다 처리할 문장 수입니다. 기본값은 `None`입니다.
- **`max_length`** (`Optional[int], optional`): 토큰의 최대 길이입니다. 기본값은 `None`입니다.
- **`convert_to_numpy`** (`Optional[bool], optional`): True이면 출력 임베딩이 Numpy 배열이고, 그렇지 않으면 Torch 텐서입니다. 기본값은 `None`입니다.
- **`instruction`** (`Optional[str], optional`): 지시문의 텍스트입니다. 기본값은 `None`입니다.
- **`instruction_format`** (`Optional[str], optional`): 지시문의 형식입니다. 기본값은 `None`입니다.

**반환값**

- (`Union[torch.Tensor, np.ndarray]`): 임베딩 벡터를 numpy 배열이나 텐서로 반환합니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/abc/inference/AbsEmbedder.py#L243-L298)

### `encode_single_device` {#FlagEmbedding.abc.inference.AbsEmbedder.encode_single_device}

```python
@abstractmethod
encode_single_device(
    sentences: Union[List[str], str],
    batch_size: int = 256,
    max_length: int = 512,
    convert_to_numpy: bool = True,
    device: Optional[str] = None,
    **kwargs: Any,
)
```

이 메서드는 단일 장치에서 문장을 인코딩하고 임베딩을 반환해야 합니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/abc/inference/AbsEmbedder.py#L303-L316)

### `start_multi_process_pool` {#FlagEmbedding.abc.inference.AbsEmbedder.start_multi_process_pool}

```python
start_multi_process_pool(
    process_target_func: Any,
) -> Dict[Literal['input', 'output', 'processes'], Any]
```

`SentenceTransformer.encode_multi_process`로 여러 독립 프로세스에서 인코딩을 처리하는 다중 프로세스 풀을 시작합니다.

여러 GPU나 CPU에서 인코딩하려면 이 메서드를 권장합니다. GPU마다 프로세스를 하나만 시작하는 것이 좋습니다. 이 메서드는 encode_multi_process, stop_multi_process_pool과 함께 동작합니다.

**반환값**

- (`Dict[str, Any]`): 대상 프로세스, 입력 큐, 출력 큐를 담은 딕셔너리입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/abc/inference/AbsEmbedder.py#L319-L355)

### `_encode_multi_process_worker` {#FlagEmbedding.abc.inference.AbsEmbedder._encode_multi_process_worker}

```python
@staticmethod
_encode_multi_process_worker(
    target_device: str,
    model: AbsEmbedder,
    input_queue: Queue,
    results_queue: Queue,
) -> None
```

다중 프로세스 환경에서 문장을 인코딩하는 내부 작업 프로세스입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/abc/inference/AbsEmbedder.py#L358-L378)

### `stop_multi_process_pool` {#FlagEmbedding.abc.inference.AbsEmbedder.stop_multi_process_pool}

```python
@staticmethod
stop_multi_process_pool(
    pool: Dict[Literal['input', 'output', 'processes'], Any],
) -> None
```

start_multi_process_pool로 시작한 모든 프로세스를 중지합니다.

**매개변수**

- **`pool`** (`Dict[str, object]`): 입력 큐, 출력 큐, 프로세스 리스트를 담은 딕셔너리입니다.

**반환값**

- None

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/abc/inference/AbsEmbedder.py#L381-L401)

### `encode_multi_process` {#FlagEmbedding.abc.inference.AbsEmbedder.encode_multi_process}

```python
encode_multi_process(
    sentences: List[str],
    pool: Dict[Literal['input', 'output', 'processes'], Any],
    **kwargs,
)
```

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/abc/inference/AbsEmbedder.py#L404-L435)

### `_concatenate_results_from_multi_process` {#FlagEmbedding.abc.inference.AbsEmbedder._concatenate_results_from_multi_process}

```python
_concatenate_results_from_multi_process(
    results_list: List[Union[torch.Tensor, np.ndarray, Any]],
)
```

모든 프로세스의 결과를 이어 붙여 반환합니다.

**매개변수**

- **`results_list`** (`List[Union[torch.Tensor, np.ndarray, Any]]`): 모든 프로세스의 결과 리스트입니다.

**예외**

- **`NotImplementedError`**: results_list의 형이 지원되지 않습니다.

**반환값**

- (`Union[torch.Tensor, np.ndarray]`): 임베딩 벡터를 numpy 배열이나 텐서로 반환합니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/abc/inference/AbsEmbedder.py#L437-L456)
