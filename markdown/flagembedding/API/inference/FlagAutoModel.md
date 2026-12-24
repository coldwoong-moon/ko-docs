<!-- 원문: https://bge-model.com/API/inference/FlagAutoModel.html | FlagEmbedding, BGE-M3 1.4.2 | 라이선스: MIT | 번역 상태: 완료 -->

# FlagAutoModel

### `FlagAutoModel` {#FlagEmbedding.inference.FlagAutoModel}

```python
class FlagEmbedding.inference.FlagAutoModel()
```

임베딩 모델을 로드하는 데 알맞은 클래스를 자동으로 선택합니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/inference/auto_embedder.py#L13-L115)

## 메서드

### `from_finetuned` {#FlagEmbedding.inference.FlagAutoModel.from_finetuned}

```python
@classmethod
from_finetuned(
    model_name_or_path: str,
    model_class: Optional[Union[str, EmbedderModelClass]] = None,
    normalize_embeddings: bool = True,
    use_fp16: bool = True,
    use_bf16: bool = False,
    query_instruction_for_retrieval: Optional[str] = None,
    devices: Optional[Union[str, List[str]]] = None,
    pooling_method: Optional[str] = None,
    trust_remote_code: Optional[bool] = None,
    query_instruction_format: Optional[str] = None,
    truncate_dim: Optional[int] = None,
    **kwargs,
)
```

제공된 변수에 따라 파인튜닝된 모델을 로드합니다.

**매개변수**

- **`model_name_or_path`** (`str`): 로컬 모델의 경로이면 그 경로에서 모델을 로드합니다. 그렇지 않으면 HuggingFace Hub에서 해당 이름의 모델을 내려받아 로드합니다.
- **`model_class`** (`Optional[Union[str, EmbedderModelClass]], optional`): 사용할 임베더 클래스입니다. 기본값은 `None`입니다.
- **`normalize_embeddings`** (`bool, optional`): True이면 출력 임베딩이 Numpy 배열이고, 그렇지 않으면 Torch 텐서입니다. 기본값은 `True`입니다.
- **`use_fp16`** (`bool, optional`): True이면 반정밀도 부동소수점을 사용해 계산 속도를 높입니다. 대신 성능이 약간 떨어집니다. 기본값은 `True`입니다.
- **`query_instruction_for_retrieval`** (`Optional[str], optional`): 검색 태스크용 쿼리 지시문으로, `query_instruction_format`과 함께 사용됩니다. 기본값은 `None`입니다.
- **`devices`** (`Optional[Union[str, List[str]]], optional`): 모델 추론에 사용할 장치입니다. 기본값은 `None`입니다.
- **`pooling_method`** (`Optional[str], optional`): 마지막 은닉 상태에서 임베딩 벡터를 얻는 풀링 방법입니다. 기본값은 `None`입니다.
- **`trust_remote_code`** (`Optional[bool], optional`): HF 데이터세트나 모델에 대한 trust_remote_code입니다. 기본값은 `None`입니다.
- **`query_instruction_format`** (`Optional[str], optional`): `query_instruction_for_retrieval`의 템플릿입니다. 기본값은 `None`입니다.

**예외**

- ValueError

**반환값**

- (`AbsEmbedder`): 모델을 로드하는 모델 클래스로, `AbsEmbedder`의 자식 클래스입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/inference/auto_embedder.py#L22-L115)
