<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/modular_transformers | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 모듈식 transformers로 모델 추가하기

모듈식 transformers는 [단일 모델, 단일 파일](https://huggingface.co/blog/transformers-design-philosophy) 정책과 달리 임포트와 상속을 허용해 모델을 추가하는 데 필요한 코드를 줄입니다. 여러 파일에 모델 구성 요소를 반복하는 대신, 모델 폴더에 *모듈식* 파일을 추가하고 기존 클래스에서 상속하세요.

변환기가 모듈식 파일에서 독립형 파일을 생성합니다. 사용자는 이미 알고 있는 것과 같은 단일 파일 인터페이스를 얻습니다.

!!! note

    모듈식 transformers는 [기존 모델링 코드](add_new_model.md)를 대체하기 위한 것이 아닙니다. 모델이 기존 모델을 기반으로 하지 않는다면 `modeling.py` 파일을 직접 추가하세요. 비슷한 파일에서 깔끔하게 상속할 수 없는 설정, 토큰화, 처리 파일도 마찬가지입니다.

    정해진 올바른 순서도 없습니다. 모듈식 파일을 먼저 작성하고 거기서 생성하는 기여자도 있고, 직접 작성한 `modeling.py`로 시작해 나중에 모듈식 파일로 리팩터링하는 기여자도 있습니다. 두 방법 모두 사용할 수 있습니다.


## 모듈식 파일 구현하기

먼저 Transformers에서 자신의 모델과 비슷한 모델을 찾으세요. [Mistral](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/mistral), [Qwen2](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/qwen2), [Cohere](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/cohere)와 [Cohere2](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/cohere2), [Llama](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/llama)가 좋은 출발점입니다. 아래 표는 일반적인 구성 요소를 상속할 수 있는 모델에 매핑합니다.

| 구성 요소 | 모델 |
|---|---|
| 전문가 혼합 | Mixtral 또는 Qwen2-MoE |
| 인터리브된(그리고/또는 부분) 로터리 임베딩 | GLM, Phi |
| 상태 공간 모델 | Jamba, Bamba, Zamba, Mamba2 |
| 순환 은닉 상태 | Gemma2 |
| 레이어별 슬라이딩 윈도우 어텐션/전체 어텐션 패턴 | Gemma2, Cohere2 |
| QKV 클리핑 | Olmo |
| QK 정규화 | Olmo2, Cohere |
| 융합된 QKV(권장하지 않음) | Phi3 |

!!! tip

    상속할 기존 구현을 찾으려면 [modular-detector-v2](https://huggingface.co/spaces/Molbap/modular-detector-v2) 도구를 사용하세요. 코드 조각을 붙여 넣으면 Transformers에 이미 있는 가장 비슷한 메서드를 반환하므로, 작성을 시작하기 전에 가장 적합한 부모 클래스를 찾을 수 있습니다.


새 모델의 상속이 동작하게 하려고 기존 모델을 수정하지 마세요. 부모 클래스의 이름을 바꾸거나 서브클래싱하기가 너무 어색하다면 대신 관련 코드를 직접 복사하세요.

`src/transformers/models/<name>/modular_<name>.py`를 만드세요. 여기서 `<name>`은 snake_case 모델 디렉터리 이름과 일치합니다. 이 절에서는 모듈식 접근 방식으로 [Olmo](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/olmo)에서 [Olmo2](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/olmo2)를 구현하는 과정을 안내합니다(원본 [modular_olmo2.py](https://github.com/huggingface/transformers/blob/main/src/transformers/models/olmo2/modular_olmo2.py) 파일 참고).

### 설정

[`Olmo2Config`](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/olmo2#transformers.Olmo2Config)는 두 가지 점에서 [`OlmoConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/olmo#transformers.OlmoConfig)와 다릅니다.

1. 새 인수 `rms_norm_eps`가 있습니다.
2. `clip_qkv` 인수를 더 이상 사용하지 않습니다.

새 인수는 기본값이 있는 클래스 수준 타입 어노테이션으로 선언하세요. 제거된 인수에는 `AttributeError()`를 할당해 생성된 파일에서 상속된 어트리뷰트를 없애세요([어트리뷰트 제거하기](#removing-attributes) 참고).

```diff
- @auto_docstring(checkpoint="allenai/OLMo-7B-hf")
+ @auto_docstring(checkpoint="allenai/Olmo2-7B-1124-hf")
+ @strict
- class OlmoConfig(PreTrainedConfig):
+ class Olmo2Config(OlmoConfig):
      ...
-     model_type = "olmo"
+     model_type = "olmo2"
      ...
+     rms_norm_eps: float = 1e-5
-     clip_qkv: float | None = None
+     clip_qkv = AttributeError()
```

`@auto_docstring`은 표준 인수 문서를 자동으로 생성합니다([@auto_docstring](auto_docstring.md) 가이드 참고). `@strict`는 인스턴스화할 때 알 수 없는 kwargs를 거부해 오타와 오래된 인수를 일찍 잡아냅니다. 데코레이터는 부모에게서 상속되지 않으므로 모든 설정 클래스에 둘 다 추가하세요. 부모 설정에 이미 있더라도 명시적으로 선언하세요.

파생 어트리뷰트를 설정하거나 하위 호환성 로직을 처리하려면 `__init__` 대신 `__post_init__`을 사용하세요. 예를 들어 Cohere2는 초기화할 때 `head_dim`을 계산하고 `layer_types`를 도출합니다.

```py
def __post_init__(self, **kwargs):
    if self.num_key_value_heads is None:
        self.num_key_value_heads = self.num_attention_heads
    self.head_dim = self.hidden_size // self.num_attention_heads
    super().__post_init__(**kwargs)
```

텐서 또는 파이프라인 병렬 처리를 지원하는 모델이라면 설정에 `base_model_tp_plan`과 `base_model_pp_plan`을 클래스 수준 딕셔너리로 정의하세요. 두 딕셔너리는 모델을 디바이스에 걸쳐 샤딩하는 방법을 정의합니다. 예제는 [Olmo2](https://github.com/huggingface/transformers/blob/main/src/transformers/models/olmo2/modular_olmo2.py)나 [Cohere2](https://github.com/huggingface/transformers/blob/main/src/transformers/models/cohere2/modular_cohere2.py) 같은 기존 설정을 참고하세요.

```py
class MyNewModelConfig(PreTrainedConfig):
    model_type = "my_new_model"

    # Tensor parallelism: maps layer name patterns to sharding strategies.
    # Use "colwise" / "rowwise" for standard sharding, or the "gather_output" /
    # "split_input" variants when an extra op (e.g. a QK norm) prevents fusing.
    base_model_tp_plan = {
        "layers.*.self_attn.q_proj": "colwise",
        "layers.*.self_attn.k_proj": "colwise",
        "layers.*.self_attn.v_proj": "colwise",
        "layers.*.self_attn.o_proj": "rowwise",
        "layers.*.mlp.gate_proj": "colwise",
        "layers.*.mlp.up_proj": "colwise",
        "layers.*.mlp.down_proj": "rowwise",
    }

    # Pipeline parallelism: maps submodule names to their (input, output) tensor names.
    base_model_pp_plan = {
        "embed_tokens": (["input_ids"], ["inputs_embeds"]),
        "layers": (["hidden_states", "attention_mask"], ["hidden_states"]),
        "norm": (["hidden_states"], ["hidden_states"]),
    }
```

### 정규화

부모 클래스를 변경 없이 복사하려면 `pass`로 상속하세요. 린터가 부모의 내용을 복사하고 모든 참조의 이름을 새 모델에 맞게 바꿉니다.

```py
from ..olmo.modeling_olmo import OlmoRotaryEmbedding

class Olmo2RotaryEmbedding(OlmoRotaryEmbedding):
    pass
```

특정 동작을 바꾸려면 상속하고 다른 부분만 재정의하세요. `Olmo2RMSNorm`은 `LlamaRMSNorm`과 한 줄이 다릅니다. 곱셈이 입력 dtype으로 다시 캐스팅한 뒤가 아니라 *전에* 일어납니다.

```diff
  from ..llama.modeling_llama import LlamaRMSNorm

  class Olmo2RMSNorm(LlamaRMSNorm):
      def forward(self, hidden_states):
          input_dtype = hidden_states.dtype
          hidden_states = hidden_states.to(torch.float32)
          variance = hidden_states.pow(2).mean(-1, keepdim=True)
          hidden_states = hidden_states * torch.rsqrt(variance + self.variance_epsilon)
-         return self.weight * hidden_states.to(input_dtype)
+         return (self.weight * hidden_states).to(input_dtype)
```

### 어텐션

Olmo2의 어텐션은 쿼리와 키에 `RMSNorm`을 적용하고 qkv 클리핑을 제거한다는 점을 제외하면 Olmo와 같습니다. `super().__init__(...)`은 부모 본문을 복사하고 새 정규화 줄 두 개를 덧붙입니다. 이제 쿼리와 키가 투영 전에 정규화를 통과하므로 `forward`는 완전히 재정의합니다. 린터는 `apply_rotary_pos_emb`, `eager_attention_forward`와 그 의존성을 포함해 임포트한 함수도 생성된 파일로 가져옵니다.

```diff
  class Olmo2Attention(OlmoAttention):
      def __init__(self, config: Olmo2Config, layer_idx: int | None = None):
          super().__init__(config, layer_idx=layer_idx)
+         self.q_norm = Olmo2RMSNorm(config.num_attention_heads * self.head_dim, config.rms_norm_eps)
+         self.k_norm = Olmo2RMSNorm(config.num_key_value_heads * self.head_dim, config.rms_norm_eps)

      def forward(self, ...):
          ...
-         query_states = self.q_proj(hidden_states)
-         key_states = self.k_proj(hidden_states)
+         query_states = self.q_norm(self.q_proj(hidden_states))
+         key_states = self.k_norm(self.k_proj(hidden_states))
          value_states = self.v_proj(hidden_states)

-         if self.config.clip_qkv is not None:
-             query_states.clamp_(min=-self.config.clip_qkv, max=self.config.clip_qkv)
-             key_states.clamp_(min=-self.config.clip_qkv, max=self.config.clip_qkv)
-             value_states.clamp_(min=-self.config.clip_qkv, max=self.config.clip_qkv)
-
          ...
```

### DecoderLayer

`super().__init__(...)` 다음에 정규화 어트리뷰트를 `Olmo2RMSNorm` 인스턴스로 덮어쓰고 `self.self_attn`을 새 `Olmo2Attention` 클래스로 다시 할당하세요. Olmo2는 정규화를 어텐션 전이 아니라 *후에* 적용하므로 `del self.input_layernorm`은 부모의 `input_layernorm` 할당을 제거합니다. `del`이 제거하는 것과 제거하지 않는 것에 관한 자세한 내용은 [어트리뷰트 제거하기](#removing-attributes)를 참고하세요.

`forward`는 어텐션 후 정규화 배치를 반영하도록 다시 작성했습니다. `forward`는 어트리뷰트의 이름이 바뀔 때만 다시 작성하면 되며, 유형만 바뀔 때는 필요하지 않습니다.

```diff
  class Olmo2DecoderLayer(OlmoDecoderLayer):
      def __init__(self, config: Olmo2Config, layer_idx: int):
          super().__init__(config, layer_idx=layer_idx)
-         self.self_attn = OlmoAttention(config=config, layer_idx=layer_idx)
-         self.input_layernorm = OlmoLayerNorm(config.hidden_size)
-         self.post_attention_layernorm = OlmoLayerNorm(config.hidden_size)
+         self.self_attn = Olmo2Attention(config=config, layer_idx=layer_idx)
+         del self.input_layernorm
+         self.post_attention_layernorm = Olmo2RMSNorm(config.hidden_size, eps=config.rms_norm_eps)
+         self.post_feedforward_layernorm = Olmo2RMSNorm(config.hidden_size, eps=config.rms_norm_eps)

      def forward(self, ...):
          residual = hidden_states
-         hidden_states = self.input_layernorm(hidden_states)
          # Self Attention
          hidden_states, _ = self.self_attn(...)
-         hidden_states = residual + hidden_states
+         hidden_states = self.post_attention_layernorm(hidden_states)
+         hidden_states = residual + hidden_states

          # Fully Connected
          residual = hidden_states
-         hidden_states = self.post_attention_layernorm(hidden_states)
          hidden_states = self.mlp(hidden_states)
-         hidden_states = residual + hidden_states
+         hidden_states = self.post_feedforward_layernorm(hidden_states)
+         hidden_states = residual + hidden_states
          return hidden_states
```

### 모델

여기서는 `self.norm`의 유형만 바뀝니다. `forward` 메서드는 부모와 같으므로 린터가 자동으로 가져옵니다.

```diff
  class Olmo2Model(OlmoModel):
      def __init__(self, config: Olmo2Config):
          super().__init__(config)
-         self.layers = nn.ModuleList(
-             [OlmoDecoderLayer(config, layer_idx) for layer_idx in range(config.num_hidden_layers)]
-         )
-         self.norm = OlmoLayerNorm(config.hidden_size)
+         self.norm = Olmo2RMSNorm(config.hidden_size, eps=config.rms_norm_eps)
+         self.layers = nn.ModuleList(
+             [Olmo2DecoderLayer(config, layer_idx) for layer_idx in range(config.num_hidden_layers)]
+         )
```

### 모델 헤드

로직이 [`OlmoForCausalLM`](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/olmo#transformers.OlmoForCausalLM)과 같으므로 변경할 필요가 없습니다.

```py
from ..olmo.modeling_olmo import OlmoForCausalLM

class Olmo2ForCausalLM(OlmoForCausalLM):
    pass
```

### 기타 클래스

린터가 생성한 [modeling_olmo2.py](https://github.com/huggingface/transformers/blob/main/src/transformers/models/olmo2/modeling_olmo2.py)에는 `modular_olmo2.py`에 명시적으로 정의하지 않은 클래스(`Olmo2MLP`, `Olmo2RotaryEmbedding`, `Olmo2PreTrainedModel`)도 있습니다.

린터는 명시적으로 재정의하지 않는 한 상속된 클래스가 의존하는 모든 클래스를 가져옵니다. `apply_rotary_pos_emb` 같은 임포트한 함수도 같은 규칙을 따릅니다.

예를 들어 `OlmoDecoderLayer`에는 `self.mlp = OlmoMLP(config)`가 있습니다. 모듈식 파일에 `Olmo2MLP`를 정의하지 않았으므로 린터가 자동으로 만들며, 이는 `pass`를 사용하는 것과 같습니다.

```py
from ..olmo.modeling_olmo import OlmoMLP

class Olmo2MLP(OlmoMLP):
    pass
```

`Olmo2MLP`가 대신 다른 모델에서 상속하게 하려면 명시적으로 작성하세요.

```py
# switch to Mistral definition
from ..mistral.modeling_mistral import MistralMLP

class Olmo2MLP(MistralMLP):
    pass
```

### 파일 마무리하기

모든 모듈식 파일은 모듈 수준에서 `logger`와 `__all__` 리스트를 선언해야 합니다.

```py
logger = logging.get_logger(__name__)

__all__ = [
    "Olmo2Config",
    "Olmo2ForCausalLM",
    "Olmo2Model",
    "Olmo2PreTrainedModel",
]
```

`__all__`에는 파일의 모든 공개 클래스를 나열해야 합니다. 변환기와 다운스트림 임포트가 이에 의존합니다. `__all__`에서 빠진 클래스는 올바르게 내보내지지 않습니다.

## 모델링 파일 생성하기

`modular_model_converter.py` 스크립트는 모듈식 파일에서 독립형 `modeling.py`, `configuration.py` 및 기타 파일을 생성합니다. 상속된 각 클래스에 대해 부모 본문을 자식에 복사하고, 모든 참조의 이름을 새 모델에 맞게 바꾸고, 부모가 의존하는 헬퍼 함수나 클래스를 가져옵니다.

출력 파일에는 모델 간 임포트도, 다른 모델 디렉터리에서의 상속도 없습니다. 린터는 상속을 한 단계로 평탄화합니다. `Olmo2Attention`이 `OlmoAttention`에서 상속한다면 생성된 `Olmo2Attention`은 완전히 자체 완결적입니다. 하지만 `OlmoAttention` 자체가 다른 것에서 상속했다면 린터는 그 조부모를 인라인하지 않습니다.

모듈식 파일에서 파일을 생성하려면 아래 명령을 실행하세요.

```bash
python utils/modular_model_converter.py your_model
```

변경 사항은 다음 실행에서 덮어쓰이므로 생성된 파일을 직접 편집하지 마세요.

## 모듈식 파일의 패턴

아래 절에서는 모듈식 파일로 작업할 때 어트리뷰트를 제거하거나 데코레이터가 붙은 메서드를 재정의하는 등의 일반적인 사용 패턴을 설명합니다.

### 어트리뷰트 제거하기

상속된 어트리뷰트를 제거하는 방법은 설정 클래스인지 `nn.Module` 서브클래스인지에 따라 다릅니다.

설정 클래스라면 클래스 수준에서 어트리뷰트에 `AttributeError()`를 할당하세요.

```py
class MyNewConfig(ParentConfig):
    removed_attr = AttributeError()
```

린터는 생성된 설정 파일에서 어트리뷰트 선언을 완전히 제거합니다. 설정 클래스는 `__init__`이 없는 데이터클래스 방식의 레이아웃을 사용하므로 클래스 수준에서 `AttributeError()`를 할당하는 것이 올바른 방법입니다.

`nn.Module` 서브클래스라면 `super().__init__(...)` 뒤에 `del self.attribute`를 사용하세요.

```py
class MyNewModel(ParentModel):
    def __init__(self, config: MyNewConfig):
        super().__init__(config)
        del self.attribute
```

`del self.attribute`는 복사된 부모 본문에서 `self.attribute = ...` 할당 줄만 제거합니다. `self.attribute`를 참조하는 다른 줄은 제거하지 않습니다. 부모의 `forward`나 다른 메서드도 이 어트리뷰트를 참조한다면 그 메서드도 재정의하세요.

```py
class DummyModel(nn.Module):
    def __init__(self, config: DummyConfig):
        super().__init__()
        self.attribute = config.attribute
        if self.attribute:
            # do more stuff with `self.attribute` here
            ...

class MyNewDummyModel(DummyModel):
    def __init__(self, config: MyNewDummyConfig):
        super().__init__(config)
        del self.attribute
        # 'self.attribute = config.attribute' is removed, but the 'if self.attribute:' block remains.
        # Override forward() or any other method that references self.attribute.
```

### `super()` 사용하기

`super().__init__(config)`는 변환기에 부모 본문을 자식에 복사하도록 지시합니다. 두 가지 패턴으로 이 동작을 재정의할 수 있습니다.

- 생성된 출력이 모듈식 부모가 아니라 조부모(`nn.Module.__init__`)를 호출해야 할 때는 특정 부모 클래스를 직접 호출하세요.
- 사용자 지정 독스트링을 추가하거나 데코레이터를 바꾸면서 부모 메서드의 전체 시그니처를 상속하려면 `**super_kwargs`를 사용하세요.

#### 조부모 클래스 직접 호출하기

`super()`가 모듈식 부모가 아니라 생성된 클래스의 부모를 대상으로 해야 할 때는 호출하는 클래스를 명시하세요. 아래 예제는 `nn.Module.__init__(self)`를 직접 호출합니다. `DummyModule` 자체가 `nn.Module`이므로 변환기는 생성된 `MyNewDummyModule`에 이를 `super().__init__()`으로 씁니다.

```py
class MyNewDummyModule(DummyModule):                   |     class MyNewDummyModule(nn.Module):
                                                       |
  def __init__(self):                                  |       def __init__(self):
    nn.Module.__init__(self)                           |         super().__init__()
    self.foo = config.foo                              |         self.foo = config.foo
    ...                                                |         ...
```

#### super_kwargs

사용자 지정 독스트링을 추가하거나 데코레이터를 바꾸면서 부모 메서드의 전체 시그니처를 상속하려면 `**super_kwargs`를 사용하세요. 재정의된 시그니처에서 이는 린터에 생성된 출력에서 모든 부모 인수를 펼치도록 지시합니다.

가장 흔한 용도는 전체 시그니처를 다시 작성하지 않고 `labels` 인수를 문서화하는 것처럼 모델별 독스트링을 추가하는 것입니다.

```py
# modular_gemma.py
class GemmaForCausalLM(LlamaForCausalLM):
    def forward(**super_kwargs):
        r"""
        Example:

        ```python
        >>> from transformers import AutoTokenizer, GemmaForCausalLM
        >>> model = GemmaForCausalLM.from_pretrained("google/gemma-7b")
        ...
        ```"""
        return super().forward(**super_kwargs)
```

생성된 `GemmaForCausalLM.forward`는 직접 복사하지 않아도 `LlamaForCausalLM`의 전체 시그니처를 갖습니다.

`**super_kwargs`는 특수한 경우를 위한 지름길입니다. 동작을 바꾼다면 대신 전체 시그니처를 작성하세요.

### 사용하지 않는 메서드 삭제하기

부모 메서드를 제거하려면 `raise AttributeError("")` 문으로 재정의하세요. 린터가 생성된 파일에서 메서드를 제거합니다.

```py
class GemmaTokenizer(LlamaTokenizer):
    ...

    def get_spm_processor(self):
        raise AttributeError("Not needed for Gemma")

    def unk_token_length(self):
        raise AttributeError("Not needed for Gemma")
```

### 데코레이터가 붙은 메서드 재정의하기

데코레이터가 붙은 부모 메서드를 재정의하면 부모의 데코레이터가 자동으로 이어집니다. 자체 데코레이터를 추가하면 부모의 데코레이터를 대체합니다.

라이브러리 전체에 두 가지 데코레이터가 등장합니다. 하나는 [모델의 중간 출력을 캡처](model_output_tracing.md)하고 다른 하나는 [독스트링을 자동 생성](auto_docstring.md)합니다.

아래 예제에서 서브클래스는 자체 데코레이터를 추가하지 않고 데코레이터가 붙은 부모 메서드를 재정의합니다. 부모의 데코레이터가 이어집니다.

```py
class NewModel(DummyModel):       |   class NewModel(nn.Module):
  ...                             |     ...
                                  |
  def forward(...):               |     @decorator(...)
    ...                           |     def forward(...):
                                  |       ...
```

새 데코레이터를 추가하면 그 데코레이터가 부모의 것을 대체합니다.

```py
class NewModel(DummyModel):       |   class NewModel(nn.Module):
  ...                             |     ...
                                  |
  @my_new_decorator(...)          |     @my_new_decorator(...)
  def forward(...):               |     def forward(...):
    ...                           |       ...
```

### 특수한 이름 지정

린터는 클래스에서 상속할 때 모든 것의 이름을 자동으로 바꿉니다. 같은 파일의 모든 클래스에 같은 클래스 이름 접두사를 사용하세요.

아래 예제처럼 접두사를 섞어 쓰지 마세요. `MyModelIncredibleMLP`는 명명 규칙을 깨뜨리며, 린터는 상위 의존성의 이름을 바꿀 때 `MyModelIncredible`과 `MyModel` 중 무엇을 사용해야 할지 알 수 없습니다.

```py
class MyModelIncredibleMLP(LlamaMLP):
    ...

class MyModelDecoderLayer(LlamaDecoderLayer):
    ...
```

[암시적 의존성](#other-classes)이 없다면 단일 클래스의 이름을 로컬에서 바꿀 수 있습니다. 그 클래스가 언급되는 다른 모든 곳을 새 이름 패턴으로 명시적으로 재정의하세요. 그러지 않으면 린터가 `MyModelIncredibleMLP`와 함께 원하지 않는 `MyModelMLP` 클래스를 추가합니다.

린터는 모호한 접두사를 감지하면 경고를 표시합니다.

```text
We detected multiple prefix names when inheriting from transformers.models.llama.modeling_llama: ('Emu3Text', 'Emu3'). We will only use the most used 'Emu3' prefix when grabbing args and dependencies. Make sure to subclass the intermediate classes with the prefix you want (if different from 'Emu3') or use a single prefix in all the modular (best).
```

모호한 접두사는 클래스 이름에 `Text` 같은 모달리티 한정어가 있는 멀티모달 모델에서 가장 흔합니다. 의존성에 특정 접두사를 붙이려면 `pass`로 이름을 명시적으로 바꾸세요.

```py
class Emu3TextMLP(LlamaMLP):
    pass
```

### 설정 독스트링

린터는 아직 부분적인 독스트링 상속을 지원하지 않습니다. 설정 어트리뷰트를 추가하거나 제거할 때는 모듈식 파일의 클래스 정의 아래에 전체 독스트링을 직접 추가하세요.

## 체크포인트 변환

모델링 파일을 생성했으면 실제 가중치를 올바르게 불러오는지 확인하세요. 업스트림 체크포인트 형식을 Transformers 호환 형식으로 변환하는 스크립트를 작성한 다음 Hub에 저장하세요.

### 변환 스크립트 작성하기

`src/transformers/models/<model>/`에 `convert_<model>_to_hf.py` 파일을 추가하세요. 이 스크립트는 업스트림 가중치를 불러오고, 모듈의 매개변수 이름과 일치하도록 키의 이름과 형상을 바꾸고, [`save_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel.save_pretrained)로 결과를 저장합니다.

!!! tip

    복사해서 조정할 기존 스크립트를 찾아보세요. `src/transformers/models/` 아래의 모델에는 출발점으로 사용할 수 있는 `convert_*_to_hf.py`가 있습니다.


스크립트를 실행한 뒤 [`from_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel.from_pretrained)로 저장된 체크포인트를 불러오고, 예상한 모든 가중치를 올바르게 불러왔는지 확인하세요. 사용되지 않은 체크포인트 키는 이름이 일치하지 않는다는 뜻이므로, 이를 출력해 문제를 일찍 잡아내세요.

```py
model = YourModelForTask.from_pretrained("path/to/output/")
```

키를 순회할 때 형상과 이름이 일치하는지 확인하세요. 형상 불일치는 일반적으로 설정의 매개변수가 잘못되었거나, 아키텍처가 원본과 다르거나, 가중치를 전치해야 한다는 뜻입니다.

```py
for key, tensor in original_state_dict.items():
    hf_tensor = hf_model.state_dict().get(mapped_key)
    assert hf_tensor.shape == tensor.shape, (
        f"Shape mismatch for {key}: expected {tensor.shape}, got {hf_tensor.shape}"
    )
```

모든 가중치를 문제없이 불러올 때까지 모듈식 파일, 생성된 모델링 파일, 변환 스크립트를 오가며 문제를 수정하세요.

체크포인트를 문제없이 불러오면 [`push_to_hub`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel.push_to_hub)를 사용해 Hub로 푸시하세요. 자세한 내용은 [모델 공유](model_sharing.md) 가이드를 참고하세요.

```py
model.push_to_hub("username/your-model-name")
```

### 런타임 변환 매핑

게시된 가중치가 모듈의 매개변수 레이아웃과 일치하지 않으면 `src/transformers/conversion_mapping.py`에 런타임 매핑을 추가하세요. 흔한 경우로는 따로 저장된 융합 가중치와 쌓아야 하는 MoE 전문가 텐서가 있습니다. 매핑을 사용하면 별도의 내보내기 단계 없이 [`from_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel.from_pretrained)로 Hub 체크포인트를 불러올 수 있습니다.

`WeightRenaming` 및 [`WeightConverter`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/modeling_utils#transformers.WeightConverter) 규칙을 작성하고 `model_type`에 등록하는 방법은 [동적 가중치 불러오기](weightconverter.md) 가이드를 참고하세요.

## 다음 단계

- [모델 구조 규칙](modeling_rules.md)은 모든 `modeling_*.py`, `modular_*.py`, `configuration_*.py` 파일에 적용되는 정적 규칙입니다. PR을 열기 전에 `make typing`을 실행해 확인하세요.
- [비전 처리 구성 요소 추가하기](add_vision_processing_components.md)는 멀티모달 모델의 이미지 프로세서, 비디오 프로세서, 프로세서를 추가하는 과정을 안내합니다.
- [독스트링 자동 생성](auto_docstring.md)은 공유 모델 API의 인수 문서를 직접 작성하지 않아도 되도록 `@auto_docstring`을 사용하는 방법을 보여 줍니다.
- [모델 테스트 작성하기](testing.md)는 새 모델의 통합 테스트를 작성하고 로컬에서 실행하는 방법을 다룹니다.
- [풀 리퀘스트 검사](pr_checks.md)는 병합하기 전에 PR이 통과해야 하는 CI 검사와, 이를 로컬에서 재현하고 수정하는 방법을 설명합니다.
