<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/cache_explanation | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 캐싱의 동작 방식

누군가와 대화하고 있는데, 상대방이 앞서 한 말을 기억하지 못하고 응답할 때마다 처음부터 다시 시작해야 한다고 상상해 보세요. 느리고 비효율적이지 않을까요?

이 비유를 트랜스포머 모델로 확장할 수 있습니다. 자기회귀 모델은 한 번에 토큰 하나씩 예측하므로 생성이 느릴 수 있습니다. 새로운 예측은 모두 이전의 전체 컨텍스트에 의존합니다.

1000번째 토큰을 예측하려면 모델에 이전 999개 토큰의 정보가 필요합니다. 이 정보는 토큰 표현에 대한 행렬 곱셈으로 표현됩니다.

1001번째 토큰을 예측하려면 1000번째 토큰의 정보에 더해 이전 999개 토큰의 같은 정보가 필요합니다. 모델이 토큰마다 반복해서 계산해야 하는 행렬 곱셈이 매우 많습니다!

키-값(KV) 캐시는 이전에 처리한 토큰의 어텐션 레이어에서 얻은 kv 쌍을 저장해 이 비효율을 없앱니다. 저장된 kv 쌍은 캐시에서 가져와 이후 토큰에 재사용되므로 다시 계산할 필요가 없습니다.

!!! warning

    캐싱은 **추론**에만 사용해야 합니다. 학습 중에 활성화하면 예상치 못한 오류가 발생할 수 있습니다.


캐싱이 어떻게, 왜 동작하는지 더 잘 이해하기 위해 어텐션 행렬의 구조를 자세히 살펴보겠습니다.

## 어텐션 행렬

**스케일드 닷 프로덕트 어텐션**은 배치 크기가 `b`, 어텐션 헤드 수가 `h`, 지금까지의 시퀀스 길이가 `T`, 어텐션 헤드당 차원이 `d_head`일 때 아래와 같이 계산합니다.

$$
\text{Attention}(Q, K, V) = \text{softmax}\left( \frac{Q K^\top}{\sqrt{d_{\text{head}}}} \times \text{mask} \right) V
$$

쿼리(`Q`), 키(`K`), 값(`V`) 행렬은 입력 임베딩을 투영한 것이며 형상은 `(b, h, T, d_head)`입니다.

인과적 어텐션에서는 마스크가 모델이 미래의 토큰에 어텐션을 적용하지 못하게 합니다. 토큰이 한 번 처리되면 그 표현은 미래의 토큰에 대해 절대 바뀌지 않으므로, $K_{\text{past}}$와 $V_{\text{past}}$를 캐시해 마지막 토큰의 표현을 계산하는 데 재사용할 수 있습니다.

$$
\text{Attention}(q_t, [\underbrace{k_1, k_2, \dots, k_{t-1}}_{\text{cached}}, k_{t}], [\underbrace{v_1, v_2, \dots, v_{t-1}}_{\text{cached}}, v_{t}])
$$

추론 시에는 다음 토큰 $t+1$을 예측하는 표현 $x_t$를 계산하는 데 마지막 토큰의 쿼리만 필요합니다. 단계마다 새로운 키와 값 벡터가 캐시에 **저장**되고 과거의 키와 값에 **추가**됩니다.

$$
K_{\text{cache}} \leftarrow \text{concat}(K_{\text{past}}, k_t), \quad V_{\text{cache}} \leftarrow \text{concat}(V_{\text{past}}, v_t)
$$

어텐션은 모델의 각 레이어에서 독립적으로 계산되며, 캐싱도 레이어별로 이루어집니다.

캐싱이 효율을 어떻게 높이는지는 아래 표에서 비교해 보세요.

| 캐싱을 사용하지 않을 때 | 캐싱을 사용할 때 |
|---|---|
| 단계마다 이전의 모든 `K`와 `V`를 다시 계산함 | 단계마다 현재의 `K`와 `V`만 계산함 |
| 단계별 어텐션 비용이 시퀀스 길이에 대해 **제곱** 비례함 | 단계별 어텐션 비용이 시퀀스 길이에 대해 **선형** 비례함(메모리는 선형으로 늘어나지만 토큰당 계산은 낮게 유지됨) |

## 캐시 클래스

기본 KV 캐시 인터페이스는 현재 토큰의 키와 값 텐서를 받아 업데이트된 `K`와 `V` 텐서를 반환합니다. 이는 모델의 `forward` 메서드가 내부적으로 관리합니다.

```py
new_K, new_V = cache.update(k_t, v_t, layer_idx)
attn_output = attn_layer_idx_fn(q_t, new_K, new_V)
```

Transformers의 [`Cache`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/generation_utils#transformers.Cache) 클래스를 사용하면 셀프 어텐션 모듈이 과거와 현재의 정보를 통합하기 위해 몇 가지 중요한 단계를 수행합니다.

1. 어텐션 모듈이 현재 kv 쌍을 캐시에 저장된 과거 kv 쌍과 이어 붙입니다. 그러면 형상이 `(new_tokens_length, past_kv_length + new_tokens_length)`인 어텐션 가중치가 만들어집니다. 현재와 과거의 kv 쌍을 결합해 어텐션 점수를 계산하므로 모델이 이전 컨텍스트와 현재 입력을 모두 인식합니다.

2. `forward` 메서드를 반복해서 호출할 때는 어텐션 마스크의 형상이 과거와 현재 kv 쌍의 결합된 길이와 일치해야 합니다. 어텐션 마스크의 형상은 `(batch_size, past_kv_length + new_tokens_length)`여야 합니다. 이는 보통 [`generate`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/text_generation#transformers.GenerationMixin.generate)에서 내부적으로 처리되지만, [`Cache`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/generation_utils#transformers.Cache)로 자체 생성 루프를 구현하려면 이 점을 염두에 두세요! 어텐션 마스크에는 과거와 현재 토큰의 값이 들어 있어야 합니다.

## 캐시 저장 구현

캐시는 레이어의 리스트로 구성되며, 각 레이어에는 키 캐시와 값 캐시가 들어 있습니다. 키와 값 캐시는 형상이 `[batch_size, num_heads, seq_len, head_dim]`인 텐서입니다.

레이어는 여러 유형(예: `DynamicLayer`, `StaticLayer`, `StaticSlidingWindowLayer`)일 수 있으며, 유형에 따라 주로 시퀀스 길이를 처리하는 방식과 캐시를 업데이트하는 방식이 달라집니다.

가장 단순한 것은 토큰이 더 처리될수록 커지는 `DynamicLayer`입니다. 새 토큰마다 시퀀스 길이 차원(`seq_len`)이 늘어납니다.

```py
cache.layers[idx].keys = torch.cat([cache.layers[idx].keys, key_states], dim=-2)
cache.layers[idx].values = torch.cat([cache.layers[idx].values, value_states], dim=-2)
```

`StaticLayer`와 `StaticSlidingWindowLayer` 같은 다른 레이어 유형은 캐시를 만들 때 설정되는 고정된 시퀀스 길이를 가집니다. 덕분에 `torch.compile`과 호환됩니다. `StaticSlidingWindowLayer`에서는 새 토큰이 추가되면 기존 토큰이 캐시 밖으로 밀려납니다.

아래 예제는 [`DynamicCache`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/generation_utils#transformers.DynamicCache)로 생성 루프를 만드는 방법을 보여 줍니다. 앞에서 설명했듯이 어텐션 마스크는 과거와 현재 토큰 값을 이어 붙인 것입니다.

```py
import torch
from transformers import AutoTokenizer, AutoModelForCausalLM, DynamicCache
from accelerate import Accelerator

device = Accelerator().device

model_id = "meta-llama/Llama-2-7b-chat-hf"
model = AutoModelForCausalLM.from_pretrained(model_id, dtype=torch.bfloat16, device_map=device)
tokenizer = AutoTokenizer.from_pretrained(model_id)

cache = DynamicCache(config=model.config)
messages = [{"role": "user", "content": "Hello, what's your name."}]
inputs = tokenizer.apply_chat_template(messages, add_generation_prompt=True, return_tensors="pt", return_dict=True).to(model.device)

generated_ids = inputs.input_ids
max_new_tokens = 10

for _ in range(max_new_tokens):
    outputs = model(**inputs, cache=cache, use_cache=True)
    # Greedily sample one next token
    next_token_ids = outputs.logits[:, -1:].argmax(-1)
    generated_ids = torch.cat([generated_ids, next_token_ids], dim=-1)
    # Prepare inputs for the next generation step by leaving unprocessed tokens, in our case we have only one new token
    # and expanding attn mask for the new token, as explained above
    attention_mask = inputs["attention_mask"]
    attention_mask = torch.cat([attention_mask, attention_mask.new_ones((attention_mask.shape[0], 1))], dim=-1)
    inputs = {"input_ids": next_token_ids, "attention_mask": attention_mask}

print(tokenizer.batch_decode(generated_ids, skip_special_tokens=True)[0])
"[INST] Hello, what's your name. [/INST]  Hello! My name is LLaMA,"
```
