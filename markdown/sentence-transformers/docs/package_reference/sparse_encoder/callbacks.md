<!-- 원문: https://www.sbert.net/docs/package_reference/sparse_encoder/callbacks.html | Sentence Transformers 6.3.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 콜백

## SpladeRegularizerWeightSchedulerCallback


### `SpladeRegularizerWeightSchedulerCallback` {#sentence_transformers.sparse_encoder.callbacks.splade_callbacks.SpladeRegularizerWeightSchedulerCallback}

```python
class sentence_transformers.sparse_encoder.callbacks.splade_callbacks.SpladeRegularizerWeightSchedulerCallback(
    loss: SpladeLoss,
    scheduler_type: str | SchedulerType = SchedulerType.QUADRATIC,
    warmup_ratio: float = 1 / 3,
)
```

기반 클래스: `TrainerCallback`

일부 이벤트에서 학습 루프의 상태를 검사하고 결정을 내리는 객체의 클래스입니다. 각 이벤트에서 다음 인수를 사용할 수 있습니다.

**매개변수**

- **`args`** (`TrainingArguments`): `Trainer`를 인스턴스화하는 데 사용한 학습 인수입니다.
- **`state`** (`TrainerState`): `Trainer`의 현재 상태입니다.
- **`control`** (`TrainerControl`): `Trainer`에 반환되며 일부 결정을 내리는 데 사용할 수 있는 객체입니다.
- **`model`** (`PreTrainedModel or torch.nn.Module`): 학습 중인 모델입니다.
- **`processing_class`** (`PreTrainedTokenizer or BaseImageProcessor or ProcessorMixin or FeatureExtractionMixin`): 데이터 인코딩에 사용하는 처리 클래스입니다. 토크나이저, 프로세서, 이미지 프로세서 또는 특성 추출기일 수 있습니다.
- **`optimizer`** (`torch.optim.Optimizer`): 학습 스텝에 사용하는 옵티마이저입니다.
- **`lr_scheduler`** (`torch.optim.lr_scheduler.LambdaLR`): 학습률을 설정하는 데 사용하는 스케줄러입니다.
- **`train_dataloader`** (`torch.utils.data.DataLoader, optional`): 학습에 사용하는 현재 데이터로더입니다.
- **`eval_dataloader`** (`torch.utils.data.DataLoader, optional`): 평가에 사용하는 현재 데이터로더입니다.
- **`metrics`** (`dict[str, float]`): 마지막 평가 단계에서 계산한 지표입니다.

      `on_evaluate` 이벤트에서만 접근할 수 있습니다.

- **`logs`** (`dict[str, float]`): 기록할 값입니다.

      `on_log` 이벤트에서만 접근할 수 있습니다.


`control` 객체는 콜백이 변경할 수 있는 유일한 객체이며, 이 경우 이를 변경하는 이벤트는 수정된 버전을 반환해야 합니다.

인수 `args`, `state`, `control`은 모든 이벤트에서 위치 인수이고, 나머지는 모두 `kwargs`로 묶입니다. 이벤트의 시그니처에서 필요한 것을 풀어 사용할 수 있습니다. 예시로 간단한 `transformers.PrinterCallback`의 코드를 참고하세요.

예제:

```python
class PrinterCallback(TrainerCallback):
    def on_log(self, args, state, control, logs=None, **kwargs):
        _ = logs.pop("total_flos", None)
        if state.is_local_process_zero:
            print(logs)
```

스케줄에 따라 SpladeLoss의 query_regularizer_weight와 document_regularizer_weight 매개변수를 갱신하는 콜백입니다.

스케줄러는 전체 학습 스텝 중 지정한 워밍업 비율 안에서 가중치 값을 0에서 최댓값까지 점진적으로 늘립니다.

**매개변수**

- **`loss`** (`SpladeLoss`): 갱신할 SpladeLoss 인스턴스입니다.
- **`scheduler_type`** (`str`): 스케줄러의 종류입니다('linear' 또는 'quadratic').
- **`warmup_ratio`** (`float`): 가중치가 최댓값에 도달할 때까지의 스텝이 전체 스텝에서 차지하는 비율입니다(기본값: 1/3).

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/sparse_encoder/callbacks/splade_callbacks.py#L21-L148)
