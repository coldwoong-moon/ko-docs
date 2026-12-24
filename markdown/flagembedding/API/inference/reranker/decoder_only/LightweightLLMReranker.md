<!-- 원문: https://bge-model.com/API/inference/reranker/decoder_only/LightweightLLMReranker.html | FlagEmbedding, BGE-M3 1.4.2 | 라이선스: MIT | 번역 상태: 완료 -->

# LightweightLLMReranker

### `LightweightLLMReranker` {#FlagEmbedding.inference.reranker.decoder_only.lightweight.LightweightLLMReranker}

```python
class FlagEmbedding.inference.reranker.decoder_only.lightweight.LightweightLLMReranker(
    model_name_or_path: str,
    peft_path: Optional[str] = None,
    use_fp16: bool = False,
    use_bf16: bool = False,
    query_instruction_for_rerank: str = 'A: ',
    query_instruction_format: str = '{}{}',
    passage_instruction_for_rerank: str = 'B: ',
    passage_instruction_format: str = '{}{}',
    cache_dir: Optional[str] = None,
    trust_remote_code: bool = False,
    devices: Union[str, List[str], List[int]] = None,
    cutoff_layers: Optional[List[int]] = None,
    compress_layers: List[int] = [8],
    compress_ratio: int = 1,
    prompt: Optional[str] = None,
    batch_size: int = 128,
    query_max_length: Optional[int] = None,
    max_length: int = 512,
    normalize: bool = False,
    **kwargs: Any,
)
```

기반 클래스: `AbsReranker`

LLM과 같은 경량 디코더 전용 모델의 기반 리랭커 클래스입니다.

**매개변수**

- **`model_name_or_path`** (`str`): 로컬 모델의 경로이면 그 경로에서 모델을 로드합니다. 그렇지 않으면 HuggingFace Hub에서 해당 이름의 모델을 내려받아 로드합니다.
- **`peft_path`** (`Optional[str], optional`): PEFT 설정의 경로입니다. 기본값은 `None`입니다.
- **`use_fp16`** (`bool, optional`): True이면 반정밀도 부동소수점을 사용해 계산 속도를 높입니다. 대신 성능이 약간 떨어집니다. 기본값은 `False`입니다. 기본값은 `False`입니다.
- **`use_bf16`** (`bool, optional`): 반정밀도 부동소수점의 또 다른 형식으로, 하드웨어가 지원하면 bf16을 사용할 수 있습니다. 기본값은 :data:False입니다.
- **`query_instruction_for_rerank`** (`str, optional`): 검색 태스크용 쿼리 지시문으로, `query_instruction_format`과 함께 사용됩니다. 기본값은 `"A: "`입니다.
- **`query_instruction_format`** (`str, optional`): `query_instruction_for_rerank`의 템플릿입니다. 기본값은 `"{}{}"`입니다.
- **`passage_instruction_for_rerank`** (`str, optional`): 검색 태스크용 구절 지시문으로, `passage_instruction_format`과 함께 사용됩니다. 기본값은 `"B: "`입니다.
- **`passage_instruction_format`** (`str, optional`): 구절의 템플릿입니다. 기본값은 "{}{}"입니다.
- **`cache_dir`** (`Optional[str], optional`): 모델의 캐시 디렉터리입니다. 기본값은 `None`입니다.
- **`trust_remote_code`** (`bool, optional`): trust_remote_code입니다. 기본값은 `False`입니다.
- **`devices`** (`Union[str, List[str], List[int]], optional`): ["cuda:0"] 또는 ["0"]처럼 모델 추론에 사용할 장치입니다. 기본값은 `None`입니다.
- **`cutoff_layers`** (`Optional[List[int]]`): 점수 계산에 사용할 계층을 선택합니다. 기본값은 `None`입니다.
- **`compress_layers`** (`List[int], optional`): 압축할 계층을 선택합니다. 기본값은 `[8]`입니다.
- **`compress_ratio`** (`int, optional`): 선택한 계층을 압축할 비율입니다. 지원되는 비율은 `[1, 2, 4, 8]`입니다. 기본값은 `1`입니다.
- **`prompt`** (`Optional[str], optional`): 특정 태스크를 위한 프롬프트입니다. 기본값은 `None`입니다.
- **`batch_size`** (`int, optional`): 추론의 배치 크기입니다. 기본값은 `128`입니다.
- **`query_max_length`** (`int, optional`): 쿼리의 최대 길이입니다. 지정하지 않으면 `max_length`의 3/4입니다. 기본값은 `None`입니다.
- **`max_length`** (`int, optional`): 구절의 최대 길이입니다. 기본값은 :data`512`입니다.
- **`normalize`** (`bool, optional`): True이면 시그모이드로 결과를 정규화합니다. 기본값은 `False`입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/inference/reranker/decoder_only/lightweight.py#L92-L453)

## 메서드

### `compute_score_single_gpu` {#FlagEmbedding.inference.reranker.decoder_only.lightweight.LightweightLLMReranker.compute_score_single_gpu}

```python
compute_score_single_gpu(
    sentence_pairs: Union[List[Tuple[str, str]], Tuple[str, str]],
    batch_size: Optional[int] = None,
    query_max_length: Optional[int] = None,
    max_length: Optional[int] = None,
    cutoff_layers: Optional[List[int]] = None,
    compress_layer: Optional[List[int]] = None,
    compress_layers: Optional[List[int]] = None,
    compress_ratio: Optional[int] = None,
    prompt: Optional[str] = None,
    normalize: Optional[bool] = None,
    device: Optional[str] = None,
    **kwargs: Any,
) -> List[float]
```

단일 GPU를 사용해 관련성 점수를 계산합니다.

**매개변수**

- **`sentence_pairs`** (`Union[List[Tuple[str, str]], Tuple[str, str]]`): 점수를 계산할 입력 문장 쌍입니다.
- **`batch_size`** (`Optional[int], optional`): 반복마다 처리할 입력 수입니다. 기본값은 `None`입니다.
- **`query_max_length`** (`Optional[int], optional`): 쿼리 토큰의 최대 길이입니다. 기본값은 `None`입니다.
- **`max_length`** (`Optional[int], optional`): 토큰의 최대 길이입니다. 기본값은 `None`입니다.
- **`cutoff_layers`** (`Optional[List[int]], optional`): 점수 계산에 사용할 계층을 선택합니다. 기본값은 `None`입니다.
- **`compress_layer`** (`Optional[List[int]]`): 사용 중단되었습니다. 대신 `compress_layers`를 사용하세요. 기본값은 `None`입니다.
- **`compress_layers`** (`Optional[List[int]]`): 압축할 선택된 계층입니다. 기본값은 `None`입니다.
- **`compress_ratio`** (`Optional[int]`): 선택한 계층을 압축할 비율입니다. 지원되는 비율은 `[1, 2, 4, 8]`입니다. 기본값은 `None`입니다.
- **`prompt`** (`Optional[str], optional`): 특정 태스크를 위한 프롬프트입니다. 기본값은 `None`입니다.
- **`normalize`** (`Optional[bool], optional`): True이면 시그모이드로 결과를 정규화합니다. 기본값은 `None`입니다.
- **`device`** (`Optional[str], optional`): 계산에 사용할 장치입니다. 기본값은 `None`입니다.

**반환값**

- (`List[float]`): 계산된 점수입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/inference/reranker/decoder_only/lightweight.py#L207-L453)
