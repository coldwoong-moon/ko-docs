<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/attention_interface | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 어텐션 백엔드

모든 어텐션 구현은 같은 계산을 수행합니다. 모든 토큰을 다른 모든 토큰과 비교합니다. 차이는 계산을 *어떻게* 수행하는지에 있습니다. 기본 어텐션은 전체 어텐션 행렬을 메모리에 실체화해 추론을 느리게 하는 병목을 만들므로 확장성이 떨어집니다. 최적화된 구현은 수식을 재배열해 메모리 트래픽을 줄여 더 빠르고 저렴하게 추론합니다.

[`AttentionInterface`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/modeling_utils#transformers.AttentionInterface)는 최적화된 어텐션 구현을 제공합니다. 어텐션 구현을 모델 구현에서 분리해 여러 함수를 간단히 실험할 수 있게 합니다. 이 일관된 인터페이스로 새 백엔드를 쉽게 추가할 수 있습니다.


| 어텐션 백엔드 | 설명 |
| --- | --- |
| `"flash_attention_3"` | 연산을 겹쳐 실행하고 순전파와 역전파를 더 긴밀하게 융합해 FlashAttention-2를 개선함 |
| `"flash_attention_2"` | 계산을 더 작은 블록으로 타일링하고 빠른 온칩 메모리를 사용함 |
| `"flex_attention"` | 저수준 커널을 직접 작성하지 않고 사용자 정의 어텐션 패턴(희소, 블록 로컬, 슬라이딩 윈도)을 지정하는 프레임워크 |
| `"sdpa"` | [스케일드 닷 프로덕트 어텐션](https://docs.pytorch.org/docs/stable/generated/torch.nn.functional.scaled_dot_product_attention.html)의 PyTorch 내장 구현 |
| `"paged\|flash_attention_3"` | FlashAttention-3의 페이지드 버전 |
| `"paged\|flash_attention_2"` | FlashAttention-2의 페이지드 버전 |
| `"paged\|sdpa"` | SDPA의 페이지드 버전 |
| `"paged\|eager"` | eager의 페이지드 버전 |


## 어텐션 백엔드 설정하기

특정 어텐션 함수로 모델을 인스턴스화하려면 [`from_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel.from_pretrained)의 `attn_implementation` 인수를 사용합니다.

```py
import torch
from transformers import AutoModelForCausalLM

model = AutoModelForCausalLM.from_pretrained(
    "meta-llama/Llama-3.2-1B", attn_implementation="flash_attention_2"
)
```

[`set_attn_implementation`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel.set_attn_implementation)을 사용하면 모델을 다시 불러오지 않고 실행 중에 어텐션 백엔드를 전환할 수 있습니다.

```py
model.set_attn_implementation("sdpa")
```

### Kernels

[Kernels](https://huggingface.co/docs/kernels/index) 라이브러리로 실행 중에 [Hub](https://huggingface.co/models?other=kernels)에서 컴파일된 계산 커널을 직접 다운로드하고 불러옵니다. 이렇게 하면 PyTorch나 CUDA 버전이 맞지 않아 생기는 패키징 문제를 피할 수 있습니다.

커널은 감지되면 [`AttentionInterface`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/modeling_utils#transformers.AttentionInterface)에 자동으로 등록됩니다. FlashAttention 패키지를 명시적으로 설치할 필요가 없습니다. 이름으로 FlashAttention을 요청해도 Hub 커널로 대체됩니다. [FlashAttention 대체](kernel_doc/loading_kernels.md#flashattention-fallback)를 참고하세요.

```py
import torch
from transformers import AutoModelForCausalLM

model = AutoModelForCausalLM.from_pretrained(
    "meta-llama/Llama-3.2-1B", attn_implementation="kernels-community/flash-attn2"
)
```

### SDPA 컨텍스트 관리자

PyTorch의 스케일드 닷 프로덕트 어텐션(SDPA)은 CUDA 백엔드에서 가장 빠른 어텐션 함수를 자동으로 선택합니다. 다른 백엔드에서는 기본적으로 PyTorch C++ 구현을 사용합니다.

[torch.nn.attention.sdpa_kernel](https://pytorch.org/docs/stable/generated/torch.nn.attention.sdpa_kernel.html) 컨텍스트 관리자로 SDPA가 특정 구현을 사용하도록 강제할 수 있습니다.

```py
import torch
from torch.nn.attention import SDPBackend, sdpa_kernel
from transformers import AutoModelForCausalLM

model = AutoModelForCausalLM.from_pretrained(
    "meta-llama/Llama-3.2-1B", attn_implementation="sdpa"
)

with sdpa_kernel(SDPBackend.FLASH_ATTENTION):
    outputs = model.generate(**inputs)
```

## 백본별 어텐션

멀티모달 모델은 모달리티마다 다른 백본을 사용합니다. 각 백본에 특정 어텐션 함수를 할당해 성능을 최적화하세요. 예를 들어 일부 비전 백본은 fp32에서 더 잘 동작하는데, FlashAttention은 fp32를 지원하지 않습니다.

딕셔너리를 사용해 비전 백본을 다른 어텐션 함수에 매핑하고 텍스트 백본은 계속 FlashAttention을 사용하게 합니다. 어텐션 구현의 키는 하위 설정의 이름과 일치해야 합니다.

```py
from transformers import AutoModelForImageTextToText

attention_implementation_per_backbone = {"vision_config": "sdpa", "text_config": "flash_attention_2"}

for key in attention_implementation_per_backbone:
    assert key in model.config.sub_configs, f"Invalid key in `attention_implementation`"

model = AutoModelForImageTextToText.from_pretrained(
    "facebook/chameleon-7b", attn_implementation=attention_implementation_per_backbone
)
```

기본 어텐션 함수(SDPA)를 사용할 백본은 딕셔너리에서 생략합니다.

```py
model = AutoModelForImageTextToText.from_pretrained(
    "facebook/chameleon-7b", attn_implementation={"text_config": "flash_attention_2"}
)
```

모든 백본에 같은 어텐션 함수를 설정하려면 문자열 하나를 사용합니다.

```py
model = AutoModelForImageTextToText.from_pretrained(
    "facebook/chameleon-7b", attn_implementation="eager"
)
```

빈 키를 사용하면 어텐션 함수를 전역으로 설정합니다.

```py
model = AutoModelForImageTextToText.from_pretrained(
    "facebook/chameleon-7b", attn_implementation={"": "eager"}
)
```

## 새 어텐션 함수 만들기

[`AttentionInterface.register`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/modeling_utils#transformers.AttentionInterface.register)로 어텐션 레지스트리에 추가해 어텐션 함수를 사용자 정의하거나 새로 만듭니다. 모델은 `attn_implementation` 인수를 통해 이 함수를 사용합니다.

!!! warning

    사용자 정의 어텐션 함수를 등록할 때는 짝이 맞는 어텐션 마스크 함수도 등록하세요. 사용자 정의 `attn_implementation` 이름이 [`AttentionMaskInterface`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/modeling_utils#transformers.AttentionMaskInterface)에 등록되어 있지 않으면 Transformers는 마스크 생성을 건너뛰고 어텐션 레이어에 `attention_mask=None`을 전달합니다. 이 경우 어텐션 함수가 인과, 패딩, 패킹, 슬라이딩 윈도 제약을 직접 처리해야 하며, 그렇지 않으면 이런 제약이 별다른 알림 없이 사라질 수 있습니다.


이 예제는 레이어마다 문장을 출력하도록 어텐션 함수를 사용자 정의합니다. `masking_utils.sdpa_mask`를 어텐션 마스크 함수로 등록해 원래 구현의 마스크를 유지합니다.

```python
import torch
from transformers import AutoModelForCausalLM, AttentionInterface, AttentionMaskInterface
from transformers.integrations.sdpa_attention import sdpa_attention_forward
from transformers.masking_utils import sdpa_mask

def my_new_sdpa(*args, **kwargs):
    print("I just entered the attention computation")
    return sdpa_attention_forward(*args, **kwargs)

AttentionInterface.register("my_new_sdpa", my_new_sdpa)
AttentionMaskInterface.register("my_new_sdpa", sdpa_mask)  # must have the same name as the registered attention function

model = AutoModelForCausalLM.from_pretrained("meta-llama/Llama-3.2-1B", attn_implementation="my_new_sdpa")
model(torch.ones(1, 5, dtype=int))
```

어텐션 함수에 새 인수를 추가할 수도 있습니다. [`AttentionInterface`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/modeling_utils#transformers.AttentionInterface)를 지원하는 모델은 kwargs를 어텐션 레이어와 어텐션 함수로 전파합니다. 모델의 forward 함수에 인수를 kwargs로 전달하세요. 사용자 정의 어텐션 함수는 다음 시그니처와 반환 형식을 따라야 합니다.

```python
import torch
from transformers import AutoModelForCausalLM, AttentionInterface, AttentionMaskInterface
from transformers.integrations.sdpa_attention import sdpa_attention_forward
from transformers.masking_utils import sdpa_mask

def custom_attention(
    module: torch.nn.Module,  # required arg
    query: torch.Tensor,  # required arg
    key: torch.Tensor,  # required arg
    value: torch.Tensor,  # required arg
    attention_mask: Optional[torch.Tensor],  # required arg
    a_new_kwargs = None,  # You can now add as many kwargs as you need
    another_new_kwargs = None,  # You can now add as many kwargs as you need
    **kwargs,  # You need to accept **kwargs as models will pass other args
) -> tuple[torch.Tensor, Optional[torch.Tensor]]
    ...  # do your magic!
    return attn_output, attn_weights  # attn_weights are optional here

AttentionInterface.register("custom", custom_attention)
AttentionMaskInterface.register("custom", sdpa_mask)  # to leave the existing mask untouched

model = AutoModelForCausalLM.from_pretrained(model_id, attn_implementation="custom")
model(torch.ones(1, 5, dtype=int), a_new_kwargs=..., another_new_kwargs=...)
```

모델이 어텐션 함수에 어떤 인수와 kwargs를 보내는지 확인하려면 모델의 [모델링 코드](https://github.com/huggingface/transformers/tree/main/src/transformers/models)를 확인하세요.

## AttentionMaskInterface

[`AttentionMaskInterface`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/modeling_utils#transformers.AttentionMaskInterface)는 [`create_*_mask`](#build-an-attention-mask) 함수가 활성 어텐션 백엔드가 기대하는 형식으로 마스크를 변환하기 위해 참조하는 레지스트리입니다. FlexAttention에는 [BlockMask](https://docs.pytorch.org/docs/stable/nn.attention.flex_attention.html#torch.nn.attention.flex_attention.BlockMask)가, SDPA에는 4D 텐서가, FlashAttention에는 기본 2D 패딩 마스크가 필요합니다. [`AttentionMaskInterface.register`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/modeling_utils#transformers.AttentionMaskInterface.register)로 사용자 정의 백엔드를 등록하거나 기존 백엔드의 변환 함수를 재정의하세요.

```python
import torch
from transformers import AttentionMaskInterface
from transformers.masking_utils import sdpa_mask

def my_new_sdpa_mask(*args, **kwargs):
    print("I just entered the attention mask computation")
    return sdpa_mask(*args, **kwargs)

AttentionMaskInterface.register("my_new_sdpa_mask", my_new_sdpa_mask)
```

활성 `attn_implementation`에 등록된 변환 함수가 없으면 마스크 생성을 건너뛰고 어텐션 레이어에 `attention_mask=None`이 전달됩니다.

등록하는 함수는 다음 시그니처와 일치해야 합니다.

```python
def custom_attention_mask(
    batch_size: int,  # required arg
    q_length: int,  # required arg
    kv_length: int,  # required arg
    q_offset: int = 0,  # required arg
    kv_offset: int = 0,  # required arg
    mask_function: Callable = causal_mask_function,  # required arg
    attention_mask: Optional[torch.Tensor] = None,  # required arg
    **kwargs,  # a few additional args may be passed as kwargs, especially the model's config is always passed
) -> Optional[torch.Tensor]:
```

`mask_function` 인수는 PyTorch의 [mask_mod](https://pytorch.org/blog/flexattention/) 함수를 본뜬 `Callable`입니다. 인덱스 4개 `(batch_idx, head_idx, q_idx, kv_idx)`를 받아 해당 위치가 어텐션 계산에 기여하는지 나타내는 불리언을 반환합니다. [어텐션 마스크 만들기](#build-an-attention-mask)의 `or_mask_function`과 `and_mask_function`이 사용하는 것과 같은 기본 형태입니다.

!!! tip

    `mask_function`이 마스크를 만들지 못한다면 torch.export용 [우회 방법](https://github.com/huggingface/transformers/blob/main/src/transformers/integrations/executorch.py)을 사용하세요.


## 어텐션 마스크 만들기

[transformers.masking_utils](https://github.com/huggingface/transformers/blob/main/src/transformers/masking_utils.py#L894)의 `create_*_mask` 함수로 어텐션 마스크를 만듭니다. 각 함수는 모델 설정에서 활성 어텐션 백엔드를 읽고, [`AttentionMaskInterface`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/modeling_utils#transformers.AttentionMaskInterface)에서 해당 백엔드의 마스크 변환 함수를 찾아 그 백엔드가 기대하는 형식을 반환합니다. 마스크를 직접 반전하거나 확장하거나 형 변환할 필요가 없습니다.

어텐션 패턴에 맞는 함수를 고르세요.

| 함수 | 사용 사례 |
|---|---|
| `create_causal_mask` | 각 토큰이 자신과 이전 토큰에 어텐션을 적용하는 디코더 전용 모델 |
| `create_bidirectional_mask` | 인코더 모델, 또는 디코더에서 인코더 상태로의 크로스 어텐션 |
| `create_sliding_window_causal_mask` | 슬라이딩 윈도 어텐션 패턴의 디코더 모델 |
| `create_chunked_causal_mask` | 시퀀스를 고정 크기 블록으로 나누는 디코더 모델 |
| `create_bidirectional_sliding_window_mask` | 슬라이딩 윈도 어텐션 패턴의 인코더 모델 |

!!! warning

    기존의 콜러블 마스크 도우미인 `get_extended_attention_mask`, `create_extended_attention_mask_for_decoder`, `invert_attention_mask`는 사용 중단 경고를 내보내며 향후 릴리스에서 제거됩니다. 대신 `create_*_mask` 함수를 사용하세요.


=== "causal attention"

    디코더 순전파 안에서 `create_causal_mask`를 호출합니다. 설정, 입력 임베딩, 사용자가 제공한 2D `attention_mask`, 캐시를 전달합니다. 이 함수는 임베딩에서 배치 크기, 쿼리 길이, dtype, 디바이스를 읽고 캐시로 키 길이를 계산합니다.

    ```py
    from transformers.masking_utils import create_causal_mask

    attention_mask = create_causal_mask(
        config=self.config,
        inputs_embeds=inputs_embeds,
        attention_mask=attention_mask,
        cache=cache,
    )
    ```

=== "encoder self-attention"

    인코더 셀프 어텐션에는 `create_bidirectional_mask`를 호출합니다. 인코더는 캐시하지 않으므로 `cache`는 뺍니다.

    ```py
    from transformers.masking_utils import create_bidirectional_mask

    attention_mask = create_bidirectional_mask(
        config=self.config,
        inputs_embeds=embedding_output,
        attention_mask=attention_mask,
    )
    ```

=== "cross-attention"

    크로스 어텐션에서는 마스크가 디코더의 쿼리 길이 대신 인코더의 키와 값 길이를 사용하도록 인코더 상태를 `encoder_hidden_states`로 전달합니다.

    ```py
    encoder_attention_mask = create_bidirectional_mask(
        config=self.config,
        inputs_embeds=embedding_output,
        attention_mask=encoder_attention_mask,
        encoder_hidden_states=encoder_hidden_states,
    )
    ```


`or_mask_function`과 `and_mask_function` 인수로 기본 마스크 위에 추가 제약을 더합니다. 어텐션을 적용할 위치를 추가로 허용하려면 `or_mask_function`을, 기본 패턴을 더 제한하려면 `and_mask_function`을 사용합니다. 둘 다 [AttentionMaskInterface](#attentionmaskinterface)에서 설명한 4개 인덱스 `mask_function` 시그니처를 따릅니다. `(batch_idx, head_idx, q_idx, kv_idx)`를 받아 불리언을 반환합니다.

!!! warning

    `or_mask_function`과 `and_mask_function`은 어떤 어텐션 패턴이든 표현할 수 있지만, 내장 패턴보다 느리고 ExecuTorch와 호환되지 않습니다. 마스크 생성이 순전파 시간에서 더 큰 비중을 차지하는 작은 모델(매개변수 약 200M개)에서 오버헤드가 가장 두드러집니다. 표준 `create_*_mask` 함수로 필요한 것을 표현할 수 없을 때만 사용하세요.


예를 들어 인과 마스크 위에 모든 곳에서 `True`를 반환하는 함수를 겹치면 완전한 양방향 마스크로 바뀝니다. 인과 패턴과의 합집합 덕분에 모든 토큰이 다른 모든 토큰에 어텐션을 적용할 수 있습니다.

```py
mask_kwargs = {
    "config": self.config,
    "inputs_embeds": inputs_embeds,
    "attention_mask": attention_mask,
    "cache": cache,
    "position_ids": position_ids,
    "or_mask_function": lambda *args: torch.tensor(True, dtype=torch.bool),
}

attention_mask = create_causal_mask(**mask_kwargs)
```

생성 중에 [`generate`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/text_generation#transformers.GenerationMixin.generate)는 모델 설정에 따라 알맞은 `create_*_mask`를 호출하는 `create_masks_for_generate`로 마스크를 만듭니다. 생성에 사용자 정의 마스킹 전략을 넣으려면 모델 클래스에서 이를 재정의하세요.

## 사용자 정의 4D 어텐션 마스크 전달하기

`create_*_mask` 함수로 표현할 수 없는 어텐션 패턴이 필요하면 직접 만든 4D 마스크를 전달합니다. 4D 마스크의 형상은 `(batch_size, 1, query_length, kv_length)`이며, `1`은 모든 어텐션 헤드에 같은 마스크를 브로드캐스트합니다. Transformers는 이 마스크를 감지해 있는 그대로 사용하고 `create_*_mask`를 건너뜁니다.

4D 마스크는 두 가지 값 규칙 중 하나를 사용합니다.

| dtype | 어텐션 적용 | 마스킹 |
|---|---|---|
| 불리언 | `True` | `False` |
| 부동소수점 | `0.0` | `-inf` |

부동소수점 규칙에서는 소프트맥스 전에 어텐션 점수에 마스크를 더합니다. 점수에 `0.0`을 더하면 변하지 않으므로 그 위치가 기여합니다. 점수에 `-inf`를 더하면 소프트맥스 후 0이 되므로 그 위치가 제외됩니다.

!!! important

    허용되는 규칙은 어텐션 백엔드에 따라 다릅니다. `sdpa`는 불리언이나 부동소수점 마스크를 받습니다. `eager`는 점수에 마스크를 더하므로 부동소수점 마스크만 받습니다. `flash_attention_2`와 `flex_attention`은 자체 형식(2D 패딩 마스크와 [BlockMask](https://docs.pytorch.org/docs/stable/nn.attention.flex_attention.html#torch.nn.attention.flex_attention.BlockMask))을 사용하며 원시 4D 마스크를 받지 않습니다.


흔한 실수는 2D 패딩 마스크의 `1`/`0` 규칙을 부동소수점 4D 마스크에 다시 사용하는 것입니다. 마스크는 점수에 더해지므로 `0.0`은 위치를 유지하고 `1.0`은 작은 편향만 더합니다.

아래 예제는 잘못된 마스크와 올바른 마스크를 비교합니다. 둘 다 같은 `1`/`0` 인과 패턴에서 시작합니다.

```py
import torch
from transformers import AutoModelForCausalLM, AutoTokenizer

model = AutoModelForCausalLM.from_pretrained("TinyLlama/TinyLlama-1.1B-Chat-v1.0", attn_implementation="sdpa")
tokenizer = AutoTokenizer.from_pretrained("TinyLlama/TinyLlama-1.1B-Chat-v1.0")

input_ids = tokenizer("my favorite condiment on a", return_tensors="pt").input_ids
seq_len = input_ids.shape[1]

# 1 attends, 0 masks
causal = torch.tril(torch.ones(seq_len, seq_len))

# wrong: 1.0/0.0 floats are added to the scores, so 0.0 keeps a token and 1.0 barely changes it
wrong_mask = causal[None, None]

# correct: 0.0 attends, -inf masks
correct_mask = torch.where(causal.bool(), 0.0, float("-inf"))[None, None]
```

잘못된 마스크는 마스킹할 위치의 값이 `0.0`이어서 모든 위치를 유지하므로 아무것도 제외하지 않습니다.

```text
        wrong_mask                          correct_mask
   (1 attends, 0 masks)              (0 attends, -inf masks)

      k0 k1 k2 k3 k4                     k0   k1   k2   k3   k4
   q0  1  0  0  0  0                  q0  0  -inf -inf -inf -inf
   q1  1  1  0  0  0                  q1  0   0   -inf -inf -inf
   q2  1  1  1  0  0                  q2  0   0    0   -inf -inf
   q3  1  1  1  1  0                  q3  0   0    0    0   -inf
   q4  1  1  1  1  1                  q4  0   0    0    0    0
```

## 양방향 어텐션

디코더 전용 모델은 기본적으로 각 토큰이 자신과 이전 토큰에만 어텐션을 적용하는 인과적(단방향) 어텐션을 사용합니다. 모든 토큰이 다른 모든 토큰에 어텐션을 적용하는 양방향 어텐션으로 전환하려면 `is_causal=False`로 설정합니다. 이렇게 하면 예를 들어 임베딩을 생성하기 위해 디코더 전용 모델을 텍스트 인코더로 사용할 수 있습니다.

!!! note

    이 방법은 인과적(디코더) 모델에서만 동작합니다. 인코더 모델을 디코더 모델로 바꾸지는 않습니다.


모든 순전파에서 양방향 어텐션을 기본값으로 하려면 모델 설정에서 `is_causal=False`로 설정합니다.

```py
from transformers import AutoModel, AutoConfig

config = AutoConfig.from_pretrained("meta-llama/Llama-3.2-1B")
config.is_causal = False

model = AutoModel.from_pretrained("meta-llama/Llama-3.2-1B", config=config)

# all forward passes now use bidirectional attention
outputs = model(**inputs)
```

모델을 두 번 불러오지 않고 인과적 어텐션과 양방향 어텐션을 전환하려면 모델 설정 대신 forward 호출에 `is_causal`을 전달합니다. 이 kwarg는 설정을 일시적으로 재정의하며 호출이 끝나면 복원됩니다.

```py
from transformers import AutoModel

model = AutoModel.from_pretrained("meta-llama/Llama-3.2-1B")

# run with bidirectional attention
outputs = model(**inputs, is_causal=False)

# run with default causal attention
outputs = model(**inputs)
```
