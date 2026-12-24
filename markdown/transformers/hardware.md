<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/hardware | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 하드웨어

Transformers는 PyTorch 백엔드를 통해 CPU, NVIDIA GPU, AMD GPU, Apple Silicon, Google TPU, AWS Trainium 인스턴스 등에서 실행됩니다.

- 학습에서는 [`TrainingArguments`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.TrainingArguments)가 백엔드를 자동으로 감지합니다.
- 추론에서는 자동 감지가 모든 백엔드를 다루지 않으므로, 명시적으로 선택하려면 디바이스 문자열을 전달하세요. 이 페이지에서는 각 백엔드의 디바이스 문자열과 패키지, [`TrainingArguments`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.TrainingArguments)가 백엔드에 맞게 설정하는 내용, Transformers가 사용할 디바이스를 결정하는 방식을 나열합니다.

## 하드웨어 찾기

각 백엔드에는 `device_map`이나 `device`에 전달하는 디바이스 문자열이 있습니다. CPU와 Apple Silicon은 표준 `torch` 패키지로 동작합니다. 다른 백엔드에는 백엔드를 PyTorch에 등록하는 PyTorch 확장 패키지가 필요합니다.

| 하드웨어 | 디바이스 문자열 | 패키지 |
|---|---|---|
| [CPU](cpu.md) | `cpu` | `torch` |
| [NVIDIA GPU](nvidia_gpu.md) | `cuda` | `torch` |
| [AMD GPU](amd_gpu.md) | `cuda` | `torch`(ROCm 빌드) |
| [AWS Trainium](aws_trainium.md) | `neuron` | `torch-neuronx` |
| [Google TPU](google_tpu.md) | `tpu` | `torch-tpu` |
| [Intel GPU](intel_gpu.md) | `xpu` | `torch` |
| [Apple Silicon](apple_silicon.md) | `mps` | `torch` |
| [Intel Gaudi](intel_gaudi.md) | `hpu` | `habana-torch-plugin` |
| Huawei Ascend NPU | `npu` | `torch-npu` |
| Cambricon MLU | `mlu` | `torch-mlu` |
| Moore Threads GPU | `musa` | `torch-musa` |
| Biren SUPA GPU | `supa` | `torch-supa` |

!!! tip

    Transformers가 지원한다고 생각되는 하드웨어 백엔드가 이 표에 없으면 [이슈를 열어](https://github.com/huggingface/transformers/issues/new/choose) 주세요.


## Transformers가 디바이스를 고르는 방식

Transformers는 학습과 추론에서 디바이스를 다르게 고릅니다.

### 학습

[`TrainingArguments`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.TrainingArguments)는 [Accelerate](https://hf.co/docs/accelerate/index)를 통해 백엔드를 자동으로 감지합니다. 분산 실행에서 각 프로세스는 Accelerate가 할당한 디바이스를 사용합니다. 단일 프로세스에서 [`TrainingArguments`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.TrainingArguments)는 사용 가능한 첫 번째 백엔드를 고르고, 사용할 수 있는 것이 없으면 CPU로 대체합니다. CPU에서 학습하도록 강제하려면 `use_cpu=True`로 설정하세요.

### 추론

[`from_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel.from_pretrained)는 기본적으로 CPU에 모델을 불러옵니다.

사용 가능한 가속기에 배치하려면 `device_map="auto"`로 설정하세요. 자동 배치는 Accelerate를 사용해 CUDA, Intel XPU, Intel Gaudi(HPU), Apple Silicon(MPS) 등을 감지하지만 모든 백엔드를 다루지는 않습니다. AWS Trainium과 Google TPU 같은 다른 백엔드에서는 디바이스 문자열을 `device_map`에 명시적으로 전달하세요.

```py
from transformers import AutoModelForCausalLM

model = AutoModelForCausalLM.from_pretrained("Qwen/Qwen3-0.6B", device_map="neuron")
```
