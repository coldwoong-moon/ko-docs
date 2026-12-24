<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/serve-cli/serving_optims | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 서버 최적화

`transformers serve`에는 처리량을 높이고 메모리 사용량을 줄이는 최적화가 포함되어 있습니다.

## 연속 배치

[연속 배치](../continuous_batching.md)는 요청을 동적으로 묶고 끼워 넣어 GPU에서 순전파를 공유합니다. 다른 요청이 프리필을 진행하는 동안 새 요청이 배치에 합류합니다. 완료된 요청은 디코딩 후 빠집니다. 이렇게 하면 지연 시간을 희생하지 않고 GPU 사용률과 처리량이 높아집니다.

활성화하려면 `--continuous-batching`을 추가합니다.

```sh
transformers serve \
  --continuous-batching \
  --attn-implementation "sdpa"
```

## 양자화

[양자화](../quantization/overview.md)는 가중치를 더 낮은 정밀도로 매핑해 메모리 사용량을 줄입니다. `transformers serve`는 Transformers의 모든 양자화 방법과 호환됩니다. 미리 양자화된 모델과 실행 시 양자화를 지원합니다.

미리 양자화된 모델에는 변경할 것이 없습니다. 성능과 정확도의 균형이 가장 좋습니다. 알맞은 양자화 라이브러리를 설치한 다음, Hub의 미리 양자화된 모델을 `model` 인수에 전달하세요.

```sh
curl http://localhost:8000/v1/responses \
  -H "Content-Type: application/json" \
  -d '{
    "model": "Qwen/Qwen3-8B-GGUF",
    "stream": true,
    "input": "Tell me a three sentence bedtime story about a unicorn."
  }'
```

실행 시 모델을 양자화하려면 `--quantization`을 사용합니다. 미리 양자화된 가중치가 없는 새 체크포인트나 파인튜닝 모델에 유용합니다. [bitsandbytes](../quantization/bitsandbytes.md) 4비트와 8비트 양자화만 지원됩니다.

```sh
transformers serve \
  --quantization bnb-4bit
```

## 어텐션 백엔드

최적화된 [어텐션 백엔드](../attention_interface.md)는 메모리 효율을 높이고 추론 속도를 높입니다.

```sh
transformers serve \
  --continuous-batching \
  --attn-implementation "flash_attention_2"
```

### Apple Silicon(Metal flash attention)

MPS에서 `--continuous-batching`을 사용할 때 [kernels](https://github.com/huggingface/kernels)를 설치하면 [kernels-community/metal-flash-sdpa](https://huggingface.co/kernels-community/metal-flash-sdpa)로 전환됩니다. `generate_batch`에서 SDPA보다 1.66배 빠르게 실행되며(gsm8k, Qwen2.5-0.5B-Instruct, fp16), 탐욕 디코딩에서 토큰 단위로 SDPA와 일치합니다.

```sh
pip install kernels
transformers serve --continuous-batching
```

연속 배치를 사용하지 않으면 모델은 기본 어텐션(SDPA)을 유지합니다. `kernels-community/metal-flash-sdpa` 같은 다른 어텐션을 사용해 보려면 `--attn-implementation`을 전달하세요.

## 컴파일

[torch.compile](../perf_torch_compile.md)은 디코딩 루프를 추적하고 컴파일해 더 빠르게 추론합니다.

!!! note

    컴파일은 연속 배치와 호환되지 않습니다.


```sh
transformers serve \
  --compile
```

## 데이터 타입

`"bfloat16"` 또는 `"float16"` [데이터 타입](../models.md#model-data-type)은 메모리를 절약하고 처리량을 높입니다.

```sh
transformers serve \
  --continuous-batching \
  --dtype "bfloat16"
```
