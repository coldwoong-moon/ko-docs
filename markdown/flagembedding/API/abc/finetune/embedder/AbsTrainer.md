<!-- 원문: https://bge-model.com/API/abc/finetune/embedder/AbsTrainer.html | FlagEmbedding, BGE-M3 1.4.2 | 라이선스: MIT | 번역 상태: 완료 -->

# AbsTrainer

## AbsEmbedderTrainer

### `AbsEmbedderTrainer` {#FlagEmbedding.abc.finetune.embedder.AbsEmbedderTrainer}

```python
class FlagEmbedding.abc.finetune.embedder.AbsEmbedderTrainer(
    *args,
    processing_class=None,
    tokenizer=None,
    **kwargs,
)
```

기반 클래스: `ABC`, `Trainer`

임베더 트레이너의 추상 클래스입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/abc/finetune/embedder/AbsTrainer.py#L10-L71)

### 메서드

### `compute_loss` {#FlagEmbedding.abc.finetune.embedder.AbsEmbedderTrainer.compute_loss}

```python
compute_loss(model, inputs, return_outputs=False, **kwargs)
```

Trainer가 손실을 계산하는 방식입니다. 기본적으로 모든 모델은 첫 번째 요소로 손실을 반환합니다.

동작을 바꾸려면 서브클래스를 만들어 재정의하세요.

**매개변수**

- **`model`** (`AbsEmbedderModel`): 학습 중인 모델입니다.
- **`inputs`** (`dict`): 모델에 전달할 입력 텐서의 딕셔너리입니다.
- **`return_outputs`** (`bool, optional`): `True`이면 손실과 모델의 출력을 모두 반환합니다. 그렇지 않으면 손실만 반환합니다.

**반환값**

- Union[torch.Tensor, tuple(torch.Tensor, EmbedderOutput)]: 계산된 손실입니다. `return_outputs`가 `True`이면 모델의 출력도 `(loss, outputs)` 튜플로 함께 반환합니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/abc/finetune/embedder/AbsTrainer.py#L51-L71)
