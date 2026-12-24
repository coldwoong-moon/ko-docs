<!-- 원문: https://bge-model.com/API/finetune/reranker/decoder_only/layerwise/modeling.html | FlagEmbedding, BGE-M3 1.4.2 | 라이선스: MIT | 번역 상태: 완료 -->

# 모델링

### `CrossDecoderModel` {#FlagEmbedding.finetune.reranker.decoder_only.layerwise.CrossDecoderModel}

```python
class FlagEmbedding.finetune.reranker.decoder_only.layerwise.CrossDecoderModel(
    base_model: PreTrainedModel,
    tokenizer: AutoTokenizer = None,
    train_batch_size: int = 4,
    start_layer: int = 8,
)
```

기반 클래스: `AbsRerankerModel`

디코더 전용 리랭커의 모델 클래스입니다.

**매개변수**

- **`base_model`** (`PreTrainedModel`): 입력 쌍을 인코딩하고 점수를 매기는 데 쓰는 기반 사전 학습 모델입니다.
- **`tokenizer`** (`AutoTokenizer, optional`): 입력 텍스트를 인코딩하는 토크나이저입니다. 기본값은 `None`입니다.
- **`train_batch_size`** (`int, optional`): 사용할 배치 크기입니다. 기본값은 `4`입니다.
- **`start_layer`** (`int, optional`): 계층별 처리를 시작할 계층입니다. 기본값은 `8`입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/finetune/reranker/decoder_only/layerwise/modeling.py#L12-L89)

## 메서드

### `encode` {#FlagEmbedding.finetune.reranker.decoder_only.layerwise.CrossDecoderModel.encode}

```python
encode(features)
```

인코딩을 위한 추상 메서드입니다.

**매개변수**

- **`features`** (`dict`): 모델에 전달할 특성입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/finetune/reranker/decoder_only/layerwise/modeling.py#L37-L48)

### `forward` {#FlagEmbedding.finetune.reranker.decoder_only.layerwise.CrossDecoderModel.forward}

```python
forward(
    pair: Union[Dict[str, Tensor], List[Dict[str, Tensor]]] = None,
    teacher_scores: Optional[Tensor] = None,
)
```

호출할 때마다 수행되는 계산입니다.

**매개변수**

- **`pair`** (`Union[Dict[str, Tensor], List[Dict[str, Tensor]]], optional`): 쿼리-문서 쌍입니다. 기본값은 `None`입니다.
- **`teacher_scores`** (`Optional[Tensor], optional`): 지식 증류의 교사 점수입니다. 기본값은 None입니다.

**반환값**

- (`RerankerOutput`): 리랭커 모델의 출력입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/finetune/reranker/decoder_only/layerwise/modeling.py#L50-L89)
