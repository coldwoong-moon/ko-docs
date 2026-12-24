<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/internal/rope_utils | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 회전 임베딩 유틸리티

이 페이지에서는 Transformers에서 회전 임베딩(Rotary Embedding)을 계산하고 적용하는 방법과 지원하는 RoPE의 유형을 설명합니다.

## 개요

회전 위치 임베딩(Rotary Position Embeddings)은 명시적인 위치 인코딩에 의존하지 않고 어텐션 메커니즘에 위치 정보를 주입하는 기법입니다.  
토큰 임베딩에 위치 벡터를 더하는 대신, RoPE는 쿼리 벡터와 키 벡터를 위치에 따라 복소평면에서 회전시켜 상대적인 위치를 인식하고 본 적 없는 시퀀스 길이로 더 잘 외삽할 수 있게 합니다.

Transformers 라이브러리는 ``ROPE_VALIDATION_FUNCTIONS``에 정의된 다양한 RoPE 유형의 유연하고 확장 가능한 구현을 제공하며, 여기에는 기본 변형과 스케일링된 변형이 모두 포함됩니다.

| RoPE 유형 | 설명 |
|---|---|
| `"default"` | LLaMA에서와 같은 표준 회전 임베딩입니다. |
| `"linear"` | 더 긴 컨텍스트 윈도를 허용하는 선형 스케일링 RoPE입니다. |
| `"dynamic"` | 더 긴 컨텍스트를 위해 주파수 기저(`θ`)를 재조정해 계산하는 NTK 인식 스케일링입니다. |
| `"yarn"` | 더 매끄러운 외삽과 안정성을 제공하는 YaRN 스케일링 변형입니다. |
| `"longrope"` | Phi-2 모델 시리즈에서와 같은 [LongRoPE](https://github.com/microsoft/LongRoPE) 스케일링입니다. |
| `"llama3"` | Llama3.1에서와 같은 RoPE 스케일링입니다. |

## 모델 설정에서 구성하기

회전 임베딩을 활성화하고 사용자 정의하려면 모델의 설정 파일(`config.json`)에 `rope_parameters` 필드를 추가합니다. 이 필드는 모델 레이어 전체에서 RoPE의 동작을 제어합니다. RoPE 변형마다 기대하는 키 집합이 정의되어 있으며, 키가 빠져 있으면 오류가 발생합니다. 아래는 기본 RoPE 매개변수로 llama 설정을 만드는 예제입니다.

```python
from transformers import LlamaConfig

config = LlamaConfig()
config.rope_parameters = {
    "rope_type": "default", # type of RoPE to use
    # rope_theta is optional — omitting it uses the model’s default_theta (typically 10000.0)
}

# If we want to apply a scaled RoPE type, we need to pass extra parameters
config.rope_parameters = {
    "rope_type": "linear",
    "rope_theta": 10000.0,  # can be omitted to fall back to default_theta
    "factor": 8.0  # scale factor for context extension
}
```

## 레이어 유형별 RoPE 설정

Gemma-3 같은 일부 모델은 서로 다른 어텐션 메커니즘을 가진 여러 레이어 유형을 사용합니다. 즉 일부 블록에서는 "전체 어텐션"을, 다른 블록에서는 "슬라이딩 윈도 어텐션"을 사용합니다. Transformers는 이런 모델에서 레이어 유형별로 서로 다른 RoPE 매개변수를 지정하는 것을 지원합니다. 이 경우 `rope_parameters`는 최상위 키가 `config.layer_types`에 대응하고 값이 유형별 RoPE 매개변수인 중첩된 딕셔너리여야 합니다. 모델을 초기화할 때 각 디코더 레이어는 선언된 레이어 유형에 따라 일치하는 RoPE 설정을 자동으로 찾습니다.

```python
from transformers import Gemma3Config

config = Gemma3Config()
config.rope_parameters = {
    "full_attention": {
        "rope_type": "dynamic",
        "rope_theta": 1000000.0,
        "factor": 8.0,
        "original_max_position_embeddings": 8096,
    },
    "sliding_attention": {
        "rope_type": "default",
        "rope_theta": 10000.0,
    }
}
```

## MRoPE

MRoPE는 멀티모달 모델에 적용되는 회전의 한 유형이며 `mrope_section`으로 정의됩니다. `rope_type` 표의 별도 항목이 아닙니다. MRoPE와 함께 RoPE 스케일링(`linear`, `dynamic`)을 적용할 수도 있습니다.

`mrope_section`은 시간, 높이, 너비 축에 대한 연속된 주파수 대역의 크기를 정합니다(이 크기의 합은 `head_dim // 2`입니다). 그런 다음 임베딩이 전체 `head_dim`에 걸치도록 주파수를 반복합니다. 멀티모달 입력(보통 비전)의 경우 RoPE는 한 번에 적용됩니다(주파수와 위치의 행렬 곱 또는 요소별 곱). `mrope_section`은 Qwen2-VL의 `recomposition_frequencies`에서처럼 먼저 `(t, h, w)`를 따라 이 주파수를 재배열하기만 합니다. 프롬프트 텍스트와 생성된 토큰은 세 THW 격자 모두에서 동일한 위치 ID를 사용해 일반 1D RoPE를 유지합니다.

```python
from transformers import Qwen2VLConfig

config = Qwen2VLConfig()
config.text_config.rope_parameters = {
    "rope_type": "default",
    "rope_theta": 1000000.0,
    "mrope_section": [16, 24, 24],  # temporal, height, width frequency band sizes
}
```

Qwen2-VL은 `mrope_section = [16, 24, 24]`를 사용합니다(`head_dim`이 128일 때 시간 16, 높이 24, 너비 24). 멀티모달 모델은 텍스트 백본에서 이 배치를 자주 사용합니다(Qwen2-VL, GLM-4V). 일부 VLM은 MRoPE를 사용하지 않고 대신 일반 2D 텍스트 RoPE를 유지합니다. 텍스트 설정에서 `mrope_section`을 확인하세요.

## 축별 RoPE

이와 별도로 `"axial"`은 비전 모델용으로 등록된 `rope_type`이지만 `ROPE_INIT_FUNCTIONS`에는 나열되어 있지 않습니다. 주파수 설정은 모델에 남아 있습니다. 보통 높이와 너비 위치에 같은 주파수(공간 축마다 `head_dim // 4`)를 적용하며, 그 위에 스케일링을 허용하지 않습니다. 예로는 Qwen2-VL 비전 모델과 Pixtral 같은 다른 비전 스택이 있습니다.

## 유틸리티


### `transformers.RopeParameters` {#transformers.RopeParameters}

```python
class transformers.RopeParameters(
    rope_theta: float | None,
    rope_type: str | None,
    partial_rotary_factor: float | None,
    factor: float | None,
    original_max_position_embeddings: int | None,
    attention_factor: float | None,
    beta_fast: float | None,
    beta_slow: float | None,
    short_factor: list[float] | None,
    long_factor: list[float] | None,
    low_freq_factor: float | None,
    high_freq_factor: float | None,
    mscale: float | None,
    mscale_all_dim: float | None,
    truncate: bool | None,
    mrope_section: list[int] | None,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/modeling_rope_utils.py#L696)

**매개변수:**

- **`rope_theta`** (`float`, *선택*, 기본값 `RotaryEmbeddingConfigMixin.default_theta`):

    RoPE 임베딩의 기본 주기입니다. 직렬화된 설정에서는 선택 사항이며, 생략하면 모델의 `default_theta`(보통 10000.0)를 사용합니다.

- **`rope_type`** (`str`, *선택*, 기본값 "default"):

    사용할 RoPE의 하위 변형입니다. ['default', 'linear', 'dynamic', 'yarn', 'longrope', 'llama3', 'proportional', 'axial'] 중 하나일 수 있으며, 'default'는 원래의 RoPE 구현입니다.

- **`partial_rotary_factor`** (`float`, *선택*):

    RoPE를 적용할 쿼리 및 키 헤드 임베딩의 비율입니다.

- **`factor`** (`float`, *선택*):

    'default'를 제외한 모든 rope 유형에서 사용합니다. RoPE 임베딩에 적용할 스케일링 계수입니다. 대부분의 스케일링 유형에서 `factor`가 x이면 모델이 길이 x * 원래 최대 사전 학습 길이의 시퀀스를 처리할 수 있습니다.

- **`original_max_position_embeddings`** (`int`, *선택*):

    'yarn', 'longrope', 'llama3'에서 사용합니다. 사전 학습 중에 사용한 원래의 최대 위치 임베딩입니다.

- **`attention_factor`** (`float`, *선택*):

    'yarn'과 'longrope'에서 사용합니다. 어텐션 계산에 적용할 스케일링 계수입니다. 지정하지 않으면 `factor` 필드로 권장 값을 추론해 구현에서 권장하는 값을 기본값으로 사용합니다.

- **`beta_fast`** (`float`, *선택*):

    'yarn'에서만 사용합니다. 선형 램프 함수에서 외삽(만)의 경계를 설정하는 매개변수입니다. 지정하지 않으면 기본값은 32입니다.

- **`beta_slow`** (`float`, *선택*):

    'yarn'에서만 사용합니다. 선형 램프 함수에서 보간(만)의 경계를 설정하는 매개변수입니다. 지정하지 않으면 기본값은 1입니다.

- **`short_factor`** (`list[float]`, *선택*):

    'longrope'에서만 사용합니다. 짧은 컨텍스트(< `original_max_position_embeddings`)에 적용할 스케일링 계수입니다. 길이가 은닉 크기를 어텐션 헤드 수로 나누고 다시 2로 나눈 값과 같은 숫자 리스트여야 합니다.

- **`long_factor`** (`list[float]`, *선택*):

    'longrope'에서만 사용합니다. 긴 컨텍스트(< `original_max_position_embeddings`)에 적용할 스케일링 계수입니다. 길이가 은닉 크기를 어텐션 헤드 수로 나누고 다시 2로 나눈 값과 같은 숫자 리스트여야 합니다.

- **`low_freq_factor`** (`float`, *선택*):

    'llama3'에서만 사용합니다. RoPE의 저주파 성분에 적용하는 스케일링 계수입니다.

- **`high_freq_factor`** (`float`, *선택*):

    'llama3'에서만 사용합니다. RoPE의 고주파 성분에 적용하는 스케일링 계수입니다.

- **`mscale`** (`float`, *선택*):

    'yarn'에서만 사용합니다. `attention_factor`가 `None`이고 `mscale`과 `mscale_all_dim`이 모두 제공되면, `mscale`은 `attention_factor`의 추론 값에서 분자를 계산할 때 `log(factor)`를 증폭하는 스칼라로 작용합니다. 제공하지 않으면 `attention_factor`는 `factor`만으로 계산합니다.

- **`mscale_all_dim`** (`float`, *선택*):

    'yarn'에서만 사용합니다. `attention_factor`가 `None`이고 `mscale`과 `mscale_all_dim`이 모두 제공되면, `mscale_all_dim`은 `attention_factor`의 추론 값에서 분모를 계산할 때 `log(factor)`를 증폭하는 스칼라로 작용합니다. 제공하지 않으면 `attention_factor`는 `factor`만으로 계산합니다.

- **`truncate`** (`bool`, *선택*):

    'yarn'에서만 사용합니다. `math.floor`와 `math.ceil`을 사용해 보정 범위를 정수로 자를지 여부입니다. 지정하지 않으면 기본값은 `True`입니다.

- **`mrope_section`** (`list[int]`, *선택*):

    멀티모달 RoPE(MRoPE)에서 사용합니다. 멀티모달 축(보통 시간, 높이, 너비이며 합은 `head_dim // 2`와 같음)의 연속된 주파수 대역 크기입니다.
