<!-- 원문: https://www.sbert.net/docs/cross_encoder/usage/custom_models.html | Sentence Transformers 6.3.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 사용자 정의 모델 만들기

## 모듈식 아키텍처

모든 CrossEncoder는 [`SentenceTransformer`](https://www.sbert.net/docs/package_reference/sentence_transformer/model.html#sentence_transformers.sentence_transformer.model.SentenceTransformer)와 마찬가지로 순차적인 모듈로 구성됩니다. [`CrossEncoder`](https://www.sbert.net/docs/package_reference/cross_encoder/model.html#sentence_transformers.cross_encoder.model.CrossEncoder) 클래스는 [`torch.nn.Sequential`](https://pytorch.org/docs/stable/generated/torch.nn.Sequential.html)을 상속하는 [`BaseModel`](https://www.sbert.net/docs/package_reference/base/model.html#sentence_transformers.base.model.BaseModel)의 서브클래스입니다. 모델을 출력해 모듈 체인을 살펴볼 수 있습니다.

```python
from sentence_transformers import CrossEncoder

model = CrossEncoder("Qwen/Qwen3-Reranker-0.6B")
print(model)
"""
CrossEncoder(
  (0): Transformer({'transformer_task': 'text-generation', 'modality_config': {'text': {'method': 'forward', 'method_output_name': 'logits'}, 'message': {'method': 'forward', 'method_output_name': 'logits', 'format': 'flat'}}, 'module_output_name': 'causal_logits', 'architecture': 'Qwen3ForCausalLM'})
  (1): LogitScore({'true_token_id': 9693, 'false_token_id': 2152, 'module_input_name': 'causal_logits'})
)
"""
```

### 모듈 체인

[`CrossEncoder`](https://www.sbert.net/docs/package_reference/cross_encoder/model.html#sentence_transformers.cross_encoder.model.CrossEncoder) 모델에는 몇 가지 표준 모듈 체인 패턴이 있습니다.

**인코더 기반(시퀀스 분류)**

전통적인 인코더 기반 CrossEncoder(예: BERT, RoBERTa)는 단일 모듈을 사용합니다.

- `transformer_task="sequence-classification"`을 지정한 [`Transformer`](https://www.sbert.net/docs/package_reference/base/modules.html#sentence_transformers.base.modules.Transformer): [`AutoModelForSequenceClassification`](https://huggingface.co/docs/transformers/main/en/model_doc/auto#transformers.AutoModelForSequenceClassification)으로 모델을 불러오고 분류 점수를 직접 반환합니다.

```python
from sentence_transformers import CrossEncoder

model = CrossEncoder("cross-encoder/ms-marco-MiniLM-L6-v2")
print(model)
"""
CrossEncoder(
  (0): Transformer({'transformer_task': 'sequence-classification', 'modality_config': {'text': {'method': 'forward', 'method_output_name': 'logits'}}, 'module_output_name': 'scores', 'architecture': 'BertForSequenceClassification'})
)
"""
```

**CausalLM 기반(텍스트 생성 + LogitScore)**

생성형 리랭커(예: Qwen, Llama)의 모듈은 일반적으로 다음과 같습니다.

- `transformer_task="text-generation"`을 지정한 [`Transformer`](https://www.sbert.net/docs/package_reference/base/modules.html#sentence_transformers.base.modules.Transformer): [`AutoModelForCausalLM`](https://huggingface.co/docs/transformers/main/en/model_doc/auto#transformers.AutoModelForCausalLM)으로 모델을 불러오고 언어 모델 헤드의 원시 로짓을 반환합니다.
- [`LogitScore`](https://www.sbert.net/docs/package_reference/cross_encoder/modules.html#sentence_transformers.cross_encoder.modules.LogitScore): 마지막 토큰 위치의 로짓을 추출하고 점수를 계산합니다. `true_token_id`와 `false_token_id`가 모두 설정되어 있으면 점수는 로그 오즈 `logit[true] - logit[false]`입니다. `true_token_id`만 설정되어 있으면 점수는 그 토큰의 로짓입니다.

이는 [`CrossEncoder._load_default_modules()`](https://www.sbert.net/docs/package_reference/cross_encoder/model.html#sentence_transformers.cross_encoder.model.CrossEncoder._load_default_modules)에서 자동으로 결정됩니다. 모델 아키텍처가 `ForCausalLM`으로 끝나면 `transformer_task="text-generation"`으로 [`Transformer`](https://www.sbert.net/docs/package_reference/base/modules.html#sentence_transformers.base.modules.Transformer)를 불러오고, `true_token_id`와 `false_token_id`를 각각 `"yes"`와 `"no"` 토큰으로 설정한 [`LogitScore`](https://www.sbert.net/docs/package_reference/cross_encoder/modules.html#sentence_transformers.cross_encoder.modules.LogitScore) 모듈을 추가합니다. 그렇지 않으면 `transformer_task="sequence-classification"`으로 [`Transformer`](https://www.sbert.net/docs/package_reference/base/modules.html#sentence_transformers.base.modules.Transformer)를 불러옵니다(전통적인 인코더 기반 방식).

**특성 추출 + Pooling + Dense**

텍스트 생성 + LogitScore 방식보다 메모리 효율적인 대안은 LM 헤드 없이 특성 추출을 사용하는 것입니다.

- `transformer_task="feature-extraction"`을 지정한 [`Transformer`](https://www.sbert.net/docs/package_reference/base/modules.html#sentence_transformers.base.modules.Transformer): [`AutoModel`](https://huggingface.co/docs/transformers/main/en/model_doc/auto#transformers.AutoModel)로 베이스 모델만 불러와(LM 헤드 없음) 은닉 상태를 출력합니다.
- `pooling_mode="lasttoken"`을 지정한 [`Pooling`](https://www.sbert.net/docs/package_reference/sentence_transformer/modules.html#sentence_transformers.sentence_transformer.modules.Pooling): 마지막 토큰의 은닉 상태를 추출합니다.
- [`Dense`](https://www.sbert.net/docs/package_reference/base/modules.html#sentence_transformers.base.modules.Dense): 은닉 상태를 하나의 점수로 투영합니다.

```python
from sentence_transformers import CrossEncoder
from sentence_transformers.cross_encoder.modules import Transformer, Dense
from sentence_transformers.sentence_transformer.modules import Pooling

transformer = Transformer("Qwen/Qwen3.5-0.8B", transformer_task="feature-extraction")
pooling = Pooling(transformer.get_embedding_dimension(), pooling_mode="lasttoken")

# Initialize Dense weights to approximate LogitScore: weight = embed("1") - embed("0")
true_id = transformer.tokenizer.convert_tokens_to_ids("1")
false_id = transformer.tokenizer.convert_tokens_to_ids("0")
embeddings = transformer.model.get_input_embeddings().weight.data
init_weight = (embeddings[true_id] - embeddings[false_id]).unsqueeze(0)

dense = Dense(
    in_features=transformer.get_embedding_dimension(),
    out_features=1,
    bias=False,
    activation_function=None,
    init_weight=init_weight,
    module_output_name="scores",
)

model = CrossEncoder(modules=[transformer, pooling, dense])
```

대부분의 인과 언어 모델(LM)은 입력 임베딩을 LM 헤드 가중치와 묶으므로, Dense 가중치를 `embed("1") - embed("0")`으로 초기화하면 `"1"`과 `"0"` 토큰에 대한 로그 오즈를 계산하는 것과 동등한 출발점이 됩니다. 이 방식은 전체 어휘에 대한 비용이 큰 LM 헤드 계산을 생략합니다.

!!! tip

    텍스트 생성 + LogitScore 방식과 특성 추출 + Pooling + Dense 방식의 전체 비교는 [멀티모달 학습 예제](https://github.com/UKPLab/sentence-transformers/tree/master/examples/cross_encoder/training/multimodal)를 참고하세요.

### 사용자 정의 모듈 체인 구성하기

사용자 정의 모듈로 [`CrossEncoder`](https://www.sbert.net/docs/package_reference/cross_encoder/model.html#sentence_transformers.cross_encoder.model.CrossEncoder)를 직접 구성할 수 있습니다. 예를 들어 기본값 `"yes"`와 `"no"` 대신 `"1"`과 `"0"`을 참/거짓 토큰으로 사용하려면 다음과 같이 합니다.

```python
from sentence_transformers import CrossEncoder
from sentence_transformers.cross_encoder.modules import Transformer, LogitScore

transformer = Transformer("Qwen/Qwen3-Reranker-0.6B", transformer_task="text-generation")

# Look up the token IDs for "1" and "0" in the tokenizer
true_id = transformer.tokenizer.convert_tokens_to_ids("1")
false_id = transformer.tokenizer.convert_tokens_to_ids("0")

model = CrossEncoder(
    modules=[transformer, LogitScore(true_token_id=true_id, false_token_id=false_id)]
)
```

### CrossEncoder 모델 저장하기

[`CrossEncoder.save_pretrained`](https://www.sbert.net/docs/package_reference/cross_encoder/model.html#sentence_transformers.cross_encoder.model.CrossEncoder.save_pretrained)로 CrossEncoder 모델을 저장할 때마다 세 유형의 파일이 생성됩니다.

- `modules.json`: 모델을 재구성하는 데 사용하는 모듈 이름, 경로, 타입의 목록입니다.
- `config_sentence_transformers.json`: 모델 유형, 저장된 프롬프트, 기본 프롬프트 이름, 활성화 함수 등의 설정 옵션입니다.
- **모듈별 파일**: 각 모듈은 모듈 인덱스와 클래스 이름을 딴 별도의 하위 폴더(예: `1_LogitScore`)에 저장됩니다. 다만 첫 번째 모듈은 `save_in_root = True`이면 루트 디렉터리에 저장될 수 있습니다([`Transformer`](https://www.sbert.net/docs/package_reference/base/modules.html#sentence_transformers.base.modules.Transformer) 모듈이 이에 해당함).

예를 들어 CausalLM 기반 [`CrossEncoder`](https://www.sbert.net/docs/package_reference/cross_encoder/model.html#sentence_transformers.cross_encoder.model.CrossEncoder)를 저장하면 다음 디렉터리 구조가 만들어집니다.

```bash
my-cross-encoder/
├── 1_LogitScore
│   └── config.json
├── README.md
├── chat_template.jinja
├── config.json
├── config_sentence_transformers.json
├── generation_config.json
├── model.safetensors
├── modules.json
├── sentence_bert_config.json
├── tokenizer.json
└── tokenizer_config.json
```

`modules.json`에는 각 모듈의 메타데이터가 들어 있습니다.

```json
[
  {
    "idx": 0,
    "name": "0",
    "path": "",
    "type": "sentence_transformers.base.modules.transformer.Transformer"
  },
  {
    "idx": 1,
    "name": "1",
    "path": "1_LogitScore",
    "type": "sentence_transformers.cross_encoder.modules.logit_score.LogitScore"
  }
]
```

`config_sentence_transformers.json`에는 모델 수준의 설정이 들어 있습니다.

```json
{
  "__version__": {
    "sentence_transformers": "5.4.0",
    "transformers": "5.5.0",
    "pytorch": "2.10.0"
  },
  "activation_fn": "torch.nn.modules.linear.Identity",
  "default_prompt_name": "query",
  "model_type": "CrossEncoder",
  "prompts": {
    "query": "Given a web search query, retrieve relevant passages that answer the query"
  }
}
```

그리고 `1_LogitScore/config.json`에는 LogitScore 모듈의 설정이 저장됩니다.

```json
{
    "true_token_id": 9693,
    "false_token_id": 2152,
    "module_input_name": "causal_logits"
}
```

`sentence_bert_config.json`에는 [`Transformer`](https://www.sbert.net/docs/package_reference/base/modules.html#sentence_transformers.base.modules.Transformer) 모듈의 설정이 저장됩니다.

```json
{
    "transformer_task": "text-generation",
    "modality_config": {
        "text": {
            "method": "forward",
            "method_output_name": "logits"
        },
        "message": {
            "method": "forward",
            "method_output_name": "logits",
            "format": "flat"
        }
    },
    "module_output_name": "causal_logits"
}
```

`"message"` 모달리티의 `"format"` 키는 채팅 템플릿 입력의 구조를 제어합니다.

- `"structured"`: 콘텐츠가 타입이 지정된 딕셔너리의 리스트입니다. 예: `[{"type": "text", "text": "hello"}]`.
- `"flat"`: 콘텐츠가 값 자체입니다. 예: `"hello"`.

이 값은 모델의 채팅 템플릿에서 자동으로 추론됩니다. 대부분의 비전 언어 모델은 structured 형식을 사용하고, 텍스트 전용 인과 언어 모델은 일반적으로 flat 형식을 사용합니다.

### CrossEncoder 모델 불러오기

[`CrossEncoder`](https://www.sbert.net/docs/package_reference/cross_encoder/model.html#sentence_transformers.cross_encoder.model.CrossEncoder) 모델을 불러올 때는 `modules.json`을 읽어 모델을 구성하는 모듈을 결정합니다. 각 모듈 클래스는 `type` 필드에서 해석하고, 모듈은 해당 모듈 디렉터리에 저장된 설정으로 초기화합니다. 예를 들어 [`LogitScore`](https://www.sbert.net/docs/package_reference/cross_encoder/modules.html#sentence_transformers.cross_encoder.modules.LogitScore) 모듈은 `1_LogitScore/config.json`을 읽고 그 값을 `LogitScore(...)`에 키워드 인수로 전달해 불러옵니다.

`modules.json`이 없으면(예: 순수 `transformers` 모델을 불러올 때) [`_load_default_modules()`](https://www.sbert.net/docs/package_reference/cross_encoder/model.html#sentence_transformers.cross_encoder.model.CrossEncoder._load_default_modules) 메서드가 모델 아키텍처를 기준으로 모듈 체인을 자동으로 결정합니다. `ForCausalLM` 모델은 `[Transformer, LogitScore]`가 되고, 그 밖의 모든 모델은 `transformer_task="sequence-classification"`을 지정한 `[Transformer]`가 됩니다.

Sentence Transformer 모델과 마찬가지로 CrossEncoder 모델도 올바르게 불러오는 데 필요한 의존성 버전을 선언할 수 있습니다. [버전 요구 사항 선언하기](../../sentence_transformer/usage/custom_models.md#declaring-version-requirements)를 참고하세요.

### 멀티모달 CrossEncoder 모델

[`Transformer`](https://www.sbert.net/docs/package_reference/base/modules.html#sentence_transformers.base.modules.Transformer) 모듈은 멀티모달 입력을 기본으로 처리합니다. `modality_config`를 통해 내부 모델이 지원하는 모달리티(텍스트, 이미지, 오디오, 비디오)를 자동으로 감지하고 입력을 올바른 처리 메서드로 보냅니다. 멀티모달 백본을 사용해 멀티모달 [`CrossEncoder`](https://www.sbert.net/docs/package_reference/cross_encoder/model.html#sentence_transformers.cross_encoder.model.CrossEncoder)를 만들 수 있습니다.

```python
from sentence_transformers import CrossEncoder

model = CrossEncoder("Qwen/Qwen3-VL-Reranker-2B")
print(model)
"""
CrossEncoder(
  (0): Transformer({'transformer_task': 'any-to-any', 'modality_config': {'text': ..., 'image': ..., 'video': ..., 'message': {..., 'format': 'structured'}}, 'module_output_name': 'causal_logits', 'processing_kwargs': {...}, 'unpad_inputs': False, 'architecture': 'Qwen3VLForConditionalGeneration'})
  (1): LogitScore({'true_token_id': 9693, 'false_token_id': 2152, 'module_input_name': 'causal_logits'})
)
"""

# Score text-only and image-text pairs
scores = model.predict([
    ("A bee on a pink flower", "This image shows a bee on a pink flower"),
    ("A bee on a pink flower", "https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/bee.jpg"),
])
```

멀티모달 [`CrossEncoder`](https://www.sbert.net/docs/package_reference/cross_encoder/model.html#sentence_transformers.cross_encoder.model.CrossEncoder)를 처음부터(예: 베이스 멀티모달 모델에서) 만들 때는 `transformer_task="any-to-any"`를 사용해 언어 모델 헤드가 있는 전체 인과 언어 모델을 불러오세요.

```python
from sentence_transformers import CrossEncoder
from sentence_transformers.cross_encoder.modules import Transformer, LogitScore

transformer = Transformer("Qwen/Qwen3.5-0.8B", transformer_task="any-to-any")
score_head = LogitScore(
    true_token_id=transformer.tokenizer.convert_tokens_to_ids("1"),
    false_token_id=transformer.tokenizer.convert_tokens_to_ids("0"),
)

model = CrossEncoder(
    modules=[transformer, score_head],
    prompts={
        "image_to_text": "Given the image, judge whether the text matches it. Respond with 1 if they match, 0 if they don't.",
        "text_to_image": "Given the text, judge whether the image matches it. Respond with 1 if they match, 0 if they don't.",
    },
)
```

### 선택한 레이어의 FP32 계산

!!! note

    이 기능은 실험적입니다. API와 동작이 바뀔 수 있으며, 향후 릴리스에서 제거될 수 있습니다.

CrossEncoder 리랭커는 일반적으로 쿼리-문서 쌍마다 점수 하나를 생성합니다. 이 점수를 낮은 정밀도로 계산하면 서로 다른 점수가 같은 값으로 반올림되어 동점이 생길 수 있습니다. 마지막 선형 레이어를 fp32로 계산하면 백본을 bf16으로 유지하면서 이런 동점을 줄일 수 있습니다.

자동 혼합 정밀도(autocast)가 활성화되어 있어도 선택한 `torch.nn.Linear` 레이어가 fp32로 계산하고 fp32 출력을 반환하게 하려면 `keep_in_fp32_modules`를 사용하세요. 예:

```python
from sentence_transformers import CrossEncoder

model = CrossEncoder(
    "cross-encoder/ms-marco-MiniLM-L6-v2",
    device="cuda",
    model_kwargs={"dtype": "bfloat16"},
    keep_in_fp32_modules=["0.model.classifier"],
)
```

경로는 `model.named_modules()`에 나오는 정확한 이름이며 `.weight`나 `.bias`는 붙이지 않습니다. 선택 내용은 `config_sentence_transformers.json`에 저장되고 불러올 때 자동으로 복원됩니다. 모델 작성자는 사용자에게 불러올 때 직접 설정하라고 요구하기보다 `config_sentence_transformers.json`에 선택 내용을 저장해야 합니다. 저장된 선택을 비활성화하려면 불러올 때 `keep_in_fp32_modules=[]`를 전달하세요.

이는 학습 중에도 적용됩니다. 저장된 매개변수의 dtype은 유지됩니다. 호환성에 관한 자세한 내용은 [`set_keep_in_fp32_modules()`](https://www.sbert.net/docs/package_reference/cross_encoder/model.html#sentence_transformers.cross_encoder.model.CrossEncoder.set_keep_in_fp32_modules)를 참고하세요.

## 고급: 사용자 정의 모듈

[`CrossEncoder`](https://www.sbert.net/docs/package_reference/cross_encoder/model.html#sentence_transformers.cross_encoder.model.CrossEncoder)를 만드는 데 사용할 수 있는 모든 모듈은 `sentence_transformers.cross_encoder.modules`에서 임포트할 수 있습니다.

- [`Transformer`](https://www.sbert.net/docs/package_reference/base/modules.html#sentence_transformers.base.modules.Transformer): Transformers 모델을 불러오는 기본 입력 모듈입니다.
- [`LogitScore`](https://www.sbert.net/docs/package_reference/cross_encoder/modules.html#sentence_transformers.cross_encoder.modules.LogitScore): 인과 언어 모델의 로짓을 관련성 점수로 변환합니다.
- [`Dense`](https://www.sbert.net/docs/package_reference/base/modules.html#sentence_transformers.base.modules.Dense): 차원 축소나 점수 투영을 위한 피드포워드 레이어입니다.
- [`Router`](https://www.sbert.net/docs/package_reference/base/modules.html#sentence_transformers.base.modules.Router): 작업이나 모달리티에 따라 입력을 서로 다른 모듈 체인으로 보냅니다.
- [`Module`](https://www.sbert.net/docs/package_reference/base/modules.html#sentence_transformers.base.modules.Module): 사용자 정의 비입력 모듈을 만들기 위한 기본 클래스입니다.
- [`InputModule`](https://www.sbert.net/docs/package_reference/base/modules.html#sentence_transformers.base.modules.InputModule): 사용자 정의 입력 모듈을 만들기 위한 기본 클래스입니다.

### 입력 모듈

파이프라인의 첫 번째 모듈을 입력 모듈이라고 합니다. 입력을 전처리하고 이후 모듈에 쓸 입력 특성을 생성합니다. 입력 모듈은 [`Module`](https://www.sbert.net/docs/package_reference/base/modules.html#sentence_transformers.base.modules.Module) 클래스의 서브클래스인 [`InputModule`](https://www.sbert.net/docs/package_reference/base/modules.html#sentence_transformers.base.modules.InputModule) 클래스를 구현한 모듈이라면 무엇이든 될 수 있습니다.

구현해야 하는 추상 메서드가 두 개, 재정의해야 하는 메서드가 한 개 있습니다.

- `features` 딕셔너리를 받아 업데이트된 `features` 딕셔너리를 반환하는 [`forward()`](https://www.sbert.net/docs/package_reference/base/modules.html#sentence_transformers.base.modules.Module.forward) 메서드.

- 모듈의 설정과 선택적으로 가중치를 제공된 디렉터리에 저장하는 [`save()`](https://www.sbert.net/docs/package_reference/base/modules.html#sentence_transformers.base.modules.Module.save) 메서드.

- 입력 리스트와 선택적 `prompt` 문자열을 받고, 모듈 자체의 `forward` 메서드에 전달될 `features` 딕셔너리를 반환하는 [`preprocess()`](https://www.sbert.net/docs/package_reference/base/modules.html#sentence_transformers.base.modules.InputModule.preprocess) 메서드. 키는 `forward`가 기대하는 것과 일치해야 합니다(예: `input_ids`, `attention_mask`, `pixel_values` 등). 기본 [`InputModule`](https://www.sbert.net/docs/package_reference/base/modules.html#sentence_transformers.base.modules.InputModule) 클래스는 `tokenize()`에 위임하는 기본 구현을 제공하지만 재정의해야 합니다. 전체 시그니처는 다음과 같습니다.

    ```python
    def preprocess(
        self,
        inputs: list[SingleInput | PairInput],
        prompt: str | None = None,
        **kwargs,
    ) -> dict[str, torch.Tensor | Any]:
        ...
    ```

    [`CrossEncoder`](https://www.sbert.net/docs/package_reference/cross_encoder/model.html#sentence_transformers.cross_encoder.model.CrossEncoder) 모델에서 `inputs` 매개변수에는 입력의 쌍이 들어갑니다. 쌍의 각 요소는 텍스트 문자열, PIL 이미지, 오디오나 비디오용 numpy/torch 배열, 모달리티 키가 있는 멀티모달 딕셔너리(예: `{"text": ..., "image": ...}`), 채팅 방식의 메시지 리스트일 수 있습니다.

선택적으로 다음을 구현하거나 재정의할 수도 있습니다.

- 모듈이 지원하는 모달리티의 리스트를 반환하는 [`modalities`](https://www.sbert.net/docs/package_reference/base/modules.html#sentence_transformers.base.modules.InputModule.modalities) 프로퍼티. 기본값은 `["text"]`입니다. 각 항목은 단일 모달리티 문자열(예: `"text"`)이거나 복합 모달리티를 나타내는 튜플(예: `("image", "text")`)일 수 있습니다. 튜플은 알파벳순으로 정렬해야 합니다. [`BaseModel.preprocess`](https://www.sbert.net/docs/package_reference/base/model.html#sentence_transformers.base.model.BaseModel.preprocess)는 모듈의 `preprocess()`를 호출하기 전에 입력 모달리티를 이 리스트와 대조해 검증하므로, 지원되지 않는 모달리티를 직접 처리할 필요가 없습니다.
- 저장된 디렉터리나 Hugging Face 모델에서 모듈을 불러오는 [`load()`](https://www.sbert.net/docs/package_reference/base/modules.html#sentence_transformers.base.modules.Module.load) 클래스 메서드.
- 모듈이 처리할 수 있는 최대 시퀀스 길이를 반환하는 `max_seq_length` 프로퍼티.

!!! note

    `tokenize()` 메서드는 `preprocess()`로 대체되어 사용 중단되었습니다. 새 사용자 정의 입력 모듈을 작성한다면 대신 `preprocess()`를 구현하세요.

### 후속 모듈

파이프라인의 후속 모듈을 비입력 모듈이라고 합니다. 입력 모듈이 생성한 features 딕셔너리를 처리해 변환하거나 최종 점수를 추출합니다. 비입력 모듈은 [`Module`](https://www.sbert.net/docs/package_reference/base/modules.html#sentence_transformers.base.modules.Module) 클래스를 구현한 모듈이라면 무엇이든 될 수 있습니다.

구현해야 하는 추상 메서드가 두 개 있습니다.

- `features` 딕셔너리를 받아 업데이트된 `features` 딕셔너리를 반환하는 [`forward()`](https://www.sbert.net/docs/package_reference/base/modules.html#sentence_transformers.base.modules.Module.forward) 메서드. [`CrossEncoder`](https://www.sbert.net/docs/package_reference/cross_encoder/model.html#sentence_transformers.cross_encoder.model.CrossEncoder) 모델에서는 마지막 모듈이 `"scores"` 키를 설정해야 합니다.
- 모듈의 설정과 선택적으로 가중치를 제공된 디렉터리에 저장하는 [`save()`](https://www.sbert.net/docs/package_reference/base/modules.html#sentence_transformers.base.modules.Module.save) 메서드.

선택적으로 다음을 구현할 수도 있습니다.

- 저장된 디렉터리나 Hugging Face 모델에서 모듈을 불러오는 [`load()`](https://www.sbert.net/docs/package_reference/base/modules.html#sentence_transformers.base.modules.Module.load) 클래스 메서드.

### 사용자 정의 모듈 예제

예를 들어 로그 오즈 점수를 계산하기 전에 로짓에 온도 스케일링을 적용하는 사용자 정의 점수 계산 모듈을 만들 수 있습니다.

```python
# temperature_logit_score.py

import torch
from sentence_transformers.cross_encoder.modules import Module


class TemperatureLogitScore(Module):
    config_keys: list[str] = ["true_token_id", "false_token_id", "temperature", "module_input_name"]

    def __init__(
        self,
        true_token_id: int,
        false_token_id: int | None = None,
        temperature: float = 1.0,
        module_input_name: str = "causal_logits",
        **kwargs,
    ) -> None:
        super().__init__()
        self.true_token_id = true_token_id
        self.false_token_id = false_token_id
        self.temperature = temperature
        self.module_input_name = module_input_name

    def forward(self, features: dict[str, torch.Tensor], **kwargs) -> dict[str, torch.Tensor]:
        logits = features[self.module_input_name][:, -1]
        # Apply temperature scaling
        logits = logits / self.temperature

        if self.false_token_id is None:
            scores = logits[:, self.true_token_id]
        else:
            scores = logits[:, self.true_token_id] - logits[:, self.false_token_id]

        features["scores"] = scores.unsqueeze(1)
        return features

    def save(self, output_path: str, *args, safe_serialization: bool = True, **kwargs) -> None:
        self.save_config(output_path)

    # The default `load` method reads `config.json` and passes the values
    # (i.e. the `config_keys`) as kwargs to __init__. This works for us,
    # so no need to override it.
```

이 예제의 핵심은 다음과 같습니다.

- `config_keys`: `config.json`에 저장할 인스턴스 어트리뷰트를 나열합니다. 이들은 [`get_config_dict()`](https://www.sbert.net/docs/package_reference/base/modules.html#sentence_transformers.base.modules.Module.get_config_dict)가 자동으로 추출하며, 기본 [`load()`](https://www.sbert.net/docs/package_reference/base/modules.html#sentence_transformers.base.modules.Module.load) 메서드가 모듈을 재구성하는 데 사용합니다.
- `forward`: `features` 딕셔너리에서 읽고 `"scores"` 키를 기록합니다. [`predict()`](https://www.sbert.net/docs/package_reference/cross_encoder/model.html#sentence_transformers.cross_encoder.model.CrossEncoder.predict)는 마지막 모듈에 이 키가 있을 것으로 기대합니다.
- `save`: [`save_config()`](https://www.sbert.net/docs/package_reference/base/modules.html#sentence_transformers.base.modules.Module.save_config)를 호출해 설정을 기록합니다. 이 모듈에는 학습 가능한 가중치가 없으므로 그 밖에 저장할 것이 없습니다. 학습 가능한 매개변수가 있는 모듈은 [`save_torch_weights()`](https://www.sbert.net/docs/package_reference/base/modules.html#sentence_transformers.base.modules.Module.save_torch_weights)도 호출해야 합니다.

이제 이것을 [`CrossEncoder`](https://www.sbert.net/docs/package_reference/cross_encoder/model.html#sentence_transformers.cross_encoder.model.CrossEncoder)의 모듈로 사용할 수 있습니다.

```python
from sentence_transformers import CrossEncoder
from sentence_transformers.cross_encoder.modules import Transformer
from temperature_logit_score import TemperatureLogitScore

transformer = Transformer("Qwen/Qwen3-Reranker-0.6B", transformer_task="text-generation")
score_head = TemperatureLogitScore(
    true_token_id=transformer.tokenizer.convert_tokens_to_ids("yes"),
    false_token_id=transformer.tokenizer.convert_tokens_to_ids("no"),
    temperature=2.0,
)

model = CrossEncoder(modules=[transformer, score_head])
print(model)
"""
CrossEncoder(
  (0): Transformer({'transformer_task': 'text-generation', ...})
  (1): TemperatureLogitScore({'true_token_id': 9693, 'false_token_id': 2152, 'temperature': 2.0, 'module_input_name': 'causal_logits'})
)
"""

scores = model.predict([("How many people live in Berlin?", "Berlin has a population of 3,520,031.")])
```

이 모델을 [`CrossEncoder.save_pretrained`](https://www.sbert.net/docs/package_reference/cross_encoder/model.html#sentence_transformers.cross_encoder.model.CrossEncoder.save_pretrained)로 저장하면 다음과 같은 `modules.json`이 만들어집니다.

```json
[
  {
    "idx": 0,
    "name": "0",
    "path": "",
    "type": "sentence_transformers.base.modules.transformer.Transformer"
  },
  {
    "idx": 1,
    "name": "1",
    "path": "1_TemperatureLogitScore",
    "type": "temperature_logit_score.TemperatureLogitScore"
  }
]
```

`temperature_logit_score.TemperatureLogitScore`를 임포트할 수 있게 하려면 `temperature_logit_score.py` 파일을 모델을 저장한 디렉터리에 복사해야 합니다. 모델을 [Hugging Face Hub](https://huggingface.co/models)에 푸시한다면 모델 저장소에 `temperature_logit_score.py` 파일도 업로드해야 합니다. 그러면 누구나 [`CrossEncoder("your-username/your-model-id", trust_remote_code=True)`](https://www.sbert.net/docs/package_reference/cross_encoder/model.html#sentence_transformers.cross_encoder.model.CrossEncoder)를 호출해 사용자 정의 모듈을 사용할 수 있습니다.

!!! note

    사용자 정의 모듈을 사용하려면, 모델을 Hugging Face Hub에서 불러오든 로컬 경로에서 불러오든 사용자가 `trust_remote_code`를 `True`로 지정해야 합니다. 이는 원격 코드 실행 공격을 막기 위한 보안 조치입니다.

!!! note

    `__init__`, `forward`, `save`, `load`, `preprocess` 메서드에 `**kwargs`를 추가해, Sentence Transformers 라이브러리가 앞으로 업데이트되어도 메서드의 호환성이 유지되게 하는 것을 권장합니다.

모델과 사용자 정의 모델링 코드가 Hugging Face Hub에 있다면 사용자 정의 모듈을 별도의 저장소로 분리하는 것이 합리적일 수 있습니다. 그러면 사용자 정의 모듈의 구현을 하나만 유지하면서 여러 모델에서 재사용할 수 있습니다. `modules.json`의 `type`을 수정해 사용자 정의 모듈이 저장된 저장소의 경로를 `{repository_id}--{dot_path_to_module}`처럼 포함하면 됩니다. 예를 들어 `temperature_logit_score.py` 파일이 `my-user/my-model-implementation`이라는 저장소에 있다면 `modules.json` 파일은 다음과 같을 수 있습니다.

```json
[
  {
    "idx": 0,
    "name": "0",
    "path": "",
    "type": "sentence_transformers.base.modules.transformer.Transformer"
  },
  {
    "idx": 1,
    "name": "1",
    "path": "1_TemperatureLogitScore",
    "type": "my-user/my-model-implementation--temperature_logit_score.TemperatureLogitScore"
  }
]
```

### 고급: 사용자 정의 모듈에서 키워드 인수 전달하기

사용자가 [`CrossEncoder.predict`](https://www.sbert.net/docs/package_reference/cross_encoder/model.html#sentence_transformers.cross_encoder.model.CrossEncoder.predict) 메서드로 사용자 정의 키워드 인수를 지정할 수 있게 하려면 그 이름을 `modules.json` 파일에 추가하면 됩니다. 예를 들어 `task` 키워드 인수에 따라 모듈이 다르게 동작해야 한다면 `modules.json`은 다음과 같을 수 있습니다.

```json
[
  {
    "idx": 0,
    "name": "0",
    "path": "",
    "type": "custom_transformer.CustomTransformer",
    "kwargs": ["task"]
  },
  {
    "idx": 1,
    "name": "1",
    "path": "1_LogitScore",
    "type": "sentence_transformers.cross_encoder.modules.logit_score.LogitScore"
  }
]
```

그러면 사용자 정의 모듈의 `forward` 메서드에서 `task` 키워드 인수에 접근할 수 있습니다.

```python
from sentence_transformers.cross_encoder.modules import Transformer

class CustomTransformer(Transformer):
    def forward(self, features: dict[str, torch.Tensor], task: str | None = None, **kwargs) -> dict[str, torch.Tensor]:
        if task == "default":
            # Do something
            ...
        else:
            # Do something else
            ...
        return features
```

이렇게 하면 사용자가 [`CrossEncoder.predict`](https://www.sbert.net/docs/package_reference/cross_encoder/model.html#sentence_transformers.cross_encoder.model.CrossEncoder.predict)를 호출할 때 `task` 키워드 인수를 지정할 수 있습니다.

```python
from sentence_transformers import CrossEncoder

model = CrossEncoder("your-username/your-model-id", trust_remote_code=True)
pairs = [("query", "document")]
model.predict(pairs, task="default")
```
