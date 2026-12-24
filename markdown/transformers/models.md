<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/models | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 모델 불러오기

Transformers는 코드 한 줄로 바로 사용할 수 있는 사전 학습 모델을 많이 제공합니다. 모델 클래스와 [`from_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel.from_pretrained) 메서드가 필요합니다.

[`from_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel.from_pretrained)를 호출해 Hugging Face [Hub](https://hf.co/models)에 저장된 모델의 가중치와 설정을 다운로드하고 불러옵니다.

!!! tip

    [`from_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel.from_pretrained) 메서드는 [safetensors](https://hf.co/docs/safetensors/index) 파일 형식으로 저장된 가중치가 있으면 이를 불러옵니다. 전통적으로 PyTorch 모델 가중치는 안전하지 않은 것으로 알려진 [pickle](https://docs.python.org/3/library/pickle.html) 유틸리티로 직렬화합니다. Safetensor 파일은 더 안전하고 더 빨리 불러올 수 있습니다.


```py
from transformers import AutoModelForCausalLM

model = AutoModelForCausalLM.from_pretrained("meta-llama/Llama-2-7b-hf", device_map="auto")
```

이 가이드에서는 모델을 불러오는 원리, 모델을 불러오는 여러 방법, 매우 큰 모델의 메모리 문제를 해결하는 방법, 사용자 정의 모델을 불러오는 방법을 설명합니다.

## 모델과 설정

모든 모델에는 은닉 레이어 수, 어휘 크기, 활성화 함수 등 특정 어트리뷰트가 있는 `configuration.py` 파일이 있습니다. 각 레이어 안에서 이루어지는 수학 연산과 레이어를 정의하는 `modeling.py` 파일도 있습니다. `modeling.py` 파일은 `configuration.py`의 모델 어트리뷰트를 받아 그에 맞게 모델을 구성합니다. 이 시점의 모델은 가중치가 무작위이므로 의미 있는 결과를 출력하려면 학습해야 합니다.


!!! tip

    *아키텍처*는 모델의 골격을, *체크포인트*는 주어진 아키텍처의 모델 가중치를 가리킵니다. 예를 들어 [BERT](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/bert)는 아키텍처이고 [google-bert/bert-base-uncased](https://huggingface.co/google-bert/bert-base-uncased)는 체크포인트입니다. *모델*이라는 용어는 아키텍처나 체크포인트와 혼용됩니다.


불러올 수 있는 모델에는 크게 두 가지 유형이 있습니다.

1. 은닉 상태를 출력하는 [`AutoModel`](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/auto#transformers.AutoModel)이나 [`LlamaModel`](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/llama#transformers.LlamaModel) 같은 기본 모델.
2. 특정 작업을 수행하기 위해 특정 *헤드*가 붙은 [`AutoModelForCausalLM`](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/auto#transformers.AutoModelForCausalLM)이나 [`LlamaForCausalLM`](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/llama#transformers.LlamaForCausalLM) 같은 모델.

## 모델 클래스

사전 학습된 모델을 얻으려면 가중치를 모델에 불러와야 합니다. Hugging Face Hub나 로컬 디렉터리의 가중치를 받는 [`from_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel.from_pretrained)를 호출하면 됩니다.

모델 클래스에는 [AutoModel](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/auto) 클래스와 모델별 클래스, 두 가지가 있습니다.


=== "AutoModel"

    [YouTube](https://www.youtube.com/watch?v=AhChOFRegn4)

    사용할 수 있는 모델이 많으므로, [AutoModel](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/auto) 클래스는 정확한 모델 클래스 이름을 몰라도 아키텍처를 불러올 수 있는 편리한 방법입니다. 설정 파일을 바탕으로 올바른 모델 클래스를 자동으로 선택합니다. 사용할 작업과 체크포인트만 알면 됩니다.

    주어진 작업에 아키텍처가 지원되기만 하면 모델이나 작업을 쉽게 전환할 수 있습니다.

    예를 들어 같은 모델을 서로 다른 작업에 사용할 수 있습니다.

    ```py
    from transformers import AutoModelForCausalLM, AutoModelForSequenceClassification, AutoModelForQuestionAnswering

    # use the same API for 3 different tasks
    model = AutoModelForCausalLM.from_pretrained("meta-llama/Llama-2-7b-hf")
    model = AutoModelForSequenceClassification.from_pretrained("meta-llama/Llama-2-7b-hf")
    model = AutoModelForQuestionAnswering.from_pretrained("meta-llama/Llama-2-7b-hf")
    ```

    또는 한 작업에 여러 모델을 빠르게 시험해 보고 싶을 수도 있습니다.

    ```py
    from transformers import AutoModelForCausalLM

    # use the same API to load 3 different models
    model = AutoModelForCausalLM.from_pretrained("meta-llama/Llama-2-7b-hf")
    model = AutoModelForCausalLM.from_pretrained("mistralai/Mistral-7B-v0.1")
    model = AutoModelForCausalLM.from_pretrained("google/gemma-7b")
    ```

=== "model-specific class"

    [AutoModel](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/auto) 클래스는 모델별 클래스를 기반으로 합니다. 특정 작업을 지원하는 모든 모델 클래스는 해당하는 `AutoModelFor` 작업 클래스에 매핑됩니다.

    사용할 모델 클래스를 이미 알고 있다면 모델별 클래스를 직접 사용할 수 있습니다.

    ```py
    from transformers import LlamaModel, LlamaForCausalLM

    model = LlamaForCausalLM.from_pretrained("meta-llama/Llama-2-7b-hf")
    ```


## 큰 모델

큰 사전 학습 모델을 불러오려면 많은 메모리가 필요합니다. 불러오기 과정은 다음과 같습니다.

1. 무작위 가중치로 모델 만들기
2. 사전 학습된 가중치 불러오기
3. 사전 학습된 가중치를 모델에 넣기

모델 가중치의 사본 두 개(무작위 가중치와 사전 학습된 가중치)를 담을 만큼 충분한 메모리가 필요하며, 하드웨어에 따라 불가능할 수도 있습니다. 분산 학습 환경에서는 각 프로세스가 사전 학습된 모델을 불러오므로 더 어렵습니다.

Transformers는 빠른 초기화, 샤딩된 체크포인트, Accelerate의 [대규모 모델 추론](https://hf.co/docs/accelerate/usage_guides/big_modeling) 기능, 더 낮은 비트의 데이터 타입 지원으로 이런 메모리 관련 문제를 일부 줄여 줍니다.

### 샤딩된 체크포인트

[`save_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel.save_pretrained)는 50GB보다 큰 체크포인트를 자동으로 샤딩합니다. 이렇게 하면 큰 모델의 샤드 수를 적게 유지하고 파일 관리를 단순하게 할 수 있습니다.

매개변수는 병렬로 불러오며 최대 메모리는 모델 크기에만 좌우됩니다. [`save_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel.save_pretrained)의 `max_shard_size`로 샤딩하기 전의 최대 체크포인트 크기를 설정합니다.

!!! note

    동적 가중치 변환이 필요한 모델의 메모리 사용량은 모델 크기와 한 번의 변환에서 가장 큰 매개변수의 크기에 좌우됩니다. 일반적으로 전문가 혼합(MoE) 모델이 이에 해당하며, 이때 메모리 사용량은 모델 크기에 한 레이어의 전문가 크기를 모두 더한 값입니다. 모델을 불러오는 방식에 관한 자세한 내용은 [동적 가중치 로더](weightconverter.md#fast-and-efficient-model-loading) 가이드를 참고하세요.


[`save_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel.save_pretrained)는 매개변수 이름을 샤드 파일에 매핑하는 인덱스 파일도 만듭니다. 인덱스에는 `metadata`와 `weight_map`이라는 두 키가 있습니다.

```py
import json
import os
import tempfile

with tempfile.TemporaryDirectory() as tmp_dir:
    model.save_pretrained(tmp_dir, max_shard_size="50GB")
    with open(os.path.join(tmp_dir, "model.safetensors.index.json"), "r") as f:
        index = json.load(f)

print(index.keys())
```

`metadata`에는 모델의 총크기가 저장됩니다.

```py
index["metadata"]
{'total_size': 28966928384}
```

`weight_map`은 각 매개변수를 샤드 파일에 매핑합니다.

```py
index["weight_map"]
{'lm_head.weight': 'model-00006-of-00006.safetensors',
 'model.embed_tokens.weight': 'model-00001-of-00006.safetensors',
 'model.layers.0.input_layernorm.weight': 'model-00001-of-00006.safetensors',
 'model.layers.0.mlp.down_proj.weight': 'model-00001-of-00006.safetensors',
 ...
}
```

### 대규모 모델 추론

!!! tip

    이 기능을 사용하려면 Accelerate v0.9.0 이상과 PyTorch v1.9.0 이상이 설치되어 있어야 합니다!


[YouTube](https://www.youtube.com/watch?v=MWCSGj9jEAo)

Accelerate의 [대규모 모델 추론(Big Model Inference)](https://hf.co/docs/accelerate/usage_guides/big_modeling) 기능은 [`from_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel.from_pretrained)를 크게 강화합니다.

대규모 모델 추론은 PyTorch [meta](https://pytorch.org/docs/main/meta.html) 디바이스에 *모델 골격*을 만듭니다. meta 디바이스는 실제 데이터를 저장하지 않고 메타데이터만 저장합니다.

메모리에 모델 사본 두 개를 동시에 유지하지 않도록, 무작위로 초기화된 가중치는 사전 학습된 가중치를 불러올 때만 만들어집니다. 최대 메모리 사용량은 모델 크기뿐입니다.

!!! tip

    디바이스 배치에 관한 자세한 내용은 [디바이스 맵 설계하기](https://hf.co/docs/accelerate/v0.33.0/en/concept_guides/big_model_inference#designing-a-device-map)를 참고하세요.


대규모 모델 추론의 두 번째 특징은 가중치를 불러와 모델 골격에 분배하는 방식과 관련이 있습니다. 모델 가중치는 가장 빠른 디바이스(보통 GPU)부터 시작해 사용할 수 있는 모든 디바이스에 분배되고, 나머지 가중치는 더 느린 디바이스(CPU와 하드 드라이브)로 오프로딩됩니다.

두 기능을 결합하면 큰 사전 학습 모델의 메모리 사용량과 불러오기 시간이 줄어듭니다.

대규모 모델 추론을 활성화하려면 [device_map](https://github.com/huggingface/transformers/blob/026a173a64372e9602a16523b8fae9de4b0ff428/src/transformers/modeling_utils.py#L3061)을 `"auto"`로 설정합니다.

```py
from transformers import AutoModelForCausalLM

model = AutoModelForCausalLM.from_pretrained("google/gemma-7b", device_map="auto")
```

`device_map`에서 레이어를 디바이스에 직접 할당할 수도 있습니다. 모든 모델 매개변수를 디바이스에 매핑해야 하지만, 레이어 전체가 같은 디바이스에 있다면 그 레이어의 모든 하위 모듈이 어디로 가는지 자세히 적을 필요는 없습니다.

모델이 디바이스에 어떻게 분산되어 있는지 확인하려면 `hf_device_map` 어트리뷰트에 접근합니다.

```py
device_map = {"model.layers.1": 0, "model.layers.14": 1, "model.layers.31": "cpu", "lm_head": "disk"}
model.hf_device_map
```

### 디스크 오프로딩

모델이 GPU와 CPU RAM을 합친 것보다 크면 대규모 모델 추론은 나머지 가중치를 디스크로 오프로딩합니다. 가중치가 하나라도 `"disk"`에 매핑될 때는 `offload_folder`를 디렉터리로 설정하세요. Transformers가 오프로딩한 가중치를 저장하는 곳이기 때문입니다.

```py
from transformers import AutoModelForCausalLM

model = AutoModelForCausalLM.from_pretrained(
    "google/gemma-7b",
    device_map="auto",
    offload_folder="./offload",
)
```

`max_memory`로 각 디바이스에 담을 양의 상한을 지정합니다. Transformers는 속도가 빠른 순서대로 디바이스를 채우고 들어가지 않는 것은 디스크로 보냅니다. 아래 예제는 GPU를 10GB로, CPU를 30GB로 제한하므로 남은 가중치는 `offload_folder`에 보관됩니다.

```py
model = AutoModelForCausalLM.from_pretrained(
    "google/gemma-7b",
    device_map="auto",
    max_memory={0: "10GB", "cpu": "30GB"},
    offload_folder="./offload",
)
```

사용할 수 있는 GPU나 CPU 메모리가 없다고 지정해 모델 전체를 디스크로 강제로 오프로딩하려면 `max_memory={}`로 설정합니다.

```py
model = AutoModelForCausalLM.from_pretrained(
    "google/gemma-7b",
    device_map="auto",
    max_memory={},
    offload_folder="./offload",
)
```

!!! note

    디스크 오프로딩은 메모리를 줄이는 대신 속도를 희생합니다. 순전파마다 디스크에서 가중치를 읽는 것은 CPU나 GPU 메모리에서 읽는 것보다 느립니다.
    완전한 디스크 오프로딩에는 `accelerate>1.14.0`이 필요합니다.


### 모델 데이터 타입

`dtype` 인수는 모델 가중치를 인스턴스화하는 데 사용하는 PyTorch [dtype](https://pytorch.org/docs/stable/tensor_attributes.html#torch.dtype)을 제어합니다. 기본적으로 Transformers는 `config.json`의 `dtype` 또는 레거시 `torch_dtype` 값으로 가중치를 불러옵니다. `config.json`에 두 값이 모두 없으면 체크포인트의 첫 번째 부동소수점 가중치의 dtype을 사용합니다.

기본값을 재정의하려면 특정 dtype을 전달합니다.

```py
import torch
from transformers import AutoModelForCausalLM

# specific dtype
model = AutoModelForCausalLM.from_pretrained("google/gemma-3-1b-it", dtype=torch.float16)
```

처음부터 인스턴스화하는 모델에는 [`AutoConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/auto#transformers.AutoConfig)도 `dtype`을 받습니다.

```py
import torch
from transformers import AutoConfig, AutoModel

my_config = AutoConfig.from_pretrained("google/gemma-2b", dtype=torch.float16)
model = AutoModel.from_config(my_config)
```

## 사용자 정의 모델

사용자 정의 모델은 Transformers의 설정 클래스와 모델링 클래스를 기반으로 하고, `AutoClass` API를 지원하며, [`from_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel.from_pretrained)로 불러옵니다. 차이점은 모델링 코드가 Transformers의 것이 *아니라는* 점입니다.

사용자 정의 모델을 불러올 때는 각별히 주의하세요. Hub는 모든 저장소에 [악성 코드 검사](https://hf.co/docs/hub/security-malware#malware-scanning)를 수행하지만, 악성 코드를 실수로 실행하지 않도록 여전히 조심해야 합니다.

사용자 정의 모델을 불러오려면 [`from_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel.from_pretrained)에 `trust_remote_code=True`를 설정합니다.

```py
from transformers import AutoModelForImageClassification

model = AutoModelForImageClassification.from_pretrained("sgugger/custom-resnet50d", trust_remote_code=True)
```

추가 보안 조치로, 변경되었을 수 있는 모델 코드를 불러오지 않도록 특정 리비전에서 사용자 정의 모델을 불러오세요. 커밋 해시는 모델의 [커밋 기록](https://hf.co/sgugger/custom-resnet50d/commits/main)에서 복사할 수 있습니다.

```py
commit_hash = "ed94a7c6247d8aedce4647f00f20de6875b5b292"
model = AutoModelForImageClassification.from_pretrained(
    "sgugger/custom-resnet50d", trust_remote_code=True, revision=commit_hash
)
```

자세한 내용은 [모델 사용자 정의하기](custom_models.md) 가이드를 참고하세요.
