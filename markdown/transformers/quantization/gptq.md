<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/quantization/gptq | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# GPTQ

[GPTQ](https://huggingface.co/papers/2210.17323)는 모델을 한 번에 한 레이어씩 양자화하고, 작은 보정 데이터세트를 사용해 나머지 가중치가 각 레이어의 반올림 오차를 보상하도록 업데이트합니다. Transformers는 [Optimum](https://huggingface.co/docs/optimum/index)과 [GPT-QModel](https://github.com/ModelCloud/GPTQModel) 라이브러리를 통해 GPTQ를 실행합니다. 모델을 불러오면서 보정을 사용해 2~8비트로 양자화하거나, Hub에 있는 많은 GPTQ 체크포인트 중 하나를 불러올 때 사용하세요.

아래 표는 Transformers에서 GPTQ가 지원하는 내용을 요약합니다.

| | |
|---|---|
| 설정 | [`GPTQConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/quantization#transformers.GPTQConfig) |
| `quant_method` | `gptq` |
| 작업 방식 | 보정하며 불러오면서 양자화 |
| 비트 | 2, 3, 4, 8 |
| 하드웨어 | CUDA, XPU, CPU |
| 저장 | ✅ |
| 파인튜닝 | ✅ |
| 자동 컴파일 | ❌ |

## GPTQ 설치하기

Optimum 1.24.0 이상과 GPT-QModel 1.4.3 이상을 설치합니다.

```bash
pip install -U "optimum>=1.24.0"
pip install -U "gptqmodel>=1.4.3" --no-build-isolation
```

## GPTQ로 모델 양자화하기

보정에 사용할 `dataset`으로 [`GPTQConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/quantization#transformers.GPTQConfig)를 만들어 [`from_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel.from_pretrained)에 전달합니다. 가중치는 불러온 후 양자화됩니다. GPTQ는 fp16을 권장하므로 아래 예제에서는 `dtype=torch.float16`으로 설정합니다.

```py
import torch
from transformers import AutoModelForCausalLM, AutoTokenizer, GPTQConfig

tokenizer = AutoTokenizer.from_pretrained("Qwen/Qwen3-0.6B")
quantization_config = GPTQConfig(bits=4, dataset="c4", tokenizer=tokenizer)
model = AutoModelForCausalLM.from_pretrained(
    "Qwen/Qwen3-0.6B",
    quantization_config=quantization_config,
    dtype=torch.float16,
    device_map="auto",
)
```

모델을 양자화하려면 `dataset`이 필요합니다. GPTQ 논문에 나온 데이터세트 이름인 `"wikitext2"`, `"c4"`, `"c4-new"` 중 하나나 문자열 리스트를 전달하세요. `tokenizer`가 데이터세트를 준비합니다. 전달하지 않으면 GPTQ가 모델의 저장소에서 토크나이저를 불러옵니다.

보정은 모델을 블록 단위로 실행하므로 불러오기보다 훨씬 오래 걸립니다. 모델을 양자화하기 전에 Hub에 기존 GPTQ 체크포인트가 있는지 확인하세요.

## GPTQ 체크포인트 불러오기

[`GPTQConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/quantization#transformers.GPTQConfig) 없이 체크포인트를 [`from_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel.from_pretrained)에 전달합니다. Transformers는 체크포인트의 설정에서 양자화 설정을 읽습니다.

```py
from transformers import AutoModelForCausalLM

model = AutoModelForCausalLM.from_pretrained(
    "Qwen/Qwen2.5-1.5B-Instruct-GPTQ-Int4",
    device_map="auto",
)
```

커널이나 버퍼 크기를 바꾸려면 새 `backend`나 `max_input_length`를 지정한 [`GPTQConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/quantization#transformers.GPTQConfig)를 전달합니다. Transformers는 이 두 불러오기 어트리뷰트만 재정의하고 체크포인트의 나머지 설정은 유지합니다.

## GPTQ 설정하기

다음 [`GPTQConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/quantization#transformers.GPTQConfig) 매개변수는 가중치를 양자화하는 방식을 바꿉니다. 나머지는 [`GPTQConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/quantization#transformers.GPTQConfig)를 참고하세요.

| 매개변수 | 기본값 | 효과 |
|---|---|---|
| `bits` | 필수 | 가중치당 비트 수입니다. 2, 3, 4, 8을 지원합니다. |
| `group_size` | `128` | 스케일 하나를 공유하는 가중치 수입니다. `-1`이면 열마다 스케일 하나를 사용합니다. |
| `damp_percent` | `0.1` | 수치 안정성을 위해 추가하는 헤세 행렬 대각 평균의 비율입니다. 0과 1 사이여야 합니다. |
| `desc_act` | `False` | 활성화 값의 크기가 큰 순서로 열을 양자화합니다(act-order). 정확도가 높아지고 추론이 느려질 수 있습니다. `True`로 설정하면 `act_group_aware`가 꺼집니다. |
| `sym` | `True` | 대칭 양자화를 사용합니다. 비대칭 양자화를 사용하려면 `False`로 설정하세요. |
| `modules_in_block_to_quantize` | `None` | 각 블록에서 양자화할 모듈 이름의 리스트를 순서대로 나열합니다. 나열하지 않은 선형 레이어는 양자화되지 않습니다. 기본값이면 블록의 모든 선형 레이어를 양자화합니다. Optimum 1.15.0 이상이 필요합니다. |

## 커널 백엔드 선택하기

GPT-QModel은 여러 커널 중 하나로 양자화된 레이어를 실행합니다. `backend` 매개변수로 커널을 고르며, 기본값 `"auto"`는 GPT-QModel이 하드웨어와 체크포인트에 맞는 커널을 선택하게 합니다. 아래 예제는 ExLlamaV2 커널로 체크포인트를 불러옵니다.

```py
from gptqmodel import BACKEND
from transformers import AutoModelForCausalLM, GPTQConfig

model = AutoModelForCausalLM.from_pretrained(
    "Qwen/Qwen2.5-1.5B-Instruct-GPTQ-Int4",
    quantization_config=GPTQConfig(bits=4, backend=BACKEND.EXLLAMA_V2),
    device_map="auto",
)
```

사용할 수 있는 값은 GPT-QModel [백엔드 목록](https://github.com/ModelCloud/GPTQModel/blob/main/gptqmodel/utils/backend.py)을 참고하세요.

## 제한 사항

- GPTQ는 텍스트 모델만 지원합니다. 주 입력이 `input_ids`가 아닌 모델을 불러오면 `RuntimeError`가 발생합니다.
- `device_map`에 디스크 오프로딩이 있는 상태로 모델을 양자화하면 `ValueError`가 발생합니다.
- GPT-QModel을 설치하지 않고 불러오면 `ImportError`가 발생합니다. AutoGPTQ는 지원되지 않습니다.
- `device_map`이 없으면 모델을 CPU에 불러옵니다.

## 자료

- [GPTQ: Accurate Post-Training Quantization for Generative Pre-trained Transformers](https://huggingface.co/papers/2210.17323) 논문
- [GPT-QModel](https://github.com/ModelCloud/GPTQModel) 저장소
- [Optimum GPTQ](https://huggingface.co/docs/optimum/llm_quantization/usage_guides/quantization) 가이드
- [PEFT를 사용한 GPTQ 양자화](https://colab.research.google.com/drive/1_TIrmuKOFhuRRiTWN94iLKUFu6ZX4ceb?usp=sharing) 노트북
