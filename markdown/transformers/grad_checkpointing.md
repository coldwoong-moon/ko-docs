<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/grad_checkpointing | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 기울기 체크포인팅

순전파는 일반적으로 역전파에서 재사용하도록 모든 중간 활성화 값을 캐시합니다. 그러나 활성화 값은 배치 크기와 시퀀스 길이에 따라 커집니다. 기울기 체크포인팅은 특정 활성화 값만 저장하고 나머지는 버립니다. 그러면 역전파가 필요할 때 일부 활성화 값을 즉석에서 다시 계산합니다.

```text
Normal training:
  Forward:   [L1]→[L2]→[L3]→[L4]   (save ALL activations)
  Backward:  ←uses cached activations everywhere

Gradient checkpointing:
  Forward:   [L1]→[L2]→[L3]→[L4]   (save only at checkpoints, discard the rest)
  Backward:  ←reaches L2, recomputes L2→L3 from scratch, uses it, discards it
```

역전파가 버려진 활성화 값을 다시 계산하므로 일반적으로 학습이 느려지지만, 체크포인팅은 활성화 메모리를 줄여 줍니다.

활성화하려면 `gradient_checkpointing=True`로 설정합니다.

!!! tip

    메모리 사용량을 더 줄이려면 [기울기 누적](grad_accumulation.md)과 함께 사용하세요.


```py
from transformers import TrainingArguments

args = TrainingArguments(
    ...,
    gradient_checkpointing=True,
)
```

## 부분 체크포인팅

전체 기울기 체크포인팅은 체크포인팅할 수 있는 모든 레이어를 다시 계산합니다. 실행에 메모리 여유가 있다면 체크포인팅할 레이어를 줄여, 메모리 절약의 일부를 속도와 맞바꾸세요.

[`gradient_checkpointing_enable`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel.gradient_checkpointing_enable)에 `every_n_layers`를 전달해 체크포인팅 간격을 선택합니다.

```text
every_n_layers=2

Forward:   input  -> [L1] -> [L2] -> [L3] -> [L4] -> [L5] -> [L6]
                      CP     keep     CP     keep     CP     keep

Backward:  output <- [L6] <- [L5] <- [L4] <- [L3] <- [L2] <- [L1]
                     keep   rerun    keep   rerun    keep   rerun
```

`every_n_layers=2`이면 첫 번째 레이어와 그 이후 두 번째마다의 레이어가 체크포인팅됩니다. 체크포인팅된 레이어는 순전파 중에 활성화 값을 버리고 역전파 중에 다시 계산하며, 다른 레이어는 활성화 값을 메모리에 유지합니다.

```py
model.gradient_checkpointing_enable(every_n_layers=2)
```

기본값인 `every_n_layers=1`은 모든 레이어를 체크포인팅합니다. 더 큰 값은 첫 번째 레이어와 그 이후 `n`번째마다의 레이어를 체크포인팅하고 다른 레이어의 활성화 값은 메모리에 둡니다. 예를 들어 `every_n_layers=2`는 레이어 1, 3, 5 등을 체크포인팅합니다. [`GradientCheckpointingLayer`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/modeling_utils#transformers.GradientCheckpointingLayer)를 상속하는 모듈만 셉니다. 기울기 체크포인팅을 지원하는 다른 모듈은 활성화된 상태로 유지됩니다.

[`Trainer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer)에서 부분 기울기 체크포인팅을 사용하려면 `gradient_checkpointing_kwargs`에 `every_n_layers`를 설정합니다.

```py
from transformers import TrainingArguments

args = TrainingArguments(
    ...,
    gradient_checkpointing=True,
    gradient_checkpointing_kwargs={"every_n_layers": 4},
)
```


![](https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/transformers/partial-grad-ckpt.png)


## 저장된 활성화 값 오프로딩하기

기울기 체크포인팅은 체크포인팅된 레이어마다 활성화 값 하나를 GPU에 유지합니다. 시퀀스가 길면 상당한 메모리(약 `layers x sequence x hidden x bytes_per_element`)를 사용할 수 있습니다. `offload`를 설정하면 이 활성화 값을 고정된(pinned) 호스트 메모리에 보관합니다. 대신 순전파 중에는 디바이스에서 호스트로, 역전파 중에는 호스트에서 디바이스로 복사하는 비용이 듭니다.

```py
from transformers import TrainingArguments

args = TrainingArguments(
    ...,
    gradient_checkpointing=True,
    gradient_checkpointing_kwargs={"offload": True},
)
```

두 복사 모두 계산 스트림에서 실행되므로, 메모리를 얻는 대신 단계가 느려집니다. 속도를 높이기 위해서가 아니라 다른 방법으로는 실행이 메모리에 들어가지 않을 때 사용하세요.

## 다음 단계

- 학습 중에 GPU 메모리를 무엇이 사용하는지 이해하려면 [GPU 메모리 사용량](model_memory_anatomy.md) 문서를 읽어 보세요.
- 더 낮은 정밀도의 데이터 타입으로 메모리를 더 줄이고 학습 속도를 높이는 방법은 [혼합 정밀도 학습](mixed_precision_training.md) 가이드를 참고하세요.
- 사용자 정의 융합 커널로 학습 속도를 높이는 방법은 [커널](kernels.md) 가이드를 참고하세요.
