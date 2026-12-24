<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/deepspeed | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# DeepSpeed

[DeepSpeed](https://github.com/deepspeedai/DeepSpeed)는 Zero Redundancy Optimizer(ZeRO)를 기반으로 매우 큰 모델을 학습하고 GPU에 맞추기 위한 최적화 라이브러리입니다. 여러 ZeRO 단계로 제공되며, 각 단계는 옵티마이저 상태, 그래디언트, 매개변수를 분할하고 CPU 또는 NVMe로의 오프로딩을 가능하게 하여 점진적으로 더 많은 GPU 메모리를 절약합니다. DeepSpeed는 [`Trainer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer) 클래스와 통합되어 있으며 설정의 대부분이 자동으로 처리됩니다.

하지만 [`Trainer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer) 없이 DeepSpeed를 사용하려는 경우를 위해 Transformers는 [`HfDeepSpeedConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/deepspeed#transformers.integrations.HfDeepSpeedConfig) 클래스를 제공합니다.

!!! tip

    [`Trainer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer)와 함께 DeepSpeed를 사용하는 방법은 [DeepSpeed](../deepspeed.md) 가이드에서 자세히 알아보세요.


## HfDeepSpeedConfig


### `transformers.integrations.HfDeepSpeedConfig` {#transformers.integrations.HfDeepSpeedConfig}

```python
class transformers.integrations.HfDeepSpeedConfig(config_file_or_dict)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/integrations/deepspeed.py#L62)

이 객체는 DeepSpeed 설정 딕셔너리를 담으며, zero 단계 같은 항목을 빠르게 조회할 수 있습니다.

Trainer 객체를 사용할 수 없는 곳(예: `from_pretrained`와 `_get_resized_embeddings`)에서도 설정에 접근할 수 있도록 이 객체의 `weakref`를 모듈의 전역에 저장합니다. 따라서 프로그램이 실행되는 동안 이 객체를 유지하는 것이 중요합니다.

[`Trainer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer)는 대신 `HfTrainerDeepSpeedConfig` 서브클래스를 사용합니다. 이 서브클래스에는 특수 자리표시자 값 `"auto"`를 대체해 설정을 [`TrainingArguments`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.TrainingArguments)의 값과 동기화하는 로직이 있습니다. 이 특별한 로직이 없으면 DeepSpeed 설정은 어떤 식으로도 수정되지 않습니다.

**매개변수:**

- **`config_file_or_dict`** (`Union[str, Dict]`):

    DeepSpeed 설정 파일의 경로 또는 딕셔너리.
