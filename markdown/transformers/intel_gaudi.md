<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/intel_gaudi | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Intel Gaudi

Intel Gaudi 가속기는 [Intel Gaudi](https://docs.habana.ai/en/latest/index.html) 스택에서 PyTorch를 실행하며, 디바이스 문자열은 `hpu`입니다. Gaudi는 기본적으로 PyTorch를 즉시 실행 모드로 실행합니다. 즉시 실행 모드는 PyTorch가 CPU나 GPU에서 실행되는 것과 마찬가지로 각 연산을 호출되는 즉시 실행하므로, Transformers 모델은 Gaudi 전용 변경 없이 Gaudi에서 실행됩니다. 대신 모델을 그래프로 캡처하려면 `torch.compile`로 [컴파일](#compile-the-model)하세요.

## 설치

[Intel Gaudi 설치 가이드](https://docs.habana.ai/en/latest/Installation_Guide/index.html)에 따라 Intel Gaudi 소프트웨어와 그 PyTorch 패키지(`habana-torch-plugin`, `habana_frameworks`로 임포트)를 설치하고, [Accelerate](https://huggingface.co/docs/accelerate/index) 1.5.0 이상도 설치하세요.

Transformers는 토큰 ID에 int64 텐서를 사용하므로 Gaudi에서 int64 지원을 활성화하세요. Transformers의 Gaudi CI도 같은 설정으로 실행됩니다.

```bash
export PT_ENABLE_INT64_SUPPORT=1
```

Transformers가 디바이스를 인식하는지 확인하세요.

```py
from transformers import is_torch_hpu_available

print(is_torch_hpu_available())
```

Gaudi를 사용할 준비가 되었으면 `True`를 출력하고, Accelerate가 1.5.0보다 오래되었으면 Gaudi 디바이스가 있어도 `False`를 출력합니다.

## 디바이스 선택하기

Docker 컨테이너를 시작할 때 컨테이너가 사용할 수 있는 Gaudi 디바이스를 고르세요. 재부팅하거나 드라이버를 다시 설치해도 바뀌지 않는 모듈 ID로 `HABANA_VISIBLE_MODULES`를 설정하거나, 바뀔 수 있는 디바이스 인덱스로 `HABANA_VISIBLE_DEVICES`를 설정합니다. 둘 다 설정하지 않으면 PyTorch는 서버에서 사용할 수 있는 모든 Gaudi 디바이스를 사용합니다.

```bash
docker run --runtime=habana -e HABANA_VISIBLE_MODULES=0,1,2,3 ...
```

디바이스 인덱스를 모듈 ID에 매핑하려면 `hl-smi -Q index,module_id -f csv`를 실행하세요. 서버의 일부에서 분산 워크로드를 실행할 때 Intel은 디바이스 2개 및 4개 그룹만 지원합니다. 지원되는 모듈 ID 조합은 [Multiple Dockers each with a single workload](https://docs.habana.ai/en/latest/Orchestration/Multiple_Tenants_on_HPU/Multiple_Dockers_each_with_Single_Workload.html)를 참고하세요.

## 추론 실행하기

[`from_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel.from_pretrained)에 `device_map="hpu"`를 전달하세요. [`pipeline`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/pipelines#transformers.pipeline)은 `device`를 전달하지 않으면 Gaudi를 자동으로 고릅니다.

```py
from transformers import AutoModelForCausalLM, AutoTokenizer

model = AutoModelForCausalLM.from_pretrained("Qwen/Qwen3-0.6B", device_map="hpu")
tokenizer = AutoTokenizer.from_pretrained("Qwen/Qwen3-0.6B")

inputs = tokenizer("Intel Gaudi is", return_tensors="pt").to(model.device)
output = model.generate(**inputs, max_new_tokens=50, do_sample=False)
print(tokenizer.decode(output[0], skip_special_tokens=True))
```

## 모델 양자화하기

[bitsandbytes](quantization/bitsandbytes.md)는 Gaudi 2와 Gaudi 3에서 모델을 4비트 또는 8비트로 양자화합니다. `device_map`을 전달하지 않으면 모델을 현재 Gaudi 디바이스에 배치합니다.

디바이스 하나에 들어가지 않는 모델을 파인튜닝하려면 bitsandbytes로 4비트로 불러오고 [PEFT](peft.md)로 LoRA 어댑터를 학습하세요.

## Trainer로 학습하기

[`TrainingArguments`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.TrainingArguments)는 Gaudi를 감지하고 디바이스를 `hpu`로 설정하므로, `Trainer`는 디바이스 설정 없이 Gaudi에서 학습합니다. 모든 Gaudi 세대는 bf16을 지원합니다.

```py
from transformers import TrainingArguments

training_args = TrainingArguments(
    output_dir="./outputs",
    bf16=True,
)
print(training_args.device)
```

`Trainer`가 Gaudi에서 학습한다면 `hpu` 디바이스를 출력합니다.

## 모델 컴파일하기

Transformers는 Gaudi에서 `torch.compile`을 감싸므로, 모델링 코드의 `@torch.compile` 데코레이터를 포함해 `hpu_backend`나 `eager` 외의 백엔드를 사용하는 모든 호출은 `hpu_backend`로 전환되고 경고를 로깅합니다. 이 래퍼는 추론이든 학습이든 모든 `torch.compile` 호출에 적용됩니다.

학습을 위해 모델을 컴파일하려면 [`TrainingArguments`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.TrainingArguments)에서 `torch_compile=True`로 설정하세요. 그러면 `torch_compile_backend`가 `"hpu_backend"`로 설정됩니다.

```py
from transformers import TrainingArguments

training_args = TrainingArguments(
    output_dir="./outputs",
    bf16=True,
    torch_compile=True,
)
```

### 분산 학습

분산 학습은 [HCCL](https://docs.habana.ai/en/latest/API_Reference_Guides/HCCL_APIs/index.html) 집합 통신 백엔드를 사용합니다. Transformers가 Gaudi에서 이를 선택하며, `ddp_backend="hccl"`로 명시적으로 설정할 수도 있습니다.

```py
training_args = TrainingArguments(
    output_dir="./outputs",
    bf16=True,
    ddp_backend="hccl",
)
```

[디바이스를 선택](#select-devices)한 뒤 `torchrun` 또는 `accelerate launch`로 Gaudi 디바이스마다 프로세스를 하나씩 실행하세요. `accelerate launch`는 `--num_processes`를 전달하지 않으면 프로세스 수를 Gaudi 디바이스 수로 설정합니다.

```bash
accelerate launch train.py
```

## 다음 단계

- 하드웨어 세부 정보, 소프트웨어 스택, [Gaudi 아키텍처](https://docs.habana.ai/en/latest/Gaudi_Overview/Gaudi_Architecture.html)는 [Intel Gaudi 문서](https://docs.habana.ai/en/latest/index.html)를 읽어 보세요.
- 학습과 추론을 위해 Gaudi에 최적화된 모델 구현은 [Optimum for Intel Gaudi](https://huggingface.co/docs/optimum-habana/index)를 사용해 보세요.
