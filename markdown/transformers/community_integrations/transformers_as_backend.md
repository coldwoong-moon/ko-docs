<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/community_integrations/transformers_as_backend | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 추론용 호환 모델 백엔드 구축하기

Transformers 모델은 [vLLM](https://github.com/vllm-project/vllm)과 [SGLang](https://docs.sglang.ai) 같은 추론 엔진과 호환됩니다. 같은 Transformers 모델을 어디서나 사용하고, 추론 엔진마다 모델을 처음부터 다시 구현하는 일을 피하세요. 모델이 아래에서 설명하는 어텐션 백엔드 인터페이스를 지원하기만 하면, 엔진이 네이티브로 다시 구현하지 않은 모델에도 도움이 됩니다.

이 가이드에서는 모든 추론 엔진의 백엔드로 동작하는 모델을 Transformers에서 구현하는 방법을 보여 줍니다.

## 모델 구현

1. 모델 [기여 가이드라인](../add_new_model.md) 또는 [사용자 지정 모델 기여 가이드라인](../custom_models.md)을 따르세요. 모델 디렉터리에 유효한 `config.json`이 있어야 하며, 설정에는 모델 클래스를 가리키는 유효한 `auto_map` 필드가 있어야 합니다.

2. 사용자 지정되고 최적화된 어텐션 함수에는 [`AttentionInterface`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/modeling_utils#transformers.AttentionInterface) 클래스를 사용하세요. 이 인터페이스를 사용하면 각 추론 엔진의 성능 기능을 활용할 수 있습니다.

    어텐션 레이어를 정의할 때 `ALL_ATTENTION_FUNCTIONS`를 사용하고, 기본 `MyModel` 클래스에서 어텐션 레이어로 `**kwargs`를 전파하세요. [`PreTrainedModel`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel)에서 `_supports_attention_backend`를 `True`로 설정하세요.

    예제는 아래 코드를 펼쳐서 확인하세요.

    ??? note "modeling_my_model.py"

        ```python
        from transformers import PreTrainedModel
        from transformers.modeling_utils import ALL_ATTENTION_FUNCTIONS
        from torch import nn

        class MyAttention(nn.Module):

            def forward(self, hidden_states, **kwargs):
                ...
                attention_interface = ALL_ATTENTION_FUNCTIONS[self.config._attn_implementation]
                attn_output, attn_weights = attention_interface(
                    self,
                    query_states,
                    key_states,
                    value_states,
                    **kwargs,
                )
                ...

        class MyModel(PreTrainedModel):
            _supports_attention_backend = True
        ```


3. [`PreTrainedConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/configuration#transformers.PreTrainedConfig)에 다음 키를 추가해 선택적인 텐서 또는 파이프라인 병렬 처리를 활성화하세요.

    * `base_model_tp_plan`은 정규화된 전체 레이어 이름 패턴을 텐서 병렬 방식에 매핑해 [텐서 병렬 처리](../perf_infer_gpu_multi.md)를 활성화합니다. `"colwise"`와 `"rowwise"` 분할 전략만 지원합니다.
    * `base_model_pp_plan`은 직계 자식 레이어 이름을 문자열 리스트의 튜플에 매핑해 파이프라인 병렬 처리를 활성화합니다. 튜플의 첫 번째 요소에는 입력 인수의 이름이 있습니다. 마지막 요소에는 모델링 코드에서 레이어 출력의 변수 이름이 있습니다.

     예제는 아래 코드를 펼쳐서 확인하세요.

    ??? note "configuration_my_model.py"

        ```python

        from transformers import PreTrainedConfig

        class MyConfig(PreTrainedConfig):
            base_model_tp_plan = {
                "layers.*.self_attn.k_proj": "colwise",
                "layers.*.self_attn.v_proj": "colwise",
                "layers.*.self_attn.o_proj": "rowwise",
                "layers.*.mlp.gate_proj": "colwise",
                "layers.*.mlp.up_proj": "colwise",
                "layers.*.mlp.down_proj": "rowwise",
            }
            base_model_pp_plan = {
                "embed_tokens": (["input_ids"], ["inputs_embeds"]),
                "layers": (["hidden_states", "attention_mask"], ["hidden_states"]),
                "norm": (["hidden_states"], ["hidden_states"]),
            }
        ```


## 멀티모달 모델

멀티모달 모델에는 [비전 언어 모델 기여 가이드라인](../add_vision_processing_components.md) 외에 추가 변경이 필요합니다. 이런 변경은 멀티모달 입력이 올바르게 처리되게 합니다.

1. [`ProcessorMixin`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/processors#transformers.ProcessorMixin) 클래스에는 `self.image_token`과 `self.image_token_ids` 어트리뷰트가 있어야 합니다. 이 플레이스홀더 토큰은 입력에서 이미지의 위치를 나타냅니다. 같은 토큰이 이미지용 입력 프롬프트와, 이미지 특징을 분산해 넣는 모델 코드에 나타납니다.

2. [`ProcessorMixin`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/processors#transformers.ProcessorMixin) 클래스에는 `self._get_num_multimodal_tokens` 메서드가 있어야 합니다. 이 메서드는 주어진 크기의 멀티모달 입력에 필요한 플레이스홀더 토큰 수를 계산합니다. `MultiModalData` 객체를 반환합니다. 행 토큰이나 열 토큰처럼 `<image>` 토큰 사이에 있는 플레이스홀더는 이미지 플레이스홀더로 세지 않습니다. 나중에 모델링 코드에서 이미지 특징으로 대체되는 토큰만 세세요.

3. [`ProcessorMixin`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/processors#transformers.ProcessorMixin) 클래스는 `return_mm_token_type_ids`의 값을 확인하고 `mm_token_type_ids`를 반환해야 합니다. 이는 각 위치가 텍스트 토큰(`0`), 이미지 플레이스홀더 토큰(`1`), 비디오 플레이스홀더 토큰(`2`) 중 무엇인지 나타냅니다. 멀티모달 토큰 유형 ID 시퀀스는 연속된 토큰 사이에 끊김 없이 이어져야 합니다. 시작, 끝, 행, 열 토큰을 위한 특수 토큰은 플레이스홀더로 다루세요.

예제는 아래 코드를 펼쳐서 확인하세요.

??? note "modeling_my_multimodal_model.py"

    ```python
    class MyMultimodalProcessor(ProcessorMixin):

        def __call__(self, images=None, text=None, **kwargs):
            if return_mm_token_type_ids:
                mm_token_type_ids = np.zeros_like(input_ids)
                mm_token_type_ids[input_ids == self.image_token_id] = 1
                text_inputs["mm_token_type_ids"] = mm_token_type_ids.tolist()
            return BatchFeature(data={**text_inputs, **image_inputs}, tensor_type=return_tensors)

        def _get_num_multimodal_tokens(self, image_sizes=None, **kwargs):
            """
            Computes the number of placeholder tokens needed for multimodal inputs with the given sizes.
            Args:
                image_sizes (`list[list[int]]`, *optional*):
                    The input sizes formatted as (height, width) per each image.
            Returns:
                `MultiModalData`: A `MultiModalData` object holding number of tokens per each of the provided
                input modalities, along with other useful data.
            """
            vision_data = {}
            if image_sizes is not None:
                num_image_tokens = [256] * len(image_sizes) # 256 placeholder tokens for each image always
                num_image_patches = [1] * len(image_sizes) # no patching, thus each image is processed as a single base image
                vision_data.update({"num_image_tokens": num_image_tokens, "num_image_patches": num_image_patches})
            return MultiModalData(**vision_data)
    ```


## 자료

* 자세한 내용은 [Transformers backend integration in vLLM](https://blog.vllm.ai/2025/04/11/transformers-backend.html) 블로그 게시물을 읽어 보세요.
* 자세한 내용은 [Transformers backend integration in SGLang](https://huggingface.co/blog/transformers-backend-sglang) 블로그 게시물을 읽어 보세요.
