<!-- 원문: https://www.sbert.net/docs/multi_vector_encoder/usage/custom_models.html | Sentence Transformers 6.3.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 사용자 정의 모델 만들기

## 모듈식 아키텍처

MultiVectorEncoder는 다른 모델 계열과 마찬가지로 순서대로 실행되는 모듈로 구성됩니다. 모든 계열이 공유하는 내용은 [Sentence Transformers > 사용자 정의 모델 만들기](../../sentence_transformer/usage/custom_models.md) 문서 한곳에서 설명합니다. 일반 모듈 API, 저장 형식, [`Module`](https://www.sbert.net/docs/package_reference/base/modules.html#sentence_transformers.base.modules.Module)이나 [`InputModule`](https://www.sbert.net/docs/package_reference/base/modules.html#sentence_transformers.base.modules.InputModule)을 직접 작성하는 방법, 사용자 정의 모듈에 키워드 인수를 전달하는 방법, Hub로 배포하는 방법이 여기에 해당합니다. 이 문서는 다중 벡터 모델에만 해당하는 내용을 다룹니다. 기본 다중 벡터 파이프라인은 다음과 같습니다.

- [`Transformer`](https://www.sbert.net/docs/package_reference/base/modules.html#sentence_transformers.base.modules.Transformer): 입력을 처리하고 문맥화된 토큰 임베딩을 생성합니다. 다중 벡터 설정(`query_length`, `document_length`, `query_expansion`)은 여기에 있으며 처음에는 모두 설정되어 있지 않습니다. 입력은 토크나이저 자체의 최대 길이로만 제한되고 쿼리는 확장되지 않습니다. ColBERT 방식의 쿼리 확장(`query_expansion={"strategy": "min", "length": 32}`, 쿼리를 `[MASK]` 토큰으로 32개까지 패딩하며, 전통적인 `"fixed"` 전략이 잘라 내는 더 긴 쿼리를 `"min"`은 그대로 통과시킴)은 MS MARCO 예제에서처럼 명시적으로 선택하는 방식입니다.
- [`Dense`](https://www.sbert.net/docs/package_reference/base/modules.html#sentence_transformers.base.modules.Dense)(토큰 수준): `module_input_name="token_embeddings"`를 통해 각 토큰 임베딩을 다중 벡터 차원으로 투영합니다. 기본값은 편향과 활성화 함수가 없는 128 출력 차원으로, 전통적인 ColBERT 투영입니다. 체크포인트에 포함되어 있지 않으면 무작위로 초기화되므로, 새 모델을 쓸모 있게 만들려면 먼저 학습해야 합니다.
- [`MultiVectorMask`](https://www.sbert.net/docs/package_reference/multi_vector_encoder/modules.html#sentence_transformers.multi_vector_encoder.modules.MultiVectorMask): `attention_mask`를 행별 점수 계산 마스크로 덮어씁니다(쿼리 확장 위치는 강제로 포함하고 문서 스킵리스트 토큰은 제외함). 스킵리스트는 처음에 비어 있으므로 모든 실제 토큰의 점수를 계산합니다. 기존 PyLate와 Stanford-NLP 체크포인트는 대신 구두점으로 미리 채웁니다.
- [`Normalize`](https://www.sbert.net/docs/package_reference/sentence_transformer/modules.html#sentence_transformers.sentence_transformer.modules.Normalize)(토큰 수준): 각 토큰 임베딩을 L2 정규화하므로 각 MaxSim 항은 코사인 유사도가 됩니다. 설정이 없습니다.

모듈 외에, 새 모델은 MaxSim으로 점수를 계산하고 `prompts`가 비어 있습니다. 전통적인 ColBERT 방식은 `[MASK]` 패딩으로 쿼리를 32개 토큰으로 확장하고, "[Q] "와 "[D] " 표시 토큰을 앞에 붙이고, 문서 길이를 제한하고, 문서 점수 계산에서 구두점 토큰을 건너뛰기도 합니다. 공개된 체크포인트는 이를 스스로 설정하지만 순수 백본은 그렇지 않습니다. 전통적인 방식을 그대로 재현하려면 모듈을 명시적으로 초기화하세요.

```python
import string

from torch import nn

from sentence_transformers import MultiVectorEncoder
from sentence_transformers.base.modules import Dense, Transformer
from sentence_transformers.multi_vector_encoder.modules import MultiVectorMask
from sentence_transformers.base.modules import Normalize

transformer = Transformer(
    "answerdotai/ModernBERT-base",
    query_expansion={"strategy": "fixed", "length": 32},  # pad queries to 32 tokens with [MASK], truncate longer ones
    document_length=300,  # also truncate (not pad) documents to 300 tokens
)
dense = Dense(
    in_features=transformer.get_embedding_dimension(),
    out_features=128,
    bias=False,
    activation_function=nn.Identity(),
    module_input_name="token_embeddings",
)
mask = MultiVectorMask(skiplist_words=list(string.punctuation))  # skip punctuation for documents
normalize = Normalize(module_input_name="token_embeddings")

model = MultiVectorEncoder(
    modules=[transformer, dense, mask, normalize],
    prompts={"query": "[Q] ", "document": "[D] "},
)
```

문서 토큰 풀링을 체크포인트에 내장하려면 선택적 [`HierarchicalTokenPooling`](https://www.sbert.net/docs/package_reference/multi_vector_encoder/modules.html#sentence_transformers.multi_vector_encoder.modules.HierarchicalTokenPooling) 모듈을 `Normalize` 뒤에 추가할 수 있습니다.

## 공개된 체크포인트가 설정하는 것

불러올 수 있는 체크포인트 계열은 모두 같은 모듈 시스템으로 변환되지만, 설정값이 서로 다르고 각 요소가 있는 위치도 다릅니다(모듈의 수와 순서는 계열마다 다름). `print(model)`은 모듈 설정의 모든 값과 함께 스택을 보여 주며, `model.prompts`에는 쿼리 / 문서 표시가 들어 있습니다.

```python
from sentence_transformers import MultiVectorEncoder

model = MultiVectorEncoder("colbert-ir/colbertv2.0")
print(model)
# MultiVectorEncoder(
#   (0): Transformer({..., 'document_length': 180,
#                     'query_expansion': {'strategy': 'fixed', 'attend': False, 'token': None, 'length': 32}})
#   (1): Dense({'in_features': 768, 'out_features': 128, 'bias': False, ...})
#   (2): MultiVectorMask({'skiplist_words': ['!', '"', '#', ..., '}', '~'], 'skiplist_tasks': ['document'], 'keep_only_token_ids': None})
#   (3): Normalize({...})
# )
print(model.prompts)
# {'query': '[unused0] ', 'document': '[unused1] '}
```

### 네이티브 및 PyLate 체크포인트

이 라이브러리로 저장한 체크포인트에는 스택을 직접 정의하는 `modules.json`이 있으므로 아무것도 추론하지 않습니다. PyLate는 같은 스키마를 기반으로 하지만 일부 설정을 최상위 설정 필드로 저장했으며, 이들은 불러올 때 변환됩니다. `query_prefix` / `document_prefix`는 `prompts` 딕셔너리가 되고, `do_query_expansion` / `attend_to_expansion_tokens` / `query_length`는 Transformer의 `query_expansion` 설정으로 합쳐지며, `skiplist_words`는 [`MultiVectorMask`](https://www.sbert.net/docs/package_reference/multi_vector_encoder/modules.html#sentence_transformers.multi_vector_encoder.modules.MultiVectorMask)를 채웁니다(PyLate로 저장한 경우 기본값은 구두점). PyLate에서는 마스킹과 정규화가 코드 안에 직접 들어 있어 PyLate `modules.json`에는 `[Transformer, Dense]`만 나열되어 있으므로, 점수 계산 마스크와 토큰 수준 Normalize는 불러올 때 추가됩니다. 구체적인 예로 `lightonai/GTE-ModernColBERT-v1`은 네 개의 기본 모듈로 불러오며, 프롬프트는 `"[Q] "` / `"[D] "`이고, 쿼리 확장은 없으며(LightOn이 비활성화함), 쿼리 길이 상한은 48, 문서 길이 상한은 300이고, 구두점 스킵리스트가 있습니다.

### Stanford-NLP ColBERT 체크포인트

[colbert-ir/colbertv2.0](https://huggingface.co/colbert-ir/colbertv2.0) 같은 Stanford-NLP ColBERT 체크포인트는 `config.json`의 `HF_ColBERT` 아키텍처 표시로 감지합니다. 투영 가중치는 저장소 루트에 직접 저장되어 있으며(`linear.weight`) 토큰 수준 `Dense` 모듈이 되고, `artifact.metadata`가 나머지 방식을 제공합니다. `query_token_id` / `doc_token_id`는 프롬프트가 되고(기본값은 `"[unused0] "` / `"[unused1] "`), `doc_maxlen`은 `document_length`가 되고, `query_maxlen`과 `attend_to_mask_tokens`는 `{"strategy": "fixed", ...}` 쿼리 확장이 되며(Stanford-NLP ColBERT는 항상 쿼리를 `[MASK]`로 확장함), `mask_punctuation`은 스킵리스트를 채웁니다. `colbert-ir/colbertv2.0`은 위의 확인용 코드가 보여 주는 그대로 불러옵니다. 쿼리는 정확히 32개 토큰으로 처리하고(`fixed` 전략은 짧은 쿼리를 비참여 `[MASK]` 토큰으로 패딩하고 긴 쿼리를 자름), 문서는 180개 토큰에서 자르며, 문서 점수를 계산할 때 구두점을 건너뜁니다.

### Transformers 네이티브 검색기(ColPali 계열)

[vidore/colpali-v1.3-hf](https://huggingface.co/vidore/colpali-v1.3-hf) 같은 `*ForRetrieval` 아키텍처(ColPali, ColQwen2, ColModernVBert)는 `[Transformer, MultiVectorMask]`만으로 불러옵니다. 투영, L2 정규화, 패딩된 위치를 0으로 만드는 처리가 모두 transformers 모델 안에 있고, 프로세서에 쿼리 접두사, 쿼리 증강 버퍼, 시각적 프롬프트가 내장되어 있습니다. 직접 재현해야 할 설정이 없으므로, ColPali 같은 모델을 얻으려면 `ForRetrieval` 체크포인트를 불러와 파인튜닝하세요([멀티모달 학습 예제](../training/examples.md) 참고). 텍스트 입력은 프로세서가 항상 쿼리로 렌더링하고, 이미지 문서는 같은 `encode_document` 경로를 거칩니다. (ColPali 히트맵 예제처럼) 문서 임베딩을 이미지 패치 토큰만으로 걸러 내려면 마스크 모듈의 `keep_only_token_ids`를 `model.processor.image_token_id` 또는 `[model.processor.tokenizer.convert_tokens_to_ids(model.processor.image_token)]`으로 설정하세요.

## Multi-Vector Encoder 모델 저장하기

`save_pretrained`는 무엇을 불러왔든 네이티브 형식으로 기록합니다. 변환된 Stanford-NLP와 PyLate 체크포인트는 일반 Sentence Transformers 체크포인트(`modules.json`과 모듈별 설정)로 저장되며, 프롬프트는 `config_sentence_transformers.json`에, 길이 / 확장 / 스킵리스트 설정은 모듈 설정에 들어갑니다. 변환은 한 번만 이루어지므로 이후 저장본을 불러올 때는 변환을 반복하지 않습니다.

배포할 모델에 문서 토큰 풀링을 내장하는 예제는 다음과 같습니다.

```python
from sentence_transformers import MultiVectorEncoder
from sentence_transformers.multi_vector_encoder.modules import HierarchicalTokenPooling

model = MultiVectorEncoder("colbert-ir/colbertv2.0")
model.append(HierarchicalTokenPooling(pool_factor=2))

model.save_pretrained("colbertv2-pooled")
# or share it on the Hugging Face Hub:
model.push_to_hub("username/colbertv2-pooled")
```

이제 저장된 체크포인트를 사용하는 모든 곳에서 풀링된 문서 임베딩을 받으며(쿼리는 풀링되지 않음), 풀링은 `modules.json`의 다섯 번째 항목으로 저장됩니다. `HierarchicalTokenPooling`은 기본적으로 보호 토큰을 포함한 모든 출력 토큰을 정규화합니다.

## Multi-Vector Encoder 모델 불러오기

모든 체크포인트 계열은 같은 호출로 불러오며, 형식은 체크포인트 자체에서 감지합니다.

```python
from sentence_transformers import MultiVectorEncoder

model = MultiVectorEncoder("lightonai/LateOn")
```

네이티브 형식의 체크포인트에는 스택을 직접 정의하는 `modules.json`이 있습니다. 이를 읽어 모델을 구성하는 모듈을 결정하고, 각 모듈을 해당 모듈 디렉터리에 저장된 설정으로 초기화합니다. 다른 계열은 자체 메타데이터(`config.json`의 `HF_ColBERT` 표시나 `*ForRetrieval` 아키텍처, 또는 `config_sentence_transformers.json`에 있는 PyLate의 최상위 필드)로 인식하며, 명시되지 않은 모듈은 불러올 때 추가합니다. 위의 [각 체크포인트 계열이 설정하는 것](#what-released-checkpoints-configure)을 참고하고, 계열별 불러오기 호출은 [사용법](usage.md)을 참고하세요.

## 토큰별 추가 특성

파이프라인의 모든 소비자(`encode`, 손실, 기울기 캐싱, `model.similarity`, 모든 벡터 인덱스)는 토큰별 텐서 `token_embeddings` 하나와 그 `attention_mask`만 전달합니다. 따라서 토큰별 스칼라(예: 학습된 토큰 가중치나 중요도 점수)를 추가로 생성하는 사용자 정의 모듈은 이를 별도의 특성 키가 아니라 `token_embeddings`의 끝에 열로 추가해야 합니다. 끝에 추가된 열은 별도의 연결 작업 없이 인코딩, 기울기 캐싱, 패딩, 다중 GPU 수집, 인덱스 저장을 거쳐 전달됩니다.

특성 열 모듈의 규칙은 다음과 같습니다.

- L2 정규화가 추가 열을 보지 않도록 파이프라인에서 모듈을 `Normalize` 뒤에 배치합니다.
- 그 열을 다시 분리하는 점수 함수(예: 임베딩은 `[..., :-1]`, 가중치는 `[..., -1]`로 슬라이싱)와 짝지어 손실에 `similarity_fct`로 전달합니다. 기본 MaxSim 함수는 채널을 구분하지 못하므로 추가 열을 내적에 포함해 버립니다.
- `get_embedding_dimension()`은 추가 열도 센다는 점에 유의하세요.

(끝에 열을 추가하는 규칙을 쓰지 않고) *이름이 있는* 모듈 출력에 임시로 접근하려면, encode 메서드에 `output_value=None`을 전달해 입력별 원시 특성 딕셔너리를 얻으세요.

```python
outputs = model.encode_query(queries, output_value=None)
print(outputs[0].keys())  # dict_keys(['input_ids', 'attention_mask', 'token_embeddings', ...])
```

이름이 있는 키는 이 방법으로 살펴볼 수 있지만 `model.similarity`나 캐시된 손실을 거쳐 전달되지는 않습니다. 점수 계산에 도달해야 하는 특성은 끝에 추가하는 열에 넣어야 합니다.
