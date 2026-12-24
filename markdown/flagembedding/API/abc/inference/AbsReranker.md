<!-- 원문: https://bge-model.com/API/abc/inference/AbsReranker.html | FlagEmbedding, BGE-M3 1.4.2 | 라이선스: MIT | 번역 상태: 완료 -->

# AbsReranker

### `AbsReranker` {#FlagEmbedding.abc.inference.AbsReranker}

```python
class FlagEmbedding.abc.inference.AbsReranker(
    model_name_or_path: str,
    use_fp16: bool = False,
    query_instruction_for_rerank: Optional[str] = None,
    query_instruction_format: str = '{}{}',
    passage_instruction_for_rerank: Optional[str] = None,
    passage_instruction_format: str = '{}{}',
    devices: Optional[Union[str, int, List[str], List[int]]] = None,
    batch_size: int = 128,
    query_max_length: Optional[int] = None,
    max_length: int = 512,
    normalize: bool = False,
    **kwargs: Any,
)
```

기반 클래스: `ABC`

리랭커의 기반 클래스입니다. 사용자 정의 리랭커를 만들려면 이 클래스를 확장하고 `compute_score_single_gpu`를 구현하세요.

**매개변수**

- **`model_name_or_path`** (`str`): 로컬 모델의 경로이면 그 경로에서 모델을 로드합니다. 그렇지 않으면 HuggingFace Hub에서 해당 이름의 모델을 내려받아 로드합니다.
- **`use_fp16`** (`bool, optional`): True이면 반정밀도 부동소수점을 사용해 계산 속도를 높입니다. 대신 성능이 약간 떨어집니다. 기본값은 `False`입니다.
- **`query_instruction_for_rerank`**: (Optional[str], optional): 리랭킹용 쿼리 지시문으로, `query_instruction_format`과 함께 사용됩니다. 기본값은 `None`입니다.
- **`query_instruction_format`**: (str, optional): `query_instruction_for_rerank`의 템플릿입니다. 기본값은 `"{}{}"`입니다.
- **`passage_instruction_for_rerank`** (`Optional[str], optional`): 리랭킹용 구절 지시문입니다. 기본값은 `None`입니다.
- **`passage_instruction_format`** (`str, optional`): `passage_instruction_for_rerank`를 사용할 때의 구절 지시문 형식입니다. 기본값은 `"{}{}"`입니다.
- **`devices`** (`Optional[Union[str, int, List[str], List[int]]], optional`): 모델 추론에 사용할 장치입니다. 기본값은 `None`입니다.
- **`batch_size`** (`int, optional`): 추론의 배치 크기입니다. 기본값은 `128`입니다.
- **`query_max_length`** (`int, optional`): 쿼리의 최대 길이입니다. 기본값은 `None`입니다.
- **`max_length`** (`int, optional`): 최대 길이입니다. 기본값은 `512`입니다.
- **`normalize`** (`bool, optional`): True이면 결과를 정규화합니다. 기본값은 `False`입니다.
- **`kwargs`** (`Dict[Any], optional`): HuggingFace Transformers 설정이나 자식 클래스에 전달할 추가 매개변수입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/abc/inference/AbsReranker.py#L23-L360)

## 메서드

### `get_target_devices` {#FlagEmbedding.abc.inference.AbsReranker.get_target_devices}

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

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/abc/inference/AbsReranker.py#L98-L140)

### `get_detailed_instruct` {#FlagEmbedding.abc.inference.AbsReranker.get_detailed_instruct}

```python
get_detailed_instruct(instruction_format: str, instruction: str, sentence: str)
```

지시문 형식에 따라 지시문과 문장을 결합합니다.

**매개변수**

- **`instruction_format`** (`str`): 지시문의 형식입니다.
- **`instruction`** (`str`): 지시문의 텍스트입니다.
- **`sentence`** (`str`): 이어 붙일 문장입니다.

**반환값**

- (`str`): 지시문이 포함된 완전한 문장입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/abc/inference/AbsReranker.py#L142-L155)

### `get_detailed_inputs` {#FlagEmbedding.abc.inference.AbsReranker.get_detailed_inputs}

```python
get_detailed_inputs(sentence_pairs: Union[str, List[str]])
```

모든 입력의 세부 지시문을 구합니다.

**매개변수**

- **`sentence_pairs`** (`Union[str, List[str]]`): 입력 문장 쌍입니다.

**반환값**

- (`list[list[str]]`): 지시문이 포함된 완전한 문장 쌍입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/abc/inference/AbsReranker.py#L157-L198)

### `compute_score` {#FlagEmbedding.abc.inference.AbsReranker.compute_score}

```python
compute_score(sentence_pairs: Union[List[Tuple[str, str]], Tuple[str, str]], **kwargs)
```

문장 쌍마다 점수를 계산합니다.

**매개변수**

- **`sentence_pairs`** (`Union[List[Tuple[str, str]], Tuple[str, str]]`): 계산할 입력 문장 쌍입니다.

**반환값**

- (`numpy.ndarray`): 모든 문장 쌍의 점수입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/abc/inference/AbsReranker.py#L200-L229)

### `compute_score_single_gpu` {#FlagEmbedding.abc.inference.AbsReranker.compute_score_single_gpu}

```python
@abstractmethod
compute_score_single_gpu(
    sentence_pairs: Union[List[Tuple[str, str]], Tuple[str, str]],
    batch_size: int = 256,
    query_max_length: Optional[int] = None,
    max_length: int = 512,
    normalize: bool = False,
    device: Optional[str] = None,
    **kwargs: Any,
)
```

이 메서드는 sentence_pair의 점수를 계산해 반환해야 합니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/abc/inference/AbsReranker.py#L234-L248)

### `start_multi_process_pool` {#FlagEmbedding.abc.inference.AbsReranker.start_multi_process_pool}

```python
start_multi_process_pool() -> Dict[Literal['input', 'output', 'processes'], Any]
```

`SentenceTransformer.encode_multi_process`로 여러 독립 프로세스에서 인코딩을 처리하는 다중 프로세스 풀을 시작합니다.

여러 GPU나 CPU에서 인코딩하려면 이 메서드를 권장합니다. GPU마다 프로세스를 하나만 시작하는 것이 좋습니다. 이 메서드는 encode_multi_process, stop_multi_process_pool과 함께 동작합니다.

**반환값**

- (`Dict[str, Any]`): 대상 프로세스, 입력 큐, 출력 큐를 담은 딕셔너리입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/abc/inference/AbsReranker.py#L251-L281)

### `encode_multi_process` {#FlagEmbedding.abc.inference.AbsReranker.encode_multi_process}

```python
encode_multi_process(
    sentence_pairs: List,
    pool: Dict[Literal['input', 'output', 'processes'], Any],
    **kwargs,
) -> np.ndarray
```

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/abc/inference/AbsReranker.py#L284-L315)

### `_encode_multi_process_worker` {#FlagEmbedding.abc.inference.AbsReranker._encode_multi_process_worker}

```python
@staticmethod
_encode_multi_process_worker(
    target_device: str,
    model: AbsReranker,
    input_queue: Queue,
    results_queue: Queue,
) -> None
```

다중 프로세스 환경에서 문장을 인코딩하는 내부 작업 프로세스입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/abc/inference/AbsReranker.py#L318-L338)

### `stop_multi_process_pool` {#FlagEmbedding.abc.inference.AbsReranker.stop_multi_process_pool}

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

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/abc/inference/AbsReranker.py#L341-L360)
