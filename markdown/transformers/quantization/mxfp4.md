<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/quantization/mxfp4 | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# MXFP4

MXFP4는 [Open Compute Project Microscaling(MX) 명세](https://www.opencompute.org/documents/ocp-microscaling-formats-mx-v1-0-spec-final-pdf)의 4비트 부동소수점 형식입니다. 2의 거듭제곱(E8M0) 스케일 하나를 공유하는 블록 단위로 E2M1 값을 저장합니다. Transformers에서 MXFP4는 [GPT-OSS](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/gpt_oss) 모델의 전문가 혼합 레이어를 양자화하므로, 더 적은 메모리로 GPT-OSS를 실행할 때 사용하세요.

아래 표는 Transformers에서 MXFP4가 지원하는 내용을 요약합니다.

| | |
|---|---|
| 설정 | [`Mxfp4Config`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/quantization#transformers.Mxfp4Config) |
| `quant_method` | `mxfp4` |
| 작업 방식 | 불러오면서 양자화, 미리 양자화된 것 불러오기 |
| 비트 | 4 |
| 하드웨어 | CUDA(계산 능력 7.5+), XPU, CPU |
| 저장 | ✅ |
| 파인튜닝 | ❌ |
| 자동 컴파일 | ❌ |

## MXFP4 설치하기

Transformers는 Hub의 [kernels-community/gpt-oss-triton-kernels](https://huggingface.co/kernels-community/gpt-oss-triton-kernels) 저장소에서 MXFP4 Triton 커널을 다운로드합니다. CPU와 XPU에서는 전문가 레이어가 대신 [MegaBlocks](https://huggingface.co/kernels-community/megablocks) 커널로 실행됩니다. [kernels](https://huggingface.co/docs/kernels/index) 라이브러리, [Accelerate](https://huggingface.co/docs/accelerate/index), Triton을 설치하세요. CUDA에는 Triton 3.4.0 이상이, XPU와 CPU에는 Triton 3.5.0 이상이 필요합니다.

```bash
pip install -U "transformers[kernels]" accelerate "triton>=3.4.0"
```

## MXFP4로 모델 양자화하기

bf16 GPT-OSS 체크포인트를 불러오면서 양자화하려면 [`Mxfp4Config`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/quantization#transformers.Mxfp4Config)를 만들어 [`from_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel.from_pretrained)에 전달합니다. MXFP4는 전문가 가중치만 양자화합니다. 어텐션 레이어, 라우터, 임베딩, `lm_head`는 원래 정밀도를 유지합니다.

```py
from transformers import AutoModelForCausalLM, Mxfp4Config

quantization_config = Mxfp4Config()
model = AutoModelForCausalLM.from_pretrained(
    "unsloth/gpt-oss-20b-BF16",
    quantization_config=quantization_config,
    device_map="auto",
)
```

MXFP4에 필요한 하드웨어나 패키지가 없으면 `dequantize=True`로 설정해 대신 bf16으로 모델을 불러오세요.

## 미리 양자화된 체크포인트 불러오기

[openai/gpt-oss-20b](https://huggingface.co/openai/gpt-oss-20b)와 [openai/gpt-oss-120b](https://huggingface.co/openai/gpt-oss-120b) 체크포인트는 MXFP4로 저장되어 있으며, 설정에 `quant_method`가 `mxfp4`로 지정되어 있습니다. [`Mxfp4Config`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/quantization#transformers.Mxfp4Config) 없이 불러오세요.

```py
from transformers import AutoModelForCausalLM

model = AutoModelForCausalLM.from_pretrained("openai/gpt-oss-20b", device_map="auto")
```

하드웨어나 패키지로 MXFP4를 실행할 수 없으면 Transformers는 오류를 발생시키는 대신 경고를 기록하고 미리 양자화된 체크포인트를 bf16으로 역양자화합니다.

## 제한 사항

- MXFP4는 GPT-OSS 전문가 레이어만 양자화합니다. 다른 모델은 양자화된 레이어 없이 불러오며 Transformers가 경고를 기록합니다.
- MXFP4에는 계산 능력이 7.5 이상인 CUDA GPU, XPU, CPU 중 하나가 필요합니다. 지원되지 않는 하드웨어에서 또는 Triton이나 kernels 없이 모델을 양자화하면 `ValueError`가 발생합니다. MPS 같은 다른 가속기가 있는 머신에서 모델을 양자화하면 `RuntimeError`가 발생합니다.
- 불러오면서 모델을 양자화할 때는 디스크로 오프로딩할 수 없습니다. `"disk"`가 포함된 `device_map`을 사용하면 `ValueError`가 발생합니다.
- MXFP4 모델은 파인튜닝할 수 없습니다. bf16으로 학습하려면 `dequantize=True`로 모델을 불러오세요.

## 자료

- [OCP Microscaling Formats(MX) v1.0](https://www.opencompute.org/documents/ocp-microscaling-formats-mx-v1-0-spec-final-pdf) 명세
- gpt-oss 기법 블로그 글의 [MXFP4 양자화](https://huggingface.co/blog/faster-transformers#mxfp4-quantization) 절
- [kernels-community/gpt-oss-triton-kernels](https://huggingface.co/kernels-community/gpt-oss-triton-kernels) Hub 커널
