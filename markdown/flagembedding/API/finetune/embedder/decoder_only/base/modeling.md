<!-- 원문: https://bge-model.com/API/finetune/embedder/decoder_only/base/modeling.html | FlagEmbedding, BGE-M3 1.4.2 | 라이선스: MIT | 번역 상태: 완료 -->

# 모델링

### `CrossDecoderModel` {#FlagEmbedding.finetune.reranker.decoder_only.base.CrossDecoderModel}

```python
class FlagEmbedding.finetune.reranker.decoder_only.base.CrossDecoderModel(
    base_model: PreTrainedModel,
    tokenizer: AutoTokenizer = None,
    train_batch_size: int = 4,
)
```

기반 클래스: `AbsRerankerModel`

디코더 전용 리랭커의 모델 클래스입니다.

**매개변수**

- **`base_model`** (`PreTrainedModel`): 입력 쌍을 인코딩하고 점수를 매기는 데 쓰는 기반 사전 학습 모델입니다.
- **`tokenizer`** (`AutoTokenizer, optional`): 입력 텍스트를 인코딩하는 토크나이저입니다. 기본값은 `None`입니다.
- **`train_batch_size`** (`int, optional`): 사용할 배치 크기입니다. 기본값은 `4`입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/finetune/reranker/decoder_only/base/modeling.py#L10-L51)

## 메서드

### `encode` {#FlagEmbedding.finetune.reranker.decoder_only.base.CrossDecoderModel.encode}

```python
encode(features)
```

입력 특성을 로짓으로 인코딩합니다.

**매개변수**

- **`features`** (`dict`): 입력 특성을 담은 딕셔너리입니다.

**반환값**

- (`torch.Tensor`): 모델이 출력한 로짓입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/finetune/reranker/decoder_only/base/modeling.py#L31-L51)
