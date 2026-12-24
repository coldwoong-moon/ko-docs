<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/how_to_hack_models | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 모델 구성 요소 사용자 지정하기

모델을 사용자 지정하는 또 다른 방법은 새 모델을 완전히 작성하는 대신 구성 요소를 수정하는 것이며, 이렇게 하면 모델을 특정 사용 사례에 맞게 조정할 수 있습니다. 예를 들어 새 레이어를 추가하거나 아키텍처의 어텐션 메커니즘을 최적화할 수 있습니다. 사용자 지정은 Transformers 모델에 직접 적용되므로 [`Trainer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer), [`PreTrainedModel`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel), [PEFT](https://huggingface.co/docs/peft/en/index) 라이브러리 같은 기능을 계속 사용할 수 있습니다.

이 가이드에서는 [LoRA(Low-Rank Adaptation)](https://huggingface.co/docs/peft/conceptual_guides/adapter#low-rank-adaptation-lora)를 적용하기 위해 모델의 어텐션 메커니즘을 사용자 지정하는 방법을 보여 줍니다.

!!! tip

    [clear_import_cache](https://github.com/huggingface/transformers/blob/9985d06add07a4cc691dc54a7e34f54205c04d40/src/transformers/utils/import_utils.py#L2286) 유틸리티는 모델 코드를 반복적으로 수정하고 개발할 때 매우 유용합니다. 캐시된 Transformers 모듈을 모두 제거하므로, 환경을 계속 다시 시작하지 않아도 Python이 수정된 코드를 다시 불러올 수 있습니다.

    ```py
    from transformers import AutoModel
    from transformers.utils.import_utils import clear_import_cache

    model = AutoModel.from_pretrained("bert-base-uncased")
    # modifications to model code
    # clear cache to reload modified code
    clear_import_cache()
    # re-import to use updated code
    model = AutoModel.from_pretrained("bert-base-uncased")
    ```


## 어텐션 클래스

[Segment Anything](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/sam)은 이미지 분할 모델이며, 어텐션 메커니즘에서 쿼리-키-값(`qkv`) 투영을 결합합니다. 학습 가능한 매개변수의 수와 계산 오버헤드를 줄이기 위해 `qkv` 투영에 LoRA를 적용할 수 있습니다. 이렇게 하려면 `q`와 `v`를 따로 LoRA의 대상으로 지정할 수 있도록 `qkv` 투영을 나누어야 합니다.

1. 원래 `SamVisionAttention` 클래스를 서브클래싱해 사용자 지정 어텐션 클래스 `SamVisionAttentionSplit`을 만듭니다. `__init__`에서 결합된 `qkv`를 삭제하고 `q`, `k`, `v`용 선형 레이어를 각각 만듭니다.

```py
import torch
import torch.nn as nn
from transformers.models.sam.modeling_sam import SamVisionAttention

class SamVisionAttentionSplit(SamVisionAttention, nn.Module):
    def __init__(self, config, window_size):
        super().__init__(config, window_size)
        # remove combined qkv
        del self.qkv
        # separate q, k, v projections
        self.q = nn.Linear(config.hidden_size, config.hidden_size, bias=config.qkv_bias)
        self.k = nn.Linear(config.hidden_size, config.hidden_size, bias=config.qkv_bias)
        self.v = nn.Linear(config.hidden_size, config.hidden_size, bias=config.qkv_bias)
        self._register_load_state_dict_pre_hook(self.split_q_k_v_load_hook)
```

2. `split_q_k_v_load_hook` 함수는 모든 사전 학습된 모델과 호환되도록 모델을 불러올 때 사전 학습된 `qkv` 가중치를 별도의 `q`, `k`, `v` 가중치로 나눕니다.

```py
    def split_q_k_v_load_hook(self, state_dict, prefix, *args):
        keys_to_delete = []
        for key in list(state_dict.keys()):
            if "qkv." in key:
                # split q, k, v from the combined projection
                q, k, v = state_dict[key].chunk(3, dim=0)
                # replace with individual q, k, v projections
                state_dict[key.replace("qkv.", "q.")] = q
                state_dict[key.replace("qkv.", "k.")] = k
                state_dict[key.replace("qkv.", "v.")] = v
                # mark the old qkv key for deletion
                keys_to_delete.append(key)

        # remove old qkv keys
        for key in keys_to_delete:
            del state_dict[key]
```

3. `forward` 패스에서 `q`, `k`, `v`는 따로 계산되고, 어텐션 메커니즘의 나머지는 그대로 유지됩니다.

```py
    def forward(self, hidden_states: torch.Tensor, output_attentions=False) -> torch.Tensor:
        batch_size, height, width, _ = hidden_states.shape
        qkv_shapes = (batch_size *  self.num_attention_heads,  height * width, -1)
        query = self.q(hidden_states).reshape((batch_size,  height * width,self.num_attention_heads, -1)).permute(0,2,1,3).reshape(qkv_shapes)
        key = self.k(hidden_states).reshape((batch_size,  height * width,self.num_attention_heads, -1)).permute(0,2,1,3).reshape(qkv_shapes)
        value = self.v(hidden_states).reshape((batch_size,  height * width,self.num_attention_heads, -1)).permute(0,2,1,3).reshape(qkv_shapes)

        attn_weights = (query * self.scale) @ key.transpose(-2, -1)

        attn_weights = torch.nn.functional.softmax(attn_weights, dtype=torch.float32, dim=-1).to(query.dtype)
        attn_probs = nn.functional.dropout(attn_weights, p=self.dropout, training=self.training)
        attn_output = (attn_probs @ value).reshape(batch_size, self.num_attention_heads, height, width, -1)
        attn_output = attn_output.permute(0, 2, 3, 1, 4).reshape(batch_size, height, width, -1)
        attn_output = self.proj(attn_output)

        if output_attentions:
            outputs = (attn_output, attn_weights)
        else:
            outputs = (attn_output, None)
        return outputs
```

원래 모델의 `SamVisionAttention` 모듈에 사용자 지정 `SamVisionAttentionSplit` 클래스를 할당해 대체합니다. 모델에 있는 `SamVisionAttention`의 모든 인스턴스가 분할된 어텐션 버전으로 대체됩니다.

[`from_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel.from_pretrained)를 호출하기 *전에* 클래스를 바꾸세요. 로드 훅은 체크포인트를 불러오는 동안에만 실행되므로, 이미 불러온 모델의 모듈을 대체하면 새 `q`, `k`, `v` 레이어는 무작위로 초기화된 상태로 남습니다.

```py
from transformers import SamModel
from transformers.models.sam import modeling_sam

# replace the attention class the vision layers instantiate
modeling_sam.SAM_VISION_ATTENTION_CLASSES["eager"] = SamVisionAttentionSplit

# load the pretrained SAM model, the hook splits the qkv weights during loading
model = SamModel.from_pretrained("facebook/sam-vit-base", attn_implementation="eager")
```

## LoRA

`q`, `k`, `v` 투영이 분리되었으니 `q`와 `v`에 LoRA를 적용합니다.

[LoraConfig](https://huggingface.co/docs/peft/package_reference/config#peft.PeftConfig)를 만들고 랭크 `r`, `lora_alpha`, `lora_dropout`, `task_type`, 그리고 가장 중요한 대상 모듈을 지정합니다.

```py
from peft import LoraConfig, get_peft_model

config = LoraConfig(
    r=16,
    lora_alpha=32,
    # apply LoRA to q and v
    target_modules=["q", "v"],
    lora_dropout=0.1,
    task_type="FEATURE_EXTRACTION"
)
```

모델과 [LoraConfig](https://huggingface.co/docs/peft/package_reference/config#peft.PeftConfig)를 [get_peft_model](https://huggingface.co/docs/peft/package_reference/peft_model#peft.get_peft_model)에 전달해 모델에 LoRA를 적용합니다.

```py
model = get_peft_model(model, config)
```

[print_trainable_parameters](https://huggingface.co/docs/peft/package_reference/peft_model#peft.PeftMixedModel.print_trainable_parameters)를 호출하면 전체 매개변수 수 대비 결과적으로 학습하는 매개변수 수를 볼 수 있습니다.

```py
model.print_trainable_parameters()
"trainable params: 589,824 || all params: 94,274,096 || trainable%: 0.6256"
```
