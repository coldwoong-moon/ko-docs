<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/llm_tutorial_optimization | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 속도와 메모리를 위한 LLM 최적화

[Colab에서 열기](https://colab.research.google.com/github/huggingface/notebooks/blob/main/transformers_doc/en/llm_tutorial_optimization.ipynb)

GPT3/4, [Falcon](https://huggingface.co/tiiuae/falcon-40b), [Llama](https://huggingface.co/meta-llama/Llama-2-70b-hf) 같은 대규모 언어 모델(LLM)은 인간 중심의 작업을 처리하는 능력이 빠르게 발전하면서 현대 지식 기반 산업의 필수 도구로 자리 잡고 있습니다. 하지만 이런 모델을 실제 작업에 배포하는 일은 여전히 어렵습니다.

- 인간에 가까운 텍스트 이해와 생성 능력을 보이려면 현재 LLM은 수십억 개의 매개변수로 구성되어야 합니다([Kaplan et al](https://huggingface.co/papers/2001.08361), [Wei et. al](https://huggingface.co/papers/2206.07682) 참고). 그 결과 추론에 필요한 메모리가 크게 늘어납니다.
- 많은 실제 작업에서 LLM에 방대한 컨텍스트 정보를 제공해야 합니다. 따라서 모델은 추론 중에 매우 긴 입력 시퀀스를 다룰 수 있어야 합니다.

이러한 과제의 핵심은 특히 방대한 입력 시퀀스를 처리할 때 LLM의 계산 능력과 메모리 능력을 높이는 데 있습니다.

이 가이드에서는 효율적인 LLM 배포를 위한 효과적인 기법을 살펴봅니다.

1. **더 낮은 정밀도:** 연구에 따르면 [8비트와 4비트](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/quantization)처럼 수치 정밀도를 낮춰 동작하면 모델 성능을 크게 떨어뜨리지 않고 계산상의 이점을 얻을 수 있습니다.

2. **플래시 어텐션:** 플래시 어텐션은 어텐션 알고리즘의 변형으로, 메모리 효율이 더 높은 방식을 제공할 뿐만 아니라 최적화된 GPU 메모리 활용 덕분에 효율도 높입니다.

3. **아키텍처 혁신:** LLM은 추론할 때 항상 같은 방식, 즉 긴 입력 컨텍스트를 사용한 자기회귀 텍스트 생성으로 배포된다는 점을 고려해, 더 효율적으로 추론할 수 있는 특화된 모델 아키텍처가 제안되었습니다. 모델 아키텍처에서 가장 중요한 발전은 [Alibi](https://huggingface.co/papers/2108.12409), [회전 임베딩](https://huggingface.co/papers/2104.09864), [멀티 쿼리 어텐션(MQA)](https://huggingface.co/papers/1911.02150), [그룹 쿼리 어텐션(GQA)](https://huggingface.co/papers/2305.13245)입니다.

이 가이드 전체에서 텐서의 관점으로 자기회귀 생성을 분석합니다. 더 낮은 정밀도를 채택할 때의 장단점을 자세히 살펴보고, 최신 어텐션 알고리즘을 폭넓게 탐구하고, 개선된 LLM 아키텍처를 다룹니다. 그 과정에서 각 기능의 개선을 보여 주는 실용적인 예제를 실행합니다.

## 1. 더 낮은 정밀도

LLM의 메모리 요구량은 LLM을 가중치 행렬과 벡터의 집합으로, 텍스트 입력을 벡터의 시퀀스로 볼 때 가장 잘 이해할 수 있습니다. 이하에서 *가중치*라는 용어는 모델의 모든 가중치 행렬과 벡터를 가리킵니다.

이 가이드를 작성하는 시점에 LLM은 최소 수십억 개의 매개변수로 이루어져 있습니다. 각 매개변수는 `4.5689` 같은 소수이며 보통 [float32](https://en.wikipedia.org/wiki/Single-precision_floating-point_format), [bfloat16](https://en.wikipedia.org/wiki/Bfloat16_floating-point_format), [float16](https://en.wikipedia.org/wiki/Half-precision_floating-point_format) 형식 중 하나로 저장됩니다. 따라서 LLM을 메모리에 불러오는 데 필요한 메모리를 쉽게 계산할 수 있습니다.

> *매개변수가 X십억 개인 모델의 가중치를 불러오려면 float32 정밀도에서 대략 4 \* X GB의 VRAM이 필요합니다*

하지만 요즘은 모델을 전체 float32 정밀도로 학습하는 경우가 드물고, 보통 bfloat16 정밀도로, 덜 흔하게는 float16 정밀도로 학습합니다. 따라서 어림 규칙은 다음과 같이 바뀝니다.

> *매개변수가 X십억 개인 모델의 가중치를 불러오려면 bfloat16/float16 정밀도에서 대략 2 \* X GB의 VRAM이 필요합니다*

텍스트 입력이 짧으면(1024토큰 미만) 추론에 필요한 메모리의 대부분은 가중치를 불러오는 데 필요한 메모리입니다. 따라서 지금은 추론에 필요한 메모리가 모델을 GPU VRAM에 불러오는 데 필요한 메모리와 같다고 가정하겠습니다.

bfloat16으로 모델을 불러오는 데 대략 얼마의 VRAM이 필요한지 몇 가지 예를 들면 다음과 같습니다.

- **GPT3**에는 2 \* 175 GB = **350 GB** VRAM이 필요합니다
- [**Bloom**](https://huggingface.co/bigscience/bloom)에는 2 \* 176 GB = **352 GB** VRAM이 필요합니다
- [**Llama-2-70b**](https://huggingface.co/meta-llama/Llama-2-70b-hf)에는 2 \* 70 GB = **140 GB** VRAM이 필요합니다
- [**Falcon-40b**](https://huggingface.co/tiiuae/falcon-40b)에는 2 \* 40 GB = **80 GB** VRAM이 필요합니다
- [**bigcode/starcoder**](https://huggingface.co/bigcode/starcoder)에는 2 \* 15.5 = **31 GB** VRAM이 필요합니다

이 문서를 작성하는 시점에 시중에서 가장 큰 GPU 칩은 80GB의 VRAM을 제공하는 A100과 H100입니다. 앞에 나열한 모델 대부분은 불러오는 데만 80GB가 넘게 필요하므로 반드시 [텐서 병렬 처리](perf_train_gpu_many.md#tensor-parallelism)나 [파이프라인 병렬 처리](perf_train_gpu_many.md#pipeline-parallelism), 또는 둘 다 필요합니다.

🤗 Transformers는 이제 설정 클래스에 `base_tp_plan`이 있는 지원 모델에서 텐서 병렬 처리를 지원합니다. 텐서 병렬 처리에 관한 자세한 내용은 [여기](perf_train_gpu_many.md#tensor-parallelism)에서 알아보세요. 텐서 병렬 처리에 적합한 방식으로 모델을 작성하는 데 관심이 있다면 [text-generation-inference 라이브러리](https://github.com/huggingface/text-generation-inference/tree/main/server/text_generation_server/models/custom_modeling)도 살펴보세요.

단순한 파이프라인 병렬 처리는 별도 설정 없이 지원됩니다. `device="auto"`로 모델을 불러오기만 하면 [여기](https://huggingface.co/docs/accelerate/v0.22.0/en/concept_guides/big_model_inference)에서 설명하는 대로 여러 레이어가 사용 가능한 GPU에 자동으로 배치됩니다. 하지만 매우 효과적이기는 해도, 이런 단순한 파이프라인 병렬 처리는 GPU 유휴 문제를 해결하지 못합니다. 이를 위해서는 [여기](perf_train_gpu_many.md#pipeline-parallelism)에서 설명하는 더 고급 파이프라인 병렬 처리가 필요합니다.

8 x 80GB A100 노드를 사용할 수 있다면 다음과 같이 BLOOM을 불러올 수 있습니다

```bash
!pip install transformers accelerate bitsandbytes optimum
```

```python
from transformers import AutoModelForCausalLM

model = AutoModelForCausalLM.from_pretrained("bigscience/bloom", device_map="auto", pad_token_id=0)
```

`device_map="auto"`를 사용하면 어텐션 레이어가 사용 가능한 모든 GPU에 균등하게 분배됩니다.

이 가이드에서는 단일 40GB A100 GPU 칩에서 실행할 수 있는 [bigcode/octocoder](https://huggingface.co/bigcode/octocoder)를 사용합니다. 앞으로 적용할 모든 메모리 및 속도 최적화는 모델 병렬 처리나 텐서 병렬 처리가 필요한 모델에도 똑같이 적용할 수 있습니다.

모델을 bfloat16 정밀도로 불러오므로, 위의 어림 규칙에 따르면 `bigcode/octocoder`로 추론하는 데 약 31GB의 VRAM이 필요할 것으로 예상됩니다. 한번 시도해 보겠습니다.

먼저 모델과 토크나이저를 불러온 다음 둘 다 Transformers의 [파이프라인](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/pipelines) 객체에 전달합니다.

```python
from transformers import AutoModelForCausalLM, AutoTokenizer, pipeline
import torch

model = AutoModelForCausalLM.from_pretrained("bigcode/octocoder", dtype=torch.bfloat16, device_map="auto", pad_token_id=0)
tokenizer = AutoTokenizer.from_pretrained("bigcode/octocoder")

pipe = pipeline("text-generation", model=model, tokenizer=tokenizer)
```

```python
prompt = "Question: Please write a function in Python that transforms bytes to Giga bytes.\n\nAnswer:"

result = pipe(prompt, max_new_tokens=60)[0]["generated_text"][len(prompt):]
result
```

**출력**:

```text
Here is a Python function that transforms bytes to Giga bytes:\n\n```python\ndef bytes_to_giga_bytes(bytes):\n    return bytes / 1024 / 1024 / 1024\n```\n\nThis function takes a single
```

좋습니다. 이제 결과를 바로 사용해 바이트를 기가바이트로 변환할 수 있습니다.

```python
def bytes_to_giga_bytes(bytes):
  return bytes / 1024 / 1024 / 1024
```

[`torch.accelerator.memory.max_memory_allocated`](https://docs.pytorch.org/docs/main/generated/torch.accelerator.memory.max_memory_allocated.html)를 호출해 최대 가속기 메모리 할당량을 측정해 보겠습니다.

```python
bytes_to_giga_bytes(torch.accelerator.max_memory_allocated())
```

**출력**:

```text
29.0260648727417
```

대략 계산한 값과 꽤 비슷합니다! 바이트에서 킬로바이트로 바꿀 때 1000이 아니라 1024를 곱해야 하므로 숫자가 정확히 맞지는 않습니다. 따라서 어림 계산 공식은 "최대 X GB"를 계산하는 것으로도 이해할 수 있습니다. 모델을 전체 float32 정밀도로 실행하려고 했다면 무려 64GB의 VRAM이 필요했을 것입니다.

> 요즘은 거의 모든 모델을 bfloat16으로 학습하므로, [GPU가 bfloat16을 지원한다면](https://discuss.pytorch.org/t/bfloat16-native-support/117155/5) 모델을 전체 float32 정밀도로 실행할 이유가 없습니다. float32를 사용한다고 해서 모델 학습에 사용한 정밀도보다 추론 결과가 더 좋아지지는 않습니다.

모델 가중치가 Hub에 어떤 형식으로 저장되어 있는지 확실하지 않으면 언제든지 체크포인트 설정의 `"dtype"`을 확인하면 됩니다. *예:* [여기](https://huggingface.co/meta-llama/Llama-2-7b-hf/blob/6fdf2e60f86ff2481f2241aaee459f85b5b0bbb9/config.json#L21). `from_pretrained(..., dtype=...)`로 불러올 때는 모델을 설정에 적힌 것과 같은 정밀도로 설정하는 것이 좋습니다. 단, 원래 유형이 float32이면 추론에 `float16`이나 `bfloat16`을 사용할 수 있습니다.

최대 할당 GPU 메모리를 정확하게 측정할 수 있도록 할당된 메모리를 모두 해제하는 `flush(...)` 함수를 정의해 보겠습니다.

```python
del pipe
del model

import gc
import torch

def flush():
  gc.collect()
  torch.accelerator.empty_cache()
  torch.accelerator.reset_peak_memory_stats()
```

이제 다음 실험을 위해 호출해 보겠습니다.

```python
flush()
```

Accelerate 라이브러리에서 [release_memory](https://github.com/huggingface/accelerate/blob/29be4788629b772a3b722076e433b5b3b5c85da3/src/accelerate/utils/memory.py#L63)라는, 디바이스에 구애받지 않는 유틸리티 메서드를 사용할 수도 있습니다. 이 메서드는 XPU, MLU, NPU, MPS 등 다양한 하드웨어 백엔드를 고려합니다.

```python
from accelerate.utils import release_memory
# ...

release_memory(model)
```

그런데 GPU에 32GB의 VRAM이 없다면 어떻게 할까요? 모델 가중치는 성능을 크게 잃지 않고 8비트나 4비트로 양자화할 수 있는 것으로 밝혀졌습니다([Dettmers et al.](https://huggingface.co/papers/2208.07339) 참고). 최근 [GPTQ 논문](https://huggingface.co/papers/2210.17323)에서 보여 주듯이 허용할 만한 성능 손실로 모델을 3비트나 2비트까지 양자화할 수도 있습니다 🤯.

자세히 들어가지는 않겠지만, 양자화 방식은 모델의 추론 결과를 가능한 한 정확하게(*즉* bfloat16에 가능한 한 가깝게) 유지하면서 가중치의 정밀도를 낮추는 것을 목표로 합니다. 양자화는 텍스트 생성에서 특히 잘 동작합니다. *가장 가능성이 높은 다음 토큰의 집합*을 선택하는 것만 중요하고, 다음 토큰 *로짓* 분포의 정확한 값은 그다지 중요하지 않기 때문입니다. `argmax`나 `topk` 연산이 같은 결과를 내도록 다음 토큰 *로짓* 분포가 대략 같게 유지되기만 하면 됩니다.

양자화 기법은 다양하며 여기에서 자세히 다루지는 않지만, 일반적으로 모든 양자화 기법은 다음과 같이 동작합니다.

- 1. 모든 가중치를 목표 정밀도로 양자화합니다
- 2. 양자화된 가중치를 불러오고, 벡터의 입력 시퀀스를 bfloat16 정밀도로 전달합니다
- 3. 가중치를 bfloat16으로 동적으로 역양자화해 bfloat16 정밀도의 입력 벡터와 계산합니다

간단히 말해, $X$가 *입력*, $W$가 가중치 행렬, $Y$가 출력일 때 다음과 같은 *입력-가중치 행렬* 곱셈이

$$ Y = X * W $$

다음과 같이 바뀐다는 뜻입니다

$$ Y = X * \text{dequantize}(W) $$

이는 모든 행렬 곱셈에 적용됩니다. 입력이 네트워크 그래프를 통과하면서 모든 가중치 행렬에 대해 역양자화와 재양자화가 순차적으로 수행됩니다.

따라서 양자화된 가중치를 사용하면 추론 시간이 줄지 **않고** 오히려 늘어나는 경우가 많습니다. 이론은 이쯤 하고 시도해 봅시다! Transformers로 가중치를 양자화하려면 [`bitsandbytes`](https://github.com/bitsandbytes-foundation/bitsandbytes) 라이브러리가 설치되어 있어야 합니다.

```bash
!pip install bitsandbytes
```

그런 다음 `from_pretrained`에 `load_in_8bit=True` 플래그를 추가하기만 하면 8비트 양자화로 모델을 불러올 수 있습니다.

```python
model = AutoModelForCausalLM.from_pretrained("bigcode/octocoder", quantization_config=BitsAndBytesConfig(load_in_8bit=True), pad_token_id=0)
```

이제 예제를 다시 실행하고 메모리 사용량을 측정해 보겠습니다.

```python
pipe = pipeline("text-generation", model=model, tokenizer=tokenizer)

result = pipe(prompt, max_new_tokens=60)[0]["generated_text"][len(prompt):]
result
```

**출력**:

```text
Here is a Python function that transforms bytes to Giga bytes:\n\n```python\ndef bytes_to_giga_bytes(bytes):\n    return bytes / 1024 / 1024 / 1024\n```\n\nThis function takes a single
```

좋습니다. 이전과 같은 결과가 나왔으므로 정확도 손실이 없습니다! 이번에는 메모리를 얼마나 사용했는지 살펴보겠습니다.

```python
bytes_to_giga_bytes(torch.accelerator.max_memory_allocated())
```

**출력**:

```text
15.219234466552734
```

훨씬 적습니다! 15GB를 조금 넘는 수준으로 줄었으므로 4090 같은 소비자용 GPU에서 이 모델을 실행할 수 있습니다. 메모리 효율이 크게 좋아졌고 모델 출력의 품질은 거의 떨어지지 않았습니다. 하지만 추론 중에 속도가 약간 느려진 것도 알 수 있습니다.

모델을 삭제하고 메모리를 다시 비웁니다.

```python
del model
del pipe
```

```python
flush()
```

4비트 양자화의 최대 GPU 메모리 사용량을 살펴보겠습니다. 이전과 같은 API로 모델을 4비트로 양자화할 수 있습니다. 이번에는 `load_in_8bit=True` 대신 `load_in_4bit=True`를 전달합니다.

```python
model = AutoModelForCausalLM.from_pretrained("bigcode/octocoder", quantization_config=BitsAndBytesConfig(load_in_4bit=True), pad_token_id=0)

pipe = pipeline("text-generation", model=model, tokenizer=tokenizer)

result = pipe(prompt, max_new_tokens=60)[0]["generated_text"][len(prompt):]
result
```

**출력**:

```text
Here is a Python function that transforms bytes to Giga bytes:\n\n```\ndef bytes_to_gigabytes(bytes):\n    return bytes / 1024 / 1024 / 1024\n```\n\nThis function takes a single argument
```

이전과 거의 같은 출력 텍스트가 나왔습니다. 코드 조각 바로 앞의 `python`만 빠져 있습니다. 메모리가 얼마나 필요했는지 살펴보겠습니다.

```python
bytes_to_giga_bytes(torch.accelerator.max_memory_allocated())
```

**출력**:

```text
9.543574333190918
```

9.5GB밖에 되지 않습니다! 매개변수가 150억 개가 넘는 모델치고는 정말 적은 양입니다.

여기에서는 모델의 정확도가 거의 떨어지지 않았지만, 실제로 4비트 양자화는 8비트 양자화나 전체 `bfloat16` 추론과 다른 결과를 내는 경우가 많습니다. 직접 시도해 보고 판단하세요.

여기에서도 추론이 8비트 양자화보다 조금 더 느렸다는 점도 알아 두세요. 4비트 양자화에 사용하는 더 적극적인 양자화 방법 때문에 추론 중에 $\text{quantize}$와 $\text{dequantize}$가 더 오래 걸리기 때문입니다.

```python
del model
del pipe
```

```python
flush()
```

전체적으로 OctoCoder를 8비트 정밀도로 실행하면 필요한 GPU VRAM이 32GB에서 15GB로 줄고, 모델을 4비트 정밀도로 실행하면 필요한 GPU VRAM이 9GB를 조금 넘는 수준으로 더 줄어드는 것을 확인했습니다.

4비트 양자화를 사용하면 대부분의 사람이 비교적 쉽게 구할 수 있는 RTX3090, V100, T4 같은 GPU에서 모델을 실행할 수 있습니다.

양자화에 관한 자세한 내용과 4비트보다 더 적은 GPU VRAM 메모리를 사용하도록 모델을 양자화하는 방법은 [`GPT-QModel`](quantization/gptq.md) 구현을 살펴보는 것을 권장합니다.

> 결론적으로 모델 양자화는 메모리 효율을 높이는 대신 정확도를, 경우에 따라서는 추론 시간을 희생한다는 점을 기억해야 합니다.

사용 사례에서 GPU 메모리가 제약이 아니라면 양자화를 고려할 필요가 없는 경우가 많습니다. 하지만 많은 GPU는 양자화 방법 없이는 LLM을 실행할 수 없으며, 이 경우 4비트와 8비트 양자화 방식은 매우 유용한 도구입니다.

더 자세한 사용법은 [Transformers 양자화 문서](quantization/overview.md)를 살펴보는 것을 강력히 권장합니다. 다음으로 더 나은 알고리즘과 개선된 모델 아키텍처를 사용해 계산 효율과 메모리 효율을 높이는 방법을 살펴보겠습니다.

## 2. 플래시 어텐션

오늘날 최고 성능의 LLM은 피드포워드 레이어, 활성화 레이어, 레이어 정규화 레이어, 그리고 가장 중요한 셀프 어텐션 레이어로 이루어진 거의 같은 기본 아키텍처를 공유합니다.

셀프 어텐션 레이어는 모델이 입력 토큰 간의 문맥 관계를 이해하게 해 준다는 점에서 대규모 언어 모델(LLM)의 핵심입니다. 하지만 셀프 어텐션 레이어의 최대 GPU 메모리 사용량은 입력 토큰 수(*시퀀스 길이*라고도 하며 이하에서는 $N$으로 표시)에 따라 계산 복잡도와 메모리 복잡도 모두 *제곱으로* 늘어납니다. 입력 시퀀스가 짧으면(입력 토큰 1000개까지) 거의 눈에 띄지 않지만, 입력 시퀀스가 길면(입력 토큰 약 16000개) 심각한 문제가 됩니다.

더 자세히 살펴보겠습니다. 길이가 $N$인 입력 $\mathbf{X}$에 대해 셀프 어텐션 레이어의 출력 $\mathbf{O}$를 계산하는 공식은 다음과 같습니다.

$$ \textbf{O} = \text{Attn}(\mathbf{X}) = \mathbf{V} \times \text{Softmax}(\mathbf{QK}^T) \text{ with } \mathbf{Q} = \mathbf{W}_q \mathbf{X}, \mathbf{V} = \mathbf{W}_v \mathbf{X}, \mathbf{K} = \mathbf{W}_k \mathbf{X} $$

여기에서 $\mathbf{X} = (\mathbf{x}_1, ... \mathbf{x}_{N})$은 어텐션 레이어의 입력 시퀀스입니다. 투영 $\mathbf{Q}$와 $\mathbf{K}$는 각각 $N$개의 벡터로 이루어지므로 $\mathbf{QK}^T$의 크기는 $N^2$가 됩니다.

LLM에는 보통 여러 어텐션 헤드가 있어 여러 셀프 어텐션 계산을 병렬로 수행합니다. LLM에 어텐션 헤드가 40개 있고 bfloat16 정밀도로 실행된다고 가정하면, $\mathbf{QK^T}$ 행렬을 저장하는 데 필요한 메모리는 $40 * 2 * N^2$바이트로 계산할 수 있습니다. $N=1000$이면 약 50MB의 VRAM만 필요하지만, $N=16000$이면 19GB의 VRAM이 필요하고, $N=100,000$이면 $\mathbf{QK}^T$ 행렬을 저장하는 데만 거의 1TB가 필요합니다.

요컨대 기본 셀프 어텐션 알고리즘은 입력 컨텍스트가 크면 감당할 수 없을 만큼 빠르게 메모리 비용이 커집니다.

LLM의 텍스트 이해와 생성 능력이 좋아지면서 점점 더 복잡한 작업에 적용되고 있습니다. 예전에는 모델이 몇 문장을 번역하거나 요약했지만, 이제는 전체 페이지를 다루므로 매우 긴 입력을 처리하는 능력이 필요합니다.

긴 입력에 필요한 엄청난 메모리를 어떻게 없앨 수 있을까요? $\mathbf{QK}^T$ 행렬을 없애는, 셀프 어텐션 메커니즘을 계산하는 새로운 방법이 필요합니다. [Tri Dao et al.](https://huggingface.co/papers/2205.14135)이 바로 이런 새로운 알고리즘을 개발하고 **플래시 어텐션**이라고 불렀습니다.

간단히 말해, 플래시 어텐션은 $\mathbf{V} \times \text{Softmax}(\mathbf{QK}^T)$ 계산을 쪼개고, 대신 여러 소프트맥스 계산 단계를 반복하면서 출력을 더 작은 청크로 계산합니다.

$$ \textbf{O}_i \leftarrow s^a_{ij} * \textbf{O}_i + s^b_{ij} * \mathbf{V}_{j} \times \text{Softmax}(\mathbf{QK}^T_{i,j}) \text{ for multiple } i, j \text{ iterations} $$

여기에서 $s^a_{ij}$와 $s^b_{ij}$는 모든 $i$와 $j$에 대해 다시 계산해야 하는 소프트맥스 정규화 통계량입니다.

전체 플래시 어텐션은 조금 더 복잡하지만, 너무 깊이 들어가는 것은 이 가이드의 범위를 벗어나므로 여기에서는 크게 단순화했습니다. 자세한 내용은 잘 쓰인 [플래시 어텐션 논문](https://huggingface.co/papers/2205.14135)을 살펴보세요.

여기에서 핵심은 다음과 같습니다.

> 소프트맥스 정규화 통계량을 추적하고 몇 가지 영리한 수학을 사용함으로써, 플래시 어텐션은 $N$에 따라 선형으로만 늘어나는 메모리 비용으로 기본 셀프 어텐션 레이어와 **수치적으로 동일한** 출력을 냅니다.

공식을 보면 더 많은 계산이 필요하므로 플래시 어텐션이 기본 셀프 어텐션 공식보다 훨씬 느릴 것이라고 직관적으로 생각할 수 있습니다. 실제로 플래시 어텐션은 소프트맥스 정규화 통계량을 계속 다시 계산해야 하므로 일반 어텐션보다 더 많은 FLOP이 필요합니다(관심이 있다면 [논문](https://huggingface.co/papers/2205.14135)에서 자세한 내용 참고)

> 하지만 플래시 어텐션은 기본 어텐션보다 추론이 훨씬 빠릅니다. 이는 GPU의 더 느린 고대역폭 메모리(VRAM)에 대한 요구를 크게 줄이고 대신 더 빠른 온칩 메모리(SRAM)에 집중하는 능력에서 비롯됩니다.

본질적으로 플래시 어텐션은 출력 벡터 $\mathbf{O}$를 계산하기 위해 더 느린 VRAM 메모리에 접근하는 대신, 모든 중간 쓰기와 읽기 연산을 빠른 *온칩* SRAM 메모리로 할 수 있게 합니다.

실제로 플래시 어텐션을 사용할 수 있다면 현재로서는 사용하지 **않을** 이유가 전혀 없습니다. 이 알고리즘은 수학적으로 같은 출력을 내면서 더 빠르고 메모리 효율도 더 높습니다.

## 3. 아키텍처 혁신

지금까지 다음과 같은 방법으로 계산 효율과 메모리 효율을 높이는 방법을 살펴보았습니다.

- 가중치를 더 낮은 정밀도 형식으로 캐스팅하기
- 셀프 어텐션 알고리즘을 메모리와 계산 효율이 더 높은 버전으로 대체하기

이제 긴 텍스트 입력이 필요한 작업에서 가장 효과적이고 효율적으로 동작하도록 LLM의 아키텍처를 바꾸는 방법을 살펴보겠습니다. *예:*

- 검색 증강 질의응답
- 요약
- 채팅

*채팅*에서는 LLM이 긴 텍스트 입력을 처리해야 할 뿐만 아니라 (ChatGPT처럼) 사용자와 어시스턴트가 주고받는 대화도 효율적으로 처리할 수 있어야 합니다.

기본 LLM 아키텍처는 학습한 후에는 바꾸기 어려우므로, LLM의 작업을 미리 고려하고 그에 맞게 모델의 아키텍처를 최적화하는 것이 중요합니다. 모델 아키텍처에는 입력 시퀀스가 크면 메모리나 성능의 병목이 되기 쉬운 두 가지 중요한 구성 요소가 있습니다.

- 위치 임베딩
- 키-값 캐시

각 구성 요소를 더 자세히 살펴보겠습니다

### 3.1 LLM의 위치 임베딩 개선하기

셀프 어텐션은 각 토큰을 다른 토큰과 관련짓습니다. 예를 들어 텍스트 입력 시퀀스 *"Hello", "I", "love", "you"*의 $\text{Softmax}(\mathbf{QK}^T)$ 행렬은 다음과 같을 수 있습니다.

![](https://huggingface.co/blog/assets/163_optimize_llm/self_attn_tokens.png)

각 단어 토큰에는 다른 모든 단어 토큰에 어텐션하는 확률 질량이 주어지며, 이를 통해 다른 모든 단어 토큰과 관련지어집니다. 예를 들어 단어 *"love"*는 단어 *"Hello"*에 5%, *"I"*에 30%, 자기 자신에 65%로 어텐션합니다.

셀프 어텐션을 기반으로 하지만 위치 임베딩이 없는 LLM은 텍스트 입력의 서로 간 위치를 이해하기가 매우 어렵습니다. $\mathbf{QK}^T$로 계산한 확률 점수는 상대적인 위치 거리와 관계없이 $O(1)$ 계산으로 각 단어 토큰을 다른 모든 단어 토큰과 관련짓기 때문입니다. 따라서 위치 임베딩이 없는 LLM에는 각 토큰이 다른 모든 토큰과 같은 거리에 있는 것처럼 보입니다. *예를 들어* *"Hello I love you"*와 *"You love I hello"*를 구별하기가 매우 어렵습니다.

LLM이 문장의 순서를 이해하려면 추가 *단서*가 필요하며, 보통 *위치 인코딩*(또는 *위치 임베딩*) 형태로 적용됩니다. 위치 인코딩은 각 토큰의 위치를 LLM이 문장의 순서를 더 잘 이해하는 데 활용할 수 있는 수치 표현으로 인코딩합니다.

[*Attention Is All You Need*](https://huggingface.co/papers/1706.03762) 논문의 저자들은 사인파 위치 임베딩 $\mathbf{P} = \mathbf{p}_1, \ldots, \mathbf{p}_N$을 도입했습니다. 여기에서 각 벡터 $\mathbf{p}_i$는 위치 $i$의 사인파 함수로 계산됩니다. 그런 다음 위치 인코딩을 입력 시퀀스 벡터에 단순히 더해 $\mathbf{\hat{X}} = \mathbf{\hat{x}}_1, \ldots, \mathbf{\hat{x}}_N$ = $\mathbf{x}_1 + \mathbf{p}_1, \ldots, \mathbf{x}_N + \mathbf{p}_N$을 만들며, 이로써 모델이 문장의 순서를 더 잘 학습하도록 단서를 줍니다.

고정된 위치 임베딩을 사용하는 대신, 다른 연구([Devlin et al.](https://huggingface.co/papers/1810.04805) 등)에서는 위치 임베딩 $\mathbf{P}$를 학습 중에 학습하는 학습된 위치 인코딩을 사용했습니다.

사인파 위치 임베딩과 학습된 위치 임베딩은 LLM에 문장의 순서를 인코딩하는 주된 방법이었지만, 이런 위치 인코딩과 관련된 몇 가지 문제가 발견되었습니다.

1. 사인파 위치 임베딩과 학습된 위치 임베딩은 모두 절대 위치 임베딩입니다. *즉* 각 위치 ID $0, \ldots, N$에 대해 고유한 임베딩을 인코딩합니다. [Huang et al.](https://huggingface.co/papers/2009.13658)과 [Su et al.](https://huggingface.co/papers/2104.09864)이 보여 주듯이 절대 위치 임베딩은 긴 텍스트 입력에서 LLM의 성능을 떨어뜨립니다. 긴 텍스트 입력에서는 모델이 입력 토큰의 절대 위치 대신 서로 간의 상대적인 위치 거리를 학습하는 것이 유리합니다.
2. 학습된 위치 임베딩을 사용하면 LLM을 고정된 입력 길이 $N$으로 학습해야 하므로, 학습한 것보다 긴 입력 길이로 외삽하기가 어렵습니다.

최근에는 위에서 언급한 문제를 해결할 수 있는 상대 위치 임베딩이 더 널리 쓰이고 있으며, 대표적으로 다음과 같습니다.

- [회전 위치 임베딩(RoPE)](https://huggingface.co/papers/2104.09864)
- [ALiBi](https://huggingface.co/papers/2108.12409)

*RoPE*와 *ALiBi*는 모두 셀프 어텐션 알고리즘에서 단어 토큰이 서로 관련지어지므로, 바로 그 안에서 LLM에 문장의 순서에 관한 단서를 주는 것이 가장 좋다고 주장합니다. 더 구체적으로는 $\mathbf{QK}^T$ 계산을 수정해 문장의 순서에 관한 단서를 주어야 합니다.

자세히 들어가지는 않겠지만, *RoPE*는 $i, j$가 각 벡터의 문장 내 위치를 나타낼 때 각 벡터를 각각 $\theta * i$와 $\theta * j$ 각도로 회전시켜 위치 정보를 쿼리-키 쌍, *예를 들어* $\mathbf{q}_i$와 $\mathbf{x}_j$에 인코딩할 수 있다는 점에 주목합니다.

$$ \mathbf{\hat{q}}_i^T \mathbf{\hat{x}}_j = \mathbf{{q}}_i^T \mathbf{R}_{\theta, i -j} \mathbf{{x}}_j. $$

여기에서 $\mathbf{R}_{\theta, i - j}$는 회전 행렬을 나타냅니다. $\theta$는 학습 중에 학습되지 *않으며*, 대신 학습 중의 최대 입력 시퀀스 길이에 따라 미리 정의된 값으로 설정됩니다.

> 이렇게 하면 $\mathbf{q}_i$와 $\mathbf{q}_j$ 사이의 확률 점수는 $i \ne j$일 때만 영향을 받으며, 각 벡터의 구체적인 위치 $i$와 $j$에 관계없이 상대 거리 $i - j$에만 의존합니다.

*RoPE*는 다음과 같이 오늘날 가장 중요한 여러 LLM에서 사용됩니다.

- [**Falcon**](https://huggingface.co/tiiuae/falcon-40b)
- [**Llama**](https://huggingface.co/papers/2302.13971)
- [**PaLM**](https://huggingface.co/papers/2204.02311)

대안으로 *ALiBi*는 훨씬 더 간단한 상대 위치 인코딩 방식을 제안합니다. 입력 토큰이 서로 떨어진 상대 거리를 미리 정의된 값 `m`으로 스케일링한 음의 정수로 만들어, 소프트맥스 계산 직전에 $\mathbf{QK}^T$ 행렬의 각 쿼리-키 항목에 더합니다.

![](https://huggingface.co/blog/assets/163_optimize_llm/alibi.png)

[ALiBi](https://huggingface.co/papers/2108.12409) 논문에서 보여 주듯이, 이 간단한 상대 위치 인코딩을 사용하면 모델은 매우 긴 텍스트 입력 시퀀스에서도 높은 성능을 유지할 수 있습니다.

*ALiBi*는 [BLOOM](https://huggingface.co/bigscience/bloom) 같은 오늘날 가장 중요한 여러 LLM에서 사용됩니다

*RoPE*와 *ALiBi* 위치 인코딩은 모두 학습 중에 보지 못한 입력 길이로 외삽할 수 있지만, 외삽은 *RoPE*보다 *ALiBi*에서 별도 조정 없이 훨씬 잘 동작하는 것으로 나타났습니다. ALiBi에서는 입력 시퀀스의 길이에 맞게 하삼각 위치 행렬의 값을 늘리기만 하면 됩니다. *RoPE*에서는 학습 중에 사용한 것과 같은 $\theta$를 유지하면 학습 중에 본 것보다 훨씬 긴 텍스트 입력을 전달할 때 결과가 나빠집니다. *참고:* [Press et al.](https://huggingface.co/papers/2108.12409). 하지만 커뮤니티에서 $\theta$를 조정하는 몇 가지 효과적인 요령을 찾아냈고, 이를 통해 *RoPE* 위치 임베딩이 외삽된 텍스트 입력 시퀀스에서도 잘 동작하게 할 수 있습니다([여기](https://github.com/huggingface/transformers/pull/24653) 참고).

> RoPE와 ALiBi는 모두 학습 중에 학습되지 *않는* 상대 위치 임베딩이며, 대신 다음과 같은 직관에 기반합니다.

- 텍스트 입력에 관한 위치 단서는 셀프 어텐션 레이어의 $\mathbf{QK}^T$ 행렬에 직접 주어야 합니다.
- LLM이 일정한 *상대* 거리 위치 인코딩을 학습하도록 유도해야 합니다.
- 텍스트 입력 토큰이 서로 멀리 떨어져 있을수록 쿼리-값 확률은 낮아집니다. RoPE와 ALiBi는 모두 서로 멀리 떨어진 토큰의 쿼리-키 확률을 낮춥니다. RoPE는 쿼리-키 벡터 사이의 각도를 늘려 벡터 곱을 줄이는 방식으로 낮춥니다. ALiBi는 벡터 곱에 큰 음수를 더해 낮춥니다.

결론적으로, 큰 텍스트 입력을 처리해야 하는 작업에 배포할 LLM은 RoPE와 ALiBi 같은 상대 위치 임베딩으로 학습하는 것이 좋습니다. 또한 RoPE와 ALiBi를 사용하는 LLM이 $N_1 = 2048$ 같은 고정 길이로만 학습되었더라도, 위치 임베딩을 외삽하면 실제로 $N_2 = 8192 > N_1$처럼 $N_1$보다 훨씬 큰 텍스트 입력에 사용할 수 있습니다.

### 3.2 키-값 캐시

LLM을 사용한 자기회귀 텍스트 생성은 입력 시퀀스를 넣고, 다음 토큰을 샘플링하고, 다음 토큰을 입력 시퀀스에 덧붙이는 과정을, 생성이 끝났음을 나타내는 토큰을 LLM이 만들 때까지 반복하는 방식으로 동작합니다.

자기회귀 생성의 동작 방식을 더 시각적으로 설명한 내용은 [Transformer의 텍스트 생성 튜토리얼](llm_tutorial.md#default-generate)을 살펴보세요.

자기회귀가 실제로 어떻게 동작하는지 보여 주는 간단한 코드 조각을 실행해 보겠습니다. `torch.argmax`로 가장 가능성이 높은 다음 토큰을 선택하기만 하면 됩니다.

```python
input_ids = tokenizer(prompt, return_tensors="pt")["input_ids"].to(model.device)

for _ in range(5):
  next_logits = model(input_ids)["logits"][:, -1:]
  next_token_id = torch.argmax(next_logits,dim=-1)

  input_ids = torch.cat([input_ids, next_token_id], dim=-1)
  print("shape of input_ids", input_ids.shape)

generated_text = tokenizer.batch_decode(input_ids[:, -5:])
generated_text
```

**출력**:

```text
shape of input_ids torch.Size([1, 21])
shape of input_ids torch.Size([1, 22])
shape of input_ids torch.Size([1, 23])
shape of input_ids torch.Size([1, 24])
shape of input_ids torch.Size([1, 25])
[' Here is a Python function']
```

보다시피 매번 방금 샘플링한 토큰만큼 텍스트 입력 토큰이 늘어납니다.

극소수의 예외를 제외하면 LLM은 [인과적 언어 모델링 목적 함수](tasks/language_modeling.md#causal-language-modeling)로 학습되므로 어텐션 점수의 상삼각 행렬을 마스킹합니다. 그래서 위의 두 다이어그램에서 어텐션 점수가 비어 있습니다(*즉* 확률이 0입니다). 인과적 언어 모델링을 빠르게 복습하려면 [*Illustrated Self Attention 블로그*](https://jalammar.github.io/illustrated-gpt2/#part-2-illustrated-self-attention)를 참고하세요.

그 결과 토큰은 *절대로* 이후 토큰에 의존하지 않습니다. 더 구체적으로는 $j > i$이면 $\mathbf{q}_i$ 벡터는 어떤 키, 값 벡터 $\mathbf{k}_j, \mathbf{v}_j$와도 관련지어지지 않습니다. 대신 $\mathbf{q}_i$는 이전 키-값 벡터 $\mathbf{k}_{m < i}, \mathbf{v}_{m < i} \text{ , for } m \in \{0, \ldots i - 1\}$에만 어텐션합니다. 따라서 불필요한 계산을 줄이기 위해 이전의 모든 시점에 대한 각 레이어의 키-값 벡터를 캐시할 수 있습니다.

다음에서는 순전파마다 키-값 캐시를 가져와 전달해 LLM이 이를 활용하게 합니다. Transformers에서는 `forward` 호출에 `use_cache` 플래그를 전달해 키-값 캐시를 가져온 다음 현재 토큰과 함께 전달할 수 있습니다.

```python
cache = None # cache is the key-value cache
generated_tokens = []
next_token_id = tokenizer(prompt, return_tensors="pt")["input_ids"].to(model.device)

for _ in range(5):
  next_logits, cache = model(next_token_id, cache=cache, use_cache=True).to_tuple()
  next_logits = next_logits[:, -1:]
  next_token_id = torch.argmax(next_logits, dim=-1)

  print("shape of input_ids", next_token_id.shape)
  print("length of key-value cache", cache.get_seq_length())  # cache are of shape [num_layers, 0 for k, 1 for v, batch_size, length, hidden_dim]
  generated_tokens.append(next_token_id.item())

generated_text = tokenizer.batch_decode(generated_tokens)
generated_text
```

**출력**:

```text
shape of input_ids torch.Size([1, 1])
length of key-value cache 20
shape of input_ids torch.Size([1, 1])
length of key-value cache 21
shape of input_ids torch.Size([1, 1])
length of key-value cache 22
shape of input_ids torch.Size([1, 1])
length of key-value cache 23
shape of input_ids torch.Size([1, 1])
length of key-value cache 24
[' Here', ' is', ' a', ' Python', ' function']
```

보다시피 키-값 캐시를 사용하면 텍스트 입력 토큰의 길이가 늘어나지 *않고* 단일 입력 벡터로 유지됩니다. 반면 키-값 캐시의 길이는 디코딩 단계마다 하나씩 늘어납니다.

> 키-값 캐시를 활용한다는 것은 $\mathbf{QK}^T$가 본질적으로 $\mathbf{q}_c\mathbf{K}^T$로 줄어든다는 뜻입니다. 여기에서 $\mathbf{q}_c$는 현재 전달된 입력 토큰의 쿼리 투영이며 *항상* 단일 벡터입니다.

키-값 캐시를 사용하면 두 가지 장점이 있습니다.

- 전체 $\mathbf{QK}^T$ 행렬을 계산하는 것보다 계산이 적으므로 계산 효율이 크게 높아집니다. 그 결과 추론 속도가 빨라집니다
- 필요한 최대 메모리가 생성된 토큰 수의 제곱으로 늘어나지 않고 선형으로만 늘어납니다.

> 키-값 캐시는 같은 결과를 내면서 긴 입력 시퀀스에서 속도를 크게 높이므로 *항상* 활용해야 합니다. Transformers에서는 텍스트 파이프라인이나 [`generate` 메서드](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/text_generation)를 사용할 때 키-값 캐시가 기본적으로 활성화되어 있습니다. 캐시를 전문적으로 다룬 가이드는 [여기](kv_cache.md)에 있습니다.

!!! warning

    키-값 캐시를 사용하라고 권하기는 하지만, 사용하면 LLM 출력이 조금 달라질 수 있습니다. 이는 행렬 곱셈 커널 자체의 특성이며 [여기](https://github.com/huggingface/transformers/issues/25420#issuecomment-1775317535)에서 자세히 읽어 볼 수 있습니다.


#### 3.2.1 다중 턴 대화

키-값 캐시는 자기회귀 디코딩을 여러 번 거쳐야 하는 채팅 같은 애플리케이션에 특히 유용합니다. 예를 살펴보겠습니다.

```text
User: How many people live in France?
Assistant: Roughly 75 million people live in France
User: And how many are in Germany?
Assistant: Germany has ca. 81 million inhabitants
```

이 채팅에서 LLM은 자기회귀 디코딩을 두 번 실행합니다.

1. 첫 번째에는 키-값 캐시가 비어 있고 입력 프롬프트는 `"User: How many people live in France?"`입니다. 모델은 디코딩 단계마다 키-값 캐시를 늘리면서 텍스트 `"Roughly 75 million people live in France"`를 자기회귀적으로 생성합니다.
2. 두 번째에는 입력 프롬프트가 `"User: How many people live in France? \n Assistant: Roughly 75 million people live in France \n User: And how many in Germany?"`입니다. 캐시 덕분에 처음 두 문장의 모든 키-값 벡터는 이미 계산되어 있습니다. 따라서 입력 프롬프트는 `"User: And how many in Germany?"`로만 이루어집니다. 짧아진 입력 프롬프트를 처리하면서 계산된 키-값 벡터가 첫 번째 디코딩의 키-값 캐시에 연결됩니다. 그런 다음 `"User: How many people live in France? \n Assistant: Roughly 75 million people live in France \n User: And how many are in Germany?"`의 인코딩된 키-값 벡터로 이루어진 키-값 캐시를 사용해 두 번째 어시스턴트의 답변 `"Germany has ca. 81 million inhabitants"`를 자기회귀적으로 생성합니다.

여기에서 두 가지에 주목해야 합니다.

1. 채팅에 배포된 LLM이 대화의 이전 컨텍스트를 모두 이해하려면 모든 컨텍스트를 유지하는 것이 중요합니다. 예를 들어 위의 예에서 LLM은 사용자가 `"And how many are in Germany"`라고 물을 때 인구를 가리킨다는 것을 이해해야 합니다.
2. 키-값 캐시는 채팅에 매우 유용합니다. (인코더-디코더 아키텍처를 사용할 때처럼) 채팅 기록을 처음부터 다시 인코딩하는 대신, 인코딩된 채팅 기록을 계속 늘려 갈 수 있기 때문입니다.

`transformers`에서 `generate` 호출은 기본값인 `use_cache=True`에 더해 `return_dict_in_generate=True`를 전달하면 `cache`를 반환합니다. 이 기능은 아직 `pipeline` 인터페이스에서 사용할 수 없습니다.

```python
# Generation as usual
prompt = system_prompt + "Question: Please write a function in Python that transforms bytes to Giga bytes.\n\nAnswer: Here"
model_inputs = tokenizer(prompt, return_tensors='pt')
generation_output = model.generate(**model_inputs, max_new_tokens=60, return_dict_in_generate=True)
decoded_output = tokenizer.batch_decode(generation_output.sequences)[0]

# Piping the returned `cache` to speed up the next conversation round
prompt = decoded_output + "\nQuestion: How can I modify the function above to return Mega bytes instead?\n\nAnswer: Here"
model_inputs = tokenizer(prompt, return_tensors='pt')
generation_output = model.generate(
  **model_inputs,
  cache=generation_output.cache,
  max_new_tokens=60,
  return_dict_in_generate=True
)
tokenizer.batch_decode(generation_output.sequences)[0][len(prompt):]
```

**출력**:

```text
 is a modified version of the function that returns Mega bytes instead.

def bytes_to_megabytes(bytes):
   return bytes / 1024 / 1024

Answer: The function takes a number of bytes as input and returns the number of
```

좋습니다. 어텐션 레이어의 같은 키와 값을 다시 계산하는 데 추가 시간이 들지 않습니다! 하지만 한 가지 함정이 있습니다. $\mathbf{QK}^T$ 행렬에 필요한 최대 메모리는 크게 줄지만, 입력 시퀀스가 길거나 다중 턴 채팅이면 키-값 캐시를 메모리에 유지하는 비용이 매우 커질 수 있습니다. 키-값 캐시는 모든 셀프 어텐션 레이어와 모든 어텐션 헤드에 대해 이전의 모든 입력 벡터 $\mathbf{x}_i \text{, for } i \in \{1, \ldots, c - 1\}$의 키-값 벡터를 저장해야 한다는 점을 기억하세요.

앞에서 사용한 LLM `bigcode/octocoder`의 키-값 캐시에 저장해야 하는 부동소수점 값의 수를 계산해 보겠습니다. 부동소수점 값의 수는 시퀀스 길이의 두 배에 어텐션 헤드의 수, 어텐션 헤드의 차원, 레이어의 수를 곱한 값입니다. 가상의 입력 시퀀스 길이 16000에서 이 LLM에 대해 계산하면 다음과 같습니다.

```python
config = model.config
2 * 16_000 * config.n_layer * config.n_head * config.n_embd // config.n_head
```

**출력**:

```text
7864320000
```

약 80억 개의 부동소수점 값입니다! `float16` 정밀도로 80억 개의 부동소수점 값을 저장하려면 약 15GB의 RAM이 필요하며, 이는 모델 가중치 자체의 약 절반에 해당합니다! 연구자들은 키-값 캐시를 저장하는 메모리 비용을 크게 줄일 수 있는 두 가지 방법을 제안했으며, 다음 하위 절에서 살펴봅니다.

#### 3.2.2 멀티 쿼리 어텐션(MQA)

[멀티 쿼리 어텐션](https://huggingface.co/papers/1911.02150)은 Noam Shazeer의 논문 *Fast Transformer Decoding: One Write-Head is All You Need*에서 제안되었습니다. 제목에서 알 수 있듯이, Noam은 `n_head`개의 키-값 투영 가중치를 사용하는 대신 모든 어텐션 헤드가 공유하는 헤드-값 투영 가중치 쌍 하나를 사용해도 모델의 성능이 크게 떨어지지 않는다는 것을 알아냈습니다.

> 헤드-값 투영 가중치 쌍 하나를 사용하면 키 값 벡터 $\mathbf{k}_i, \mathbf{v}_i$가 모든 어텐션 헤드에서 같아야 하며, 이는 캐시에 `n_head`개 대신 키-값 투영 쌍 1개만 저장하면 된다는 뜻입니다.

대부분의 LLM은 20~100개의 어텐션 헤드를 사용하므로 MQA는 키-값 캐시의 메모리 사용량을 크게 줄입니다. 따라서 이 노트북에서 사용한 LLM은 입력 시퀀스 길이 16000에서 필요한 메모리 사용량을 15GB에서 400MB 미만으로 줄일 수 있습니다.

메모리 절약 외에도 MQA는 다음에서 설명하듯이 계산 효율도 높입니다. 자기회귀 디코딩에서는 큰 키-값 벡터를 다시 불러와 현재 키-값 벡터 쌍과 연결한 다음 단계마다 $\mathbf{q}_c\mathbf{K}^T$ 계산에 넣어야 합니다. 자기회귀 디코딩에서는 계속 다시 불러오는 데 필요한 메모리 대역폭이 심각한 시간 병목이 될 수 있습니다. 키-값 벡터의 크기를 줄이면 접근해야 하는 메모리가 줄어 메모리 대역폭 병목이 완화됩니다. 자세한 내용은 [Noam의 논문](https://huggingface.co/papers/1911.02150)을 살펴보세요.

여기에서 이해해야 할 중요한 점은 키-값 어텐션 헤드의 수를 1로 줄이는 것은 키-값 캐시를 사용할 때만 의미가 있다는 것입니다. 키-값 캐시 없이 순전파를 한 번 실행할 때 모델의 최대 메모리 사용량은 바뀌지 않습니다. 모든 어텐션 헤드에 여전히 고유한 쿼리 벡터가 있어 어텐션 헤드마다 $\mathbf{QK}^T$ 행렬이 여전히 다르기 때문입니다.

MQA는 커뮤니티에서 널리 채택되어 이제 가장 인기 있는 많은 LLM에서 사용됩니다.

- [**Falcon**](https://huggingface.co/tiiuae/falcon-40b)
- [**PaLM**](https://huggingface.co/papers/2204.02311)
- [**BLOOM**](https://huggingface.co/bigscience/bloom)

이 노트북에서 사용한 체크포인트 `bigcode/octocoder`도 MQA를 활용합니다.

#### 3.2.3 그룹 쿼리 어텐션(GQA)

[그룹 쿼리 어텐션](https://huggingface.co/papers/2305.13245)은 Google의 Ainslie et al.이 제안했으며, MQA를 사용하면 기본 멀티 키-값 헤드 투영을 사용할 때보다 품질이 떨어지는 경우가 많다는 것을 발견했습니다. 논문은 쿼리 헤드 투영 가중치의 수를 덜 급격하게 줄이면 모델 성능을 더 많이 유지할 수 있다고 주장합니다. 키-값 투영 가중치를 하나만 사용하는 대신 `n < n_head`개의 키-값 투영 가중치를 사용해야 한다는 것입니다. `n`을 2, 4, 8처럼 `n_head`보다 훨씬 작은 값으로 선택하면 MQA의 메모리와 속도 이점을 거의 모두 유지하면서 모델 용량을 덜 희생하고, 따라서 성능도 덜 희생한다고 볼 수 있습니다.

또한 GQA의 저자들은 원래 사전 학습 계산량의 5%만으로도 기존 모델 체크포인트를 GQA 아키텍처를 갖도록 *업트레이닝*할 수 있다는 것을 알아냈습니다. 원래 사전 학습 계산량의 5%도 여전히 엄청난 양일 수 있지만, GQA *업트레이닝*을 사용하면 기존 체크포인트를 더 긴 입력 시퀀스에 유용하게 사용할 수 있습니다.

GQA는 최근에야 제안되었으므로 이 노트북을 작성하는 시점에는 채택 사례가 더 적습니다. GQA의 가장 주목할 만한 적용 사례는 [Llama-v2](https://huggingface.co/meta-llama/Llama-2-70b-hf)입니다.

> 결론적으로, LLM을 자기회귀 디코딩으로 배포하고 채팅처럼 큰 입력 시퀀스를 처리해야 한다면 GQA나 MQA를 활용하는 것을 강력히 권장합니다.

## 결론

연구 커뮤니티는 점점 커지는 LLM의 추론 시간을 단축하는 새롭고 기발한 방법을 끊임없이 내놓고 있습니다. 예를 들어 유망한 연구 방향 중 하나는 [추측 디코딩](https://huggingface.co/papers/2211.17192)으로, "쉬운 토큰"은 더 작고 빠른 언어 모델이 생성하고 "어려운 토큰"만 LLM 자체가 생성합니다. 자세한 내용은 이 노트북의 범위를 벗어나지만 이 [훌륭한 블로그 글](https://huggingface.co/blog/assisted-generation)에서 읽어 볼 수 있습니다.

GPT3/4, Llama-2-70b, Claude, PaLM 같은 거대한 LLM이 [Hugging Face Chat](https://huggingface.co/chat/)이나 ChatGPT 같은 채팅 인터페이스에서 그렇게 빠르게 실행될 수 있는 것은 위에서 언급한 정밀도, 알고리즘, 아키텍처의 개선 덕분인 부분이 큽니다. 앞으로 GPU, TPU 같은 가속기는 더 빨라지고 더 많은 메모리를 지원하겠지만, 그래도 비용 대비 최대의 효과를 얻으려면 항상 사용할 수 있는 최고의 알고리즘과 아키텍처를 사용해야 합니다 🤗
