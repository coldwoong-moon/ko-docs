<!-- 원문: https://www.sbert.net/docs/sentence_transformer/usage/custom_models.html | Sentence Transformers 6.3.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 사용자 정의 모델 만들기

## 모듈식 아키텍처

Sentence Transformer 모델은 순서대로 실행되는 모듈([문서](https://www.sbert.net/docs/package_reference/sentence_transformer/modules.html))의 모음으로 구성됩니다. 가장 일반적인 아키텍처는 [`Transformer`](https://www.sbert.net/docs/package_reference/base/modules.html#sentence_transformers.base.modules.Transformer) 모듈과 [`Pooling`](https://www.sbert.net/docs/package_reference/sentence_transformer/modules.html#sentence_transformers.sentence_transformer.modules.Pooling) 모듈의 조합에, 선택적으로 [`Dense`](https://www.sbert.net/docs/package_reference/base/modules.html#sentence_transformers.base.modules.Dense) 모듈과 [`Normalize`](https://www.sbert.net/docs/package_reference/sentence_transformer/modules.html#sentence_transformers.sentence_transformer.modules.Normalize) 모듈 중 하나 또는 둘 다를 더한 것입니다.

- [`Transformer`](https://www.sbert.net/docs/package_reference/base/modules.html#sentence_transformers.base.modules.Transformer): 입력 텍스트를 처리하고 문맥화된 임베딩을 생성하는 모듈입니다.
- [`Pooling`](https://www.sbert.net/docs/package_reference/sentence_transformer/modules.html#sentence_transformers.sentence_transformer.modules.Pooling): 임베딩을 집계해 Transformer 모듈 출력의 차원을 줄이는 모듈입니다. 일반적인 풀링 전략으로 평균 풀링과 CLS 풀링이 있습니다.
- [`Dense`](https://www.sbert.net/docs/package_reference/base/modules.html#sentence_transformers.base.modules.Dense): Pooling 모듈의 임베딩 출력을 후처리하는 선형 레이어가 있는 모듈입니다.
- [`Normalize`](https://www.sbert.net/docs/package_reference/sentence_transformer/modules.html#sentence_transformers.sentence_transformer.modules.Normalize): 이전 레이어의 임베딩을 정규화하는 모듈입니다.

예를 들어 널리 쓰이는 [sentence-transformers/all-MiniLM-L6-v2](https://huggingface.co/sentence-transformers/all-MiniLM-L6-v2) 모델은 그 모델을 구성하는 3개의 특정 모듈을 초기화해 불러올 수도 있습니다.

```python
from sentence_transformers import SentenceTransformer
from sentence_transformers.base.modules import Normalize, Transformer
from sentence_transformers.sentence_transformer.modules import Pooling

transformer = Transformer("sentence-transformers/all-MiniLM-L6-v2", max_seq_length=256)
pooling = Pooling(transformer.get_embedding_dimension(), pooling_mode="mean")
normalize = Normalize()

model = SentenceTransformer(modules=[transformer, pooling, normalize])
```

### Sentence Transformer 모델 저장하기

Sentence Transformer 모델을 저장할 때마다 세 유형의 파일이 생성됩니다.

- `modules.json`: 모델을 재구성하는 데 사용하는 모듈 이름, 경로, 타입의 목록이 들어 있습니다.

- `config_sentence_transformers.json`: 저장된 프롬프트, 모델의 유사도 함수, 모델 작성자가 사용한 Sentence Transformer 패키지 버전 등 Sentence Transformer 모델의 설정 옵션이 들어 있습니다.

- **모듈별 파일**: 각 모듈은 모듈 인덱스와 모델 이름을 딴 별도의 하위 폴더(예: `1_Pooling`, `2_Normalize`)에 저장됩니다. 다만 첫 번째 모듈은 `save_in_root` 어트리뷰트가 `True`로 설정되어 있으면 루트 디렉터리에 저장될 수 있습니다. Sentence Transformers에서는 [`Transformer`](https://www.sbert.net/docs/package_reference/base/modules.html#sentence_transformers.base.modules.Transformer)와 [`StaticEmbedding`](https://www.sbert.net/docs/package_reference/sentence_transformer/modules.html#sentence_transformers.sentence_transformer.modules.StaticEmbedding) 모듈 등이 이에 해당합니다. 대부분의 모듈 폴더에는 모듈의 설정 매개변수(즉, `config_keys`에 나열된 값)를 저장하는 `config.json`(또는 [`Transformer`](https://www.sbert.net/docs/package_reference/base/modules.html#sentence_transformers.base.modules.Transformer) 모듈의 경우 `sentence_bert_config.json`) 파일이 있습니다. 예를 들어 [`Pooling`](https://www.sbert.net/docs/package_reference/sentence_transformer/modules.html#sentence_transformers.sentence_transformer.modules.Pooling) 모듈의 `1_Pooling/config.json`에는 다음 내용이 들어 있을 수 있습니다.

    ```text
    {
      "embedding_dimension": 384,
      "pooling_mode": "mean",
      "include_prompt": true
    }
    ```

    이 값들은 모듈을 초기화할 때 키워드 인수로 전달됩니다.

따라서 앞 코드의 `model`에서 [`SentenceTransformer.save_pretrained("local-all-MiniLM-L6-v2")`](https://www.sbert.net/docs/package_reference/sentence_transformer/model.html#sentence_transformers.sentence_transformer.model.SentenceTransformer.save_pretrained)를 호출하면 다음 파일이 생성됩니다.

```bash
local-all-MiniLM-L6-v2/
├── 1_Pooling
│   └── config.json
├── 2_Normalize
├── README.md
├── config.json
├── config_sentence_transformers.json
├── model.safetensors
├── modules.json
├── sentence_bert_config.json
├── tokenizer.json
└── tokenizer_config.json
```

여기에는 다음 내용의 `modules.json`이 있습니다.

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
    "path": "1_Pooling",
    "type": "sentence_transformers.sentence_transformer.modules.pooling.Pooling"
  },
  {
    "idx": 2,
    "name": "2",
    "path": "2_Normalize",
    "type": "sentence_transformers.base.modules.normalize.Normalize"
  }
]
```

그리고 다음 내용의 `config_sentence_transformers.json`이 있습니다.

```json
{
  "__version__": {
    "sentence_transformers": "5.4.0",
    "transformers": "5.5.0",
    "pytorch": "2.10.0"
  },
  "model_type": "SentenceTransformer",
  "prompts": {
    "document": "",
    "query": ""
  },
  "default_prompt_name": null,
  "similarity_fn_name": "cosine"
}
```

또한 `1_Pooling` 디렉터리에는 [`Pooling`](https://www.sbert.net/docs/package_reference/sentence_transformer/modules.html#sentence_transformers.sentence_transformer.modules.Pooling) 모듈의 설정 파일이 들어 있고, [`Normalize`](https://www.sbert.net/docs/package_reference/sentence_transformer/modules.html#sentence_transformers.sentence_transformer.modules.Normalize) 모듈에는 설정이 필요하지 않으므로 `2_Normalize` 디렉터리는 비어 있습니다. `sentence_bert_config.json` 파일에는 [`Transformer`](https://www.sbert.net/docs/package_reference/base/modules.html#sentence_transformers.base.modules.Transformer) 모듈의 설정이 들어 있습니다.

```json
{
    "transformer_task": "feature-extraction",
    "modality_config": {
        "text": {
            "method": "forward",
            "method_output_name": "last_hidden_state"
        }
    },
    "module_output_name": "token_embeddings"
}
```

모델이 `"message"` 모달리티를 지원하면(즉, 채팅 템플릿이 있는 모델), `modality_config`의 `"message"` 항목에 채팅 템플릿 입력의 구조를 제어하는 `"format"` 키가 포함됩니다.

- `"structured"`: 콘텐츠가 타입이 지정된 딕셔너리의 리스트입니다. 예: `[{"type": "text", "text": "hello"}]`.
- `"flat"`: 콘텐츠가 값 자체입니다. 예: `"hello"`.

이 값은 모델의 채팅 템플릿에서 자동으로 추론됩니다. 대부분의 비전 언어 모델은 structured 형식을 사용하고, 텍스트 전용 인과 언어 모델은 일반적으로 flat 형식을 사용합니다. `"format"` 키는 모델이 `"message"` 모달리티를 지원할 때만 저장되므로 위 예제에는 나타나지 않습니다.

이 모듈은 토크나이저와 모델 자체에 관련된 많은 파일도 루트 디렉터리에 저장했습니다.

### Sentence Transformer 모델 불러오기

저장된 모델 디렉터리에서 Sentence Transformer 모델을 불러올 때는 `modules.json`을 읽어 모델을 구성하는 모듈을 결정합니다. 각 모듈을 해당 모듈 디렉터리에 저장된 설정으로 초기화한 다음, 불러온 모듈로 SentenceTransformer 클래스를 인스턴스화합니다.

### 버전 요구 사항 선언하기

일부 모델은 특정 버전의 의존성에서만 올바르게 동작합니다. 예를 들어 모델이 의존하는 옵션을 이전 `transformers` 버전이 조용히 무시해, 작성자가 학습한 모델과 소리 없이 달라질 수 있습니다. 모델 작성자는 `config_sentence_transformers.json`에 버전 요구 사항을 선언해 이를 막을 수 있습니다.

```json
{
  "model_type": "SentenceTransformer",
  "requirements": {
    "transformers": ">=5.15",
    "peft": {
      "specifier": ">=0.18,<0.20",
      "reason": "Older versions ignore the key_mapping, which silently randomizes the adapter weights."
    }
  }
}
```

각 키는 Python 패키지의 이름이거나 Python 버전 자체를 나타내는 `"python"`이고, 각 값은 [PEP 440 버전 지정자](https://peps.python.org/pep-0440/#version-specifiers)입니다. 요구 사항이 충족되지 않을 때 무엇이 잘못되는지 설명하려면 지정자를 `"reason"`이 있는 딕셔너리로 감쌀 수 있습니다. 빈 지정자(`""`)는 패키지가 설치되어 있기만 하면 됩니다.

이 요구 사항은 모델을 불러올 때마다 가중치를 읽기 전에 검증하며, 환경이 요구 사항을 충족하지 않으면 `ImportError`가 발생합니다.

```text
ImportError: The model 'tomaarsen/my-model' requires:
- transformers>=5.15, but transformers==5.4.0 is installed.
- peft>=0.18,<0.20, but peft==0.17.0 is installed. Older versions ignore the key_mapping, which silently randomizes the adapter weights.
Install compatible versions with:
    pip install -U "transformers>=5.15" "peft>=0.18,<0.20"
```

요구 사항은 설정 파일에서 읽기만 하며 `save_pretrained`가 기록하지는 않습니다. 요구 사항을 선언한 모델을 저장하거나 파인튜닝했고 그 요구 사항이 여전히 적용된다면, 자신의 모델 설정 파일에 추가하세요.

## Transformers 모델에서 Sentence Transformer 모델 만들기

순수 `transformers` 모델(예: BERT, RoBERTa, DistilBERT, T5)로 Sentence Transformer 모델을 초기화하면, Sentence Transformers는 기본적으로 Transformer 모듈과 평균 Pooling 모듈을 만듭니다. 다만 CausalLM 기반 모델(예: Llama, Qwen, Mistral)은 마지막 토큰 Pooling을 대신 사용합니다.

구체적으로 다음 두 코드는 동일합니다.

```python
from sentence_transformers import SentenceTransformer

model = SentenceTransformer("google-bert/bert-base-uncased")
```

```python
from sentence_transformers import SentenceTransformer
from sentence_transformers.sentence_transformer.modules import Transformer, Pooling

transformer = Transformer("google-bert/bert-base-uncased")
pooling = Pooling(transformer.get_embedding_dimension(), pooling_mode="mean")
model = SentenceTransformer(modules=[transformer, pooling])
```

## 고급: 사용자 정의 모듈

### 입력 모듈

파이프라인의 첫 번째 모듈을 입력 모듈이라고 합니다. 입력을 전처리하고 이후 모듈에 쓸 입력 특성을 생성합니다. 입력 모듈은 [`Module`](https://www.sbert.net/docs/package_reference/base/modules.html#sentence_transformers.base.modules.Module) 클래스의 서브클래스인 [`InputModule`](https://www.sbert.net/docs/package_reference/base/modules.html#sentence_transformers.base.modules.InputModule) 클래스를 구현한 모듈이라면 무엇이든 될 수 있습니다.

구현해야 하는 추상 메서드가 두 개, 재정의해야 하는 메서드가 한 개 있습니다.

- 모듈이 모델 파이프라인의 어디에 있는지에 따라 `input_ids`, `attention_mask`, `token_type_ids`, `modality`, `token_embeddings`, `sentence_embedding` 같은 키가 있는 `features` 딕셔너리를 받는 [`forward()`](https://www.sbert.net/docs/package_reference/base/modules.html#sentence_transformers.base.modules.Module.forward) 메서드.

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

    `inputs` 매개변수에는 텍스트 문자열, PIL 이미지, 오디오나 비디오용 numpy/torch 배열, 모달리티 키가 있는 멀티모달 딕셔너리(예: `{"text": ..., "image": ...}`), 채팅 방식의 메시지 리스트가 들어갈 수 있습니다. `prompt` 매개변수가 제공되면 텍스트 입력의 앞에 붙이거나, 메시지 형식 입력에는 시스템 메시지로 주입합니다.

!!! note

    `tokenize()` 메서드는 `preprocess()`로 대체되어 사용 중단되었습니다. `tokenize()` 메서드는 하위 호환성을 위해 여전히 동작하지만 향후 버전에서 제거됩니다. 새 사용자 정의 입력 모듈을 작성한다면 대신 `preprocess()`를 구현하세요.

선택적으로 다음을 구현하거나 재정의할 수도 있습니다.

- 모듈이 지원하는 모달리티의 리스트(예: `["text"]`, `["text", "image"]`)를 반환하는 [`modalities`](https://www.sbert.net/docs/package_reference/base/modules.html#sentence_transformers.base.modules.InputModule.modalities) 프로퍼티. 기본값은 `["text"]`입니다. 모듈이 텍스트가 아닌 입력을 지원하면 재정의하세요.
- `model_name_or_path` 인수, Hugging Face에서 불러오기 위한 키워드 인수(`subfolder`, `token`, `cache_folder` 등), 모듈 키워드 인수(`model_kwargs`, `trust_remote_code`, `backend` 등)를 받고, 그 디렉터리나 모델 이름에 있는 모듈 설정으로 Module을 초기화하는 [`load()`](https://www.sbert.net/docs/package_reference/base/modules.html#sentence_transformers.base.modules.Module.load) 클래스 메서드.
- 모듈이 생성하는 임베딩의 차원 수를 반환하는 `get_embedding_dimension` 메서드. 모듈이 임베딩을 생성하거나 임베딩의 차원 수를 바꾸는 경우에 필요합니다.
- 모듈이 처리할 수 있는 최대 시퀀스 길이를 반환하는 `max_seq_length` 프로퍼티. 모듈이 입력 텍스트를 처리하는 경우에만 필요합니다.

#### 멀티모달 입력 모듈

내장 [`Transformer`](https://www.sbert.net/docs/package_reference/base/modules.html#sentence_transformers.base.modules.Transformer) 모듈은 멀티모달 입력을 기본으로 처리합니다. `modality_config`를 통해 내부 모델이 지원하는 모달리티(텍스트, 이미지, 오디오, 비디오)를 자동으로 감지하고 입력을 올바른 처리 메서드로 보냅니다. 대부분의 사용 사례에서는 멀티모달 백본과 함께 [`Transformer`](https://www.sbert.net/docs/package_reference/base/modules.html#sentence_transformers.base.modules.Transformer)를 사용하기만 하면 됩니다.

```python
from sentence_transformers import SentenceTransformer
from sentence_transformers.sentence_transformer.modules import Transformer, Pooling

transformer = Transformer("Qwen/Qwen2-VL-2B-Instruct")
pooling = Pooling(transformer.get_embedding_dimension(), pooling_mode="mean")
model = SentenceTransformer(modules=[transformer, pooling])

# Encode text and images together
embeddings = model.encode([
    "A photo of a cat",
    {"text": "Describe this image", "image": "path/to/image.jpg"},
])
```

사용자 정의 멀티모달 입력 모듈을 만들어야 한다면 [`modalities`](https://www.sbert.net/docs/package_reference/base/modules.html#sentence_transformers.base.modules.InputModule.modalities) 프로퍼티를 재정의하고 `preprocess()`를 구현하세요. 각 `modalities` 항목은 단일 모달리티 문자열(예: `"image"`)이거나 복합 모달리티를 나타내는 튜플(예: `("image", "text")`)일 수 있으며, 튜플은 알파벳순으로 정렬해야 합니다. [`BaseModel.preprocess`](https://www.sbert.net/docs/package_reference/base/model.html#sentence_transformers.base.model.BaseModel.preprocess)는 모듈의 `preprocess()`를 호출하기 전에 입력 모달리티를 이 리스트와 대조해 검증하므로, 지원되지 않는 모달리티를 직접 처리할 필요가 없습니다. 반환된 features 딕셔너리의 `"modality"` 키는 이후 모듈에 입력 유형을 알려 줍니다.

```python
@property
def modalities(self):
    return ["image", ("image", "text")]

def preprocess(self, inputs, prompt=None, **kwargs):
    # Parse and detect the modality of inputs...
    features = self.processor(
        text=[...],
        images=[...],
        return_tensors="pt",
        padding=True,
    )
    # features may contain: input_ids, attention_mask, pixel_values, etc., whatever your forward needs
    features["modality"] = ("image", "text")
    return features
```

### 후속 모듈

파이프라인의 후속 모듈을 비입력 모듈이라고 합니다. 입력 모듈이 생성한 입력 특성을 처리하고 최종 임베딩을 생성합니다. 비입력 모듈은 [`Module`](https://www.sbert.net/docs/package_reference/base/modules.html#sentence_transformers.base.modules.Module) 클래스를 구현한 모듈이라면 무엇이든 될 수 있습니다.

구현해야 하는 추상 메서드가 두 개 있습니다.

- 모듈이 모델 파이프라인의 어디에 있는지에 따라 `input_ids`, `attention_mask`, `token_type_ids`, `token_embeddings`, `sentence_embedding` 같은 키가 있는 `features` 딕셔너리를 받는 [`forward()`](https://www.sbert.net/docs/package_reference/base/modules.html#sentence_transformers.base.modules.Module.forward) 메서드.
- 모듈의 설정과 선택적으로 가중치를 제공된 디렉터리에 저장하는 [`save()`](https://www.sbert.net/docs/package_reference/base/modules.html#sentence_transformers.base.modules.Module.save) 메서드.

선택적으로 다음 메서드를 구현할 수도 있습니다.

- `model_name_or_path` 인수, Hugging Face에서 불러오기 위한 키워드 인수(`subfolder`, `token`, `cache_folder` 등), 모듈 키워드 인수(`model_kwargs`, `trust_remote_code`, `backend` 등)를 받고, 그 디렉터리나 모델 이름에 있는 모듈 설정으로 Module을 초기화하는 [`load()`](https://www.sbert.net/docs/package_reference/base/modules.html#sentence_transformers.base.modules.Module.load) 클래스 메서드.
- 모듈이 생성하는 임베딩의 차원 수를 반환하는 `get_embedding_dimension` 메서드. 모듈이 임베딩을 생성하거나 임베딩의 차원 수를 바꾸는 경우에 필요합니다.

### 예제 모듈

예를 들어 사용자 정의 Module을 구현해 사용자 정의 풀링 방법을 만들 수 있습니다.

```python
# decay_pooling.py

import torch
from sentence_transformers.sentence_transformer.modules import Module


class DecayMeanPooling(Module):
    config_keys: list[str] = ["dimension", "decay"]

    def __init__(self, dimension: int, decay: float = 0.95, **kwargs) -> None:
        super(DecayMeanPooling, self).__init__()
        self.dimension = dimension
        self.decay = decay

    def forward(self, features: dict[str, torch.Tensor], **kwargs) -> dict[str, torch.Tensor]:
        # This module is expected to be used after some modules that provide "token_embeddings"
        # and "attention_mask" in the features dictionary.
        token_embeddings = features["token_embeddings"]
        attention_mask = features["attention_mask"].unsqueeze(-1)

        # Apply the attention mask to filter away padding tokens
        token_embeddings = token_embeddings * attention_mask
        # Calculate mean of token embeddings
        sentence_embeddings = token_embeddings.sum(1) / attention_mask.sum(1)
        # Apply exponential decay
        importance_per_dim = self.decay ** torch.arange(
            sentence_embeddings.size(1), device=sentence_embeddings.device
        )
        features["sentence_embedding"] = sentence_embeddings * importance_per_dim
        return features

    def get_embedding_dimension(self) -> int:
        return self.dimension

    def save(self, output_path, *args, safe_serialization=True, **kwargs) -> None:
        self.save_config(output_path)

    # The `load` method by default loads the config.json file from the model directory
    # and initializes the class with the loaded parameters, i.e. the `config_keys`.
    # This works for us, so no need to override it.
```

!!! note

    `__init__`, `forward`, `save`, `load`, `preprocess` 메서드에 `**kwargs`를 추가해, Sentence Transformers 라이브러리가 앞으로 업데이트되어도 메서드의 호환성이 유지되게 하는 것을 권장합니다.

이제 이것을 Sentence Transformer 모델의 모듈로 사용할 수 있습니다.

```python
from sentence_transformers import SentenceTransformer
from sentence_transformers.base.modules import Normalize, Transformer
from sentence_transformers.sentence_transformer.modules import Pooling
from decay_pooling import DecayMeanPooling

transformer = Transformer("google-bert/bert-base-uncased", max_seq_length=256)
decay_mean_pooling = DecayMeanPooling(transformer.get_embedding_dimension(), decay=0.99)
normalize = Normalize()

model = SentenceTransformer(modules=[transformer, decay_mean_pooling, normalize])
print(model)
"""
SentenceTransformer(
    (0): Transformer({'transformer_task': 'feature-extraction', 'modality_config': {'text': {'method': 'forward', 'method_output_name': 'last_hidden_state'}}, 'module_output_name': 'token_embeddings', 'architecture': 'BertModel'})
    (1): DecayMeanPooling({'dimension': 768, 'decay': 0.99})
    (2): Normalize({})
)
"""

texts = [
    "Hello, World!",
    "The quick brown fox jumps over the lazy dog.",
    "I am a sentence that is used for testing purposes.",
    "This is a test sentence.",
    "This is another test sentence.",
]
embeddings = model.encode(texts)
print(embeddings.shape)
# [5, 768]
```

이 모델을 [`SentenceTransformer.save_pretrained`](https://www.sbert.net/docs/package_reference/sentence_transformer/model.html#sentence_transformers.sentence_transformer.model.SentenceTransformer.save_pretrained)로 저장하면 다음과 같은 `modules.json`이 만들어집니다.

```text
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
    "path": "1_DecayMeanPooling",
    "type": "decay_pooling.DecayMeanPooling"
  },
  {
    "idx": 2,
    "name": "2",
    "path": "2_Normalize",
    "type": "sentence_transformers.base.modules.normalize.Normalize"
  }
]
```

`decay_pooling.DecayMeanPooling`을 임포트할 수 있게 하려면 `decay_pooling.py` 파일을 모델을 저장한 디렉터리에 복사해야 합니다. 모델을 [Hugging Face Hub](https://huggingface.co/models)에 푸시한다면 모델 저장소에 `decay_pooling.py` 파일도 업로드해야 합니다. 그러면 누구나 [`SentenceTransformer("your-username/your-model-id", trust_remote_code=True)`](https://www.sbert.net/docs/package_reference/sentence_transformer/model.html#sentence_transformers.sentence_transformer.model.SentenceTransformer)를 호출해 사용자 정의 모듈을 사용할 수 있습니다.

!!! note

    사용자 정의 모듈을 사용하려면, 모델을 Hugging Face Hub에서 불러오든 로컬 경로에서 불러오든 사용자가 `trust_remote_code`를 `True`로 지정해야 합니다. 이는 원격 코드 실행 공격을 막기 위한 보안 조치입니다.

!!! note

    `transformers`는 사용자 정의 모듈을 실행하기 전에 정적으로 검사하며, 함수 본문 안의 임포트를 포함해 임포트하는 모든 패키지가 설치되어 있을 것을 요구합니다. `try`/`except` 블록 안의 임포트는 건너뜁니다. 따라서 보호되지 않은 선택적 의존성은 모델을 불러오는 모든 사람에게 필수 요구 사항이 되며, 오류에는 패키지가 아니라 임포트의 이름이 표시됩니다.

    ```text
    ImportError: This modeling file requires the following packages that were not found in your environment: PIL. Run `pip install PIL`
    ```

    검사에서 건너뛰도록 선택적 임포트를 보호하고, 대신 직접 만든 메시지를 발생시키세요. 예:

    ```python
    def _parse_image(item):
        try:
            from PIL import Image
        except ImportError as exc:
            raise ImportError("embedding an image requires Pillow (pip install pillow)") from exc

        return Image.open(item)
    ```

모델과 사용자 정의 모델링 코드가 Hugging Face Hub에 있다면 사용자 정의 모듈을 별도의 저장소로 분리하는 것이 합리적일 수 있습니다. 그러면 사용자 정의 모듈의 구현을 하나만 유지하면서 여러 모델에서 재사용할 수 있습니다. `modules.json` 파일의 `type`을 수정해 사용자 정의 모듈이 저장된 저장소의 경로를 `{repository_id}--{dot_path_to_module}`처럼 포함하면 됩니다. 예를 들어 `decay_pooling.py` 파일이 `my-user/my-model-implementation`이라는 저장소에 있고 모듈 이름이 `DecayMeanPooling`이라면 `modules.json` 파일은 다음과 같을 수 있습니다.

```text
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
    "path": "1_DecayMeanPooling",
    "type": "my-user/my-model-implementation--decay_pooling.DecayMeanPooling"
  },
  {
    "idx": 2,
    "name": "2",
    "path": "2_Normalize",
    "type": "sentence_transformers.base.modules.normalize.Normalize"
  }
]
```

### 고급: 사용자 정의 모듈에서 키워드 인수 전달하기

사용자가 [`SentenceTransformer.encode`](https://www.sbert.net/docs/package_reference/sentence_transformer/model.html#sentence_transformers.sentence_transformer.model.SentenceTransformer.encode) 메서드로 사용자 정의 키워드 인수를 지정할 수 있게 하려면 그 이름을 `modules.json` 파일에 추가하면 됩니다. 예를 들어 사용자가 `task` 키워드 인수를 지정했을 때 모듈이 다르게 동작해야 한다면 `modules.json`은 다음과 같을 수 있습니다.

```text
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
    "path": "1_Pooling",
    "type": "sentence_transformers.sentence_transformer.modules.pooling.Pooling"
  },
  {
    "idx": 2,
    "name": "2",
    "path": "2_Normalize",
    "type": "sentence_transformers.base.modules.normalize.Normalize"
  }
]
```

그러면 사용자 정의 모듈의 `forward` 메서드에서 `task` 키워드 인수에 접근할 수 있습니다.

```python
from sentence_transformers.sentence_transformer.modules import Transformer

class CustomTransformer(Transformer):
    def forward(self, features: dict[str, torch.Tensor], task: Optional[str] = None, **kwargs) -> dict[str, torch.Tensor]:
        if task == "default":
            # Do something
        else:
            # Do something else
        return features
```

이렇게 하면 사용자가 [`SentenceTransformer.encode`](https://www.sbert.net/docs/package_reference/sentence_transformer/model.html#sentence_transformers.sentence_transformer.model.SentenceTransformer.encode)를 호출할 때 `task` 키워드 인수를 지정할 수 있습니다.

```python
from sentence_transformers import SentenceTransformer

model = SentenceTransformer("your-username/your-model-id", trust_remote_code=True)
texts = [...]
model.encode(texts, task="default")
```
