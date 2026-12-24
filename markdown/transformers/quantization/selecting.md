<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/quantization/selecting | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 방법 선택하기

체크포인트가 이미 양자화되어 있다면 체크포인트가 방법을 결정합니다. [미리 양자화된 체크포인트 불러오기](overview.md#load-a-pre-quantized-checkpoint)에 나온 대로 불러오세요. 그렇지 않다면 하드웨어와 모델을 불러온 후 해야 할 일을 기준으로 방법을 고르세요.

## 목표에서 시작하기

각 행은 먼저 시도할 방법을 추천합니다. 하나로 정하기 전에 전체 비교 표를 확인하세요.

| 목표 | 시작할 방법 | 이유 |
|---|---|---|
| 최소한의 설정으로 더 적은 메모리에 모델 넣기 | [bitsandbytes](bitsandbytes.md) | 보정 없이 불러오면서 4비트나 8비트로 양자화하고, CUDA, XPU, HPU, CPU에서 실행되며, 저장과 파인튜닝을 지원합니다. |
| QLoRA로 파인튜닝하기 | [bitsandbytes](bitsandbytes.md#qlora) | PEFT와 함께 4비트 NF4를 지원합니다. [HQQ](hqq.md), [EETQ](eetq.md), [GPTQ](gptq.md), [SINQ](sinq.md), [Quanto](quanto.md)도 파인튜닝을 지원합니다. |
| `torch.compile`로 추론 속도 높이기 | [torchao](torchao.md) | `generate`가 정적 캐시로 torchao 모델을 자동으로 컴파일하며, torchao에는 CUDA, XPU, CPU용 int4, int8, FP8 방식이 있습니다. |
| 최고의 4비트 정확도 얻기 | [GPTQ](gptq.md) | 불러오면서 데이터세트로 보정합니다. 대신 [AWQ](awq.md)나 [AutoRound](auto_round.md)를 사용하려면 해당 라이브러리로 양자화하고 체크포인트를 불러오세요. |
| Ada, Hopper, Intel XPU에서 FP8 실행하기 | [세분화된 FP8](finegrained_fp8.md) | CUDA 계산 능력 8.9 이상이나 XPU가 필요합니다. [FBGEMM FP8](fbgemm_fp8.md)에는 계산 능력 9.0 이상이나 XPU가 필요합니다. |
| Blackwell에서 FP4 실행하기 | [NVFP4](nvfp4.md) | 불러오면서 NVIDIA의 4비트 부동소수점 형식으로 양자화합니다. [MXFP4](mxfp4.md)는 계산 능력 7.5 이상, XPU, CPU에서 실행됩니다. |
| Apple silicon에서 실행하기 | [Metal](metal.md) | MPS에서 불러오면서 2비트, 4비트, 8비트로 양자화합니다. [GGUF](gguf.md) 파일도 MPS에서 불러올 수 있습니다. |
| llm-compressor로 만든 체크포인트 불러오기 | [compressed-tensors](compressed_tensors.md) | compressed-tensors 형식의 FP8, int4, int8 체크포인트를 불러옵니다. |
| 4비트 미만으로 압축하기 | [HQQ](hqq.md) 또는 [SINQ](sinq.md) | 보정 없이 불러오면서 2비트나 3비트로 양자화합니다. [AQLM](aqlm.md), [VPTQ](vptq.md), [SpQR](spqr.md) 체크포인트는 더 낮출 수 있지만 자체 라이브러리로 양자화해야 합니다. |

??? note "전체 비교 표 보기"

    | 방법 | `quant_method` | 작업 방식 | 비트 | 하드웨어 | 저장 | 파인튜닝 | 자동 컴파일 |
    |---|---|---|---|---|---|---|---|
    | [AQLM](aqlm.md) | `aqlm` | 미리 양자화된 것만 | 1–2 | CUDA, CPU | ✅ | ✅ `aqlm>=1.0.2`에서 | ❌ |
    | [AutoRound](auto_round.md) | `auto-round` | 미리 양자화된 것만 | 2–8 | CUDA, XPU, CPU | ✅ | ❌ | ❌ |
    | [AWQ](awq.md) | `awq` | 미리 양자화된 것만 | 4 | CUDA, ROCm, XPU, CPU | ✅ ExLlama 백엔드 제외 | ✅ `gptqmodel>=5.0.0`에서 | ❌ |
    | [BitNet](bitnet.md) | `bitnet` | 미리 양자화된 것만 | 1.58 | CUDA | ✅ | `online` 모드의 `autobitlinear`만 | ❌ |
    | [bitsandbytes](bitsandbytes.md) | `bitsandbytes` | 불러오는 중 | 4, 8 | CUDA, XPU, HPU, CPU | ✅ | ✅ | ❌ |
    | [compressed-tensors](compressed_tensors.md) | `compressed-tensors` | 미리 양자화된 것만 | 체크포인트가 결정 | CUDA, XPU, MPS, CPU | ✅ | ✅ FP8 커널 사용 시 제외 | ✅ |
    | [EETQ](eetq.md) | `eetq` | 불러오는 중 | 8 | CUDA | ✅ | ✅ | ❌ |
    | [FBGEMM FP8](fbgemm_fp8.md) | `fbgemm_fp8` | 불러오는 중 | 8 | CUDA(계산 능력 9.0+), XPU | ✅ | ❌ | ❌ |
    | [세분화된 FP8](finegrained_fp8.md) | `fp8`, `mxfp8` | 불러오는 중 | 8 | CUDA(계산 능력 8.9+), XPU | ✅ | ❌ | ✅ |
    | [Four Over Six](fouroversix.md) | `fouroversix` | 불러오는 중 | 4 | CUDA(Blackwell에서 가장 빠름), CPU | ✅ | `keep_master_weights=True`일 때만 | ❌ |
    | [FP-Quant](fp_quant.md) | `fp_quant` | 불러오는 중 | 4 | CUDA, XPU | ✅ | `store_master_weights=True`일 때만 | ❌ |
    | [GGUF](gguf.md) | `gguf` | 미리 양자화된 것만 | 1–8 | CUDA, MPS, XPU, CPU | ❌ | ❌ | ✅ |
    | [GPTQ](gptq.md) | `gptq` | 불러오는 중, 보정 포함 | 2, 3, 4, 8 | CUDA, ROCm, XPU, CPU | ✅ | ✅ | ❌ |
    | [HIGGS](higgs.md) | `higgs` | 불러오는 중 | 2, 3, 4 | CUDA | ✅ | ❌ | ❌ |
    | [HQQ](hqq.md) | `hqq` | 불러오는 중 | 1, 2, 3, 4, 8 | CUDA, XPU | ✅ | ✅ | ❌ |
    | [Metal](metal.md) | `metal` | 불러오는 중 | 2, 4, 8 | MPS | ✅ | ❌ | ❌ |
    | [MXFP4](mxfp4.md) | `mxfp4` | 불러오는 중 | 4 | CUDA(계산 능력 7.5+), XPU, CPU | ✅ | ❌ | ❌ |
    | [NVFP4](nvfp4.md) | `nvfp4` | 불러오는 중 | 4 | Blackwell GPU 하나 | ❌ | ❌ | ✅ |
    | [Quanto](quanto.md) | `quanto` | 불러오는 중 | 2, 4, 8 | CUDA, MPS, XPU, CPU | ❌ | ✅ | ❌ |
    | [Quark](quark.md) | `quark` | 미리 양자화된 것만 | 체크포인트가 결정 | CUDA, ROCm, CPU | ❌ | ❌ | ❌ |
    | [SINQ](sinq.md) | `sinq` | 불러오는 중 | 2, 3, 4, 6, 8 | CUDA GPU 하나, CPU | ✅ | ✅ | ❌ |
    | [SpQR](spqr.md) | `spqr` | 미리 양자화된 것만 | 3 | CUDA | ✅ | ❌ | ❌ |
    | [torchao](torchao.md) | `torchao` | 불러오는 중 | 4, 8 | CUDA, XPU, CPU | ✅ | 8비트 방식만 | ✅ |
    | [VPTQ](vptq.md) | `vptq` | 미리 양자화된 것만 | 1–8 | CUDA | ✅ | ❌ | ❌ |


## 양자화 선택 도구로 메모리 확인하기

[양자화 선택 도구](https://huggingface.co/spaces/stevhliu/quantization-picker)는 KV 캐시를 포함해 각 정밀도에서 모델이 하드웨어에 들어가는지 추정합니다. 모델, 하드웨어, 방법에 필요한 기능을 고르면 **Compare** 보기에 일치하는 방법이 나열됩니다.

[데모](https://stevhliu-quantization-picker.hf.space)

## 벤치마크

아래 벤치마크는 Llama 3.1 8B와 70B에서 여러 방법을 비교합니다. 정확도, 초당 토큰 수로 나타낸 처리량, GB 단위의 최대 메모리, 양자화 시간을 보고합니다.

bf16의 Llama 3.1 70B는 NVIDIA A100 80GB GPU 2개에서 실행했습니다. FP8 방법은 NVIDIA H100 80GB GPU 1개에서, 나머지 모든 방법은 NVIDIA A100 80GB GPU 1개에서 실행했습니다. 처리량은 배치 크기 1에서 토큰 64개를 생성하며 측정했습니다. 방법이 지원하는 경우 결과에 `torch.compile`과 Marlin 커널이 포함됩니다.

[벤치마크 결과 데이터세트](https://huggingface.co/datasets/derekl35/quantization-benchmarks/embed/viewer/default/train)

결과는 세 가지 비트 범위로 나뉩니다.

| 비트 | 벤치마크한 방법 | bf16 대비 메모리 | 정확도 |
|---|---|---|---|
| 8 | bitsandbytes int8, HQQ, Quanto, torchao, FP8 | 약 2배 작음 | bf16에 매우 가까움 |
| 4 | AWQ, GPTQ, HQQ, bitsandbytes NF4, SINQ | 약 4배 작음 | 높음. AWQ와 GPTQ가 앞서는 경우가 많지만 보정이 필요합니다. |
| 4 미만 | VPTQ, AQLM, 2비트 GPTQ | 4배 넘게 작음 | 특히 2비트에서 눈에 띄게 떨어짐. AQLM과 VPTQ는 양자화하는 데 오래 걸립니다. |

!!! tip

    프로덕션에 쓸 방법을 고르기 전에 실제 작업과 하드웨어에서 정확도와 속도를 벤치마크하세요.
