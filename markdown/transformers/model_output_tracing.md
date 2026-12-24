<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/model_output_tracing | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 모델 중간 출력 추적

예전에는 모든 모델의 `forward()` 메서드가 `output_attentions` 같은 `None` 플래그를 설정 기본값으로 직접 결정하고, 레이어별 어텐션 가중치와 은닉 상태를 튜플에 모으고, `return_dict=False`일 때 [`ModelOutput`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/output#transformers.utils.ModelOutput) 데이터클래스를 일반 튜플로 변환해야 했습니다. 두 개의 데코레이터가 이 상용구를 모두 대체합니다.

- `@capture_outputs`는 출력 플래그를 결정하고, 중간값을 수집하고, `return_dict` 변환을 처리합니다.
- `@merge_with_config_defaults`는 설정에서 `use_cache`를 결정합니다. [`CLIPModel`](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/clip#transformers.CLIPModel)처럼 캐시하지 않는 모델에서는 생략하세요.

이 데코레이터는 주로 새 모델을 통합할 때 접하게 됩니다. 단계별 가이드는 [🤗 Transformers에 모델 추가하기](modular_transformers.md)를 참고하세요.

## 필요한 은닉 상태만 캡처하기

`output_hidden_states=True`는 순전파가 끝날 때까지 모든 레이어의 은닉 상태를 메모리에 유지합니다. 하나 또는 몇 개만 필요하면 대신 인덱스나 인덱스 리스트를 전달하세요. 인덱스는 `output_hidden_states=True`가 반환하는 튜플에서 선택하며, 인덱스 0은 임베딩 출력이고 음수 인덱스는 끝에서부터 셉니다.

```py
from transformers import AutoModel, AutoTokenizer

tokenizer = AutoTokenizer.from_pretrained("Qwen/Qwen3-0.6B")
model = AutoModel.from_pretrained("Qwen/Qwen3-0.6B")
inputs = tokenizer("Hello world", return_tensors="pt")

outputs = model(**inputs, output_hidden_states=[0, -2])
len(outputs.hidden_states)
# 29
[i for i, h in enumerate(outputs.hidden_states) if h is not None]
# [0, 27]
```

반환되는 튜플은 전체 길이를 유지하므로 `hidden_states[k]`는 `output_hidden_states=True`일 때와 같은 레이어를 가리킵니다. 선택하지 않은 은닉 상태는 `None`이고, 선택한 은닉 상태는 전체를 캡처했을 때와 동일합니다.

- 음수 인덱스는 순전파 전에 `config.num_hidden_layers`에 임베딩 출력 몫으로 1을 더한 값을 기준으로 결정됩니다. 설정이 `num_hidden_layers`를 정의하지 않으면 음수 인덱스는 `ValueError`를 발생시킵니다. 이런 모델에는 양수 인덱스를 사용하세요.
- 범위를 벗어난 인덱스는 오류 없이 버려지며 아무것도 선택하지 않습니다.
- `config.output_hidden_states=True`는 여전히 모든 은닉 상태를 캡처합니다.

!!! caution

    v5.17부터 v5.22까지는 리스트 인덱스 `k`가 레이어 `k`의 출력을 선택하고 임베딩 출력은 제외했습니다. 이제는 `hidden_states[k]`를 선택하므로, 해당 버전에 맞춰 작성한 양수 인덱스에는 1을 더하세요.


## 캡처할 서브모듈 선언하기

기본 모델의 `forward()` 메서드에 `@capture_outputs`를 적용하세요. 이 데코레이터는 다음을 수행하는 순전파 훅을 연결합니다.

- 지정된 서브모듈 클래스가 관찰되고 있다는 사실을 알 필요 없이, 순전파 중에 그 출력을 가로챕니다.
- 레이어별 어텐션 가중치와 은닉 상태를 튜플로 수집합니다.
- 수집한 값을 반환되는 [`ModelOutput`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/output#transformers.utils.ModelOutput) 데이터클래스에 주입합니다.
- `return_dict=False`이면 데이터클래스를 일반 튜플로 변환합니다.
- `None`이면 kwargs나 `self.config`에서 `output_attentions`와 `output_hidden_states`를 결정합니다.

## 출력 필드를 서브모듈에 매핑하기

`@capture_outputs`는 어떤 서브모듈이 어떤 출력을 만드는지 알아야 합니다. `PreTrainedModel` 서브클래스에 클래스 수준 딕셔너리 `_can_record_outputs`를 선언하세요. 각 키는 출력 필드 이름(`"hidden_states"`, `"attentions"`, `"cross_attentions"`)이고, 각 값은 모듈 클래스, 클래스 이름 문자열, `OutputRecorder` 인스턴스, 또는 한 키 아래에 여러 모듈 유형을 기록하기 위한 이들의 리스트입니다.

## OutputRecorder로 세밀하게 제어하기

`OutputRecorder`는 `target_class`(출력을 수집할 `nn.Module` 서브클래스)와, 모듈의 출력 튜플에서 어떤 요소를 가져올지 선택하는 선택적 `index`를 받습니다. 특정 어트리뷰트 이름을 가진 모듈에만 훅을 연결하려면 `layer_name`을 전달하세요. 셀프 어텐션과 크로스 어텐션처럼 두 레이어가 같은 클래스를 공유하면 `layer_name`을 사용하세요. 설정이 레이어 수를 `num_hidden_layers`가 아닌 이름으로 저장하면, 음수 `output_hidden_states` 인덱스가 올바르게 결정되도록 `num_hidden_layers_key`를 그 어트리뷰트로 설정하세요.

아래 예제는 출력을 제어하는 수준을 달리하며 두 데코레이터를 실제로 사용하는 모습을 보여 줍니다. 실제 참고 구현은 [LlamaModel](https://github.com/huggingface/transformers/blob/main/src/transformers/models/llama/modeling_llama.py)을 살펴보세요.

```python
from ...processing_utils import Unpack
from ...utils import TransformersKwargs
from ...utils.generic import merge_with_config_defaults
from ...utils.output_capturing import capture_outputs, OutputRecorder

class MyPreTrainedModel(PreTrainedModel):
    _can_record_outputs = {
        # Capture hidden_states: hook fires after each MyDecoderBlock forward,
        # grabbing its first output (index 0 by default).
        "hidden_states": MyDecoderBlock,

        # Capture self-attention weights: hook fires after each MyAttention
        # forward, grabbing its second output (index=1 by default).
        "attentions": MyAttention,

        # Capture cross-attention weights: same class, different submodule.
        # layer_name targets the attribute `self.crossattention` inside the block.
        # Captures second output as requested (index=1)
        "cross_attentions": OutputRecorder(
            MyAttention, layer_name="crossattention", index=1
        ),
    }

# Now in base model's forward we need the decorators and `Unpack` `kwargs`
class MyModel(MyPreTrainedModel):

    @merge_with_config_defaults # ← resolves use_cache
    @capture_outputs            # ← handles output collection + return_dict
    def forward(
        self,
        input_ids: torch.LongTensor | None = None,
        cache: Cache = None,
        **kwargs: Unpack[TransformersKwargs],
    ) -> BaseModelOutputWithPast:

        # No manual collection needed. Just run your layers normally.
        hidden_states = self.embed_tokens(input_ids)
        for layer in self.layers:
            hidden_states = layer(hidden_states, **kwargs)

        # Return the primary outputs. The decorator will fill in
        # hidden_states/attentions/cross_attentions automatically.
        return BaseModelOutputWithPast(
            last_hidden_state=hidden_states,
            cache=cache
        )
```

## 메서드가 사용하는 은닉 상태만 캡처하기

`get_image_features` 같은 특징 추출 메서드는 비전 타워 같은 하위 모델에서 하나 또는 몇 개의 은닉 상태를 읽는 경우가 많습니다. `output_hidden_states=True`를 요청하면 그중 몇 개만 사용하려고 모든 레이어를 살려 두게 됩니다. 대신 메서드에 `@select_hidden_states` 데코레이터를 붙이세요. 이 데코레이터는 `output_hidden_states`를 메서드가 사용하는 인덱스로 설정하고, kwargs를 받는 하위 모델의 `@capture_outputs`는 그것만 캡처합니다.

인덱스를 담은 메서드 인수의 이름을 전달하세요. 데코레이터는 기본값을 포함해 인수의 값을 읽고 `output_hidden_states`로 전달합니다.

```python
from ...utils.output_capturing import select_hidden_states

class MyVisionLanguageModel(MyPreTrainedModel):

    @select_hidden_states("vision_feature_layer")
    def get_image_features(
        self,
        pixel_values: torch.Tensor,
        vision_feature_layer: int | list[int] = -2,
        **kwargs: Unpack[TransformersKwargs],
    ):
        # kwargs["output_hidden_states"] is now vision_feature_layer
        image_outputs = self.vision_tower(pixel_values, return_dict=True, **kwargs)
        image_features = image_outputs.hidden_states[vision_feature_layer]
        return self.multi_modal_projector(image_features)
```

인수의 기본값이 `None`이고 설정에서 값을 가져온다면, 데코레이터가 결정된 값을 볼 수 있도록 `@select_hidden_states` 위에 `@merge_with_config_defaults`를 두세요. [LlavaModel](https://github.com/huggingface/transformers/blob/main/src/transformers/models/llava/modeling_llava.py)은 `vision_feature_layer`에 이 방법을 사용합니다.

인덱스가 인수가 아니라 모델에서 나온다면 모델을 받아 인덱스를 반환하는 함수를 전달하세요. [CLIPSegForImageSegmentation](https://github.com/huggingface/transformers/blob/main/src/transformers/models/clipseg/modeling_clipseg.py)은 임베딩 출력을 건너뛰기 위해 `extract_layers`의 각 레이어에 1을 더합니다.

```python
@select_hidden_states(lambda self: [i + 1 for i in self.extract_layers])
```

!!! note

    호출자가 `output_hidden_states`로 은닉 상태를 요청하면 그 요청이 우선하므로, `output_hidden_states=True`는 여전히 모든 은닉 상태를 반환합니다.


## 레이어 클래스 패치하기

출력 추적은 `_can_record_outputs`가 모델의 레이어가 인스턴스화하는 *정확한* 클래스를 가리키는 것에 의존합니다. 레이어 구현을 사용자 지정 어텐션 커널, 양자화된 전문가 레이어 또는 아키텍처 변형으로 바꾸면 이 포인터도 동기화된 상태를 유지해야 합니다. [패치 API](monkey_patching.md)는 `_can_record_outputs`를 일관되게 유지하는 깔끔한 전역 레지스트리를 제공합니다.

`register_patch_mapping`은 원래 클래스 이름을 대체할 `nn.Module` 서브클래스에 매핑합니다. 키는 정확한 클래스 이름이나 정규식 패턴일 수 있습니다. 정확히 일치하는 것이 우선합니다. 패턴은 `re.search()`로 테스트하므로 고정되지 않은 패턴은 클래스 이름의 어디에서든 일치합니다. 같은 키를 두 번 등록하면 `overwrite=True`를 전달하지 않는 한 `ValueError`가 발생합니다.

`unregister_patch_mapping`으로 항목을 제거하세요.


```python
from transformers.monkey_patching import register_patch_mapping, unregister_patch_mapping

# Exact name – replaces only Qwen2MoeExperts
register_patch_mapping({"Qwen2MoeExperts": SequentialExperts})

# Regex – replaces every class whose name ends in "Attention"
register_patch_mapping({".*Attention$": FusedAttention})

# Anchored version – only matches Llama2Attention, Llama3Attention, …
register_patch_mapping({"^Llama\\d+Attention$": CustomLlamaAttention})

# Same way, custom keys can be removed from the registry by passing the name that was registered
unregister_patch_mapping(["Qwen2MoeExperts", ".*Attention$"])
```

매핑을 등록하면 `patch_output_recorders`가 모든 서브모듈을 순회하며 각 `OutputRecorder.target_class`를 등록된 대체 클래스로 업데이트합니다.

!!! tip

    [`from_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel.from_pretrained) 메서드는 `patch_output_recorders`를 자동으로 호출합니다. 모델을 직접 생성할 때만 스스로 호출하면 됩니다.


```python
from transformers.monkey_patching import patch_output_recorders
# Built manually, outside from_pretrained
model = Qwen2MoeModel(config)

# Without this, _can_record_outputs still points at the original Qwen2MoeExperts class
# and hooks will never fire on CustomExperts instances.
patch_output_recorders(model)
```
