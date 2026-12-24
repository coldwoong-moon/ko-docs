<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/apple_silicon | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Apple Silicon

Apple Silicon(M 시리즈) 칩은 [Metal Performance Shaders(MPS)](https://docs.pytorch.org/docs/stable/notes/mps.html) 백엔드를 통해 PyTorch를 실행하며, 디바이스 문자열은 `mps`입니다. CPU와 GPU는 하나의 통합 메모리 풀을 공유합니다.

MPS는 표준 `torch` 설치로 동작합니다. Apple Silicon용 최신 PyTorch 릴리스에는 macOS 14 이상이 필요합니다. PyTorch가 MPS로 빌드되었고 GPU를 인식하는지 확인하세요.

```py
import torch

print(torch.backends.mps.is_available())
```

MPS를 사용할 준비가 되었으면 `True`를 출력합니다.

## 어텐션 백엔드 선택하기

모델을 불러올 때 `attn_implementation`으로 어텐션 백엔드를 설정하면 추론과 학습에 모두 적용됩니다. 모델은 기본적으로 [SDPA](attention_interface.md)를 사용합니다. PyTorch 2.13 이상에서 MPS의 SDPA는 키 헤드와 값 헤드를 먼저 반복하지 않고 그룹 쿼리 어텐션을 직접 처리합니다.

학습에는 SDPA를 사용하세요.

- [kernels-community/metal-flash-sdpa](https://huggingface.co/kernels-community/metal-flash-sdpa)는 패킹된 시퀀스나 어텐션 마스크에 패딩이 있는 배치처럼 길이가 가변적인 입력만 지원합니다. 단일 프롬프트처럼 패딩이 없는 배치는 오류를 발생시킵니다. 쿼리, 키, 값 투영의 그레이디언트를 계산하지 않습니다. [gpt-oss](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/gpt_oss)는 MPS에서 플래시 어텐션을 요청하면 자동으로 이 커널로 전환합니다.
- [ggml-org/ggml-attn](https://huggingface.co/kernels/ggml-org/ggml-attn)은 `kernels`가 설치되어 있을 때 `transformers serve`와 [GGUF](quantization/gguf.md#attention) 모델의 기본값입니다.

어느 커널이든 사용하려면 `kernels` extra를 설치하세요. Transformers가 지원하는 버전이 설치됩니다.

```bash
pip install "transformers[kernels]"
```

## 추론 실행하기

[`from_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel.from_pretrained)에 `device_map="mps"`를 전달하세요. [`pipeline`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/pipelines#transformers.pipeline)은 `device`를 전달하지 않으면 MPS를 자동으로 고릅니다.

```py
from transformers import AutoModelForCausalLM, AutoTokenizer

model = AutoModelForCausalLM.from_pretrained("Qwen/Qwen3-0.6B", device_map="mps")
tokenizer = AutoTokenizer.from_pretrained("Qwen/Qwen3-0.6B")

inputs = tokenizer("Apple Silicon is", return_tensors="pt")
output = model.generate(**inputs, max_new_tokens=50, do_sample=False)
print(tokenizer.decode(output[0], skip_special_tokens=True))
```

MPS를 대상으로 하는 `device_map`을 사용하면 Transformers가 safetensors 가중치를 MPS 디바이스에 직접 불러옵니다.

### 모델 서빙하기

[transformers serve](serve-cli/serving.md)는 OpenAI 호환 서버를 시작합니다. `--device` 옵션의 기본값은 `auto`이므로 추가 플래그 없이 MPS에 모델을 불러옵니다. 서빙 의존성을 설치하고 서버를 시작하세요.

```bash
pip install "transformers[serving]"
transformers serve
```

서버는 요청에서 모델 이름이 처음 지정될 때 모델을 불러옵니다. `http://localhost:8000`으로 채팅 요청을 보내세요.

```bash
curl http://localhost:8000/v1/chat/completions \
  -H "Content-Type: application/json" \
  -d '{
    "model": "Qwen/Qwen2.5-0.5B-Instruct",
    "messages": [{"role": "user", "content": "What is Apple Silicon? Answer in one sentence."}],
    "max_tokens": 64,
    "temperature": 0
  }'
```

```json
{"id":"b48e84c1-b3c6-484d-b781-4c9ce8022dff","choices":[{"finish_reason":"stop","index":0,"message":{"content":"Apple Silicon is a type of processor technology developed and manufactured by Apple Inc., designed to offer faster performance and lower power consumption compared to traditional silicon-based processors. This technology allows for the creation of more efficient and energy-efficient devices, such as high-performance computers, smartphones, and other Apple products.","role":"assistant"}}],"created":1791843839,"model":"Qwen/Qwen2.5-0.5B-Instruct@main","object":"chat.completion","usage":{"completion_tokens":59,"prompt_tokens":39,"total_tokens":98}}
```

`kernels`가 설치되어 있으면 `transformers serve`는 MPS에서 기본적으로 [ggml-org/ggml-attn](https://huggingface.co/kernels/ggml-org/ggml-attn)을 사용하고 시작할 때 경고를 로깅합니다. 대신 SDPA를 사용하려면 `--attn-implementation sdpa`를 전달하세요.

## 모델 양자화하기

모델 가중치는 macOS 및 Mac에서 실행되는 다른 모든 것과 통합 메모리를 공유하므로, 가중치를 양자화하면 추론이나 파인튜닝을 위해 더 큰 모델을 넣을 수 있습니다. Metal은 모델을 불러올 때 양자화하고, GGUF는 이미 양자화된 체크포인트를 실행합니다. 둘 다 추론 전용입니다.

- [Metal](quantization/metal.md)은 Hub의 Metal 커널로 2비트, 4비트 또는 8비트로 양자화합니다.
- [GGUF](quantization/gguf.md)는 `ggml-org/ggml-quantization` 커널을 사용할 수 있으면 MPS에서 가중치를 패킹된 상태로 유지합니다.
- [bitsandbytes](quantization/bitsandbytes.md)는 네이티브 MPS 커널로 4비트로 양자화합니다.

메모리에 들어가지 않는 모델을 파인튜닝하려면 bitsandbytes로 4비트로 불러오고 [PEFT](peft.md)로 LoRA 어댑터를 학습하세요.

## Trainer로 학습하기

[`TrainingArguments`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.TrainingArguments)는 MPS를 감지하고 디바이스를 `mps`로 설정하므로, [`Trainer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer)는 디바이스 설정 없이 MPS에서 학습합니다. bf16과 fp16 혼합 정밀도가 모두 동작합니다. [metal-flash-sdpa](#choose-an-attention-backend)는 어텐션 투영의 그레이디언트를 계산하지 않으므로 기본 SDPA 어텐션으로 모델을 불러오세요.

```py
from transformers import TrainingArguments

training_args = TrainingArguments(
    output_dir="./outputs",
    bf16=True,
)
print(training_args.device)
```

`Trainer`가 GPU에서 학습한다면 `mps`를 출력합니다.

macOS에서 Python은 기본적으로 `spawn`으로 워커 프로세스를 시작합니다. 이 방식은 스크립트를 다시 임포트하며, 데이터세트와 `collate_fn`을 피클링할 수 있어야 합니다. `dataloader_num_workers`가 1보다 크면 [`TrainingArguments`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.TrainingArguments)는 MPS에서 `dataloader_multiprocessing_context="fork"`로 설정하므로 워커는 대신 학습 프로세스의 복사본에서 시작합니다. 데이터 소스가 포크에 안전하지 않다면 `"spawn"`으로 설정하세요.

### 그래프 캐시 증가 제한하기

MPS는 만나는 텐서 형상마다 Metal 커널을 컴파일하고, 절대 제거되지 않는 그래프 캐시에 보관합니다. 길이가 가변적인 입력으로 학습하면 새로운 형상마다 커널이 추가되어 통합 메모리가 부족해질 수 있습니다.

[`DataCollatorWithPadding`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/data_collator#transformers.data.data_collator.DataCollatorWithPadding)의 `pad_to_multiple_of` 인수로 각 배치를 고정 길이의 배수로 패딩해 형상의 수를 줄이세요.

```py
from transformers import AutoTokenizer, DataCollatorWithPadding

tokenizer = AutoTokenizer.from_pretrained("Qwen/Qwen3-0.6B")
data_collator = DataCollatorWithPadding(tokenizer, pad_to_multiple_of=64)
```

`data_collator=data_collator`로 `Trainer`에 전달합니다.

## 제한 사항

- MPS와 CPU가 같은 메모리를 공유하므로 `device_map="auto"`는 레이어를 CPU로 오프로드할 수 없습니다. 넘치는 부분은 디스크로 갑니다.
- [compressed-tensors](quantization/compressed_tensors.md) FP8 체크포인트는 MPS에 불러올 수 있지만, 첫 번째 순전파에서 가중치의 압축이 풀리므로 추론 중에 메모리가 줄지 않습니다.
- Mac에는 디바이스가 하나뿐이므로 텐서 병렬 처리는 지원되지 않습니다.
- 일부 PyTorch 연산에는 아직 MPS 구현이 없습니다. 오류를 발생시키는 대신 CPU에서 실행하려면 `PYTORCH_ENABLE_MPS_FALLBACK=1`로 설정하세요.

## 다음 단계

- 지원되는 연산과 알려진 문제는 PyTorch [MPS 백엔드](https://docs.pytorch.org/docs/stable/notes/mps.html) 노트를 읽어 보세요.
- `attn_implementation`이 어텐션 함수를 선택하는 방식은 [어텐션 백엔드](attention_interface.md) 가이드를 읽어 보세요.
- MPS에서 실행되는 모든 양자화 방법을 찾으려면 [양자화 개요](quantization/overview.md)의 Metal 열을 확인하세요.
