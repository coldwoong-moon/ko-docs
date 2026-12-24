<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/quantization/save | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 모델 저장하고 공유하기

불러오면서 양자화한 모델을 저장하면, 다음번에는 자신은 물론 모델을 공유받은 사람도 양자화 단계를 건너뛸 수 있습니다. 보정에는 몇 분에서 몇 시간이 걸릴 수 있으므로 [GPTQ](gptq.md) 같은 보정 방법에서 가장 유용합니다.

## 모델 저장하기

양자화된 모델에서 [`save_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel.save_pretrained)를 호출하면 양자화된 가중치를 기록하고 `config.json`에 `quantization_config`를 추가합니다.

```py
from transformers import AutoModelForCausalLM, BitsAndBytesConfig

quantization_config = BitsAndBytesConfig(load_in_4bit=True)
model = AutoModelForCausalLM.from_pretrained(
    "Qwen/Qwen3-0.6B",
    quantization_config=quantization_config,
    device_map="auto",
)
model.save_pretrained("Qwen3-0.6B-bnb-4bit")
```

체크포인트가 완전해지도록 토크나이저를 같은 디렉터리에 저장합니다.

## 모델을 Hub에 푸시하기

[`push_to_hub`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel.push_to_hub)를 호출해 양자화된 가중치와 설정을 Hub 저장소에 업로드합니다. 먼저 `hf auth login`으로 로그인하세요.

```py
model.push_to_hub("Qwen3-0.6B-bnb-4bit")
```

## 저장된 모델 불러오기

양자화 설정 없이 [`from_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel.from_pretrained)로 저장된 체크포인트를 불러옵니다. Transformers는 `config.json`의 `quantization_config`에서 방법을 읽고 이미 양자화된 가중치를 불러옵니다.

```py
from transformers import AutoModelForCausalLM

model = AutoModelForCausalLM.from_pretrained("your-username/Qwen3-0.6B-bnb-4bit", device_map="auto")
```

체크포인트를 불러오는 모든 곳에 해당 방법의 라이브러리가 설치되어 있어야 합니다.

## 저장할 수 없는 방법

일부 방법은 양자화된 가중치를 저장할 수 없으며, 이런 방법에서는 [`save_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel.save_pretrained)에서 `ValueError`가 발생합니다.

| 방법 | 이유 |
|---|---|
| [GGUF](gguf.md) | 가중치를 GGUF 파일에서 불러옵니다. 대신 [llama.cpp](https://github.com/ggml-org/llama.cpp) 도구로 GGUF 형식으로 저장하세요. |
| [NVFP4](nvfp4.md) | 저장이 지원되지 않습니다. 불러올 때 모델을 다시 양자화하세요. |
| [Quanto](quanto.md) | Transformers를 통한 저장은 지원되지 않습니다. |
| [Quark](quark.md) | Transformers를 통한 저장은 지원되지 않습니다. |
| ExLlama 백엔드를 사용하는 [AWQ](awq.md) | ExLlama 백엔드에서는 저장이 지원되지 않습니다. 저장하려면 다른 백엔드로 모델을 불러오세요. |

[PEFT](../peft.md) 어댑터가 연결된 양자화된 모델은 예외입니다. [`save_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel.save_pretrained)는 어댑터 가중치만 저장하므로 모든 방법에서 동작합니다.

대신 모델을 전체 정밀도로 저장하려면 먼저 역양자화하세요. [모델 역양자화하기](dequantize.md)를 참고하세요.
