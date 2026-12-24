<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/quantization/quark | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Quark

[Quark](https://quark.docs.amd.com/latest/)는 특정 데이터 타입, 알고리즘, 하드웨어에 구애받지 않도록 설계된 딥러닝 양자화 툴킷입니다. Quark에서는 여러 전처리 전략, 알고리즘, 데이터 타입을 결합할 수 있습니다.

🤗 Transformers를 통해 통합된 PyTorch 지원은 주로 AMD CPU와 GPU를 대상으로 하며, 주로 평가 목적으로 사용하도록 만들어졌습니다. 예를 들어 🤗 Transformers 백엔드로 [lm-evaluation-harness](https://github.com/EleutherAI/lm-evaluation-harness)를 사용해 Quark로 양자화된 다양한 모델을 원활하게 평가할 수 있습니다.

Quark에 관심이 있다면 [문서](https://quark.docs.amd.com/latest/)를 참고해 모델을 양자화하고 지원되는 오픈소스 라이브러리에서 사용해 보세요!

Quark에는 자체 체크포인트/[설정 형식](https://huggingface.co/amd/Llama-3.1-8B-Instruct-FP8-KV-Quark-test/blob/main/config.json#L26)이 있지만, 이 라이브러리는 다른 양자화/런타임 구현([AutoAWQ](awq.md), [🤗 Transformers의 네이티브 fp8](finegrained_fp8.md))을 따르는 직렬화 레이아웃으로 모델을 생성하는 기능도 지원합니다.

Transformers에서 Quark로 양자화된 모델을 불러오려면 먼저 라이브러리를 설치해야 합니다.

```bash
pip install amd-quark
```

## 지원 표

Quark로 양자화된 모델은 함께 결합할 수 있는 다양한 기능을 지원합니다. 양자화된 모든 모델은 구성과 관계없이 `PretrainedModel.from_pretrained`로 원활하게 다시 불러올 수 있습니다.

아래 표는 Quark가 지원하는 몇 가지 기능을 보여 줍니다.

| **기능** | **Quark에서 지원되는 범위** | |
|---|---|---|
| 데이터 타입 | int8, int4, int2, bfloat16, float16, fp8_e5m2, fp8_e4m3, fp6_e3m2, fp6_e2m3, fp4, OCP MX, MX6, MX9, bfp16 | |
| 양자화 전 변환 | SmoothQuant, QuaRot, SpinQuant, AWQ | |
| 양자화 알고리즘 | GPTQ | |
| 지원되는 연산자 | ``nn.Linear``, ``nn.Conv2d``, ``nn.ConvTranspose2d``, ``nn.Embedding``, ``nn.EmbeddingBag`` | |
| 세분성 | 텐서별, 채널별, 블록별, 레이어별, 레이어 유형별 | |
| KV 캐시 | fp8 | |
| 활성화 값 보정 | MinMax / Percentile / MSE | |
| 양자화 전략 | 가중치 전용, 정적, 동적, 출력 양자화 포함 또는 미포함 | |

## Hugging Face Hub의 모델

Quark 네이티브 직렬화를 사용하는 공개 모델은 https://huggingface.co/models?other=quark 에서 찾을 수 있습니다.

Quark는 [`quant_method="fp8"`을 사용하는 모델](https://huggingface.co/models?other=fp8)과 [`quant_method="awq"`를 사용하는 모델](https://huggingface.co/models?other=awq)도 지원하지만, Transformers는 이런 모델을 [AutoAWQ](awq.md)로 불러오거나 [🤗 Transformers의 네이티브 fp8 지원](finegrained_fp8.md)을 사용합니다.

## Transformers에서 Quark 모델 사용하기

다음은 Transformers에서 Quark 모델을 불러오는 예입니다.

```python
from transformers import AutoModelForCausalLM, AutoTokenizer

model_id = "EmbeddedLLM/Llama-3.1-8B-Instruct-w_fp8_per_channel_sym"
model = AutoModelForCausalLM.from_pretrained(model_id, device_map="auto")

print(model.model.layers[0].self_attn.q_proj)
# QParamsLinear(
#   (weight_quantizer): ScaledRealQuantizer()
#   (input_quantizer): ScaledRealQuantizer()
#   (output_quantizer): ScaledRealQuantizer()
# )

tokenizer = AutoTokenizer.from_pretrained(model_id)
inp = tokenizer("Where is a good place to cycle around Tokyo?", return_tensors="pt")
inp = inp.to(model.device)

res = model.generate(**inp, min_new_tokens=50, max_new_tokens=100)

print(tokenizer.batch_decode(res)[0])
# <|begin_of_text|>Where is a good place to cycle around Tokyo? There are several places in Tokyo that are suitable for cycling, depending on your skill level and interests. Here are a few suggestions:
# 1. Yoyogi Park: This park is a popular spot for cycling and has a wide, flat path that's perfect for beginners. You can also visit the Meiji Shrine, a famous Shinto shrine located in the park.
# 2. Imperial Palace East Garden: This beautiful garden has a large, flat path that's perfect for cycling. You can also visit the
```
