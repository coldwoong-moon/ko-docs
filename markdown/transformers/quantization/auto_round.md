<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/quantization/auto_round | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# AutoRound

[AutoRound](https://github.com/intel/auto-round)는 2비트 정밀도에서도 높은 정확도를 제공하는 고급 양자화 알고리즘입니다. 부호 경사 하강법을 활용해 단 200단계 만에 반올림 값과 최소-최대 클리핑 임곗값을 모두 미세하게 조정합니다. 폭넓은 호환성을 갖추도록 설계되어 다양한 LLM을 원활하게 지원하며, 더 많은 VLM으로도 지원을 활발히 넓혀 가고 있습니다. CPU, XPU, CUDA를 포함한 여러 하드웨어 플랫폼에서의 양자화와 추론도 지원합니다.

AutoRound는 자동 혼합 비트 튜닝과 추론, MXFP4와 NVFP4 데이터 타입 지원, 모델이 필요 없는 양자화, GPTQ, AWQ, GGUF, LLM-Compressor 같은 형식으로 내보내기, 유연한 튜닝 레시피 등 다양하고 유용한 기능도 제공합니다. 전체 개요와 최신 소식은 AutoRound [README](https://github.com/intel/auto-round)를 확인하세요.

AutoRound는 원래 딥러닝용 범용 모델 압축 라이브러리인 [Intel Neural Compressor](https://github.com/intel/neural-compressor)의 일부로 개발되었습니다. 이후 대규모 언어 모델(LLM)의 저정밀도 최적화에 초점을 맞춘 독립 라이브러리로 발전했습니다. AutoRound는 여전히 Intel Neural Compressor와 완전히 통합되어 있으며, 자세한 내용은 저장소를 살펴보세요.

## 설치

```bash
pip install auto-round
```

## 지원되는 양자화 구성

AutoRound는 다음 양자화 구성을 지원합니다.

1. **INT2–INT8 가중치 전용**
2. **혼합 비트 가중치 전용**
3. **GGUF Q\*_K**
4. **MXFP**(제한적 지원)
5. **NVFP4**(제한적 지원)

## 하드웨어 호환성

양자화와 추론 모두 CPU, XPU, CUDA를 지원합니다.

## 양자화와 직렬화(오프라인)

현재 양자화된 모델을 생성하는 데는 오프라인 모드만 지원됩니다.


=== "quantization cmd"

    ### 명령줄 사용법

    ```bash
    auto-round \
        --model Qwen/Qwen3-0.6B \
        --scheme "W4A16" \
        --group_size 128 \
        --output_dir ./tmp_autoround
    ```

    AutoRound는 최적의 정확도와 향상된 속도를 각각 겨냥한 다른 네 가지 레시피 `auto-round-best`, `auto-round-light`,`auto-round-opt-rtn`,`auto-round-rtn`도 제공합니다. 2비트에는 `--enable_alg_ext`와 함께 `auto-round-best`를 사용하는 것을 권장합니다.


=== "auto scheme cmd"

    ### AutoScheme 사용법

    AutoScheme은 목표 평균 비트 폭에 맞춰, 사용할 수 있는 옵션 중 양자화할 각 레이어에 가장 적합한 양자화 방식을 몇 분 안에 자동으로 선택하는 기능입니다.


    ```bash
    auto-round \
        --model Qwen/Qwen3-0.6B \
        --options "W4A16,W2A16G64" \
        --target_bits 3.5 \
        --output_dir ./tmp_autoround
    ```


=== "alg combinations"

    ### 알고리즘 조합

    AutoRound는 AutoRound, AutoRound + AWQ, AutoRound + AWQ + Hadamard(매우 제한적 지원)처럼 여러 알고리즘의 조합을 지원합니다. 현재 더 많은 알고리즘으로 지원을 넓혀 가고 있습니다. 이를 통해 특히 활성화 값을 양자화하는 시나리오에서 양자화 결과를 더 최적화할 수 있습니다.

    ```bash
    auto-round \
        --model Qwen/Qwen3-0.6B \
        --algs "autoround,awq" \
        --output_dir ./tmp_autoround
    ```


=== "quantization auto-round api"

    ### AutoRound API 사용법

    이 설정은 정확도와 튜닝 비용 사이의 절충이 더 좋으며, 모든 시나리오에서 권장됩니다.

    ```python
    from auto_round import AutoRound

    model_name = "Qwen/Qwen3-0.6B"
    # mixed bits config
    # layer_config = {"model.decoder.layers.6.self_attn.out_proj": {"bits": 2, "group_size": 32}}
    ar = AutoRound(
        model_name,
        scheme="W4A16",
        # enable_torch_compile=True,
        # layer_config=layer_config,
    )

    output_dir = "./tmp_autoround"
    # format= 'auto_round'(default), 'llm_compressor', "gguf:q4_k_m", 'auto_gptq', 'auto_awq'
    ar.quantize_and_save(output_dir, format='auto_round') 
    ```


=== "quantization auto-round-best"

    ### AutoRoundBest 레시피

    이 설정은 대부분의 시나리오에서 가장 높은 정확도를 제공하지만 표준 AutoRound 레시피보다 4–5배 느립니다. 특히 2비트 양자화에 권장되며, 자원이 충분하다면 좋은 선택입니다.

    ```python
    from auto_round import AutoRound

    model_name = "Qwen/Qwen3-0.6B"
    ar = AutoRound(
        model_name,
        scheme="W4A16",
        nsamples=512,
        iters=1000,
    )

    output_dir = "./tmp_autoround"
    ar.quantize_and_save(output_dir, format='auto_round') 
    ```


=== "quantization auto-round-light"

    ### AutoRoundLight 레시피

    이 설정은 가장 빠른 속도(AutoRound보다 2 - 3배 빠름)를 제공하지만, 작은 모델과 2비트 양자화에서는 정확도가 크게 떨어질 수 있습니다. 4비트 설정과 3B보다 큰 모델에 권장됩니다.

    ```python
    from transformers import AutoModelForCausalLM, AutoTokenizer
    from auto_round import AutoRound

    model_name = "Qwen/Qwen3-0.6B"
    ar = AutoRound(
        model_name,
        iters=50,
        lr=5e-3,
    )

    output_dir = "./tmp_autoround"
    ar.quantize_and_save(output_dir, format='auto_round') 
    ```


13개 작업(mmlu-pro, if_eval, gsm8k 등)의 W4G128 평균 정확도와 소요 시간 결과는 다음과 같습니다(테스트는 Nvidia A100 80G에서 PyTorch 2.6.0 버전과 enable_torch_compile로 수행함).

| 모델 | Qwen2.5-0.5B-Instruct | Falcon3-3B | Qwen2.5-7B-Instruct | Meta-Llama-3.1-8B-Instruct | Falcon3-10B | Qwen2.5-72B-Instruct |
|---|---|---|---|---|---|---|
| 16비트 | 0.4192 | 0.5203 | 0.6470 | 0.6212 | 0.6151 | 0.7229 |
| Best | **0.4137**(7m) | **0.5142**(23m) | 0.6426(58m) | **0.6116**(65m) | **0.6092**(81m) | 0.7242(575m) |
| Default | 0.4129(2m) | 0.5133(6m) | 0.6441(13m) | 0.6106(13m) | 0.6080(18m) | **0.7252**(118m) |
| Light | 0.4052(2m) | 0.5108(3m) | **0.6453**(5m) | 0.6104(6m) | 0.6063(6m) | 0.7243(37m) |

## 추론

AutoRound는 설치된 라이브러리를 바탕으로 사용할 수 있는 가장 좋은 백엔드를 자동으로 선택하고, 더 나은 백엔드가 있으면 추가 라이브러리를 설치하도록 안내합니다.

=== "inference cpu"

    ### CPU

    2비트, 4비트, 8비트를 지원합니다. 추론에는 AutoRound Kernel(ARK) 백엔드를 사용하는 것을 권장합니다. ARK에는 PyTorch 2.8.0 이상이 필요합니다.

    ```python
    from transformers import AutoModelForCausalLM, AutoTokenizer

    model_name = "OPEA/Qwen2.5-1.5B-Instruct-int4-sym-inc"
    model = AutoModelForCausalLM.from_pretrained(model_name, device_map="cpu", dtype="auto")
    tokenizer = AutoTokenizer.from_pretrained(model_name)
    text = "There is a girl who likes adventure,"
    inputs = tokenizer(text, return_tensors="pt").to(model.device)
    print(tokenizer.decode(model.generate(**inputs, max_new_tokens=50, do_sample=False)[0]))
    ```


=== "inference xpu"

    ### XPU

    2비트, 4비트, 8비트를 지원합니다. 추론에는 AutoRound Kernel(ARK) 백엔드를 사용하는 것을 권장합니다. ARK에는 PyTorch 2.8.0 이상이 필요합니다.

    ```python
    from transformers import AutoModelForCausalLM, AutoTokenizer

    model_name = "OPEA/Qwen2.5-1.5B-Instruct-int4-sym-inc"
    model = AutoModelForCausalLM.from_pretrained(model_name, device_map="xpu", dtype="auto")
    tokenizer = AutoTokenizer.from_pretrained(model_name)
    text = "There is a girl who likes adventure,"
    inputs = tokenizer(text, return_tensors="pt").to(model.device)
    print(tokenizer.decode(model.generate(**inputs, max_new_tokens=50, do_sample=False)[0]))
    ```


=== "inference cuda"

    ### CUDA

    2~8비트를 지원합니다. 4비트와 8비트 추론에는 GPTQModel을 사용하는 것을 권장합니다.

    ```python
    from transformers import AutoModelForCausalLM, AutoTokenizer

    model_name = "OPEA/Qwen2.5-1.5B-Instruct-int4-sym-inc"
    model = AutoModelForCausalLM.from_pretrained(model_name, device_map="cuda", dtype="auto")
    tokenizer = AutoTokenizer.from_pretrained(model_name)
    text = "There is a girl who likes adventure,"
    inputs = tokenizer(text, return_tensors="pt").to(model.device)
    print(tokenizer.decode(model.generate(**inputs, max_new_tokens=50, do_sample=False)[0]))
    ```


=== "inference backend"

    ### 추론 백엔드 지정하기

    AutoRound는 호환성을 바탕으로 각 레이어의 백엔드를 자동으로 선택합니다. 일반적으로 우선순위는 Marlin > ExLLaMAV2 > Triton이지만, 최종 선택은 그룹 크기, 비트 폭, 패킹 형식, 하드웨어 디바이스, 기타 구현 세부 사항 같은 요인에 따라 달라집니다. 자세한 내용은 [백엔드](https://github.com/intel/auto-round?tab=readme-ov-file#specify-backend)를 참고하세요.

    자동으로 선택된 백엔드가 특정 디바이스에 항상 가장 적합한 것은 아닐 수 있습니다. 필요나 하드웨어 호환성에 따라 CPU와 XPU에는 "ark", CUDA에는 "marlin/exllamav2/triton"처럼 원하는 백엔드를 지정할 수 있습니다. 해당하는 추가 라이브러리가 필요할 수 있습니다.

    ```python
    from transformers import AutoModelForCausalLM, AutoTokenizer, AutoRoundConfig

    model_name = "OPEA/Qwen2.5-1.5B-Instruct-int4-sym-inc"
    quantization_config = AutoRoundConfig(backend="ark")
    model = AutoModelForCausalLM.from_pretrained(model_name, device_map="cpu", quantization_config=quantization_config, dtype="auto")
    tokenizer = AutoTokenizer.from_pretrained(model_name)
    text = "There is a girl who likes adventure,"
    inputs = tokenizer(text, return_tensors="pt").to(model.device)
    print(tokenizer.decode(model.generate(**inputs, max_new_tokens=50, do_sample=False)[0]))
    ```


=== "format convert"

    ### GPTQ/AWQ를 AutoRound로 변환하기

    대부분의 GPTQ/AWQ 모델은 Intel 디바이스와의 호환성과 지원을 높이기 위해 AutoRound 형식으로 변환할 수 있습니다. 모델을 직렬화하면 양자화 설정이 바뀝니다.

    ```python
    from transformers import AutoModelForCausalLM, AutoTokenizer, AutoRoundConfig

    model_name = "ybelkada/opt-125m-gptq-4bit"
    quantization_config = AutoRoundConfig()
    model = AutoModelForCausalLM.from_pretrained(model_name, device_map="cpu", quantization_config=quantization_config, dtype="auto")
    tokenizer = AutoTokenizer.from_pretrained(model_name)
    text = "There is a girl who likes adventure,"
    inputs = tokenizer(text, return_tensors="pt").to(model.device)
    print(tokenizer.decode(model.generate(**inputs, max_new_tokens=50, do_sample=False)[0]))
    ```


## 이슈

transformers 통합에 문제가 있으면 [transformers](https://github.com/huggingface/transformers/issues) 저장소에 이슈를 열어 주세요. auto-round에 문제가 있으면 [AutoRound](https://github.com/intel/auto-round/issues) 저장소에 이슈를 열어 주세요.

## 감사의 말

AutoRound에서 활용하는 저정밀도 CUDA 커널을 제공한 AutoGPTQ, AutoAWQ, GPTQModel, Triton, Marlin, ExLLaMAV2 같은 오픈소스 저정밀도 라이브러리에 특별히 감사드립니다.

## 기여

[AutoRound](https://github.com/intel/auto-round/pulls)에 대한 기여를 환영하며 매우 감사하게 생각합니다! 버그 수정, 문서 개선, 새 기능 추가, 개선 제안 등 어떤 도움이든 항상 소중합니다.
