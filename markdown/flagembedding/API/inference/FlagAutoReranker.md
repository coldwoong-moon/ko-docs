<!-- 원문: https://bge-model.com/API/inference/FlagAutoReranker.html | FlagEmbedding, BGE-M3 1.4.2 | 라이선스: MIT | 번역 상태: 완료 -->

# FlagAutoReranker

### `FlagAutoReranker` {#FlagEmbedding.inference.FlagAutoReranker}

```python
class FlagEmbedding.inference.FlagAutoReranker()
```

리랭커 모델을 로드하는 데 알맞은 클래스를 자동으로 선택합니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/inference/auto_reranker.py#L14-L81)

## 메서드

### `from_finetuned` {#FlagEmbedding.inference.FlagAutoReranker.from_finetuned}

```python
@classmethod
from_finetuned(
    model_name_or_path: str,
    model_class: Optional[Union[str, RerankerModelClass]] = None,
    use_fp16: bool = False,
    trust_remote_code: Optional[bool] = None,
    **kwargs,
)
```

제공된 변수에 따라 파인튜닝된 모델을 로드합니다.

**매개변수**

- **`model_name_or_path`** (`str`): 로컬 모델의 경로이면 그 경로에서 모델을 로드합니다. 그렇지 않으면 HuggingFace Hub에서 해당 이름의 모델을 내려받아 로드합니다.
- **`model_class`** (`Optional[Union[str, RerankerModelClass]], optional`): 사용할 리랭커 클래스입니다. 기본값은 `None`입니다.
- **`use_fp16`** (`bool, optional`): True이면 반정밀도 부동소수점을 사용해 계산 속도를 높입니다. 대신 성능이 약간 떨어집니다. 기본값은 `False`입니다.
- **`trust_remote_code`** (`Optional[bool], optional`): HF 데이터세트나 모델에 대한 trust_remote_code입니다. 기본값은 `None`입니다.

**예외**

- ValueError

**반환값**

- (`AbsReranker`): 모델을 로드하는 리랭커 클래스로, `AbsReranker`의 자식 클래스입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/inference/auto_reranker.py#L23-L81)
