<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/peft | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 매개변수 효율적 파인튜닝

[매개변수 효율적 파인튜닝(PEFT)](https://huggingface.co/docs/peft/index) 방법은 사전 학습된 모델 위에 추가한 소수의 추가 모델 매개변수(어댑터)만 파인튜닝합니다. 어댑터 매개변수만 업데이트하므로 옵티마이저가 추적하는 기울기와 상태가 훨씬 적어 메모리 사용량이 크게 줄어듭니다. 어댑터는 가벼워서 공유하고 저장하고 불러오기 편리합니다.

Transformers는 모든 [`PreTrainedModel`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel) 클래스에 추가된 [`PeftAdapterMixin`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/peft#transformers.integrations.PeftAdapterMixin)을 통해 PEFT 라이브러리와 직접 통합됩니다. 모델을 별도의 `PeftModel`로 감싸지 않고도 어댑터를 불러오고, 추가하고, 학습하고, 전환하고, 삭제할 수 있습니다. 프롬프트 학습이 아닌 모든 PEFT 방법(LoRA, IA3, AdaLoRA)이 지원됩니다. 프롬프트 튜닝이나 프리픽스 튜닝 같은 프롬프트 기반 방법은 [PEFT 라이브러리](https://huggingface.co/docs/peft/index)를 직접 사용해야 합니다.

시작하려면 PEFT를 설치하세요. 이 통합에는 `peft >= 0.20.0`이 필요합니다.

```shell
pip install -U peft
```

## 어댑터 추가하기

`LoraConfig` 같은 PEFT 설정을 만들고 [`add_adapter`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/peft#transformers.integrations.PeftAdapterMixin.add_adapter)로 모델에 연결합니다.

```py
from peft import LoraConfig, TaskType
from transformers import AutoModelForCausalLM

model = AutoModelForCausalLM.from_pretrained("google/gemma-2-2b")

lora_config = LoraConfig(
    task_type=TaskType.CAUSAL_LM,
    inference_mode=False,
    r=8,
    lora_alpha=32,
    lora_dropout=0.1,
)

model.add_adapter(lora_config, adapter_name="my_adapter")
```

### 특정 레이어를 전부 파인튜닝하기

어댑터와 함께 추가 모듈(예: 언어 모델 헤드)을 학습하려면 `modules_to_save`에 지정합니다. `modules_to_save`는 어댑터와 함께 전부 파인튜닝할 레이어를 지정하므로 해당 레이어의 *모든* 매개변수가 업데이트됩니다. 인과적 LM을 시퀀스 분류에 맞게 조정할 때의 언어 모델 헤드(`lm_head`)처럼 특정 레이어를 업데이트해야 할 때 유용합니다.

```py
lora_config = LoraConfig(
    modules_to_save=["lm_head"],
    ...
)
model.add_adapter(lora_config)
```

### 적응시킬 레이어 선택하기

일반적인 아키텍처(Llama, Gemma, Qwen 등)에는 PEFT에 미리 정의된 기본 대상(`q_proj`, `v_proj` 등)이 있으므로 `target_modules`를 지정할 필요가 없습니다. 다른 레이어를 대상으로 하거나 모델에 미리 정의된 대상이 없다면, 모듈 이름의 리스트나 정규식 패턴으로 `target_modules`를 명시적으로 전달하세요.

```py
lora_config = LoraConfig(
    target_modules=["q_proj", "k_proj"],
    ...
)
model.add_adapter(lora_config)
```

## 학습하기

어댑터가 연결된 모델을 [`Trainer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer)에 전달하고 [`train`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer.train)을 호출합니다. 베이스 모델은 고정되어 있으므로 [`Trainer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer)는 어댑터 매개변수(`requires_grad=True`인 것)만 업데이트합니다.

```py
from transformers import Trainer, TrainingArguments

training_args = TrainingArguments(
    output_dir="./output",
    num_train_epochs=3,
    per_device_train_batch_size=4,
)

trainer = Trainer(
    model=model,
    args=training_args,
    train_dataset=dataset,
)

trainer.train()
```

학습 중에 [`Trainer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer) 체크포인트에는 어댑터 가중치(`adapter_model.safetensors`)와 설정(`adapter_config.json`)만 포함되므로 체크포인트가 작게 유지됩니다. 베이스 모델은 포함되지 않습니다.

학습이 끝나면 [`save_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel.save_pretrained)로 최종 어댑터를 저장합니다.

```py
model.save_pretrained("./my_adapter")
```

### 체크포인트에서 재개하기

[`Trainer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer)는 재개할 때 어댑터 체크포인트를 자동으로 감지합니다. [`Trainer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer)는 체크포인트 디렉터리에서 어댑터 가중치가 있는 하위 디렉터리를 찾아 올바른 학습 가능 상태로 각 어댑터를 다시 불러옵니다.

```py
trainer.train(resume_from_checkpoint="./output/checkpoint-1000")
```

### 분산 학습

PEFT 어댑터는 분산 학습에서 별도 설정 없이 동작합니다.

ZeRO-3에서 [`Trainer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer)는 PEFT 모델의 체크포인트를 저장할 때 `exclude_frozen_parameters=True`를 전달합니다. 고정된 베이스 모델 가중치는 건너뜁니다. 학습 가능한 어댑터 매개변수만 저장되므로 체크포인트 크기와 저장 시간이 줄어듭니다.

FSDP에서 [`Trainer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer)는 LoRA 레이어를 올바르게 처리하도록 FSDP 자동 래핑 정책을 업데이트합니다. QLoRA(양자화된 베이스 모델 + LoRA)의 경우 [`Trainer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer)는 양자화 저장 dtype에 맞게 혼합 정밀도 정책도 조정합니다.

텐서 병렬 베이스 모델에 PEFT 어댑터를 불러오고 어댑터 가중치의 샤딩을 PEFT에 맡길 수 있습니다. 어댑터를 불러오려면 `peft >= 0.21.1`이 필요합니다. TP를 사용한 학습은 [텐서 병렬 처리](tensor_parallelism.md)를 참고하세요.

## 어댑터 불러오기

어댑터를 불러오려면 Hub 저장소나 로컬 디렉터리에 `adapter_config.json` 파일과 어댑터 가중치가 있어야 합니다.


=== "from_pretrained"

    [`from_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel.from_pretrained)는 어댑터를 자동으로 감지합니다. `adapter_config.json`을 찾으면 `base_model_name_or_path` 필드를 읽어 올바른 베이스 모델을 불러온 다음 그 위에 어댑터를 불러옵니다.

    ```py
    from transformers import AutoModelForCausalLM

    # Automatically loads the base model and attaches the adapter
    model = AutoModelForCausalLM.from_pretrained("klcsp/gemma7b-lora-alpaca-11-v1")
    ```

=== "load_adapter"

    기존 모델에 어댑터를 불러오려면 [`load_adapter`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/peft#transformers.integrations.PeftAdapterMixin.load_adapter)를 사용합니다.

    ```py
    from transformers import AutoModelForCausalLM

    model = AutoModelForCausalLM.from_pretrained("google/gemma-7b")
    model.load_adapter("klcsp/gemma7b-lora-alpaca-11-v1")
    ```


큰 모델은 메모리를 절약하기 위해 [bitsandbytes](quantization/bitsandbytes.md)로 8비트나 4비트 정밀도의 양자화된 버전을 불러오세요. 사용 가능한 하드웨어에 모델을 분산하려면 `device_map="auto"`를 추가합니다.

```py
from transformers import AutoModelForCausalLM, BitsAndBytesConfig

model = AutoModelForCausalLM.from_pretrained(
    "klcsp/gemma7b-lora-alpaca-11-v1",
    quantization_config=BitsAndBytesConfig(load_in_8bit=True),
    device_map="auto",
)
```

## 여러 어댑터 관리하기

모델은 여러 어댑터를 한 번에 보유할 수 있습니다. 고유한 이름으로 어댑터를 추가하고 필요에 따라 전환하세요.

```py
from peft import LoraConfig

model.add_adapter(LoraConfig(r=8, lora_alpha=32), adapter_name="adapter_1")
model.add_adapter(LoraConfig(r=16, lora_alpha=64), adapter_name="adapter_2")
```

특정 어댑터를 활성화하려면 [`set_adapter`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/peft#transformers.integrations.PeftAdapterMixin.set_adapter)를 사용합니다. 다른 어댑터는 비활성화되지만 메모리에 남아 있습니다.

```py
model.set_adapter("adapter_2")
```

[`enable_adapters`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/peft#transformers.integrations.PeftAdapterMixin.enable_adapters)는 연결된 모든 어댑터를 활성화하고, [`disable_adapters`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/peft#transformers.integrations.PeftAdapterMixin.disable_adapters)는 모두 비활성화합니다.

```py
# Disable all adapters for base model inference
model.disable_adapters()

# Re-enable all adapters
model.enable_adapters()
```

현재 어떤 어댑터가 활성 상태인지 확인하려면 [`active_adapters`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/peft#transformers.integrations.PeftAdapterMixin.active_adapters)를 사용합니다.

```py
model.active_adapters()
# ["adapter_1"]
```

더 이상 필요하지 않은 어댑터는 [`delete_adapter`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/peft#transformers.integrations.PeftAdapterMixin.delete_adapter)로 제거해 메모리를 확보하세요.

```py
model.delete_adapter("adapter_1")
```

## 어댑터 핫스와핑

요청을 처리할 때마다 새 어댑터를 불러오면 새 메모리가 할당됩니다. 모델이 `torch.compile`로 컴파일되어 있다면 새 어댑터마다 재컴파일이 발생합니다. 핫스와핑은 어댑터 가중치를 제자리에서 교체해 두 문제를 모두 피합니다. LoRA 어댑터만 지원됩니다.

LoRA 어댑터를 불러올 때 `hotswap=True`를 전달하면 그 가중치가 기존 어댑터 슬롯으로 교체됩니다. `adapter_name`은 교체할 어댑터의 이름으로 설정합니다(`"default"`가 기본 어댑터 이름).

```py
model = AutoModel.from_pretrained(...)
# Load the first adapter normally
model.load_adapter(adapter_path_1)
# Generate outputs with adapter 1
...
# Hotswap the second adapter in-place
model.load_adapter(adapter_path_2, hotswap=True, adapter_name="default")
# Generate outputs with adapter 2
```

### torch.compile

컴파일된 모델에서는 첫 번째 어댑터를 불러오기 *전*, 그리고 컴파일하기 전에 [`enable_peft_hotswap`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/peft#transformers.integrations.PeftAdapterMixin.enable_peft_hotswap)을 호출합니다.

```py
model = AutoModel.from_pretrained(...)
max_rank = ...  # highest rank among all LoRAs you'll load
model.enable_peft_hotswap(target_rank=max_rank)
model.load_adapter(adapter_path_1, adapter_name="default")
model = torch.compile(model, ...)
output_1 = model(...)

# Hotswap without recompilation
model.load_adapter(adapter_path_2, adapter_name="default")
output_2 = model(...)
```

`target_rank` 인수는 불러올 모든 LoRA 어댑터 중 최대 랭크를 설정합니다. 랭크가 8인 어댑터와 16인 어댑터가 있다면 `target_rank=16`을 전달하세요. 기본값은 128입니다.

`enable_peft_hotswap`을 호출한 후에는 이후의 모든 `load_adapter` 호출이 기본적으로 핫스와핑합니다. 핫스와핑을 비활성화하려면 `hotswap=False`를 명시적으로 전달하세요.

핫스와핑한 어댑터가 처음 어댑터보다 더 많은 레이어를 대상으로 하면 여전히 재컴파일이 발생할 수 있습니다. 재컴파일을 피하려면 가장 많은 레이어를 대상으로 하는 어댑터를 먼저 불러오세요.

!!! tip

    예상하지 못한 재컴파일을 감지하려면 코드를 `with torch._dynamo.config.patch(error_on_recompile=True)`로 감싸세요. 위 단계를 따랐는데도 재컴파일이 감지되면 재현 가능한 예제와 함께 [PEFT](https://github.com/huggingface/peft/issues)에 이슈를 열어 주세요.


## 다음 단계

- PEFT [문서](https://huggingface.co/docs/peft/index)는 모든 PEFT 방법과 옵션을 다룹니다.
- PEFT [핫스와핑 레퍼런스](https://huggingface.co/docs/peft/main/en/package_reference/hotswap#peft.utils.hotswap.hotswap_adapter)는 제한 사항과 특수한 경우를 자세히 설명합니다.
- [블로그 글](https://huggingface.co/blog/lora-fast)에서 핫스와핑을 사용한 `torch.compile`이 실행 시간을 얼마나 개선하는지 벤치마크합니다.
