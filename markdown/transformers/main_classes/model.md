<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 모델

기본 클래스 [`PreTrainedModel`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel)은 로컬 파일이나 디렉터리에서, 또는 라이브러리가 제공하는 사전 학습된 모델 설정(HuggingFace 허브에서 내려받음)에서 모델을 불러오고 저장하는 공통 메서드를 구현합니다.

[`PreTrainedModel`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel)은 모든 모델에 공통된 다음과 같은 몇 가지 메서드도 구현합니다.

- 어휘에 새 토큰이 추가되면 입력 토큰 임베딩의 크기를 조정

각 모델에 공통된 다른 메서드는 [`ModuleUtilsMixin`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.modeling_utils.ModuleUtilsMixin)과 [`GenerationMixin`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/text_generation#transformers.GenerationMixin)에 정의되어 있습니다.

## PreTrainedModel


### `transformers.PreTrainedModel` {#transformers.PreTrainedModel}

```python
class transformers.PreTrainedModel(config: PreTrainedConfig, *inputs, **kwargs)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/modeling_utils.py#L1069)

모든 모델의 기본 클래스입니다.

[`PreTrainedModel`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel)은 모델의 설정을 저장하고, 모델을 불러오고 내려받고 저장하는 메서드와 모든 모델에 공통된 다음과 같은 몇 가지 메서드를 처리합니다.

- 입력 임베딩의 크기 조정

클래스 어트리뷰트(파생 클래스가 재정의):

- **config_class** ([`PreTrainedConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/configuration#transformers.PreTrainedConfig)) -- 이 모델 아키텍처의 설정 클래스로 사용할 [`PreTrainedConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/configuration#transformers.PreTrainedConfig)의
    서브클래스입니다.
- **base_model_prefix** (`str`) -- 기본 모델 위에 모듈을 추가하는 같은 아키텍처의 파생 클래스에서 기본 모델과
    연결된 어트리뷰트를 나타내는 문자열입니다.
- **main_input_name** (`str`) -- 모델의 주요 입력 이름입니다(NLP 모델은 대개 `input_ids`, 비전 모델은
    `pixel_values`, 음성 모델은 `input_values`).
- **can_record_outputs** (dict):

#### `push_to_hub` {#transformers.PreTrainedModel.push_to_hub}

```python
push_to_hub(*args, **kwargs)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/modeling_utils.py#L3674)

#### `post_init` {#transformers.PreTrainedModel.post_init}

```python
post_init()
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/modeling_utils.py#L1289)

각 Transformer 모델 초기화가 끝날 때 실행되는 메서드로, 모델의 모듈이 올바르게 초기화되어 있어야 하는 코드(예: 가중치 초기화)를 실행합니다. 복합 모델의 경우 모든 정적 프로퍼티(병렬화 계획, tied_weights_keys, _keep_in_fp32_modules 등)를 올바르게 얻는 데에도 사용합니다(즉 최상위 모델이 자식에게서 이러한 프로퍼티를 알아야 함).

#### `dequantize` {#transformers.PreTrainedModel.dequantize}

```python
dequantize(dtype=None)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/modeling_utils.py#L1342)

역양자화를 지원하는 양자화 방법으로 양자화된 경우 모델을 역양자화할 수 있습니다.

#### `add_model_tags` {#transformers.PreTrainedModel.add_model_tags}

```python
add_model_tags(tags: list[str] | str) -> None
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/modeling_utils.py#L1360)

Hugging Face 허브에 푸시되는 모델에 사용자 정의 태그를 추가합니다. 모델의 기존 태그를 덮어쓰지 않습니다.

**매개변수:**

- **`tags`** (`Union[list[str], str]`):

    모델에 넣을 태그입니다.

**예제:**

```python
from transformers import AutoModel

model = AutoModel.from_pretrained("google-bert/bert-base-cased")

model.add_model_tags(["custom", "custom-bert"])

# Push the model to your namespace with the name "my-custom-bert".
model.push_to_hub("my-custom-bert")
```

#### `can_generate` {#transformers.PreTrainedModel.can_generate}

```python
can_generate() -> bool
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/modeling_utils.py#L1475)

이 모델이 `GenerationMixin` 또는 비슷한 인터페이스를 가진 믹스인의 `.generate()`로 시퀀스를 생성할 수 있는지 반환합니다.

내부적으로 이 함수가 True를 반환하는 클래스에서는 생성에 특화된 몇 가지 변경이 일어납니다. 예를 들어 모델 인스턴스에 `generation_config` 어트리뷰트가 채워집니다.

**반환값:** `bool`

이 모델이 `.generate()`로 시퀀스를 생성할 수 있는지 여부.

#### `set_attn_implementation` {#transformers.PreTrainedModel.set_attn_implementation}

```python
set_attn_implementation(
    attn_implementation: str | dict,
    allow_all_kernels: bool = False,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/modeling_utils.py#L1971)

이 모델에 요청된 `attn_implementation`을 설정합니다.

**매개변수:**

- **`attn_implementation`** (`str` 또는 `dict`):

    이 모델에 설정할 어텐션 구현입니다. `str`일 수 있으며, 이 경우 해당하면 모든 하위 모델에 전달됩니다. 또는 키가 sub_configs 이름인 `dict`일 수 있으며, 이 경우 각 하위 모델이 해당 값을 (자신과 자신 안에 중첩된 모든 하위 모델에) 전달합니다. 값 자체가 같은 형식의 `dict`일 수도 있으며, 이때 해당 하위 모델의 sub_configs를 대상으로 합니다(중첩된 `attn_implementation` 딕셔너리로 설정을 초기화할 때와 같음).

- **`allow_all_kernels`** (`bool`, *선택*):

    `attn_implementation`이 `kernels-community` 허브 저장소 밖의 사용자 정의 커널인 경우, 검증되지 않은 허브 저장소에서 커널을 불러올지 여부입니다.

#### `get_experts_implementation` {#transformers.PreTrainedModel.get_experts_implementation}

```python
get_experts_implementation() -> dict[str, str | None]
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/modeling_utils.py#L2077)

이 모델과 하위 모델의 전문가 구현을 `set_experts_implementation`이 받는 형식의 `dict`로 반환합니다(이 모델은 `""`, sub_config마다 항목 하나). `set_experts_implementation`에 대응하는 메서드로, 예를 들어 현재 구현의 스냅샷을 만들고 나중에 복원하는 데 사용합니다.

#### `set_experts_implementation` {#transformers.PreTrainedModel.set_experts_implementation}

```python
set_experts_implementation(experts_implementation: str | dict)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/modeling_utils.py#L2090)

이 모델에 요청된 `experts_implementation`을 설정합니다.

**매개변수:**

- **`experts_implementation`** (`str` 또는 `dict`):

    이 모델에 설정할 전문가 구현입니다. `str`일 수 있으며, 이 경우 해당하면 모든 하위 모델에 전달됩니다. 또는 키가 sub_configs 이름인 `dict`일 수 있으며, 이 경우 각 하위 모델이 해당 값을 전달합니다.

#### `enable_input_require_grads` {#transformers.PreTrainedModel.enable_input_require_grads}

```python
enable_input_require_grads()
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/modeling_utils.py#L2150)

입력 임베딩의 그래디언트를 활성화합니다. 모델 가중치를 고정한 채 어댑터 가중치를 파인튜닝할 때 유용합니다.

#### `disable_input_require_grads` {#transformers.PreTrainedModel.disable_input_require_grads}

```python
disable_input_require_grads()
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/modeling_utils.py#L2194)

`_require_grads_hook`을 제거합니다.

#### `get_encoder` {#transformers.PreTrainedModel.get_encoder}

```python
get_encoder(modality: str | None = None)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/modeling_utils.py#L2209)

*인코더* 모듈을 최선을 다해 찾습니다. `modality` 인수를 제공하면 멀티모달 모델에서 모달리티별 인코더(예: "image_encoder")를 찾습니다. 기본적으로 이 함수는 모델의 텍스트 인코더가 있으면 이를 반환하고, 그렇지 않으면 `self`를 반환합니다.

가능한 `modality` 값은 "image", "video", "audio"입니다.

#### `set_encoder` {#transformers.PreTrainedModel.set_encoder}

```python
set_encoder(encoder, modality: str | None = None)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/modeling_utils.py#L2241)

대칭되는 setter입니다. `get_encoder`에서 사용하는 조회 로직을 그대로 따릅니다.

#### `get_decoder` {#transformers.PreTrainedModel.get_decoder}

```python
get_decoder()
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/modeling_utils.py#L2267)

*디코더* 모듈을 최선을 다해 찾습니다.

시도 순서(현재 사용 사례의 ~85 %를 포괄):

1. `self.decoder/self.language_model/self.text_model`
2. `self.base_model`                  (많은 래퍼가 디코더를 여기에 저장함)
3. `self.base_model.get_decoder()`    (중첩된 래퍼)
4. 대체 동작: 맞춤 규칙이 필요한 소수의 특이한 모델에서는 예외를 발생시킴

#### `set_decoder` {#transformers.PreTrainedModel.set_decoder}

```python
set_decoder(decoder)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/modeling_utils.py#L2290)

대칭되는 setter입니다. `get_decoder`에서 사용하는 조회 로직을 그대로 따릅니다.

#### `initialize_weights` {#transformers.PreTrainedModel.initialize_weights}

```python
initialize_weights()
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/modeling_utils.py#L2400)

`self.apply(self._initialize_weights)`를 호출하는 것과 같지만 복합 모델을 올바르게 처리합니다. 이 함수는 재귀를 따라 모듈 그래프를 진행하면서 올바른 `init_weights` 함수를 모듈에 동적으로 전달합니다. 하위 모델의 수에 제한 없이 처리할 수 있습니다. 이 함수가 없으면 모든 복합 모델이 가장 바깥쪽 `_init_weights`에서 모든 하위 모델을 명시적으로 다시 한번 재귀 순회해야 하며, 이는 오류가 발생하기 매우 쉽고 비효율적입니다.

#### `get_expanded_tied_weights_keys` {#transformers.PreTrainedModel.get_expanded_tied_weights_keys}

```python
get_expanded_tied_weights_keys(all_submodels: bool = False) -> dict
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/modeling_utils.py#L2428)

현재 모델에 대해서만, 또는 `all_submodels=True`이면 모든 하위 모델에 대해 재귀적으로(즉 모든 하위 모델의 설정 값을 다시 확인함), (모듈이나 정규식 패턴이 포함된 경우) 확장된 묶인 가중치 키를 반환합니다.

거의 모든 모델에서는 임베딩만 묶으면 되므로 모델에 내부 프로퍼티 `_tied_weights_keys = {"lm_head.weight": "model.embed_tokens.weight"}`가 있습니다. 이 경우 매핑은 이미 "확장"되어 있습니다. 즉 이미 전체 매개변수를 포함하므로 이 함수는 단순히 프로퍼티의 사본을 반환합니다. 더 복잡한 패턴의 경우, 예를 들어 `DFineForObjectDetection`에는 다음 어트리뷰트가 있습니다.

```
_tied_weights_keys = {
    r"bbox_embed.(?![0])\d+": "bbox_embed.0",
    r"class_embed.(?![0])\d+": "class_embed.0",
    "model.decoder.class_embed": "class_embed",
    "model.decoder.bbox_embed": "bbox_embed",
}
```
이 경우 함수는 모델의 모든 매개변수와 버퍼를 조회하고 모든 매개변수를 매칭해 다음을 반환합니다.

```
{
    'bbox_embed.1.layers.0.bias': 'bbox_embed.0.layers.0.bias',
    'bbox_embed.1.layers.0.weight': 'bbox_embed.0.layers.0.weight',
    'bbox_embed.1.layers.1.bias': 'bbox_embed.0.layers.1.bias',
    'bbox_embed.1.layers.1.weight': 'bbox_embed.0.layers.1.weight',
    'bbox_embed.1.layers.2.bias': 'bbox_embed.0.layers.2.bias',
    'bbox_embed.1.layers.2.weight': 'bbox_embed.0.layers.2.weight',
    'bbox_embed.2.layers.0.bias': 'bbox_embed.0.layers.0.bias',
    'bbox_embed.2.layers.0.weight': 'bbox_embed.0.layers.0.weight',
    ...
    'class_embed.1.bias': 'class_embed.0.bias',
    'class_embed.1.weight': 'class_embed.0.weight',
    'class_embed.2.bias': 'class_embed.0.bias',
    'class_embed.2.weight': 'class_embed.0.weight',
    ...
    'model.decoder.class_embed.0.bias': 'class_embed.0.bias',
    'model.decoder.class_embed.0.weight': 'class_embed.0.weight',
    'model.decoder.class_embed.1.bias': 'class_embed.0.bias',
    'model.decoder.class_embed.1.weight': 'class_embed.0.weight',
    ...
    'model.decoder.bbox_embed.0.layers.0.bias': 'bbox_embed.0.layers.0.bias',
    'model.decoder.bbox_embed.0.layers.0.weight': 'bbox_embed.0.layers.0.weight',
    'model.decoder.bbox_embed.0.layers.1.bias': 'bbox_embed.0.layers.1.bias',
    'model.decoder.bbox_embed.0.layers.1.weight': 'bbox_embed.0.layers.1.weight',
    ...
}
```
즉 `_tied_weights_keys`의 정규식 및 모듈 패턴과 일치하는 모든 매개변수입니다.

#### `tie_weights` {#transformers.PreTrainedModel.tie_weights}

```python
tie_weights(missing_keys: set[str] | None = None, recompute_mapping: bool = True)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/modeling_utils.py#L2542)

모델 가중치를 묶습니다. `recompute_mapping=False`(내부에서 호출할 때의 기본값)이면 묶인 매개변수의 `{target: source}` 매핑을 담은 `model.all_tied_weights_keys` 어트리뷰트에 의존합니다. `recompute_mapping=True`이면 모든 내부 하위 모델과 해당 설정을 다시 확인해 묶어야 하는 매개변수를 결정합니다. 이는 어딘가에서 설정 값이 변경된 경우에 대비해 `__init__`과 `from_pretrained` 밖에서 `model.tie_weights()`를 단독으로 호출할 때의 기본값입니다.

`from_pretrained` 중에 묶기는 *대칭적*입니다. 매핑이 "tie target -> source"라고 하지만 체크포인트에 `source`가 없고 `target`이 있으면, 실제로 존재하는 매개변수에 모두 묶을 수 있도록 source와 target을 *맞바꿉니다*.

#### `resize_token_embeddings` {#transformers.PreTrainedModel.resize_token_embeddings}

```python
resize_token_embeddings(
    new_num_tokens: int | None = None,
    pad_to_multiple_of: int | None = None,
    mean_resizing: bool = True,
) -> nn.Embedding
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/modeling_utils.py#L2645)

`new_num_tokens != config.vocab_size`이면 모델의 입력 토큰 임베딩 행렬의 크기를 조정합니다.

모델 클래스에 `tie_weights()` 메서드가 있으면 이후 가중치 임베딩을 묶는 작업도 처리합니다.

**매개변수:**

- **`new_num_tokens`** (`int`, *선택*):

    임베딩 행렬의 새 토큰 수입니다. 크기를 늘리면 새로 초기화된 벡터가 끝에 추가됩니다. 크기를 줄이면 끝에서 벡터가 제거됩니다. 제공하지 않거나 `None`이면 아무 작업도 하지 않고 모델의 입력 토큰 `torch.nn.Embedding` 모듈에 대한 포인터만 반환합니다.

- **`pad_to_multiple_of`** (`int`, *선택*):

    설정하면 임베딩 행렬을 제공한 값의 배수로 패딩합니다. `new_num_tokens`가 `None`으로 설정되어 있으면 임베딩을 `pad_to_multiple_of`의 배수로 패딩하기만 합니다.

    컴퓨팅 성능이 `>= 7.5`(Volta)인 NVIDIA 하드웨어에서 Tensor Core를 사용하거나, 시퀀스 길이가 128의 배수일 때 유리한 TPU에서 특히 유용합니다. 이에 대한 자세한 내용이나 크기 조정에 적합한 값을 선택하는 방법은 다음 가이드를 참고하세요: https://docs.nvidia.com/deeplearning/performance/dl-performance-matrix-multiplication/index.html#requirements-tc

- **`mean_resizing`** (`bool`):

    추가된 임베딩을 이전 임베딩의 평균과 공분산을 갖는 다변량 정규 분포로 초기화할지, 평균이 0이고 표준편차가 `config.initializer_range`인 정규 분포로 초기화할지 여부입니다.

    인과 언어 모델의 임베딩 크기를 늘릴 때는 `mean_resizing`을 `True`로 설정하는 것이 유용합니다. 이전 임베딩의 평균으로 새 임베딩을 초기화하면 새 임베딩을 추가하기 전과 후의 다음 토큰 확률 사이의 kl-발산이 줄어들어, 추가된 임베딩이 생성되는 토큰의 확률에 영향을 주지 않기 때문입니다. 자세한 내용은 다음 글을 참고하세요: https://nlp.stanford.edu/~johnhew/vocab-expansion.html

**반환값:** `torch.nn.Embedding`

모델의 입력 토큰 임베딩 모듈에 대한 포인터.

#### `init_weights` {#transformers.PreTrainedModel.init_weights}

```python
init_weights()
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/modeling_utils.py#L3110)

필요하면 가중치를 초기화하고 묶습니다. 사용자 정의 `PreTrainedModel`을 사용하는 경우 모든 초기화 로직을 `_init_weights`에 구현해야 합니다.

#### `activation_checkpointing_enable` {#transformers.PreTrainedModel.activation_checkpointing_enable}

```python
activation_checkpointing_enable(
    activation_checkpointing_kwargs=None,
    every_n_layers: int = 1,
    offload: bool = False,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/modeling_utils.py#L3122)

현재 모델의 활성화 체크포인팅을 활성화합니다.

`__call__`이 모듈의 모든 훅을 연결하므로 `forward` 대신 모듈의 `__call__` 메서드를 전달합니다. https://discuss.pytorch.org/t/any-different-between-model-input-and-model-forward-input/3690/2

**매개변수:**

- **`every_n_layers`** (`int`, *선택*, 기본값 1):

    `every_n_layers`번째 디코더 레이어마다만 체크포인팅하고 나머지는 활성화를 유지합니다. `1`은 모든 레이어를 체크포인팅하며, 이는 일반적인 전부 아니면 전무 방식의 동작입니다. 값이 클수록 메모리를 내주고 속도를 얻으며, 전체 체크포인팅으로 확보한 메모리가 사용되지 않고 있다면 그럴 가치가 있습니다.

- **`offload`** (`bool`, *선택*, 기본값 `False`):

    재계산을 위해 저장한 활성화를 가속기가 아니라 고정된 호스트 메모리에 보관합니다. 이렇게 하면 시퀀스 길이가 길 때 대부분을 차지하는 `layers x sequence x hidden` 바이트의 장치 메모리가 확보되며, 그 대가로 순전파에서 장치에서 호스트로, 역전파에서 호스트에서 장치로 복사가 필요합니다. 두 복사 모두 계산 스트림에서 실행되므로 스텝이 느려집니다.

- **`activation_checkpointing_kwargs`** (dict, *선택*):

    `torch.utils.checkpoint.checkpoint` 함수에 전달되는 추가 키워드 인수입니다.

#### `gradient_checkpointing_enable` {#transformers.PreTrainedModel.gradient_checkpointing_enable}

```python
gradient_checkpointing_enable(gradient_checkpointing_kwargs=None, **kwargs)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/modeling_utils.py#L3203)

[`activation_checkpointing_enable`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel.activation_checkpointing_enable)의 사용 중단된 별칭으로, v6에서 제거될 예정입니다.

#### `activation_checkpointing_disable` {#transformers.PreTrainedModel.activation_checkpointing_disable}

```python
activation_checkpointing_disable()
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/modeling_utils.py#L3261)

현재 모델의 활성화 체크포인팅을 비활성화합니다.

#### `gradient_checkpointing_disable` {#transformers.PreTrainedModel.gradient_checkpointing_disable}

```python
gradient_checkpointing_disable()
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/modeling_utils.py#L3288)

[`activation_checkpointing_disable`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel.activation_checkpointing_disable)의 사용 중단된 별칭으로, v6에서 제거될 예정입니다.

#### `save_pretrained` {#transformers.PreTrainedModel.save_pretrained}

```python
save_pretrained(
    save_directory: str | os.PathLike,
    is_main_process: bool = True,
    state_dict: dict | None = None,
    push_to_hub: bool = False,
    max_shard_size: int | str = '50GB',
    variant: str | None = None,
    token: str | bool | None = None,
    save_peft_format: bool = True,
    save_original_format: bool = True,
    distributed_checkpoint: bool = False,
    **kwargs,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/modeling_utils.py#L3322)

모델과 설정 파일을 디렉터리에 저장해 [`from_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel.from_pretrained) 클래스 메서드로 다시 불러올 수 있게 합니다.

**매개변수:**

- **`save_directory`** (`str` 또는 `os.PathLike`):

    저장할 디렉터리입니다. 없으면 생성됩니다.

- **`is_main_process`** (`bool`, *선택*, 기본값 `True`):

    이를 호출하는 프로세스가 메인 프로세스인지 여부입니다. TPU 같은 분산 학습에서 모든 프로세스에서 이 함수를 호출해야 할 때 유용합니다. 이 경우 경쟁 상태를 피하려면 메인 프로세스에서만 `is_main_process=True`로 설정하세요.

- **`state_dict`** (`torch.Tensor`의 중첩 딕셔너리):

    저장할 모델의 상태 딕셔너리입니다. 기본값은 `self.state_dict()`이지만, 모델의 일부만 저장하거나 모델의 상태 딕셔너리를 복구할 때 특별한 주의가 필요한 경우(모델 병렬화를 사용하는 경우 등)에 사용할 수 있습니다.

- **`push_to_hub`** (`bool`, *선택*, 기본값 `False`):

    저장한 뒤 모델을 Hugging Face 모델 허브에 푸시할지 여부입니다. `repo_id`로 푸시할 저장소를 지정할 수 있습니다(기본값은 사용자 네임스페이스의 `save_directory` 이름입니다).

- **`max_shard_size`** (`int` 또는 `str`, *선택*, 기본값 `"50GB"`):

    샤딩되기 전 체크포인트의 최대 크기입니다. 이후 각 체크포인트 샤드의 크기는 이 크기보다 작습니다. 문자열로 표현하는 경우 숫자 뒤에 단위가 와야 합니다(`"5MB"`처럼).

    !!! warning

        모델의 단일 가중치가 `max_shard_size`보다 크면, 해당 가중치는 `max_shard_size`보다 큰 자체 체크포인트 샤드에 들어갑니다.


- **`variant`** (`str`, *선택*):

    지정하면 가중치를 model.<variant>.safetensors 형식으로 저장합니다.

- **`token`** (`str` 또는 `bool`, *선택*):

    원격 파일에 HTTP 베어러 인증으로 사용할 토큰입니다. `True`이거나 지정하지 않으면 `hf auth login`을 실행할 때 생성된 토큰(`~/.huggingface`에 저장됨)을 사용합니다.

- **`save_peft_format`** (`bool`, *선택*, 기본값 `True`):

    PEFT 라이브러리와의 하위 호환성을 위해, 모델에 어댑터 가중치가 연결되어 있으면 어댑터 상태 딕셔너리의 모든 키 앞에 `base_model.model`을 붙여야 합니다. 고급 사용자는 `save_peft_format`을 `False`로 설정해 이 동작을 비활성화할 수 있습니다.

- **`save_original_format`** (`bool`, *선택*, 기본값 `True`):

    이전 버전의 `transformers`와의 하위 호환성을 위해 체크포인트를 역매핑으로 저장할 수 있습니다. 모델을 레거시가 아닌 체크포인트에서 불러온 경우에도 역매핑이 존재해야 합니다.

- **`distributed_checkpoint`** (`bool`, *선택*, 기본값 `False`):

    FSDP 또는 TP로 샤딩된 모델을 저장할 때, 먼저 가중치를 CPU로 모으는 대신 분산 체크포인팅(DCP)으로 safetensors를 작성합니다. 모든 랭크가 이 메서드를 호출해야 합니다. `False`이면 작성하기 전에 `gather_full_state_dict`를 통해 가중치를 랭크 0의 CPU로 모읍니다. 학습을 저장하고 재개하는 용도로만 만들어졌으므로, `save_pretrained`의 전체 기능을 원하면 `False`로 설정하세요. `push_to_hub=True`이면 랭크 0이 `consolidated/` 하위 디렉터리에 체크포인트를 통합하고 해당 디렉터리를 업로드합니다. `torch>=2.7`이 필요합니다.

- **`kwargs`** (`dict[str, Any]`, *선택*):

    [`push_to_hub`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.utils.PushToHubMixin.push_to_hub) 메서드에 전달되는 추가 키워드 인수입니다.

#### `get_memory_footprint` {#transformers.PreTrainedModel.get_memory_footprint}

```python
get_memory_footprint(return_buffers=True)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/modeling_utils.py#L3689)

모델의 메모리 사용량을 가져옵니다. 현재 모델의 메모리 사용량을 바이트 단위로 반환합니다. 현재 모델의 메모리 사용량을 벤치마크하고 테스트를 설계하는 데 유용합니다. 이 해결책은 다음 PyTorch 토론에서 영감을 받았습니다: https://discuss.pytorch.org/t/gpu-memory-that-model-uses/56822/2

**매개변수:**

- **`return_buffers`** (`bool`, *선택*, 기본값 `True`):

    메모리 사용량을 계산할 때 버퍼 텐서의 크기를 포함해 반환할지 여부입니다. 버퍼는 그래디언트가 필요하지 않고 매개변수로 등록되지 않은 텐서입니다. 예: 배치 정규화 레이어의 평균과 표준편차. 다음을 참고하세요: https://discuss.pytorch.org/t/what-pytorch-means-by-buffers/120266/2

#### `set_use_kernels` {#transformers.PreTrainedModel.set_use_kernels}

```python
set_use_kernels(
    use_kernels,
    kernel_config: KernelConfig | None = None,
    mode: 'Mode | None' = None,
    device_map: dict | None = None,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/modeling_utils.py#L3870)

모델의 일부 레이어를 커널화하는 데 `kernels` 라이브러리를 사용할지 여부를 설정합니다.

**매개변수:**

- **`use_kernels`** (`bool`):

    모델의 일부 레이어를 커널화하는 데 `kernels` 라이브러리를 사용할지 여부입니다.

- **`kernel_config`** (`KernelConfig`, *선택*):

    모델을 커널화하는 데 사용할 커널 설정입니다. `None`이면 기본 커널 매핑을 사용합니다.

- **`mode`** (`Mode`, *선택*):

    `kernelize` 중에 적용할 모드입니다. 선택 사항이며, 내부 `training` 플래그에 따라 학습 또는 추론 모드가 기본값이 됩니다.

- **`device_map`** (`dict`, *선택*):

    매개변수가 오프로드될 때 실행 장치를 추론하고 캐시하는 데 사용하는, 결정된 장치 맵입니다.

#### `reset_kernels` {#transformers.PreTrainedModel.reset_kernels}

```python
reset_kernels() -> bool
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/modeling_utils.py#L3928)

모델에 적용된 모든 커널화를 재설정합니다. 즉 커널 전용 데코레이터(`use_kernel_forward_from_hub`, `use_kernelized_func`)가 연결된 모든 함수나 모듈에 torch 구현을 사용합니다.

**반환값:**

재설정하기 전의 커널 상태(활성/비활성).

#### `from_pretrained` {#transformers.PreTrainedModel.from_pretrained}

```python
from_pretrained(
    pretrained_model_name_or_path: str | os.PathLike | None,
    *model_args,
    config: PreTrainedConfig | str | os.PathLike | None = None,
    cache_dir: str | os.PathLike | None = None,
    ignore_mismatched_sizes: bool = False,
    force_download: bool = False,
    local_files_only: bool = False,
    token: str | bool | None = None,
    revision: str = 'main',
    use_safetensors: bool | None = None,
    weights_only: bool = True,
    fusion_config: dict[str, bool | dict[str, Any]] | None = None,
    disable_mmap: bool | None = None,
    **kwargs,
) -> SpecificPreTrainedModelType
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/modeling_utils.py#L3953)

사전 학습된 모델 설정에서 사전 학습된 pytorch 모델을 인스턴스화합니다.

모델은 기본적으로 `model.eval()`을 사용해 평가 모드로 설정됩니다(드롭아웃 모듈이 비활성화됨). 모델을 학습하려면 먼저 `model.train()`으로 다시 학습 모드로 설정해야 합니다.

*Weights from XXX not initialized from pretrained model* 경고는 XXX의 가중치가 모델의 나머지 부분과 함께 사전 학습되지 않았다는 뜻입니다. 다운스트림 파인튜닝 작업으로 해당 가중치를 학습하는 것은 사용자의 몫입니다.

*Weights from XXX not used in YYY* 경고는 XXX 레이어를 YYY에서 사용하지 않으므로 해당 가중치를 버린다는 뜻입니다.

**매개변수:**

- **`pretrained_model_name_or_path`** (`str` 또는 `os.PathLike`, *선택*):

    다음 중 하나일 수 있습니다.

    - 문자열: huggingface.co의 모델 저장소에 호스팅된 사전 학습된 모델의 *모델 id*.
    - [`save_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel.save_pretrained)로 저장한 모델 가중치가 들어 있는 *디렉터리* 경로. 예: `./my_model_directory/`.
        `save_pretrained(..., distributed_checkpoint=True)`로 저장한 디렉터리는 자동으로 감지되어 분산 체크포인팅(DCP)으로
        불러오며, 모델의 현재 메시와 배치를 유지합니다. 이 방식에는 `torch>=2.7`이 필요하며 엄격하게 불러옵니다.
        즉 모든 모델 키가 체크포인트에 있어야 합니다.
    - 설정과 상태 딕셔너리를 모두 (각각 키워드 인수 `config`와 `state_dict`로) 제공하는 경우 `None`.

- **`model_args`** (위치 인수의 시퀀스, *선택*):

    나머지 모든 위치 인수는 기반 모델의 `__init__` 메서드에 전달됩니다.

- **`config`** (`Union[PreTrainedConfig, str, os.PathLike]`, *선택*):

    다음 중 하나일 수 있습니다.

    - [`PreTrainedConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/configuration#transformers.PreTrainedConfig)에서 파생된 클래스의 인스턴스,
    - [`from_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/configuration#transformers.PreTrainedConfig.from_pretrained)의 입력으로 유효한 문자열 또는 경로.

    자동으로 불러온 설정 대신 모델에 사용할 설정입니다. 다음과 같은 경우 설정을 자동으로 불러올 수 있습니다.

    - 모델이 라이브러리가 제공하는 모델인 경우(사전 학습된 모델의 *모델 id* 문자열로 불러옴).
    - 모델을 [`save_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel.save_pretrained)로 저장했고 저장 디렉터리를 제공해 다시 불러오는 경우.
    - `pretrained_model_name_or_path`로 로컬 디렉터리를 제공해 모델을 불러오고, 디렉터리에 *config.json*이라는 설정 JSON
        파일이 있는 경우.

- **`state_dict`** (`dict[str, torch.Tensor]`, *선택*):

    저장된 가중치 파일에서 불러온 상태 딕셔너리 대신 사용할 상태 딕셔너리입니다.

    이 옵션은 사전 학습된 설정에서 모델을 생성하되 자체 가중치를 불러오려는 경우에 사용할 수 있습니다. 다만 이 경우 [`save_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel.save_pretrained)와 [`from_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel.from_pretrained)를 사용하는 것이 더 간단한 방법이 아닌지 확인해야 합니다.

- **`cache_dir`** (`Union[str, os.PathLike]`, *선택*):

    표준 캐시를 사용하지 않을 경우, 내려받은 사전 학습된 모델의 설정을 캐시할 디렉터리 경로입니다.

- **`ignore_mismatched_sizes`** (`bool`, *선택*, 기본값 `False`):

    체크포인트의 일부 가중치 크기가 모델의 가중치 크기와 같지 않을 때 오류를 발생시킬지 여부입니다(예를 들어 레이블이 3개인 체크포인트에서 레이블이 10개인 모델을 인스턴스화하는 경우).

- **`force_download`** (`bool`, *선택*, 기본값 `False`):

    모델 가중치와 설정 파일을 강제로 (다시) 내려받아 캐시된 버전이 있으면 덮어쓸지 여부입니다.

- **`proxies`** (`dict[str, str]`, *선택*):

    프로토콜 또는 엔드포인트별로 사용할 프록시 서버의 딕셔너리입니다. 예: `{'http': 'foo.bar:3128', 'http://hostname': 'foo.bar:4012'}`. 프록시는 각 요청에 사용됩니다.

- **`output_loading_info`** (`bool`, *선택*, 기본값 `False`):

    누락된 키, 예상치 못한 키, 오류 메시지를 담은 딕셔너리도 반환할지 여부입니다.

- **`local_files_only`** (`bool`, *선택*, 기본값 `False`):

    로컬 파일만 확인할지 여부입니다(즉 모델을 내려받으려고 하지 않음).

- **`token`** (`str` 또는 `bool`, *선택*):

    원격 파일에 HTTP 베어러 인증으로 사용할 토큰입니다. `True`이거나 지정하지 않으면 `hf auth login`을 실행할 때 생성된 토큰(`~/.huggingface`에 저장됨)을 사용합니다.

- **`revision`** (`str`, *선택*, 기본값 `"main"`):

    사용할 특정 모델 버전입니다. 브랜치 이름, 태그 이름 또는 커밋 id일 수 있습니다. huggingface.co에서는 모델과 기타 아티팩트를 git 기반 시스템으로 저장하므로 `revision`은 git이 허용하는 어떤 식별자든 될 수 있습니다.

    !!! tip

        허브에 올린 풀 리퀘스트를 테스트하려면 `revision="refs/pr/<pr_number>"`를 전달하면 됩니다.


- **`attn_implementation`** (`str`, *선택*):

    모델에서 사용할 어텐션 구현입니다(해당하는 경우). 다음 중 하나일 수 있습니다.

    - `"eager"` (어텐션의 수동 구현)
    - `"sdpa"` ([`F.scaled_dot_product_attention`](https://pytorch.org/docs/master/generated/torch.nn.functional.scaled_dot_product_attention.html) 사용)
    - `"flash_attention_2"` ([Dao-AILab/flash-attention](https://github.com/Dao-AILab/flash-attention) 사용)
    - `"flash_attention_3"` ([Dao-AILab/flash-attention/hopper](https://github.com/Dao-AILab/flash-attention/tree/main/hopper) 사용)
    - `"flash_attention_4"` ([Dao-AILab/flash-attention/flash_attn/cute](https://github.com/Dao-AILab/flash-attention/tree/main/flash_attn/cute) 사용).
        기본적으로 사용할 수 있으면 SDPA를 사용합니다. 그렇지 않으면 수동 `"eager"` 구현이 기본값입니다.

    다음 형식의 HF 커널 참조를 받습니다: <namespace>/<repo_name>[@<revision>][:<kernel_name>]

    - <namespace>와 <repo_name>은 "/"와 ":"가 아닌 임의의 시퀀스입니다.
    - "@<revision>"은 선택 사항입니다(브랜치, 태그 또는 커밋류). 예: "@main", "@v1.2.0", "@abc123".
    - ":<kernel_name>"은 선택 사항이며 커널 저장소 안의 함수를 선택합니다.
    - 두 옵션은 함께 나타날 수 있으며 순서는 반드시 @revision이 먼저, 그다음 :kernel_name이어야 합니다.
    - 코드가 불러오기 전에 제거하므로 앞에 오는 "<wrapper>|" 접두사(예: "flash|...")를 의도적으로 허용합니다.
        여기 문자 클래스에서 '|'는 제외되지 않습니다.

    일치하는 예: "org/model" "org/model@main" "org/model:custom_kernel" "org/model@v1.2.3:custom_kernel"

- **`experts_implementation`** (`str`, *선택*):

    모델에서 사용할 전문가 구현입니다(해당하는 경우). 다음 중 하나일 수 있습니다.

    - `"eager"` (전문가 행렬 곱셈의 순차 구현).
    - `"batched_mm"` ([`torch.bmm`](https://pytorch.org/docs/stable/generated/torch.bmm.html) 사용).
    - `"grouped_mm"` ([`torch.nn.functional.grouped_mm`](https://docs.pytorch.org/docs/main/generated/torch.nn.functional.grouped_mm.html) 사용).

    기본적으로 모델이 지원하면 `"grouped_mm"`을 사용합니다. 그렇지 않으면 수동 `"eager"` 구현이 기본값입니다.

> 대규모 모델 추론용 매개변수

- **`dtype`** (`str` 또는 `torch.dtype`, *선택*, 기본값 `"auto"`):

    기본 `torch_dtype`을 재정의하고 특정 `dtype`으로 모델을 불러옵니다. 옵션은 다음과 같습니다.

    1. `torch.float16` 또는 `torch.bfloat16` 또는 `torch.float`: 모델의 `config.dtype`이 있으면 이를 무시하고 지정한
        `dtype`으로 불러옵니다. 지정하지 않으면
    - 모델을 `torch.float`(fp32)로 불러옵니다.

    2. `"auto"` - 모델의 `config.json` 파일에 있는 `dtype` 또는 `torch_dtype` 항목을 사용하려고 시도합니다. 이 항목이
        없으면 체크포인트에서 부동소수점 타입인 첫 번째 가중치의 `dtype`을 확인해 이를 `dtype`으로 사용합니다. 이렇게 하면
        학습이 끝날 때 모델을 저장한 `dtype`으로 모델을 불러옵니다. 반정밀도 dtype 중 하나로 학습했지만 fp32로 저장했을 수
        있으므로, 모델이 어떻게 학습되었는지를 나타내는 지표로는 사용할 수 없습니다.

    3. 유효한 `torch.dtype`인 문자열. 예를 들어 "float32"는 모델을 `torch.float32`로, "float16"은 `torch.float16`으로 불러옵니다.

    !!! tip

        일부 모델은 학습에 사용한 `dtype`을 알 수 없습니다. 모델의 논문을 확인하거나 저자에게 연락해 이 정보를 모델 카드에 추가하고 허브의 `config.json`에 `dtype` 또는 `torch_dtype` 항목을 넣어 달라고 요청해 볼 수 있습니다.


- **`device_map`** (`str` 또는 `dict[str, Union[int, str, torch.device]]` 또는 `int` 또는 `torch.device`, *선택*):

    각 하위 모듈이 갈 위치를 지정하는 맵입니다. 각 매개변수/버퍼 이름까지 세분화할 필요는 없습니다. 지정한 모듈 이름이 안에 있으면 그 모든 하위 모듈이 같은 장치로 보내집니다. 모델을 할당할 장치(*예:* `"cpu"`, `"cuda:1"`, `"mps"` 또는 `1` 같은 GPU 순서 번호)만 전달하면 장치 맵은 모델 전체를 이 장치에 매핑합니다. `device_map = 0`을 전달하면 모델 전체를 GPU 0에 배치한다는 뜻입니다.

    Accelerate가 가장 최적화된 `device_map`을 자동으로 계산하게 하려면 `device_map="auto"`로 설정하세요. 각 옵션에 대한 자세한 내용은 [장치 맵 설계](https://hf.co/docs/accelerate/main/en/usage_guides/big_modeling#designing-a-device-map)를 참고하세요.

- **`max_memory`** (`Dict`, *선택*):

    `device_map`을 사용하는 경우 장치 식별자에서 최대 메모리로의 딕셔너리입니다. 설정하지 않으면 각 GPU에서 사용할 수 있는 최대 메모리와 사용할 수 있는 CPU RAM이 기본값입니다.

- **`distributed_config`** ([`DistributedConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/expert_parallelism#transformers.DistributedConfig), *선택*):

    텐서 병렬화 또는 FSDP2를 사용하는 네이티브 분산 불러오기의 설정입니다. 모델에 미리 정의된 텐서 병렬 계획을 사용하려면 `DistributedConfig(tp_size=N)`, 텐서 병렬 계획을 지정하려면 `DistributedConfig(tp_plan=...)`, FSDP2를 사용하려면 `DistributedConfig(fsdp_size=N)`을 전달하세요. `tp_size > 1` 또는 `fsdp_size > 1`이면 `torchrun`과 초기화된 프로세스 그룹이 필요합니다. `device_map`과 함께 사용할 수 없습니다.

- **`device_mesh`** (`torch.distributed.DeviceMesh`, *선택*):

    torch 장치 메시입니다. 제공하지 않으면 월드 크기가 기본값입니다. 현재는 텐서 병렬에만 사용합니다. 제공하는 경우 1차원보다 크면 `"tp"`라는 이름의 차원이 있어야 하며, 이 차원을 텐서 병렬화에 사용합니다.

- **`offload_folder`** (`str` 또는 `os.PathLike`, *선택*):

    `device_map`에 `"disk"` 값이 있는 경우 가중치를 오프로드할 폴더입니다.

- **`offload_buffers`** (`bool`, *선택*):

    모델 매개변수와 함께 버퍼도 오프로드할지 여부입니다.

- **`quantization_config`** (`Union[QuantizationConfigMixin,Dict]`, *선택*):

    양자화(예: bitsandbytes, gptq)를 위한 설정 매개변수 딕셔너리 또는 QuantizationConfigMixin 객체입니다.

- **`subfolder`** (`str`, *선택*, 기본값 `""`):

    관련 파일이 huggingface.co 모델 저장소의 하위 폴더에 있는 경우 여기에 폴더 이름을 지정할 수 있습니다.

- **`variant`** (`str`, *선택*):

    지정하면 `variant` 파일 이름에서 가중치를 불러옵니다. *예:* pytorch_model.<variant>.bin.

- **`use_safetensors`** (`bool`, *선택*, 기본값 `None`):

    `safetensors` 체크포인트를 사용할지 여부입니다. 기본값은 `None`입니다. 지정하지 않았고 `safetensors`가 설치되어 있지 않으면 `False`로 설정됩니다.

- **`weights_only`** (`bool`, *선택*, 기본값 `True`):

    언피클러가 텐서, 기본 타입, 딕셔너리, 그리고 torch.serialization.add_safe_globals()로 추가한 타입만 불러오도록 제한할지 여부를 나타냅니다. False로 설정하면 래퍼 텐서 서브클래스 가중치를 불러올 수 있습니다.

- **`disable_mmap`** (`bool`, *선택*):

    safetensors 체크포인트를 불러올 때 메모리 매핑을 비활성화할지 여부입니다. `None`(기본값)이면 체크포인트가 `hf-mount` FUSE 파일 시스템(HF Spaces/Endpoints에서 사용)에 있을 때 자동으로 `True`로 감지됩니다. 이 환경에서는 mmap과 병렬 페이지 폴트가 교착 상태를 일으킬 수 있습니다. `True`이면 파일 전체를 메모리로 읽어 `safetensors.torch.load`로 파싱합니다. `False`이면 항상 기본 메모리 매핑 로더를 사용합니다.

- **`fusion_config`** (`dict[str, bool | dict[str, Any]]`, *선택*):

    모델을 인스턴스화하기 전에 적용하는 선택적 융합 설정입니다. 각 키는 융합 계열을 활성화하며, 값은 기본 옵션으로 해당 융합을 활성화하는 `True` 또는 계열별 옵션의 딕셔너리일 수 있습니다. 예를 들어 `{"patch_embeddings": True}`는 패치 임베딩 융합을 활성화합니다. 출력이 약간 달라질 수 있으므로 추론 최적화로만 사용해야 합니다. 생략하면 `from_pretrained()`는 사용할 수 있는 경우 `config.fusion_config`를 대신 사용합니다. 자세한 내용은 `docs/source/en/fusion_mapping.md`의 융합 매핑 가이드를 참고하세요.

- **`key_mapping`** (`dict[str, str], *선택*):

    Transformers 아키텍처와 호환되지만 그에 맞게 변환되지 않은 허브의 모델을 사용할 때의 가중치 이름 매핑입니다.

- **`kwargs`** (나머지 키워드 인수 딕셔너리, *선택*):

    (불러온 뒤의) 설정 객체를 업데이트하고 모델을 초기화하는 데 사용할 수 있습니다(예: `output_attentions=True`). `config`를 제공했는지 자동으로 불러왔는지에 따라 다르게 동작합니다.

    - `config`로 설정을 제공하면 `**kwargs`는 기반 모델의 `__init__` 메서드에 직접 전달됩니다(설정에 대한 모든 관련
        업데이트가 이미 이루어졌다고 가정함)
    - 설정을 제공하지 않으면 `kwargs`는 먼저 설정 클래스 초기화 함수([`from_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/configuration#transformers.PreTrainedConfig.from_pretrained))에 전달됩니다. 설정 어트리뷰트에
        해당하는 `kwargs`의 각 키는 제공한 `kwargs` 값으로 해당 어트리뷰트를 재정의하는 데 사용됩니다. 어떤 설정 어트리뷰트에도
        해당하지 않는 나머지 키는 기반 모델의 `__init__` 함수에 전달됩니다.

!!! tip

    방화벽이 있는 환경에서 이 메서드를 사용하려면 특별한 ["오프라인 모드"](https://huggingface.co/transformers/installation.html#offline-mode)를 활성화하세요.


**예제:**

```python
>>> from transformers import BertConfig, BertModel

>>> # Download model and configuration from huggingface.co and cache.
>>> model = BertModel.from_pretrained("google-bert/bert-base-uncased")
>>> # Model was saved using *save_pretrained('./test/saved_model/')* (for example purposes, not runnable).
>>> model = BertModel.from_pretrained("./test/saved_model/")
>>> # Update configuration during loading.
>>> model = BertModel.from_pretrained("google-bert/bert-base-uncased", output_attentions=True)
>>> assert model.config.output_attentions == True
```

#### `register_for_auto_class` {#transformers.PreTrainedModel.register_for_auto_class}

```python
register_for_auto_class(auto_class='AutoModel')
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/modeling_utils.py#L4714)

이 클래스를 지정한 자동 클래스에 등록합니다. 라이브러리에 있는 모델은 이미 자동 클래스에 매핑되어 있으므로 사용자 정의 모델에만 사용해야 합니다.

**매개변수:**

- **`auto_class`** (`str` 또는 `type`, *선택*, 기본값 `"AutoModel"`):

    이 새 모델을 등록할 자동 클래스입니다.

#### `warn_if_padding_and_no_attention_mask` {#transformers.PreTrainedModel.warn_if_padding_and_no_attention_mask}

```python
warn_if_padding_and_no_attention_mask(input_ids, attention_mask)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/modeling_utils.py#L4735)

input_ids에 패딩이 포함된 것으로 보이는데 어텐션 마스크가 제공되지 않으면 경고를 한 번 표시합니다.

#### `get_compiled_call` {#transformers.PreTrainedModel.get_compiled_call}

```python
get_compiled_call(compile_config: CompileConfig | None) -> Callable
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/modeling_utils.py#L4889)

`self.__call__`의 `torch.compile`된 버전을 반환합니다. 추론 중에 컴파일되지 않은 버전과 컴파일된 버전의 `forward`를 동적으로 선택할 때 유용하며, 특히 프리필(새 형상으로 그래프를 다시 계산하지 않도록 컴파일된 버전을 사용하지 않으려는 경우)과 반복 디코딩(정적 형상으로 컴파일된 버전의 속도 향상을 원하는 경우) 사이를 전환할 때 유용합니다.

#### `mark_tied_weights_as_initialized` {#transformers.PreTrainedModel.mark_tied_weights_as_initialized}

```python
mark_tied_weights_as_initialized(loading_info)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/modeling_utils.py#L5028)

나중에 어차피 묶일(덮어쓸) 매개변수를 초기화하지 않도록, 묶일 매개변수에 `_is_hf_initialized` 플래그를 추가합니다. 대부분의 임베딩은 묶여 있고 매우 큰 매개변수이므로(어휘는 256k인 경우가 많음) 초기화를 실행하는 비용이 매우 크기 때문에 이는 매우 중요합니다.

#### `get_parameter_or_buffer` {#transformers.PreTrainedModel.get_parameter_or_buffer}

```python
get_parameter_or_buffer(target: str)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/modeling_utils.py#L5056)

`target`으로 지정한 매개변수 또는 버퍼가 있으면 반환하고, 그렇지 않으면 오류를 발생시킵니다. 이는 `get_parameter()`와 `get_buffer()`를 하나의 편리한 함수로 결합한 것입니다. target이 `_extra_state` 어트리뷰트이면 모듈이 제공하는 추가 상태를 반환합니다. `target`이 모델의 리프인 경우에만 작동합니다.

#### `named_non_persistent_buffers` {#transformers.PreTrainedModel.named_non_persistent_buffers}

```python
named_non_persistent_buffers(
    recurse: bool = True,
    remove_duplicate: bool = True,
) -> Iterator[tuple[str, torch.Tensor]]
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/modeling_utils.py#L5080)

`named_buffers`와 비슷하지만 비영구 버퍼만 내놓습니다. 영구인지 아닌지 알기가 그리 간단하지 않으므로 편리합니다.

#### `is_remote_code` {#transformers.PreTrainedModel.is_remote_code}

```python
is_remote_code() -> bool
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/modeling_utils.py#L5108)

현재 모델이 사용자 정의 코드인지, 즉 허브에서 불러온 코드이거나 방금 `register_for_auto_class`로 등록한 클래스인지 반환합니다.

#### `is_custom_code` {#transformers.PreTrainedModel.is_custom_code}

```python
is_custom_code() -> bool
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/modeling_utils.py#L5114)

현재 모델이 사용자 정의 코드인지, 즉 허브에서 불러온 코드이거나 사용자별 모듈/세션에 정의된 코드인지 반환합니다.


사용자 정의 모델에는 해당 모델에 초고속 초기화를 적용할 수 있는지 결정하는 `_supports_assign_param_buffer`도 포함해야 합니다. `test_save_and_load_from_pretrained`가 실패하면 모델에 이것이 필요하다는 신호입니다. 그런 경우 이 값을 `False`로 설정하세요.

## ModuleUtilsMixin


### `transformers.modeling_utils.ModuleUtilsMixin` {#transformers.modeling_utils.ModuleUtilsMixin}

```python
class transformers.modeling_utils.ModuleUtilsMixin()
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/modeling_utils.py#L895)

믹스인으로 사용하는 `torch.nn.Modules`용 유틸리티입니다.

#### `num_parameters` {#transformers.modeling_utils.ModuleUtilsMixin.num_parameters}

```python
num_parameters(only_trainable: bool = False, exclude_embeddings: bool = False) -> int
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/modeling_utils.py#L915)

모듈에 있는 (선택적으로 학습 가능하거나 임베딩이 아닌) 매개변수의 수를 가져옵니다.

**매개변수:**

- **`only_trainable`** (`bool`, *선택*, 기본값 `False`):

    학습 가능한 매개변수의 수만 반환할지 여부입니다.

- **`exclude_embeddings`** (`bool`, *선택*, 기본값 `False`):

    임베딩이 아닌 매개변수의 수만 반환할지 여부입니다.

**반환값:** `int`

매개변수의 수.


## 허브에 푸시하기


### `transformers.utils.PushToHubMixin` {#transformers.utils.PushToHubMixin}

```python
class transformers.utils.PushToHubMixin()
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/utils/hub.py#L728)

모델이나 토크나이저를 허브에 푸시하는 기능을 담은 믹스인입니다.

#### `push_to_hub` {#transformers.utils.PushToHubMixin.push_to_hub}

```python
push_to_hub(
    repo_id: str,
    *,
    commit_message: str | None = None,
    commit_description: str | None = None,
    private: bool | None = None,
    token: bool | str | None = None,
    revision: str | None = None,
    create_pr: bool = False,
    max_shard_size: int | str | None = '50GB',
    tags: list[str] | None = None,
) -> str
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/utils/hub.py#L822)

{object_files}을(를) 🤗 모델 허브에 업로드합니다.

**매개변수:**

- **`repo_id`** (`str`):

    {object}을(를) 푸시할 저장소의 이름입니다. 특정 조직에 푸시할 때는 조직 이름을 포함해야 합니다.

- **`commit_message`** (`str`, *선택*):

    푸시할 때 사용할 커밋 메시지입니다. 기본값은 `"Upload {object}"`입니다.

- **`commit_description`** (`str`, *선택*):

    생성될 커밋의 설명입니다.

- **`private`** (`bool`, *선택*):

    저장소를 비공개로 만들지 여부입니다. `None`(기본값)이면 조직의 기본 설정이 비공개가 아닌 한 저장소는 공개됩니다. 저장소가 이미 있으면 이 값은 무시됩니다.

- **`token`** (`bool` 또는 `str`, *선택*):

    원격 파일에 HTTP 베어러 인증으로 사용할 토큰입니다. `True`(기본값)이면 `hf auth login`을 실행할 때 생성된 토큰(`~/.huggingface`에 저장됨)을 사용합니다.

- **`revision`** (`str`, *선택*):

    업로드한 파일을 푸시할 브랜치입니다.

- **`create_pr`** (`bool`, *선택*, 기본값 `False`):

    업로드한 파일로 PR을 생성할지, 아니면 직접 커밋할지 여부입니다.

- **`max_shard_size`** (`int` 또는 `str`, *선택*, 기본값 `"50GB"`):

    모델에만 적용됩니다. 샤딩하기 전 체크포인트의 최대 크기입니다. 그러면 각 체크포인트 샤드는 이 크기보다 작아집니다. 문자열로 표현할 때는 숫자 뒤에 단위를 붙여야 합니다(예: `"5MB"`).

- **`tags`** (`list[str]`, *선택*):

    허브에 푸시할 태그의 리스트입니다.

**예제:**

```python
from transformers import {object_class}

{object} = {object_class}.from_pretrained("google-bert/bert-base-cased")

# Push the {object} to your namespace with the name "my-finetuned-bert".
{object}.push_to_hub("my-finetuned-bert")

# Push the {object} to an organization with the name "my-finetuned-bert".
{object}.push_to_hub("huggingface/my-finetuned-bert")
```
