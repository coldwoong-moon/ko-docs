<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/weightconverter | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 동적 가중치 불러오기

체크포인트는 모델이 런타임에 기대하는 것과 일치하지 않는 형식으로 직렬화되는 경우가 많습니다. 일반적인 상황은 다음과 같습니다.

1. **융합된 가중치**: 체크포인트는 별도의 `gate_proj`와 `up_proj` 가중치를 저장하지만, 모델은 효율성을 위해 융합된 `gate_up_proj`를 사용합니다.
2. **MoE 전문가 통합**: 개별 전문가 가중치(`experts.0.weight`, `experts.1.weight`, ...)를 하나의 3D 텐서로 쌓아야 합니다.
3. **이전 이름 체계**: 오래된 체크포인트는 다른 명명 규칙을 사용합니다(예: `LayerNorm.gamma`와 `LayerNorm.weight`).
4. **복합 모델**: 비전-언어 모델에는 각각 자체 체크포인트 규칙이 있는 두 개의 `PreTrainedModel` 서브모듈이 있습니다.
5. **양자화**: 가중치가 역직렬화가 필요한 양자화된 형식으로 저장되어 있을 수 있습니다.

동적 가중치 불러오기는 체크포인트 텐서를 불러올 때 예약된, 되돌릴 수 있는 연산을 적용해 이 문제를 해결합니다. Transformers는 [`WeightConverter`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/modeling_utils#transformers.WeightConverter)와 `WeightRenaming`을 통해 이를 제공합니다. 이들은 하나 이상의 체크포인트 키를 하나 이상의 모델 매개변수에 매핑하는 방법과, 매칭된 텐서에 실행할 조합 가능한 [`ConversionOps`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/modeling_utils#transformers.ConversionOps)를 설명합니다. 이 접근 방식은 새로운 가중치 레이아웃에 맞출 수 있고, 양자화된 전문가 혼합(MoE)을 지원하며, 텐서 병렬 처리와 통합됩니다.

이 가이드에서는 [`WeightConverter`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/modeling_utils#transformers.WeightConverter)를 사용해 텐서를 변환하는 방법을 보여 줍니다. 변환 매핑은 [`conversion_mapping.py`](https://github.com/huggingface/transformers/blob/main/src/transformers/conversion_mapping.py)에 있으며, 등록된 매핑의 키는 `model_type` 문자열(예: `"mixtral"`)이나 클래스 이름(예: `"LlavaModel"`)입니다.

## 전체 불러오기 파이프라인

모든 모델은 동적 가중치 불러오기 시스템을 거칩니다. 변환 매핑은 **그 시스템 안의 선택적 단계**로, 모델의 클래스 이름이나 `model_type`으로 등록된 항목이 있을 때만 활성화됩니다.

```
Checkpoint File → from_pretrained() → convert_and_load_state_dict_in_model()
                                              ↓
                         ┌───────────────────────────────────────────────────────────┐
                         │  For each weight in checkpoint:                           │
                         │  1. Match renamed/processed source key to model parameter │
                         │  2. Shard the weight and send to device (async)           │
                         │  3. Collect tensors with the same source_pattern together │
                         │     (e.g. MoE experts, gate_up_proj)                      │
                         │  4. Apply dequantization/deserialization (if pre-quant)   │
                         │  5. Apply conversion (if defined)                         │
                         │  6. Apply quantization (if enabled and step 4 not used)   │
                         │  7. Set parameter on model                                │
                         └───────────────────────────────────────────────────────────┘
```

| 단계 | 활성화 시점 |
|---|---|
| 동적 불러오기 | 항상, 모든 모델 |
| 변환 매핑 | 모델의 클래스 또는 `model_type`이 `_MODEL_TO_CONVERSION_PATTERN`에 등록된 경우에만 |
| TP 샤딩 | `DistributedConfig(tp_size=N)`을 사용하고 모델에 `base_model_tp_plan`이 있는 경우에만 |
| 역양자화/역직렬화 | 미리 양자화된 체크포인트를 불러올 때만 |
| 양자화 | 양자화 설정이 제공되고 가중치가 미리 양자화되지 않은 경우에만 |

### 밀집 모델(예: Llama)

대부분의 밀집 모델은 체크포인트 형식이 모델 형식과 직접 일치하므로 변환 매핑이 필요하지 않습니다. 일부 모델은 여전히 이름 변경이 필요할 수 있습니다(예: 이전 명명 규칙). TP 샤딩은 활성화되어 있으면 여전히 적용됩니다.

```
Checkpoint:                             Model:
model.layers.0.self_attn.q_proj.weight  →  model.layers.0.self_attn.q_proj.weight
model.layers.0.self_attn.k_proj.weight  →  model.layers.0.self_attn.k_proj.weight
model.layers.0.mlp.gate_proj.weight     →  model.layers.0.mlp.gate_proj.weight
model.layers.0.mlp.up_proj.weight       →  model.layers.0.mlp.up_proj.weight
model.layers.0.mlp.down_proj.weight     →  model.layers.0.mlp.down_proj.weight
```

오래된 체크포인트는 이전 명명 규칙을 사용할 수 있으며, 이는 모든 모델에 적용되는 기본 제공 이름 변경으로 처리됩니다.

```
Checkpoint:                          Model:
LayerNorm.gamma              →       LayerNorm.weight
LayerNorm.beta               →       LayerNorm.bias
```

### MoE 모델(예: Mixtral)

MoE 모델은 체크포인트 형식이 모델 형식과 다릅니다. 변환 매핑은 별도의 전문가 가중치를 융합된 3D 텐서로 변환하고, TP 샤딩은 변환 후에 적용됩니다.

```
Checkpoint:                              Model:
experts.0.w1.weight  ─┐
experts.1.w1.weight   │ MergeModulelist
...                   ├───────────────→  experts.gate_up_proj (8, hidden, 2*intermediate)
experts.0.w3.weight   │ + Concatenate
experts.1.w3.weight  ─┘
```

### 복합 모델(예: 비전-언어)

`PreTrainedModel`은 다른 `PreTrainedModel` 서브모듈을 포함할 수 있습니다. 각 하위 모델에는 클래스 이름이나 `model_type`으로 등록된 자체 변환 매핑이 있을 수 있습니다. 부모 모델을 불러올 때 `get_model_conversion_mapping`은 하위 모델을 깊이 우선 순서로 순회하고, 매핑을 수집하고, `scope_prefix`를 통해 각 변환의 **범위를** 해당 서브모듈의 경로로 **자동으로 지정합니다**.

```
Composite model:                              Per-submodel mappings (auto-scoped):
LlavaForConditionalGeneration
├── vision_model: SiglipVisionModel    →     SiglipVisionModel mapping (scope="vision_model")
└── language_model: LlamaForCausalLM   →     LlamaForCausalLM mapping  (scope="language_model")
```

`scope_prefix`는 서브모듈의 점 표기 경로(`"vision_model"`, `"language_model.model"` 등)입니다. 범위가 지정된 변환은 `f"{scope_prefix}."`로 시작하는 키에만 실행됩니다. 접두사는 패턴 매칭 전에 제거되고 치환 후에 다시 붙으므로, 각 하위 모델의 매핑은 마치 그것이 루트인 것처럼 *하위 모델을 기준으로* 작성합니다.

## 아키텍처

이 시스템은 [`core_model_loading.py`](https://github.com/huggingface/transformers/blob/main/src/transformers/core_model_loading.py)에 정의된 몇 가지 핵심 구성 요소를 중심으로 구축되었습니다.

**1단계: 키별 처리**(체크포인트 키를 순회)

1. **변환 리스트를 한 번 순회**합니다. 일치하는 모든 `WeightRenaming`이 실행되고(예: `block_sparse_moe` → `mlp`), **최대 하나의** [`WeightConverter`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/modeling_utils#transformers.WeightConverter)가 키를 차지할 수 있습니다(예: `experts.*.w1.weight`).
2. `ThreadPoolExecutor`를 통해 비동기로 **샤딩(TP)하고 디바이스로 보냅니다**.
3. `source_pattern`이 같은 텐서를 함께 **수집**합니다(예: 모든 MoE 전문가 가중치, 게이트 + 업 투영).

**2단계: 매핑별 처리**(수집된 매핑을 순회)

1. **역양자화/역직렬화**합니다(미리 양자화된 체크포인트만).
2. **[`ConversionOps`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/modeling_utils#transformers.ConversionOps) 체인을 적용**합니다. `Chunk`, `Concatenate`, `MergeModulelist`, `Transpose` 등입니다.
3. 즉석에서 **양자화**합니다(미리 양자화되지 않은 경우).
4. 모델에 **매개변수를 설정**합니다.

### WeightTransform

패턴 매칭과 텐서 수집을 처리하는 기본 클래스입니다.

- **패턴 컴파일**: 소스 패턴은 `re.search()`로 매칭하는 완전한 정규 표현식입니다. `*` 와일드카드는 인덱싱할 수 있는 모든 구성 요소와 일치하며, 배치 연산을 위해 일치하는 모든 항목을 함께 묶습니다.
- **캡처 그룹과 역참조**: 이름을 바꿀 때 하위 문자열(예: 레이어 인덱스)을 유지하기 위해 소스 패턴의 캡처 그룹을 대상 패턴에서 `\1`, `\2`, ...로 참조할 수 있습니다.
- **범위 지정**: `scope_prefix`(`get_model_conversion_mapping`이 하위 모델마다 자동으로 설정)는 변환을 해당 경로 아래의 키로 제한합니다. 접두사는 매칭 전에 제거되고 치환 후에 다시 붙습니다.
- **키 이름 변경**: `rename_source_key()`는 (범위 처리와 함께) 정규식을 적용하고, 어떤 변환기가 키를 차지했는지 로더가 알 수 있도록 `(renamed_key, source_pattern)`을 반환합니다.
- **텐서 수집**: `add_tensor()`는 하나의 변환에 필요한 모든 텐서(예: 모든 MoE 전문가 가중치)가 연산 체인이 실행되기 전에 함께 묶이도록, 확정된 텐서(또는 `Future`)를 `source_pattern` 아래에 모읍니다.
- **가역성**: `reverse_transform()`은 소스 ↔ 대상 패턴을 맞바꾸고 각 연산을 반전하므로, 같은 리스트를 뒤집으면 저장에 사용할 수 있습니다.
- **추적**: `was_used()`는 불러오는 동안 변환이 실제로 어떤 키와 일치했는지 보고합니다. 전단사가 아닌 이름 변경(예: 이미 있을 수 있는 접두사를 추가하는 `PrefixChange`)을 저장할 때 대칭적으로 다시 적용하려면 이것이 필요합니다.

### WeightRenaming

`WeightRenaming`은 텐서 연산 없이 키 이름만 바꾸는 특화된 `WeightTransform`입니다. [`WeightConverter`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/modeling_utils#transformers.WeightConverter)와 달리 `WeightRenaming`은 키를 **차지하지** 않으므로 여러 이름 변경을 자유롭게 연결할 수 있습니다. 불러오기 경로에서는 모든 이름 변경이 변환기 전에 실행되고, 저장 경로(반전된 리스트)에서는 반전된 모든 이름 변경이 반전된 변환기 뒤에 실행됩니다. 위의 순서 규칙을 참고하세요.

```py
# Legacy checkpoint compatibility
WeightRenaming("LayerNorm.gamma", "LayerNorm.weight")

# Module path changes
WeightRenaming(".block_sparse_moe.", ".mlp.")
```

`PrefixChange`는 경로 구성 요소 전체를 제거하거나 추가하는 일반적인 경우를 위해 `WeightRenaming`을 감싼 상위 수준 래퍼입니다. 선택적인 `model_prefix`는 연산의 범위를 해당 네임스페이스 아래의 키로 지정합니다.

```py
# "model.layers.bad_prefix.weight" → "model.layers.weight"
PrefixChange(prefix_to_remove="bad_prefix", model_prefix="model.layers")
# "layers.0.weight" → "model.layers.0.weight"
PrefixChange(prefix_to_add="model")
```

### WeightConverter

[`WeightConverter`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/modeling_utils#transformers.WeightConverter)는 수집된 텐서에 작용하는 [`ConversionOps`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/modeling_utils#transformers.ConversionOps) 체인으로 `WeightTransform`을 확장합니다. 지원되는 네 가지 카디널리티는 다음과 같습니다.

| 카디널리티 | 소스 패턴 | 대상 패턴 | 일반적인 연산 |
|---|---|---|---|
| 일대일 | 1 | 1 | `Transpose`, [`PermuteForRope`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/modeling_utils#transformers.PermuteForRope) |
| 일대다 | 1 | >1 | [`Chunk`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/modeling_utils#transformers.Chunk)(예: `qkv_proj` 풀기) |
| 다대일 | >1 | 1 | [`Concatenate`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/modeling_utils#transformers.Concatenate), [`MergeModulelist`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/modeling_utils#transformers.MergeModulelist)(예: 전문가 융합) |
| 다대다 | >1 | >1 | 명시적으로 지원하는 연산만(예: `ErnieFuseAndSplitTextVisionExperts`) |

```python
WeightConverter(
    source_patterns=[".experts.*.w1.weight", ".experts.*.w3.weight"],
    target_patterns=".experts.gate_up_proj",
    operations=[MergeModulelist(dim=0), Concatenate(dim=1)],
)
```

`WeightConverter`도 되돌릴 수 있습니다. `reverse_transform()`은 소스 ↔ 대상을 맞바꾸고 각 연산을 그 `reverse_op`로 대체하므로, 등록된 변환 매핑은 구조상 양방향입니다(불러올 때는 리스트를 그대로, 저장할 때는 뒤집어 사용).

### 이름 변경과 변환기의 순서 지정

`WeightRenaming` 항목을 `WeightConverter` 항목보다 먼저 나열하고, 리프가 서로 겹치지 않게 하세요. 이름 변경은 변환기가 소비하는 키를 정규화하지만, 변환기가 만드는 리프를 대상으로 하지는 않습니다. 저장 경로는 이에 의존해 매핑을 두 단계(변환기 반전, 그다음 이름 변경 반전)로 반전합니다.

변환 리스트는 체크포인트 키마다 한 번씩 순서대로 순회합니다. 각 키에 대해 다음을 수행합니다.

- 일치하는 모든 `WeightRenaming`이 실행되며, 여러 이름 변경을 연결할 수 있습니다.
- 처음으로 일치하는 `WeightConverter`가 키를 **차지**합니다. 이후의 변환기는 건너뜁니다. 이렇게 하면 병합/분할 단계에서 텐서가 하나의 변환기로만 라우팅되며, 의도가 겹치는 두 변환기가 설정 오류인 이유이기도 합니다.

```python
weight_mapping = [
    WeightRenaming("^old_prefix", "encoder"),              # rename runs always
    WeightConverter(                                       # converter claims the key
        "attn.qkv_proj.weight",
        ["attn.q_proj.weight", "attn.k_proj.weight", "attn.v_proj.weight"],
        operations=[Chunk(dim=0)],
    ),
]
# Load:  "old_prefix.attn.qkv_proj.weight"
#   → WeightRenaming  → "encoder.attn.qkv_proj.weight"
#   → WeightConverter → "encoder.attn.{q,k,v}_proj.weight"
#
# Save: list reversed, each transform inverted:
#   → rev(WeightConverter) repacks QKV → "encoder.attn.qkv_proj.weight"
#   → rev(WeightRenaming)  fixes prefix → "old_prefix.attn.qkv_proj.weight"
```

## 변환 연산

[`WeightConverter`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/modeling_utils#transformers.WeightConverter) 클래스에는 체크포인트 소스 텐서를 모델 대상 텐서로 변환하기 위해 [`from_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel.from_pretrained)를 호출할 때 실행되는 여러 연산이 있습니다.

연산은 완전히 되돌릴 수 있습니다. 저장할 때는 변환을 되돌려 원래 체크포인트를 반환하므로 여러 프레임워크를 오가며 쉽게 작업할 수 있습니다.

| 연산 | 역연산 |
|---|---|
| [`Chunk(dim)`] | [`Concatenate(dim)`] |
| [`Concatenate(dim)`] | [`Chunk(dim)`] |
| [`MergeModulelist(dim)`] | [`SplitModulelist(dim)`] |
| [`SplitModulelist(dim)`] | [`MergeModulelist(dim)`] |
| [`Transpose(d0, d1)`] | [`Transpose(d1, d0)`] |
| [`PermuteForRope()`] | [`PermuteForRope()`] |
| [`Conv3dToLinear(...)`] | [`LinearToConv3d(...)`] |

### Chunk

[`Chunk`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/modeling_utils#transformers.Chunk) 연산은 텐서를 한 차원을 따라 같은 크기의 부분으로 나눕니다. 예를 들어 모델이 하나의 텐서 대신 Q, K, V를 별도의 텐서 세 개로 기대하는 경우에 사용합니다.

```py
WeightConverter(
    "self_attn.qkv_proj",
    ["self_attn.q_proj", "self_attn.k_proj", "self_attn.v_proj"],
    operations=[Chunk(dim=0)],
)
```

### Concatenate

[`Concatenate`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/modeling_utils#transformers.Concatenate) 연산은 별도의 텐서를 하나의 텐서로 융합합니다. 예를 들어 모델이 별도의 텐서 대신 Q, K, V를 하나의 텐서로 기대하는 경우에 사용합니다.

```py
WeightConverter(
    ["self_attn.q_proj", "self_attn.k_proj", "self_attn.v_proj"],
    "self_attn.qkv_proj",
    operations=[Concatenate(dim=0)],
)
```

### MergeModulelist

[`MergeModulelist`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/modeling_utils#transformers.MergeModulelist)는 2D 텐서의 리스트를 하나의 3D 텐서로 병합합니다. 예를 들어 [`MergeModulelist`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/modeling_utils#transformers.MergeModulelist)를 [`Concatenate`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/modeling_utils#transformers.Concatenate)와 조합해 MoE의 전문가를 쌓고 하나의 텐서로 묶을 수 있습니다.

```py
WeightConverter(
    ["block_sparse_moe.experts.*.w1.weight", "block_sparse_moe.experts.*.w3.weight"],
    "mlp.experts.gate_up_proj",
    operations=[MergeModulelist(dim=0), Concatenate(dim=1)],
)
```

### SplitModulelist

[`SplitModulelist`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/modeling_utils#transformers.SplitModulelist)는 3D 텐서를 다시 2D 텐서의 리스트로 나눕니다. 예를 들어 쌓인 전문가를 다시 개별 전문가로 나눌 수 있습니다.

```py
WeightConverter(
    "mlp.experts.down_proj",
    "block_sparse_moe.experts.*.w2.weight",
    operations=[SplitModulelist(dim=0)],
)
```

### PermuteForRope

[`PermuteForRope`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/modeling_utils#transformers.PermuteForRope)는 인터리브된 형식의 가중치를 sin/cos 형식을 사용하도록 변환합니다. 예를 들어 [`Chunk`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/modeling_utils#transformers.Chunk)를 [`PermuteForRope`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/modeling_utils#transformers.PermuteForRope)와 조합해 융합된 QKV 텐서를 나누고 Q와 K에 sin/cos RoPE 순열을 적용할 수 있습니다.

```py
WeightConverter(
    ["model.layers.*.self_attn.qkv_proj.weight"],
    [
        "model.layers.*.self_attn.q_proj.weight",
        "model.layers.*.self_attn.k_proj.weight",
        "model.layers.*.self_attn.v_proj.weight",
    ],
    operations=[Chunk(dim=0), PermuteForRope()],
)
```

### Transpose

`Transpose`는 텐서의 차원을 맞바꿉니다. 서로 다른 규칙 사이에서 가중치 레이아웃을 변환할 때 유용합니다.

```py
WeightConverter(
    source_patterns="mlp.gate.weight",
    target_patterns="mlp.text_moe.gate.weight",
    operations=[Transpose(dim0=0, dim1=1)],
)
```

## 연산 연결

연산을 연결해 복잡한 변환을 수행할 수 있습니다. 연산은 순서대로 실행되며, 각 연산의 출력이 다음 연산의 입력이 됩니다.

### 예: Mixtral MoE 변환

```python
WeightConverter(
    source_patterns=[
        ".experts.*.w1.weight",  # gate_proj per expert
        ".experts.*.w3.weight",  # up_proj per expert
    ],
    target_patterns=".experts.gate_up_proj",
    operations=[
        MergeModulelist(dim=0),  # Stack all experts: (n_experts, in, out)
        Concatenate(dim=1),      # Fuse gate+up: (n_experts, in, 2*out)
    ],
)
```

**데이터 흐름:**

```
Input:
  ".experts.*.w1.weight": [tensor_0, tensor_1, ..., tensor_7]  # 8 experts
  ".experts.*.w3.weight": [tensor_0, tensor_1, ..., tensor_7]  # 8 experts

After MergeModulelist(dim=0):
  ".experts.*.w1.weight": (8, 4096, 14336)  # stacked gate
  ".experts.*.w3.weight": (8, 4096, 14336)  # stacked up

After Concatenate(dim=1):
  ".experts.gate_up_proj": (8, 4096, 28672)  # fused gate_up
```

### 패턴 매칭 규칙

- 소스 패턴은 `re.search()`로 평가하는 완전한 정규식입니다. `^`는 **범위가 지정된** 키의 시작 부분(`scope_prefix` 제거 후)에 고정됩니다.
- `*`는 일치하는 모든 텐서를 같은 소스 패턴 아래에 수집하는 인덱스별 와일드카드입니다(올바르게 연결되도록 체크포인트 순서 유지).
- 원래 키의 일부(예: 레이어 인덱스)를 유지하기 위해 소스 패턴의 캡처 그룹을 대상 패턴에서 `\1`, `\2`, ...로 참조할 수 있습니다.
- 범위가 지정된 변환(`scope_prefix` 설정)은 `f"{scope_prefix}."`로 시작하는 키와만 일치합니다.

## 변환 매핑 등록하기

변환 리스트는 문자열 키, 즉 `model_type`(예: `"mixtral"`)이나 클래스 이름(예: `"LlavaModel"`)에 등록합니다.

```python
from transformers.conversion_mapping import register_checkpoint_conversion_mapping

register_checkpoint_conversion_mapping(
    "my_model_type",
    [
        WeightRenaming(".old.", ".new."),
        WeightConverter(
            ".experts.*.w1.weight",
            ".experts.gate_proj",
            operations=[MergeModulelist(dim=0)],
        ),
    ],
)
```

### 조회 규칙

`get_model_conversion_mapping`이 `PreTrainedModel`을 처리할 때 모든 하위 `PreTrainedModel`을 DFS 순서로 방문합니다(`PreTrainedModel` 인스턴스로 필터링한 `nn.Module.named_modules()`). 각 하위 모델은 두 단계로 결정됩니다. 먼저 사용자 지정 코드 필터가 실행되고, 그다음 등록된 매핑을 조회합니다.

사용자 지정 코드 모델은 조회가 일어나기 전에 건너뜁니다. [`is_custom_code`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel.is_custom_code)가 `True`를 반환하면 하위 모델은 사용자 지정 코드로 간주되며, 여기에는 `trust_remote_code=True`로 Hub에서 불러온 모델과 Transformers에 없는 모든 모델 클래스가 포함됩니다. 사용자 지정 코드 모델은 클래스 이름이나 `model_type`이 네이티브 모델과 충돌할 수 있으므로 변환 매핑을 상속하지 않습니다. 예를 들어 `model_type="mixtral"`로 설정한 사용자 지정 아키텍처는 Mixtral의 기본 제공 전문가 융합 변환을 적용받지 않습니다.

!!! important

    변환 매핑을 적용하려면 `register_checkpoint_conversion_mapping`으로 사용자 지정 코드 모델을 명시적으로 등록하세요. 등록하면 클래스 이름이나 `model_type`이 사용자가 등록한 매핑 집합에 추가되므로, 모델은 사용자 지정 코드 건너뛰기에서 제외되고 아래의 일반 조회를 거칩니다.


사용자 지정 코드 필터를 통과한 각 하위 모델에 대해 다음을 수행합니다.

1. **클래스 이름 조회를 먼저 시도**하고 그다음 `model_type`을 조회합니다. 같은 모듈에 둘 다 등록되어 있으면 **클래스 이름 매핑이 우선**하고 그 모듈에서 `model_type` 매핑은 무시됩니다. 이를 통해 작업 헤드(예: `LlavaForConditionalGeneration`)가 공유 `model_type` 기준(`"llava"`)을 재정의할 수 있습니다.
2. 선택된 매핑의 `scope_prefix`는 서브모듈의 점 표기 경로로 설정됩니다(루트는 `""`).
3. **조상 기반 중복 제거**가 매핑을 유지할지 결정합니다.
    - **조상** 경로가 이미 같은 식별자(클래스 이름 또는 `model_type`)를 차지했다면 서브모듈을 **건너뜁니다**. 조상의 범위가 없거나 더 상위 범위인 매핑이 이미 이 하위 트리를 다룹니다.
    - **형제**만 차지했다면 서브모듈은 자체 `scope_prefix`로 **유지됩니다**. 각 형제는 범위가 지정된 자체 매핑을 받습니다.

클래스 이름과 `model_type`의 확인된 목록은 따로 추적되며, 한 가지 미묘한 점이 있습니다. 모듈이 **클래스 이름을 통해** 매칭되면 그 `model_type`은 확인된 목록에 추가되지 *않습니다*. `model_type`은 같지만 클래스별 매핑이 없는 다른 모듈(예: `DetrForSegmentation` 아래의 `DetrModel`)이 `model_type` 조회로 계속 도달할 수 있게 하기 위해서입니다.

### 클래스 기반 매핑과 `model_type` 별칭

두 방식은 `_MODEL_TO_CONVERSION_PATTERN`에 함께 존재합니다.

```python
_MODEL_TO_CONVERSION_PATTERN = {
    # model_type aliases (lookup by config.model_type)
    "minimax": "mixtral",
    "qwen3_moe": "qwen2_moe",
    "mistral3": "llava",
    # class-name aliases (lookup by type(submodule).__name__)
    "PaliGemmaModel": "LlavaModel",
    "MaskFormerDetrDecoder": "DetrModel",
    ...
}
```

`model_type`은 공유하지만 특정 클래스에 다른 동작이 필요하면 클래스 이름 키를 사용하는 것이 좋습니다.

## 텐서 병렬 처리 통합

동적 불러오기 시스템은 `src/transformers/integrations/tensor_parallel.py`에 정의된 `TensorParallelLayer` 계층을 통해 텐서 병렬 처리(TP)와 통합됩니다.

TP가 활성화되면 텐서는 구체화된 후가 아니라 구체화되는 **동안** 샤딩됩니다. 즉, 각 랭크는 필요한 텐서 부분만 불러옵니다.

```python
def spawn_tp_materialize(thread_pool, tensor, sharding_method, tensor_idx, device, dtype):
    def _job():
        return sharding_method.shard_tensor(tensor, tensor_idx=tensor_idx, device=device, dtype=dtype)
    return thread_pool.submit(_job)
```

### 사용할 수 있는 병렬 방식

| 방식 | 가중치 샤딩 차원 | 설명 |
|---|---|---|
| `colwise` | -2 | 열 방향: 출력 특징 샤딩 |
| `rowwise` | -1 | 행 방향: 입력 특징 샤딩 |
| `packed_colwise` | -2 | 융합된 가중치용(gate_up_proj) |
| `packed_rowwise` | -1 | 융합된 가중치용 |
| `embedding_rowwise` | 0 | 어휘 병렬 처리 |
| `grouped_gemm` | 0 | MoE용 전문가 병렬 처리 |
| `sequence_parallel` | None | 가중치 샤딩 없음 |

### 패킹된 가중치 처리

`gate_up_proj` 같은 융합된 가중치를 올바르게 샤딩하려면 특별한 주의가 필요합니다.

```python
def get_packed_weights(param, empty_param, device_mesh, rank, dim):
    """
    Interleaves gate and up shards correctly.

    Packed tensor: [G0 G1 G2 G3 | U0 U1 U2 U3]

    With TP=2:
    - Rank 0 gets: [G0 G1 | U0 U1]
    - Rank 1 gets: [G2 G3 | U2 U3]
    """
```

TP 연산은 `WeightTransform`에 저장되고 변환 연산 뒤에 적용됩니다.

```python
if matched_tp_pattern := tp_plan_alt.search(renamed_key):
    tp_layer = ALL_PARALLEL_STYLES[model.tp_plan[matched_tp_pattern]]
    mapping.distributed_operation = tp_layer(
        device_mesh=device_mesh,
        rank=device_mesh.get_local_rank(),
        empty_param=empty_param.clone()
    )
```

## 양자화 통합

양자화는 체크포인트가 이미 양자화되어 있는지에 따라 두 가지 방식으로 불러오기 파이프라인에 연결됩니다.

- **미리 양자화된 체크포인트**: 양자화기가 양자화된 텐서를 역직렬화하는 [`WeightConverter`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/modeling_utils#transformers.WeightConverter) 인스턴스를 (`get_weight_conversions()`를 통해) 제공합니다. 원하지 않는 캐스팅을 피하기 위해 체크포인트 dtype이 유지됩니다.
- **즉석 양자화**: 양자화기가 변환 연산 뒤에 적용되는 양자화 연산을 제공해 가중치를 불러오면서 양자화합니다.

양자화기는 `get_model_conversion_mapping`의 끝에서 `update_weight_conversions(...)`를 통해 전체 변환 리스트를 다시 작성할 수도 있습니다. 예를 들어 FP8 역양자화기는 기존의 모든 변환기 앞에 `Fp8Dequantize` 연산을 추가해, 전문가 병합/연결 연산이 전문가별 구조를 평탄화하기 *전에* 블록별 스케일이 적용되게 합니다.

## 빠르고 효율적인 모델 불러오기

로더가 연산에 필요한 텐서를 알고 구체화를 지연 방식으로 예약하므로 모델을 더 빠르게, 더 적은 메모리로 불러옵니다.

로더는 패턴 일치를 찾고 텐서를 수집하기 위해 체크포인트를 *한 번* 훑습니다. 텐서를 `Future` 객체로 저장하고, GIL을 막지 않고 비동기로 불러오도록 스레드 풀에 제출합니다. 사용할 수 있는 스레드가 생기는 즉시 매개변수를 불러오기 시작합니다.

시스템에서 다른 무거운 프로세스가 실행 중이라면 여러 스레드가 불러오기를 가속하는 대신 느리게 할 수 있습니다. 이 경우 가중치를 순차적으로 불러오도록 환경 변수 `HF_DEACTIVATE_ASYNC_LOAD=1`을 설정하세요.

!!! note

    매개변수를 비동기로 불러오는 기본 스레드 수는 4개입니다. 여러 불러오기 상황과 하드웨어에서 가장 좋은 절충점입니다. 작업은 대부분 I/O에 좌우되지만, 가속기 하드웨어와 불러올 때 필요한 `dtype`에 따라 `dtype`이 직렬화된 것과 다르면 CPU/GPU에 좌우될 수 있습니다(추가 복사 연산이 필요함).


### 비동기 불러오기와 동기 불러오기

```python
def spawn_materialize(thread_pool, tensor, device, dtype) -> Future | Callable:
    def _job():
        return _materialize_copy(tensor, device, dtype)

    if thread_pool is not None:
        return thread_pool.submit(_job)  # Async: returns Future
    else:
        return _job  # Sync: returns Callable (deferred execution)
```

동기 불러오기는 다음 경우에 사용됩니다.

- `HF_DEACTIVATE_ASYNC_LOAD=1` 환경 변수가 설정되어 있습니다.
- 디스크 오프로딩이 활성화되어 있습니다(메모리 제약 때문에 순차적으로 불러와야 함).
- 즉석 양자화가 활성화되어 있습니다(워커 스레드가 양자화 단계를 앞질러 가는 것을 방지).

### 구체화 흐름

```
1. Checkpoint iteration (Phase 1):
   - For each key, walk the transform list once
   - Submit materialization job to ThreadPoolExecutor
   - Job returns Future (async) or Callable (sync)
   - Collect into the matching WeightConverter / WeightRenaming

2. Per-mapping processing (Phase 2, one mapping at a time):
   - materialize_tensors() waits for this mapping's Futures only
   - Apply conversion operations chain (self.operations)
   - Apply quantization operation (if on-the-fly)
   - Set parameters on model
   - Delete realized tensors immediately

3. Cleanup:
   - Thread pool shutdown (with cancel_futures=True for interrupts)
```

### 메모리 효율성

가중치를 변환할 때 변환기는 필요한 텐서를 아직 불러오지 않았다면 모두 구체화될 때까지 기다립니다. 예를 들어 [`MergeModulelist`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/modeling_utils#transformers.MergeModulelist) 연산은 병합하기 전에 `ModuleList`의 모든 가중치를 불러와야 합니다.

텐서를 연결하려면 임시 사본이 필요하므로, [`MergeModulelist`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/modeling_utils#transformers.MergeModulelist)와 [`Concatenate`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/modeling_utils#transformers.Concatenate) 같은 연산은 변환 중에 기반 텐서의 2배에 해당하는 메모리가 필요합니다. 병합한 뒤에는 결과 텐서만 메모리에 남습니다. 이론적으로 최악의 최대 메모리는 모델 크기에 가장 큰 [`MergeModulelist`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/modeling_utils#transformers.MergeModulelist) 또는 [`Concatenate`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/modeling_utils#transformers.Concatenate) 연산에 필요한 텐서를 더한 값입니다.

이 최악의 경우는 부담이 큰 변환이 실행되기 전에 다른 모든 매개변수를 불러왔을 때만 발생합니다. 두 가지 상황에서 이런 일이 일어납니다.

1. 부담이 큰 변환에 들어가기 전에 모든 매개변수를 비동기로 불러온 경우(스레드 풀이 변환 대기열보다 빨랐음).
2. 부담이 큰 변환이 마지막 변환인 경우.

예를 들어 각 레이어의 전문가에 [`MergeModulelist`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/modeling_utils#transformers.MergeModulelist)를 사용하는 MoE 모델에서 이론적으로 최악의 최대 메모리는 모델 크기에 한 레이어의 전문가를 더한 값입니다.

이런 최악의 경우는 드뭅니다. 실제 최대 메모리는 모델 크기에 가깝게 유지되는 경향이 있습니다.

## 가역성

이 시스템은 역변환으로 모델을 저장하는 것을 지원하므로 왕복 저장/불러오기가 가능합니다. 저장은 위의 순서 규칙에 따라 두 단계로 실행됩니다. 먼저 반전된 변환기(각 텐서는 최대 하나와 일치), 그다음 반전된 이름 변경입니다.

```python
def revert_weight_conversion(model, state_dict):
    """Applies reverse conversions for saving."""
    weight_conversions = getattr(model, "_weight_conversions", None)

    # Reverse all transforms
    reverse_weight_conversion = [
        conversion.reverse_transform() for conversion in weight_conversions
    ]

    # Apply in reverse
    for first_param_name, reversed_converter in conversion_mapping.items():
        realized_value = reversed_converter.convert(first_param_name, model=model)
```

불러올 때 사용한 변환 리스트는 모델에 `_weight_conversions`로 캐시됩니다(실제로 실행된 항목만 유지되므로 `PrefixChange` 같은 전단사가 아닌 이름 변경도 대칭적으로 올바르게 다시 적용됨). `from_pretrained` 없이 모델을 인스턴스화했다면(따라서 `_weight_conversions`가 없다면) `revert_weight_conversion`은 `get_model_conversion_mapping`으로 매핑을 다시 계산하는 방식으로 폴백하고, 거기서 `PrefixChange`를 모두 뺍니다(원래 체크포인트에 접두사가 있었는지 알 수 없음).

대상 패턴에는 반대 방향을 위해 처리해야 하는 정규식 요소가 있을 수 있습니다.

```python
def process_target_pattern(pattern: str) -> tuple[str, str | None]:
    """
    - Removes `^` and `$` anchors
    - Removes negative lookahead/lookbehind
    - Detects capturing groups, replaces with \1
    """
```

## 실제 예제

### Mixtral 방식 MoE

**체크포인트 형식:**

```
model.layers.0.block_sparse_moe.experts.0.w1.weight  # gate per expert
model.layers.0.block_sparse_moe.experts.0.w2.weight  # down per expert
model.layers.0.block_sparse_moe.experts.0.w3.weight  # up per expert
...
model.layers.0.block_sparse_moe.experts.7.w1.weight
```

**모델 형식:**

```
model.layers.0.mlp.experts.gate_up_proj  # (8, 4096, 28672)
model.layers.0.mlp.experts.down_proj     # (8, 14336, 4096)
```

**변환 매핑**(`conversion_mapping.py`에서 가져옴):

```python
"mixtral": [
    WeightRenaming(".block_sparse_moe.", ".mlp."),
    WeightConverter(
        source_patterns=[".experts.*.w1.weight", ".experts.*.w3.weight"],
        target_patterns=".experts.gate_up_proj",
        operations=[MergeModulelist(dim=0), Concatenate(dim=1)],
    ),
    WeightConverter(
        source_patterns=[".experts.*.w2.weight"],
        target_patterns=".experts.down_proj",
        operations=[MergeModulelist(dim=0)],
    ),
],
```

### 복합 비전-언어 모델(Gemma3)

Gemma3은 "헤드 모델과 기본 모델의 접두사 로직이 다른" 전형적인 구성입니다. 두 개의 항목이 등록되어 있습니다(여기서는 공유 `"llava"` / `"LlavaModel"` 리스트를 가리키는 별칭을 통해).

```python
# model_type: applies to Gemma3ForConditionalGeneration / Gemma3ForSequenceClassification
"gemma3": "llava"           # → adds "model." in front of language_model / vision_tower / ...

# class:    applies to the inner Gemma3Model only
"Gemma3Model": "LlavaModel"  # → minimal rename inside the already-prefixed namespace
```

`Gemma3ForConditionalGeneration`의 DFS 순회:

1. 루트: 클래스 조회는 실패하고(`Gemma3ForConditionalGeneration`은 등록되지 않음) model_type 조회는 성공합니다(`"gemma3"`) → 접두사를 다시 쓰는 `"llava"` 변환이 **범위 없이** 추가되어 `language_model`, `vision_tower`, `multi_modal_projector`를 `model.*` 아래에 둡니다.
2. 내부 `model: Gemma3Model`: **클래스 조회가 성공합니다**(`Gemma3Model` → `LlavaModel`) → 범위가 `"model"`로 지정된 `LlavaModel` 매핑만 적용됩니다. 훨씬 더 넓은 `"gemma3"`(=`"llava"`) 접두사 이름 변경은 여기서 다시 적용되지 **않으며**, 이것이 바로 원하는 동작입니다. 내부 모델은 접두사가 이미 올바른 네임스페이스에 있기 때문입니다.

모든 Llava 계열 VLM(`PaliGemma`, `InternVL`, `Mistral3`, ...)이 같은 형태의 쌍을 사용합니다. model_type 항목은 헤드 모델의 접두사 수정을 처리하고, 클래스 항목은 내부 기본 모델의 매핑을 최소한으로 유지합니다.

### 헤드별 재정의가 있는 더 깊은 중첩(DETR)

`DetrForSegmentation`은 두 단계로 중첩된 구조 위에 헤드별 재정의를 얹은 예를 보여 줍니다.

```
DetrForSegmentation                  (class registered: segmentation-only renames)
├── detr: DetrForObjectDetection     (no mapping; just walked through)
│   └── model: DetrModel             (class registered: shared base transforms)
│       └── backbone, encoder, ...
└── mask_head, bbox_attention        (head-specific weights)
```

두 개의 매핑이 관련됩니다(등록된 키마다 하나).

```python
"DetrModel":           [WeightRenaming("backbone.conv_encoder", "backbone"), ...]      # shared base
"DetrForSegmentation": [WeightRenaming("mask_head.lay1", "mask_head.conv1.conv"), ...] # head-specific
```

DFS 순회:

1. 루트 `DetrForSegmentation`이 클래스로 매칭됨 → 분할 이름 변경이 **범위 없이** 추가됩니다.
2. `detr: DetrForObjectDetection`은 등록되지 않음 → 변환이 추가되지 않고 DFS가 그 안으로 계속 진행합니다.
3. `detr.model: DetrModel`이 클래스로 매칭됨 → 기본 변환이 `scope_prefix="detr.model"`과 함께 추가됩니다.

그래서 `DetrForObjectDetection`에는 자체 매핑이 필요하지 않습니다. 하위 트리에서 유일하게 등록된 매핑(`DetrModel`)의 범위가 올바른 경로로 자동 지정되기 때문입니다.

클래스를 키로 하는 별칭은 추가 등록 없이 기본 매핑을 재사용합니다. `"MaskFormerDetrDecoder": "DetrModel"`은 `MaskFormer` 디코더가 자체 클래스 이름으로 같은 변환을 사용하게 합니다.

### 사용자 지정 연산(ERNIE 4.5 VL MoE)

기본 제공 연산으로 충분하지 않으면 사용자 지정 [`ConversionOps`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/modeling_utils#transformers.ConversionOps) 서브클래스를 만들 수 있습니다. 예를 들어 ERNIE 4.5 VL MoE는 공유 전문가 리스트를 텍스트와 비전 모달리티 사이에 나누어야 하는데, 이는 기본 제공 연산 하나로 처리할 수 없습니다. 사용자 지정 `ErnieFuseAndSplitTextVisionExperts` 연산은 전문가를 두 대상 키에 걸쳐 나누고 다시 쌓습니다.

```python
"ernie4_5_vl_moe": [
    WeightRenaming("vision_model", "vision_tower"),
    WeightConverter(
        source_patterns=["experts.*.down_proj.weight"],
        target_patterns=[
            "text_moe.experts.down_proj",
            "vision_moe.experts.down_proj",
        ],
        operations=[ErnieFuseAndSplitTextVisionExperts(stack_dim=0, concat_dim=1)],
    ),
],
```

왕복 저장/불러오기를 지원하려면 사용자 지정 연산은 `convert()`와 `reverse_op` 프로퍼티를 구현해야 합니다.

### 모델 유형 별칭

많은 모델이 변환 패턴을 공유합니다.

```python
_MODEL_TO_CONVERSION_PATTERN = {
    "mixtral": "mixtral",
    "minimax": "mixtral",
    "qwen2_moe": "qwen2_moe",
    "deepseek_v2": "qwen2_moe",
    "deepseek_v3": "qwen2_moe",
    "qwen3_moe": "qwen2_moe",
    "olmoe": "qwen2_moe",
    ...
}
```

## 동적 불러오기 구성 요소 재사용하기

동적 가중치 불러오기는 전체 모델 체크포인트에만 국한되지 않습니다. 체크포인트 키가 매개변수에 매핑되는 방식을 설명할 수 있고 대상 모듈이 존재하기만 하면, 같은 구성 요소로 *어떤* 가중치 집합이든 불러올 수 있습니다.

개략적으로 계약은 다음과 같습니다.

1. **모델 네임스페이스를 준비합니다.** 불러오려는 모듈/매개변수가 있고 매핑이 대상으로 삼을 이름으로 되어 있는지
    확인하세요. 어댑터라면 불러오기 전에 어댑터 모듈이 존재하도록 `inject_adapter_in_model(...)`을 호출해야
    합니다. 사용자 지정 헤드나 추가 모듈이라면 먼저 모델에 인스턴스화하세요.
2. **가중치를 매핑하는 방법을 설명합니다.** [`WeightConverter`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/modeling_utils#transformers.WeightConverter) 또는 `WeightRenaming`을 사용해 변환/이름 변경
    리스트를 만드세요(예: `_build_peft_weight_mapping(...)` 같은 헬퍼에서). 여기서 모델 네임스페이스에 맞게
    체크포인트 키를 변환하고, 나누고, 병합하고, 이름을 바꾸는 방법을 표현합니다.
    주로 세 가지를 할 수 있습니다.

    - 변환기 리스트에 연산 추가: `WeightConverter`가 수집한 가중치를 제외한 모든 가중치에 적용됩니다. 일반적으로 `WeightRenaming` 연산이어야 합니다
    - 각 변환기의 연산 리스트에 연산 추가: `Quantization`에서 일어나는 일로, 모든 `WeightConverter`의 연산 리스트 뒤에 양자화 연산을 추가하기만 합니다.
    - 연산을 사용자 지정 연산으로 대체/매핑: `peft`에서 일어나는 일입니다. 예를 들어 `mixtral`의 `Concatenate` 연산을 (PEFT에 정의된) `PeftConcatenate`로 대체합니다. 이렇게 하면 어댑터 체크포인트를 읽을 때 연결할 가중치가 수집되고 `peft`에 맞는 형식이 됩니다
3. **불러오기 + 마무리 + 보고.** 핵심 로더를 사용해 변환을 수행하고 텐서를 채운 다음, 마무리하고 결과를
    로깅합니다. 구체적인 흐름은 다음과 같습니다.

    - `LoadStateDictConfig(...)` + `_load_pretrained_model(...)`로 불러오고 변환합니다.
    - `_finalize_load_state_dict(...)`로 누락되거나 일치하지 않는 텐서를 `meta`에서 옮기고, 초기화하고, 가중치를 묶습니다.
    - `log_state_dict_report(...)`로 누락되었거나 예상하지 못했거나 일치하지 않는 키(및 변환 오류)를 보고합니다.

이런 API는 사용자 지정 코드와 사용자 지정 가중치 형식을 처리할 수 있게 하는 동시에, `transformers` API의 가장 효율적인 가중치 불러오기와 샤딩, 그리고 편의성을 누릴 수 있도록 공개되어 있습니다!

## 주요 파일 참조

| 파일 | 용도 |
|---|---|
| `src/transformers/core_model_loading.py` | 핵심 불러오기 로직, `WeightConverter`, `WeightRenaming`, `ConversionOps` |
| `src/transformers/conversion_mapping.py` | 기본 제공 매핑과 하위 모델별 조합(`get_model_conversion_mapping`) |
| `src/transformers/integrations/tensor_parallel.py` | TP 샤딩 클래스와 유틸리티 |
| `src/transformers/quantizers/base.py` | 양자화 훅과 기본 클래스 |
