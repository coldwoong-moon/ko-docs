<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/quantization/skip_modules | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 모듈을 전체 정밀도로 유지하기

일부 모듈은 양자화했을 때 다른 모듈보다 정확도를 더 많이 잃습니다. 이런 모듈을 원래 정밀도로 유지하면 메모리를 조금 더 사용하지만 정확도를 상당히 회복할 수 있습니다. 이는 불러오면서 모델을 양자화할 때 적용됩니다. 미리 양자화된 체크포인트에는 건너뛴 모듈이 이미 기록되어 있습니다.

## 기본적으로 건너뛰는 모듈

건너뛸 목록을 전달하지 않으면 대부분의 방법은 다음 모듈을 양자화하지 않고 유지합니다.

- 출력 임베딩(보통 `lm_head`).
- `lm_head`와 가중치를 공유하는 입력 임베딩처럼 다른 가중치에 묶인 가중치.
- 모델의 마지막 모듈.
- 모델이 `_keep_in_fp32_modules`에 나열한 모듈.

몇 가지 방법은 대신 자체 기본값을 설정합니다. [HQQ](hqq.md), [FP-Quant](fp_quant.md), [Four Over Six](fouroversix.md)는 `lm_head`만 건너뜁니다. [SINQ](sinq.md)는 `_keep_in_fp32_modules`의 모듈만 건너뜁니다.

## 건너뛸 목록 전달하기

해당 방법의 설정에서 건너뛸 목록을 받는 인수에 모듈 이름을 전달합니다. 아래 예제는 [bitsandbytes](bitsandbytes.md)에서 `lm_head`와 MLP down 투영을 bf16으로 유지합니다.

```py
from transformers import AutoModelForCausalLM, BitsAndBytesConfig

quantization_config = BitsAndBytesConfig(
    load_in_4bit=True,
    llm_int8_skip_modules=["lm_head", "mlp.down_proj"],
)
model = AutoModelForCausalLM.from_pretrained(
    "Qwen/Qwen3-0.6B",
    quantization_config=quantization_config,
    device_map="auto",
)
```

!!! warning

    건너뛸 목록은 기본적으로 건너뛰는 모듈에 추가되지 않고 이를 대체합니다. 다만 `_keep_in_fp32_modules`의 모듈은 계속 건너뜁니다. `lm_head`를 여전히 양자화하지 않으려면 목록에 포함하세요. [AWQ](awq.md)는 예외이며, 전달한 목록을 기본값에 추가합니다.


인수의 이름은 방법에 따라 다릅니다.

| 인수 | 방법 |
|---|---|
| `modules_to_not_convert` | AWQ, EETQ, FBGEMM FP8, 세분화된 FP8, Four Over Six, FP-Quant, HIGGS, Metal, MXFP4, NVFP4, Quanto, SINQ, torchao를 포함한 대부분의 방법 |
| `llm_int8_skip_modules` | bitsandbytes의 4비트 모드와 8비트 모드 |
| `skip_modules` | HQQ |

[GPTQ](gptq.md)는 반대 방식을 사용합니다. `modules_in_block_to_quantize`에는 양자화할 모듈을 나열하고, 블록의 나머지는 모두 양자화하지 않습니다.

## 모듈 이름 매칭하기

대부분의 방법은 건너뛸 목록의 각 항목을 `model.layers.3.mlp.down_proj`처럼 `model.named_modules()`의 전체 모듈 이름과 비교합니다. [HQQ](hqq.md)는 예외이며 레이어 이름이 정확히 일치해야 합니다. 항목은 다음 세 가지 방식 중 하나로 매칭됩니다.

- 접미사로 매칭. `mlp.down_proj`는 모든 레이어의 down 투영과 일치합니다.
- 모듈 경계에서 끝나는 접두사로 매칭. `model.layers.1`은 `model.layers.1.mlp`와 일치하지만 `model.layers.11.mlp`와는 일치하지 않습니다.
- 같은 경계를 사용하는 정규식으로 매칭. `model\.layers\.(0|1)`은 처음 두 레이어와 일치합니다.

알맞은 항목을 찾으려면 모듈 이름을 출력해 보세요.

```py
for name, _ in model.named_modules():
    print(name)
```

## 건너뛸 모듈 선택하기

메모리 절약은 가장 적으면서 반올림 오차가 정확도에 가장 큰 영향을 주는 모듈을 건너뛰세요. 기본값으로 시작해 작업에서 정확도를 측정하고, 정확도가 떨어질 때만 모듈을 추가하세요.

- `lm_head`는 어휘의 모든 토큰에 대한 로짓을 만들므로 여기에서 생긴 오차는 어떤 토큰이 선택되는지를 직접 바꿉니다. 기본적으로 건너뜁니다. 어휘가 큰 모델에서는 가장 큰 단일 레이어 중 하나이기도 하므로, 정확도가 유지된다면 양자화해서 메모리를 상당히 절약할 수 있습니다.
- Qwen3-MoE의 `mlp.gate`나 gpt-oss의 `mlp.router` 같은 MoE 라우터 또는 게이트 레이어는 각 토큰을 어떤 전문가에게 보낼지 결정합니다. 크기가 아주 작고 반올림 오차 때문에 토큰이 잘못된 전문가에게 갈 수 있으므로 거의 항상 건너뛸 가치가 있습니다.
- 비전 언어 모델의 비전 인코더와 멀티모달 프로젝터는 언어 모델에 비해 작으며, 여기에서 생긴 오차는 모든 이미지 토큰을 왜곡합니다. 이미지 이해 능력이 떨어지면 건너뛰세요.
- 처음과 마지막 몇 개의 디코더 레이어에는 중간 레이어보다 활성화 이상치가 많은 경우가 흔합니다. 양자화된 모델의 정확도가 bf16보다 눈에 띄게 나쁘면 건너뛰세요.

건너뛴 모듈은 모두 원래 정밀도로 유지되어 메모리를 사용합니다. 건너뛸 목록에 추가한 후에도 모델이 메모리에 들어가는지 확인하세요.
