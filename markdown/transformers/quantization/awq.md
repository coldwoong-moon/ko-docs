<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/quantization/awq | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# AWQ

[Activation-aware Weight Quantization(AWQ)](https://hf.co/papers/2306.00978)은 LLM 성능에 중요한 가중치의 작은 일부를 보존해 성능 저하를 최소화하면서 모델을 4비트로 압축합니다.

[llm-awq](https://github.com/mit-han-lab/llm-awq), [autoawq](https://github.com/casper-hansen/AutoAWQ), [optimum-intel](https://huggingface.co/docs/optimum/main/en/intel/optimization_inc) 등 AWQ 알고리즘으로 모델을 양자화하는 라이브러리가 여러 개 있습니다. Transformers는 llm-awq와 autoawq 라이브러리로 양자화된 모델 불러오기를 지원합니다. 이 가이드에서는 autoawq로 양자화된 모델을 불러오는 방법을 보여 주지만, llm-awq로 양자화된 모델도 과정이 비슷합니다.

아래 명령을 실행해 autoawq를 설치합니다.

```bash
pip install autoawq
```

!!! warning

    AutoAWQ는 Transformers를 버전 4.47.1로 다운그레이드합니다. AutoAWQ로 추론하려면 AutoAWQ를 설치한 후 Transformers 버전을 다시 설치해야 할 수 있습니다.


AWQ로 양자화된 모델인지는 모델의 [config.json](https://huggingface.co/TheBloke/zephyr-7B-alpha-AWQ/blob/main/config.json) 파일에서 `quant_method` 키를 확인해 알 수 있습니다.

```json
{
  "_name_or_path": "/workspace/process/huggingfaceh4_zephyr-7b-alpha/source",
  "architectures": [
    "MistralForCausalLM"
  ],
  ...
  ...
  ...
  "quantization_config": {
    "quant_method": "awq",
    "zero_point": true,
    "group_size": 128,
    "bits": 4,
    "version": "gemm"
  }
}
```

[`from_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel.from_pretrained)로 AWQ로 양자화된 모델을 불러옵니다. 이때 성능상의 이유로 다른 가중치가 기본적으로 fp16으로 자동 설정됩니다. 다른 가중치를 다른 형식으로 불러오려면 `dtype` 매개변수를 사용하세요.

모델을 CPU에 불러왔다면 `device_map` 매개변수를 사용해 가속기로 옮깁니다.

```py
from transformers import AutoModelForCausalLM, AutoTokenizer
from accelerate import Accelerator
import torch

device = Accelerator().device

model = AutoModelForCausalLM.from_pretrained(
  "TheBloke/zephyr-7B-alpha-AWQ",
  dtype=torch.float32,
  device_map=device
)
```

추론 속도를 더 높이려면 `attn_implementation`으로 [FlashAttention2](../kernel_doc/loading_kernels.md#attention-kernels)를 활성화합니다.

```py
from transformers import AutoModelForCausalLM, AutoTokenizer
from accelerate import Accelerator

model = AutoModelForCausalLM.from_pretrained(
  "TheBloke/zephyr-7B-alpha-AWQ",
  attn_implementation="flash_attention_2",
  device_map=Accelerator().device
)
```

## 융합 모듈

융합 모듈은 정확도와 성능을 높여 줍니다. [Llama](https://huggingface.co/meta-llama)와 [Mistral](https://huggingface.co/mistralai/Mistral-7B-v0.1) 아키텍처의 AWQ 모듈에서는 별도 설정 없이 지원되며, 지원되지 않는 아키텍처의 AWQ 모듈도 융합할 수 있습니다.

!!! warning

    융합 모듈은 FlashAttention2 같은 다른 최적화 기법과 함께 사용할 수 없습니다.


=== "supported architectures"

    융합 모듈을 활성화하려면 [`AwqConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/quantization#transformers.AwqConfig)를 만들고 `fuse_max_seq_len`과 `do_fuse=True` 매개변수를 설정합니다. `fuse_max_seq_len` 매개변수는 전체 시퀀스 길이이며, 컨텍스트 길이와 예상 생성 길이를 포함해야 합니다. 안전하게 더 큰 값으로 설정하세요.

    아래 예제는 [TheBloke/Mistral-7B-OpenOrca-AWQ](https://huggingface.co/TheBloke/Mistral-7B-OpenOrca-AWQ) 모델의 AWQ 모듈을 융합합니다.

    ```python
    import torch
    from transformers import AwqConfig, AutoModelForCausalLM

    quantization_config = AwqConfig(
        bits=4,
        fuse_max_seq_len=512,
        do_fuse=True,
    )
    model = AutoModelForCausalLM.from_pretrained(
      "TheBloke/Mistral-7B-OpenOrca-AWQ",
      quantization_config=quantization_config
    ).to(0)
    ```

    융합 모듈을 사용할 때와 사용하지 않을 때 [TheBloke/Mistral-7B-OpenOrca-AWQ](https://huggingface.co/TheBloke/Mistral-7B-OpenOrca-AWQ) 모델을 `batch_size=1`로 벤치마크했습니다.


    *융합하지 않은 모듈*


    | 배치 크기 | 프리필 길이 | 디코딩 길이 | 프리필 토큰/초 | 디코딩 토큰/초 | 메모리(VRAM) |
    |---:|---:|---:|---:|---:|:---|
    | 1 | 32 | 32 | 60.0984 | 38.4537 | 4.50 GB (5.68%) |
    | 1 | 64 | 64 | 1333.67 | 31.6604 | 4.50 GB (5.68%) |
    | 1 | 128 | 128 | 2434.06 | 31.6272 | 4.50 GB (5.68%) |
    | 1 | 256 | 256 | 3072.26 | 38.1731 | 4.50 GB (5.68%) |
    | 1 | 512 | 512 | 3184.74 | 31.6819 | 4.59 GB (5.80%) |
    | 1 | 1024 | 1024 | 3148.18 | 36.8031 | 4.81 GB (6.07%) |
    | 1 | 2048 | 2048 | 2927.33 | 35.2676 | 5.73 GB (7.23%) |


    *융합한 모듈*


    | 배치 크기 | 프리필 길이 | 디코딩 길이 | 프리필 토큰/초 | 디코딩 토큰/초 | 메모리(VRAM) |
    |---:|---:|---:|---:|---:|:---|
    | 1 | 32 | 32 | 81.4899 | 80.2569 | 4.00 GB (5.05%) |
    | 1 | 64 | 64 | 1756.1 | 106.26 | 4.00 GB (5.05%) |
    | 1 | 128 | 128 | 2479.32 | 105.631 | 4.00 GB (5.06%) |
    | 1 | 256 | 256 | 1813.6 | 85.7485 | 4.01 GB (5.06%) |
    | 1 | 512 | 512 | 2848.9 | 97.701 | 4.11 GB (5.19%) |
    | 1 | 1024 | 1024 | 3044.35 | 87.7323 | 4.41 GB (5.57%) |
    | 1 | 2048 | 2048 | 2715.11 | 89.4709 | 5.57 GB (7.04%) |

    융합한 모듈과 융합하지 않은 모듈의 속도와 처리량은 [optimum-benchmark](https://github.com/huggingface/optimum-benchmark) 라이브러리로도 테스트했습니다.


    ![generate throughput per batch size](https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/quantization/fused_forward_memory_plot.png)

    *순전파 최대 메모리/배치 크기*


    ![forward latency per batch size](https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/quantization/fused_generate_throughput_plot.png)

    *생성 처리량/배치 크기*

=== "unsupported architectures"

    융합 모듈을 지원하지 않는 아키텍처에서는 [`AwqConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/quantization#transformers.AwqConfig)를 만들고 `modules_to_fuse`에 사용자 정의 융합 매핑을 정의해 융합할 모듈을 지정합니다.

    아래 예제는 [TheBloke/Yi-34B-AWQ](https://huggingface.co/TheBloke/Yi-34B-AWQ) 모델의 AWQ 모듈을 융합합니다.

    ```python
    import torch
    from transformers import AwqConfig, AutoModelForCausalLM

    quantization_config = AwqConfig(
        bits=4,
        fuse_max_seq_len=512,
        modules_to_fuse={
            "attention": ["q_proj", "k_proj", "v_proj", "o_proj"],
            "layernorm": ["ln1", "ln2", "norm"],
            "mlp": ["gate_proj", "up_proj", "down_proj"],
            "use_alibi": False,
            "num_attention_heads": 56,
            "num_key_value_heads": 8,
            "hidden_size": 7168
        }
    )

    model = AutoModelForCausalLM.from_pretrained(
      "TheBloke/Yi-34B-AWQ",
      quantization_config=quantization_config
    ).to(0)
    ```

    `modules_to_fuse` 매개변수에는 다음 키가 있어야 합니다.

    - `"attention"`: 융합할 어텐션 레이어의 이름을 쿼리, 키, 값, 출력 투영 레이어 순서로 지정합니다. 이 레이어를 융합하지 않으려면 빈 리스트를 전달합니다.
    - `"layernorm"`: 사용자 정의 융합 LayerNorm으로 대체할 모든 LayerNorm 레이어의 이름입니다. 이 레이어를 융합하지 않으려면 빈 리스트를 전달합니다.
    - `"mlp"`: 단일 MLP 레이어로 융합할 MLP 레이어의 이름을 (gate(dense, layer, post-attention) / up / down 레이어) 순서로 지정합니다.
    - `"use_alibi"`: 모델이 ALiBi 위치 임베딩을 사용하는지 여부입니다.
    - `"num_attention_heads"`: 어텐션 헤드의 수입니다.
    - `"num_key_value_heads"`: 그룹 쿼리 어텐션(GQA)을 구현하는 데 사용해야 하는 키-값 헤드의 수입니다.

        | 매개변수 값 | 어텐션 |
        |---|---|
        | `num_key_value_heads=num_attention_heads` | 멀티 헤드 어텐션 |
        | `num_key_value_heads=1` | 멀티 쿼리 어텐션 |
        | `num_key_value_heads=...` | 그룹 쿼리 어텐션 |

    - `"hidden_size"`: 은닉 표현의 차원입니다.


## ExLlamaV2

[ExLlamaV2](https://github.com/turboderp/exllamav2) 커널은 더 빠른 프리필과 디코딩을 지원합니다. 아래 명령을 실행해 ExLlamaV2를 지원하는 최신 버전의 autoawq를 설치합니다.

```bash
pip install git+https://github.com/casper-hansen/AutoAWQ.git
```

ExLlamaV2 커널을 활성화하려면 [`AwqConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/quantization#transformers.AwqConfig)에서 `version="exllama"`로 설정합니다.

!!! tip

    ExLlamaV2는 AMD GPU에서 지원됩니다.


```py
import torch
from transformers import AutoModelForCausalLM, AutoTokenizer, AwqConfig

quantization_config = AwqConfig(version="exllama")

model = AutoModelForCausalLM.from_pretrained(
    "TheBloke/Mistral-7B-Instruct-v0.1-AWQ",
    quantization_config=quantization_config,
    device_map="auto",
)
```

## 자료

모델을 양자화하는 방법, 양자화된 모델을 Hub에 푸시하는 방법 등 더 많은 예제는 AWQ 데모 [노트북](https://colab.research.google.com/drive/1HzZH89yAXJaZgwJDhQj9LqSBux932BvY#scrollTo=Wwsg6nCwoThm)을 실행해 보세요.
