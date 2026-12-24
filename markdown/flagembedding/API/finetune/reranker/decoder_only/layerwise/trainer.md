<!-- 원문: https://bge-model.com/API/finetune/reranker/decoder_only/layerwise/trainer.html | FlagEmbedding, BGE-M3 1.4.2 | 라이선스: MIT | 번역 상태: 완료 -->

# 트레이너

### `DecoderOnlyRerankerTrainer` {#FlagEmbedding.finetune.reranker.decoder_only.layerwise.DecoderOnlyRerankerTrainer}

```python
class FlagEmbedding.finetune.reranker.decoder_only.layerwise.DecoderOnlyRerankerTrainer(
    *args,
    processing_class=None,
    tokenizer=None,
    **kwargs,
)
```

기반 클래스: `AbsRerankerTrainer`

인코더 전용 베이스 리랭커 모델의 트레이너 클래스입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/finetune/reranker/decoder_only/layerwise/trainer.py#L13-L40)
