<!-- 원문: https://bge-model.com/API/inference/reranker/encoder_only/BaseReranker.html | FlagEmbedding, BGE-M3 1.4.2 | 라이선스: MIT | 번역 상태: 완료 -->

# BaseReranker

### `BaseReranker` {#FlagEmbedding.inference.reranker.encoder_only.base.BaseReranker}

```python
class FlagEmbedding.inference.reranker.encoder_only.base.BaseReranker(
    model_name_or_path: str,
    use_fp16: bool = False,
    query_instruction_for_rerank: Optional[str] = None,
    query_instruction_format: str = '{}{}',
    passage_instruction_for_rerank: Optional[str] = None,
    passage_instruction_format: str = '{}{}',
    trust_remote_code: bool = False,
    cache_dir: Optional[str] = None,
    devices: Optional[Union[str, List[str], List[int]]] = None,
    batch_size: int = 128,
    query_max_length: Optional[int] = None,
    max_length: int = 512,
    normalize: bool = False,
    **kwargs: Any,
)
```

기반 클래스: `AbsReranker`

인코더 전용 모델의 기반 리랭커 클래스입니다.

**매개변수**

- **`model_name_or_path`** (`str`): 로컬 모델의 경로이면 그 경로에서 모델을 로드합니다. 그렇지 않으면 HuggingFace Hub에서 해당 이름의 모델을 내려받아 로드합니다.
- **`use_fp16`** (`bool, optional`): True이면 반정밀도 부동소수점을 사용해 계산 속도를 높입니다. 대신 성능이 약간 떨어집니다. 기본값은 `False`입니다.
- **`query_instruction_for_rerank`** (`Optional[str], optional`): 검색 태스크용 쿼리 지시문으로, `query_instruction_format`과 함께 사용됩니다. 기본값은 `None`입니다.
- **`query_instruction_format`** (`str, optional`): `query_instruction_for_rerank`의 템플릿입니다. 기본값은 `"{}{}"`입니다.
- **`passage_instruction_format`** (`str, optional`): 구절의 템플릿입니다. 기본값은 "{}{}"입니다.
- **`cache_dir`** (`Optional[str], optional`): 모델의 캐시 디렉터리입니다. 기본값은 `None`입니다.
- **`devices`** (`Optional[Union[str, List[str], List[int]]], optional`): 모델 추론에 사용할 장치입니다. 기본값은 `None`입니다.
- **`batch_size`** (`int, optional`): 추론의 배치 크기입니다. 기본값은 `128`입니다.
- **`query_max_length`** (`Optional[int], optional`): 쿼리의 최대 길이입니다. 지정하지 않으면 `max_length`의 3/4입니다. 기본값은 `None`입니다.
- **`max_length`** (`int, optional`): 구절의 최대 길이입니다. 기본값은 :data`512`입니다.
- **`normalize`** (`bool, optional`): True이면 시그모이드로 결과를 정규화합니다. 기본값은 `False`입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/inference/reranker/encoder_only/base.py#L15-L199)

## 메서드

### `compute_score_single_gpu` {#FlagEmbedding.inference.reranker.encoder_only.base.BaseReranker.compute_score_single_gpu}

```python
compute_score_single_gpu(
    sentence_pairs: Union[List[Tuple[str, str]], Tuple[str, str]],
    batch_size: Optional[int] = None,
    query_max_length: Optional[int] = None,
    max_length: Optional[int] = None,
    normalize: Optional[bool] = None,
    device: Optional[str] = None,
    **kwargs: Any,
) -> List[float]
```

_summary_

**매개변수**

- **`sentence_pairs`** (`Union[List[Tuple[str, str]], Tuple[str, str]]`): 점수를 계산할 입력 문장 쌍입니다.
- **`batch_size`** (`Optional[int], optional`): 반복마다 처리할 입력 수입니다. 기본값은 `None`입니다.
- **`query_max_length`** (`Optional[int], optional`): 쿼리 토큰의 최대 길이입니다. 기본값은 `None`입니다.
- **`max_length`** (`Optional[int], optional`): 토큰의 최대 길이입니다. 기본값은 `None`입니다.
- **`normalize`** (`Optional[bool], optional`): True이면 시그모이드로 결과를 정규화합니다. 기본값은 `None`입니다.
- **`device`** (`Optional[str], optional`): 계산에 사용할 장치입니다. 기본값은 `None`입니다.

**반환값**

- (`List[float]`): 계산된 쿼리와 구절의 점수입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/inference/reranker/encoder_only/base.py#L78-L199)
