<!-- 원문: https://www.sbert.net/docs/migration_guide.html | Sentence Transformers 6.3.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 마이그레이션 가이드

## v5.x에서 v6.x로 마이그레이션하기

v6.0 릴리스는 ColBERT 방식의 다중 벡터(후기 상호작용) 검색 모델을 위한 네 번째 모델 유형인 [`MultiVectorEncoder`](https://www.sbert.net/docs/package_reference/multi_vector_encoder/model.html#sentence_transformers.multi_vector_encoder.model.MultiVectorEncoder)를 도입합니다. 이 클래스는 [PyLate](https://github.com/lightonai/pylate)와 [colpali-engine](https://github.com/illuin-tech/colpali)의 모델링, 학습, 평가를 흡수합니다. 둘 중 하나의 라이브러리에서 마이그레이션한다면 아래의 두 전용 절을 참고하세요.


### 호환되지 않는 변경 사항

v6.0에는 `transformers` v5.x(기존 4.41 이상), `torch` 2.2 이상(기존 1.11 이상), `huggingface-hub` v1.x(기존 0.23 이상)가 필요합니다. 환경에서 이 중 하나라도 더 낮은 버전으로 고정하고 있다면 먼저 업그레이드를 계획하세요. 더 작은 최소 버전도 올라갔습니다(`numpy` 1.24 이상, `scikit-learn` 1.1 이상, `train` 추가 의존성의 경우 `datasets` 2.16 이상과 `accelerate` 1.3 이상). 최소 Python 버전은 3.10으로 유지됩니다.

#### 변경된 출력과 아티팩트

- [`CrossEncoder`](https://www.sbert.net/docs/package_reference/cross_encoder/model.html#sentence_transformers.cross_encoder.model.CrossEncoder)의 `rank`는 이제 `"score"` 값으로 Python float를 반환합니다. 이전에는 `numpy.float32` 스칼라를, `convert_to_tensor=True`이면 0차원 텐서를 반환했습니다. 결과를 바로 JSON으로 직렬화할 수 있으며, 이는 [`semantic_search()`](https://www.sbert.net/docs/package_reference/util/retrieval.html#sentence_transformers.util.retrieval.semantic_search)가 이미 반환하던 형식과 일치합니다. `rank`의 `convert_to_numpy`와 `convert_to_tensor` 인수는 이제 아무 동작도 하지 않는 사용 중단된 인수이며 향후 버전에서 제거될 예정입니다. 점수를 배열이나 텐서로 받으려면 `predict`를 직접 호출하세요.
- [`CrossEncoder`](https://www.sbert.net/docs/package_reference/cross_encoder/model.html#sentence_transformers.cross_encoder.model.CrossEncoder)의 `predict`(및 `rank`)는 이제 선택적인 활성화 함수를 적용하기 전에 점수를 `float32`로 업캐스트하므로, `float16`과 `bfloat16` 리랭커가 이전과 다르고 순서가 훨씬 더 정확한 점수를 반환합니다. 반정밀도의 시그모이드는 포화되어 상위 후보들이 동점이 됩니다. 기본 numpy 출력은 이미 `float32`였으므로, 반환되는 dtype은 `convert_to_tensor=True`나 `convert_to_numpy=False`를 사용한 `predict`에서만 바뀝니다.
- [`quantize_embeddings()`](https://www.sbert.net/docs/package_reference/util/quantization.html#sentence_transformers.util.quantization.quantize_embeddings)는 2D 배열의 리스트를 받으면 입력별 행렬의 리스트를 반환합니다. 이전에는 이를 하나의 3D 배열로 쌓았습니다. 쌓인 배열을 인덱싱하던 호출 코드를 갱신하세요.
- 다중 프로세스 `encode(pool=..., precision="int8")`(및 `"uint8"`)은 이제 작업자 결과를 병합한 뒤 한 번만 양자화하므로, 보정 범위가 단일 프로세스 인코딩과 일치합니다. v5.x의 다중 프로세스 인코딩으로 만든 양자화 인덱스는 비트 수준에서 호환되지 않으므로 다시 생성하세요. 양자화하기 전에 전체 `float32` 행렬을 구체화하므로 최대 메모리 사용량이 더 높습니다.
- [`SentenceTransformer`](https://www.sbert.net/docs/package_reference/sentence_transformer/model.html#sentence_transformers.sentence_transformer.model.SentenceTransformer)의 `similarity`와 `similarity_pairwise`, 그리고 이들이 호출하는 [`cos_sim()`](https://www.sbert.net/docs/package_reference/util/similarity.html#sentence_transformers.util.similarity.cos_sim) 계열은 이제 `float16`과 `bfloat16` 임베딩에 대해 `float32` 점수를 반환합니다. 이전에는 입력 dtype으로 점수를 계산했습니다. 반정밀도는 동점이 너무 많아져 순위를 매기는 데 적합하지 않습니다.
- `include_prompt=False`로 설정된 [`Pooling`](https://www.sbert.net/docs/package_reference/sentence_transformer/modules.html#sentence_transformers.sentence_transformer.modules.Pooling)은 더 이상 전달받은 특징의 `attention_mask`를 교체하지 않습니다. 프롬프트는 풀링 평균에서만 제외되며, 마스크는 함께 반환되는 `input_ids` 및 `token_embeddings`와 일치하도록 인코더가 어텐션을 적용한 모든 토큰을 계속 나타냅니다. 따라서 `encode(output_value=None)`은 이전에 프롬프트 위치를 0으로 만든 마스크를 보고하던 곳에서 전체 마스크를 보고하며, `Pooling` 뒤에 실행되어 `features["attention_mask"]`를 읽는 사용자 지정 모듈도 마찬가지입니다. `sentence_embedding`과 `output_value="token_embeddings"`는 변하지 않습니다. 좁혀진 마스크로 직접 풀링했다면, 같은 딕셔너리에 여전히 들어 있는 `prompt_length`를 사용해 각 행의 마스킹되지 않은 처음 `prompt_length`개 위치를 0으로 만들어 마스크를 다시 만드세요.


#### 사용자 지정 모듈 클래스에는 `trust_remote_code=True`가 필요함

`modules.json`이 Sentence Transformers 외부의 모듈 클래스를 참조하는 모델을 불러오려면 이제 항상 `trust_remote_code=True`가 필요합니다. 모델이 로컬 디렉터리에 저장되어 있거나 클래스가 로컬에 설치된 패키지에서 온 경우에도 마찬가지입니다. 이전에는 로컬 모델을 암묵적으로 신뢰했고, 신뢰할 수 없는 다른 참조에는 `FutureWarning`만 발생했습니다.

코드를 갱신할 필요가 없는 동작 변경(학습 결과가 달라지는 손실 버그 수정, 시드 재현성, 모델 카드 재생성 차이, 새로 저장한 모델과 이전 라이브러리 버전의 호환성)과 몇 가지 세부적인 API 변경은 릴리스 노트에서 다룹니다.

### PyLate에서 마이그레이션하기

[`MultiVectorEncoder`](https://www.sbert.net/docs/package_reference/multi_vector_encoder/model.html#sentence_transformers.multi_vector_encoder.model.MultiVectorEncoder)는 PyLate의 ColBERT 모델링, 학습, 평가를 흡수합니다. 기존 PyLate 체크포인트는 `MultiVectorEncoder("lightonai/GTE-ModernColBERT-v1")`처럼 직접 불러올 수 있으며, 접두사 토큰, 쿼리 확장, 문장 부호 스킵리스트는 저장된 설정에서 복원됩니다.

**기본**(ColBERT가 아닌) 체크포인트에서는 한 가지 차이가 있습니다. PyLate의 `ColBERT("bert-base-uncased")`는 기본적으로 고전적인 레시피("[Q] " / "[D] " 접두사, 마스크 토큰 쿼리 확장, 문장 부호 스킵리스트)를 적용하지만, `MultiVectorEncoder("bert-base-uncased")`는 단순한 스택을 만들고 이런 항목은 명시적으로 선택하도록 남겨 둡니다. PyLate의 새 모델 동작을 재현하려면 이를 명시적으로 전달하세요(msmarco 학습 예제와 [사용자 지정 모델 만들기](multi_vector_encoder/usage/custom_models.md) 참고).


| PyLate | Sentence Transformers |
|---|---|
| `pylate.models.ColBERT(model_name_or_path=...)` | `MultiVectorEncoder(...)` |
| `model.encode(..., is_query=True)` | `model.encode_query(...)` |
| `model.encode(..., is_query=False)` | `model.encode_document(...)` |
| `query_prefix="[Q] "` / `document_prefix="[D] "` | `prompts={"query": "[Q] ", "document": "[D] "}` |
| `attend_to_expansion_tokens=True` | `query_expansion={"strategy": "fixed", "attend": True, "length": 32}` (`Transformer` 모듈에 설정) |
| `pylate.scores.colbert_scores` | `model.similarity` 또는 `sentence_transformers.util.maxsim` |
| `pylate.losses.Contrastive` | `MultiVectorMultipleNegativesRankingLoss` |
| `pylate.losses.CachedContrastive` | `CachedMultiVectorMultipleNegativesRankingLoss` |
| 대조 손실의 `temperature=X` | `scale=1/X` (Sentence Transformers의 규칙) |
| `pylate.losses.Distillation` | `MultiVectorDistillKLDivLoss` |
| `pylate.evaluation.ColBERTTripletEvaluator` | `MultiVectorTripletEvaluator` |
| `pylate.evaluation.ColBERTDistillationEvaluator` | `MultiVectorDistillationEvaluator` |
| `pylate.utils.KDProcessing` | `sentence_transformers.util.resolve_ids` |
| `pylate.indexes.PLAID` / `pylate.retrieve.ColBERT` | Sentence Transformers에는 대응하는 기능이 없음. 계속 PyLate로 인덱싱하세요(PyLate가 이전 sentence-transformers 버전을 고정하므로 당분간은 별도 환경에서). |

저장 호환성은 한 방향이라는 점에 유의하세요. PyLate 체크포인트는 `MultiVectorEncoder`로 불러올 수 있지만, `MultiVectorEncoder.save_pretrained`로 저장한 모델은 PyLate에서 불러올 수 없습니다.

데이터 처리도 PyLate와 세 가지 면에서 다릅니다. `resolve_ids`는 쿼리별 문서 리스트를 중첩 리스트로 유지하지 않고 번호가 붙은 열(`document_1`, ..., `document_N`)로 펼치며, 이는 다른 손실의 `(query, positive, negative_1, ...)` 규칙과 일치합니다. 콜레이터는 더 이상 이름이 ID인 열을 조용히 건너뛰지 않습니다. 한 번 경고한 뒤 토큰화하므로, 학습하기 전에 원시 ID 열을 제거하거나 변환하세요. 그리고 조회 데이터세트에 없는 문서 ID는 조용히 빈 문서로 대체되지 않고 `KeyError`를 발생시키므로, 연결되지 않는 ID를 미리 걸러 내세요. 문자열로 인코딩된 리스트 열(예: CSV에서 불러온 것)도 파싱하지 않으므로 먼저 네이티브 리스트로 변환하세요.

### colpali-engine에서 마이그레이션하기

transformers 네이티브 `*ForRetrieval` 체크포인트(`vidore` 모델의 `-hf` 변형, 예: `vidore/colqwen2-v1.0-hf`)는 자동으로 감지됩니다. 투영과 정규화는 모델 안에서 실행되고, 프로세서가 쿼리와 이미지 문서의 형식을 지정합니다.


| colpali-engine | Sentence Transformers |
|---|---|
| `ColQwen2.from_pretrained(...)` + `ColQwen2Processor` | `MultiVectorEncoder("vidore/colqwen2-v1.0")` |
| `processor.process_queries(...)` + `model(**batch)` | `model.encode_query(queries)` |
| `processor.process_images(...)` + `model(**batch)` | `model.encode_document(images)` |
| `processor.score_multi_vector(qs, ds)` | `model.similarity(query_embeddings, document_embeddings)` |
| `mask_non_image_embeddings=True` | `MultiVectorMask(keep_only_token_ids=[processor.tokenizer.convert_tokens_to_ids(processor.image_token)])` |
| `HierarchicalTokenPooler` | `HierarchicalTokenPooling` (정확한 일치 여부는 문서 문자열 참고) |
| `colpali_engine.interpretability` | `sentence_transformers.multi_vector_encoder.interpretability` |

### 더 작은 변경 사항

- [`TripletEvaluator`](https://www.sbert.net/docs/package_reference/sentence_transformer/evaluation.html#sentence_transformers.sentence_transformer.evaluation.TripletEvaluator)와 [`SparseTripletEvaluator`](https://www.sbert.net/docs/package_reference/sparse_encoder/evaluation.html#sentence_transformers.sparse_encoder.evaluation.SparseTripletEvaluator)는 이제 세 가지 모두에 `encode`를 사용하는 대신, 앵커는 `encode_query`로, 포지티브/네거티브는 `encode_document`로 임베딩합니다. `query` / `document` 프롬프트가 없는 모델에서는 아무 차이가 없지만, 비대칭 모델은 이제 프롬프트가 적용되므로 v5.x와 다른 트리플렛 정확도를 보고합니다.
- 채팅 메시지 딕셔너리만 있는 리스트는 이제 입력의 배치가 아니라 단일 대화로 읽습니다. 따라서 `model.encode([{"role": "user", "content": "..."}, {"role": "assistant", "content": "..."}])`는 임베딩 하나를 만듭니다. 배치를 인코딩하려면 각 대화를 자체 리스트로 감싸세요. `model.encode([[msg1], [msg2]])`.
- [`SentenceTransformer`](https://www.sbert.net/docs/package_reference/sentence_transformer/model.html#sentence_transformers.sentence_transformer.model.SentenceTransformer), [`SparseEncoder`](https://www.sbert.net/docs/package_reference/sparse_encoder/model.html#sentence_transformers.sparse_encoder.model.SparseEncoder), [`MultiVectorEncoder`](https://www.sbert.net/docs/package_reference/multi_vector_encoder/model.html#sentence_transformers.multi_vector_encoder.model.MultiVectorEncoder)의 `similarity`와 `similarity_pairwise`는 이제 유사도 함수를 반환하는 프로퍼티가 아니라 일반 메서드입니다. `model.similarity(embeddings1, embeddings2)` 같은 호출은 그대로 동작합니다. `model.similarity`에 사용자 지정 함수를 할당하는 것은 더 이상 지원하지 않습니다(이전에는 `AttributeError`가 발생했지만 이제는 조용히 메서드를 가립니다). 유사도 함수를 확인하거나 변경하려면 `similarity`와 `similarity_pairwise`를 모두 갱신하는 `model.similarity_fn_name`을 읽거나 설정하세요(예: `model.similarity_fn_name = "dot"`).


## v5.x에서 v5.4 이상으로 마이그레이션하기

v5.4 릴리스는 코드베이스를 공유 `base` 패키지로 재구성하고, [`CrossEncoder`](https://www.sbert.net/docs/package_reference/cross_encoder/model.html#sentence_transformers.cross_encoder.model.CrossEncoder)가 [`SentenceTransformer`](https://www.sbert.net/docs/package_reference/sentence_transformer/model.html#sentence_transformers.sentence_transformer.model.SentenceTransformer) 및 [`SparseEncoder`](https://www.sbert.net/docs/package_reference/sparse_encoder/model.html#sentence_transformers.sparse_encoder.model.SparseEncoder)와 같은 모듈식 아키텍처를 사용하도록 리팩터링합니다. 거의 모든 변경은 하위 호환됩니다. 이전 코드는 계속 동작하지만 사용 중단 경고가 발생할 수 있습니다.

!!! warning

    텍스트 입력으로 [`SentenceTransformer.encode`](https://www.sbert.net/docs/package_reference/sentence_transformer/model.html#sentence_transformers.sentence_transformer.model.SentenceTransformer.encode)나 [`CrossEncoder.predict`](https://www.sbert.net/docs/package_reference/cross_encoder/model.html#sentence_transformers.cross_encoder.model.CrossEncoder.predict)만 사용한다면 변경할 필요가 없을 가능성이 큽니다. 아래 절에서는 변경된 구체적인 API를 다룹니다.


### 갱신된 임포트 경로

[`SentenceTransformer`](https://www.sbert.net/docs/package_reference/sentence_transformer/model.html#sentence_transformers.sentence_transformer.model.SentenceTransformer), [`SparseEncoder`](https://www.sbert.net/docs/package_reference/sparse_encoder/model.html#sentence_transformers.sparse_encoder.model.SparseEncoder), [`CrossEncoder`](https://www.sbert.net/docs/package_reference/cross_encoder/model.html#sentence_transformers.cross_encoder.model.CrossEncoder)가 공통 `base` 패키지를 공유하도록 코드베이스를 재구성했습니다. 그 결과 많은 내부 모듈이 새 위치로 옮겨졌습니다. 이전 임포트 경로는 모두 계속 동작하지만 사용 중단 경고가 발생합니다.

최상위 임포트는 바뀌지 않았습니다. `from sentence_transformers import SentenceTransformer, CrossEncoder, SparseEncoder`는 이전과 똑같이 동작합니다. 변경 사항은 내부 모듈, 손실, 평가기, 유틸리티의 임포트에만 영향을 줍니다.

??? note "주요 임포트 경로 변경 사항"

    | v5.x | v5.4+(권장) |
    | --- | --- |
    | `from sentence_transformers.models import ...` | `from sentence_transformers.sentence_transformer.modules import ...`<br>`from sentence_transformers.cross_encoder.modules import ...`<br>`from sentence_transformers.sparse_encoder.modules import ...`<br>모듈은 각 모델 유형의 `modules` 패키지에서 사용할 수 있습니다. |
    | `from sentence_transformers.losses import ...` | `from sentence_transformers.sentence_transformer.losses import ...` |
    | `from sentence_transformers.evaluation import ...` | `from sentence_transformers.sentence_transformer.evaluation import ...` |
    | `from sentence_transformers.training_args import ...` | `from sentence_transformers.sentence_transformer.training_args import ...` |
    | `from sentence_transformers.trainer import ...` | `from sentence_transformers.sentence_transformer.trainer import ...` |
    | `from sentence_transformers.data_collator import ...` | `from sentence_transformers.sentence_transformer.data_collator import ...` |
    | `from sentence_transformers.model_card import ...` | `from sentence_transformers.sentence_transformer.model_card import ...` |
    | `from sentence_transformers.sparse_encoder.models import ...` | `from sentence_transformers.sparse_encoder.modules import ...` |
    | `from sentence_transformers.sampler import ...` | `from sentence_transformers.base.sampler import ...` |
    | `from sentence_transformers.similarity_functions import SimilarityFunction` | `from sentence_transformers.util.similarity import SimilarityFunction` |
    | `from sentence_transformers.quantization import quantize_embeddings` | `from sentence_transformers.util.quantization import quantize_embeddings` |


### 이름이 바뀐 메서드와 매개변수

더 일관된 용어를 사용하도록 여러 메서드와 생성자 매개변수의 이름을 바꾸었습니다. 이전 이름은 모두 계속 동작하지만 사용 중단 경고가 발생합니다.

**모델 수준의 이름 변경**

| v5.x | v5.4+(권장) |
| --- | --- |
| `SentenceTransformer.get_sentence_embedding_dimension()` | `SentenceTransformer.get_embedding_dimension()` |
| `SparseEncoder.get_sentence_embedding_dimension()` | `SparseEncoder.get_embedding_dimension()` |
| `SentenceTransformer.truncate_sentence_embeddings(dim)` | `SentenceTransformer.truncate_embeddings(dim)` |
| `model.encode(sentences=...)` | `model.encode(inputs=...)`<br>[`encode_query()`](https://www.sbert.net/docs/package_reference/sentence_transformer/model.html#sentence_transformers.sentence_transformer.model.SentenceTransformer.encode_query), [`encode_document()`](https://www.sbert.net/docs/package_reference/sentence_transformer/model.html#sentence_transformers.sentence_transformer.model.SentenceTransformer.encode_document), 대응하는 [`SparseEncoder`](https://www.sbert.net/docs/package_reference/sparse_encoder/model.html#sentence_transformers.sparse_encoder.model.SparseEncoder) 메서드, [`predict()`](https://www.sbert.net/docs/package_reference/cross_encoder/model.html#sentence_transformers.cross_encoder.model.CrossEncoder.predict), [`rank()`](https://www.sbert.net/docs/package_reference/cross_encoder/model.html#sentence_transformers.cross_encoder.model.CrossEncoder.rank)도 해당합니다 |

**모듈 수준의 이름 변경**

| v5.x | v5.4+(권장) |
| --- | --- |
| `Transformer.get_word_embedding_dimension()` | `Transformer.get_embedding_dimension()` |
| `LSTM.get_word_embedding_dimension()` | `LSTM.get_embedding_dimension()` |
| `CNN.get_word_embedding_dimension()` | `CNN.get_embedding_dimension()` |
| `WordEmbeddings.get_word_embedding_dimension()` | `WordEmbeddings.get_embedding_dimension()` |
| `WeightedLayerPooling.get_word_embedding_dimension()` | `WeightedLayerPooling.get_embedding_dimension()` |

**생성자 매개변수의 이름 변경**

| v5.x | v5.4+(권장) |
| --- | --- |
| `Pooling(word_embedding_dimension=...)` | `Pooling(embedding_dimension=...)` |
| `LSTM(word_embedding_dimension=...)` | `LSTM(embedding_dimension=...)` |
| `WeightedLayerPooling(word_embedding_dimension=...)` | `WeightedLayerPooling(embedding_dimension=...)` |
| `SpladePooling(word_embedding_dimension=...)` | `SpladePooling(embedding_dimension=...)` |
| `CNN(in_word_embedding_dimension=...)` | `CNN(in_embedding_dimension=...)` |
| `SoftmaxLoss(sentence_embedding_dimension=...)` | `SoftmaxLoss(embedding_dimension=...)` |


### ``CrossEncoder.max_length`` 프로퍼티의 이름이 ``max_seq_length``로 변경됨

[`SentenceTransformer`](https://www.sbert.net/docs/package_reference/sentence_transformer/model.html#sentence_transformers.sentence_transformer.model.SentenceTransformer)와의 일관성을 위해 [`CrossEncoder`](https://www.sbert.net/docs/package_reference/cross_encoder/model.html#sentence_transformers.cross_encoder.model.CrossEncoder)의 `max_length` 프로퍼티 이름을 `max_seq_length`로 바꾸었습니다. `model.max_length`에 접근해도 여전히 동작하지만 사용 중단 경고가 발생합니다.


### 트레이너 ``tokenizer`` 매개변수의 이름이 ``processing_class``로 변경됨

업스트림 `transformers` [`Trainer`](https://huggingface.co/docs/transformers/main/en/main_classes/trainer#transformers.Trainer)에 맞춰 [`SentenceTransformerTrainer`](https://www.sbert.net/docs/package_reference/sentence_transformer/trainer.html#sentence_transformers.sentence_transformer.trainer.SentenceTransformerTrainer), [`CrossEncoderTrainer`](https://www.sbert.net/docs/package_reference/cross_encoder/trainer.html#sentence_transformers.cross_encoder.trainer.CrossEncoderTrainer), [`SparseEncoderTrainer`](https://www.sbert.net/docs/package_reference/sparse_encoder/trainer.html#sentence_transformers.sparse_encoder.trainer.SparseEncoderTrainer)의 `tokenizer` 매개변수 이름을 `processing_class`로 바꾸었습니다. 이전 이름도 사용 중단 경고와 함께 받아들입니다.


### ``tokenizer_kwargs``의 이름이 ``processor_kwargs``로 변경됨

멀티모달 모델이 토크나이저가 아니라 프로세서를 사용한다는 점을 반영해 [`SentenceTransformer`](https://www.sbert.net/docs/package_reference/sentence_transformer/model.html#sentence_transformers.sentence_transformer.model.SentenceTransformer), [`SparseEncoder`](https://www.sbert.net/docs/package_reference/sparse_encoder/model.html#sentence_transformers.sparse_encoder.model.SparseEncoder), [`CrossEncoder`](https://www.sbert.net/docs/package_reference/cross_encoder/model.html#sentence_transformers.cross_encoder.model.CrossEncoder)의 `tokenizer_kwargs` 매개변수 이름을 `processor_kwargs`로 바꾸었습니다. 이전 이름도 사용 중단 경고와 함께 받아들입니다.

=== "v5.x"

    ```python
    model = SentenceTransformer(
        "sentence-transformers/all-MiniLM-L6-v2",
        tokenizer_kwargs={"model_max_length": 256},
    )
    ```

=== "v5.4+ (recommended)"

    ```python
    model = SentenceTransformer(
        "sentence-transformers/all-MiniLM-L6-v2",
        processor_kwargs={"model_max_length": 256},
    )
    ```


### CrossEncoder API 변경 사항

**CrossEncoder 매개변수 변경 사항**

| v5.x | v5.4+(권장) |
| --- | --- |
| `CrossEncoder("model", 1, 512, nn.Sigmoid(), "cuda")` | `CrossEncoder("model", num_labels=1, max_length=512, activation_fn=nn.Sigmoid(), device="cuda")`<br>`model_name_or_path` 뒤의 모든 인수는 이제 키워드 전용입니다.<br>v5.3에서 위치로 받던 인수는 원래 순서대로 여전히 동작하지만 사용 중단 경고가 발생합니다. |

**그 밖의 CrossEncoder 변경 사항**

| v5.x | v5.4+ |
| --- | --- |
| `activation_fn`을 [`predict()`](https://www.sbert.net/docs/package_reference/cross_encoder/model.html#sentence_transformers.cross_encoder.model.CrossEncoder.predict)에 전달하면 모델 인스턴스에 유지됨 | [`predict()`](https://www.sbert.net/docs/package_reference/cross_encoder/model.html#sentence_transformers.cross_encoder.model.CrossEncoder.predict)에 전달한 `activation_fn`은 이제 해당 호출에만 적용되며 인스턴스를 수정하지 않습니다. |


### ``push_to_hub``에서 ``tags`` 매개변수 제거

모든 모델 유형의 [`push_to_hub()`](https://www.sbert.net/docs/package_reference/base/model.html#sentence_transformers.base.model.BaseModel.push_to_hub)에서 `tags` 매개변수를 제거했습니다. 대신 [`push_to_hub()`](https://www.sbert.net/docs/package_reference/base/model.html#sentence_transformers.base.model.BaseModel.push_to_hub)를 호출하기 전에 `model.model_card_data.tags.append("my-tag")`를 사용하세요.


### CausalLM 모델의 기본 풀링

사전 학습된 Sentence Transformer 설정이 없는 모델(예: 원시 `transformers` 모델)을 불러올 때 이전 버전은 항상 평균 풀링을 기본값으로 사용했습니다. v5.4부터는 CausalLM 기반 모델(예: Llama, Qwen, Mistral)의 기본값이 마지막 토큰 풀링으로 바뀌었습니다. 인과 모델에서는 마지막 토큰이 가장 완전한 컨텍스트 표현을 갖기 때문입니다. 다른 모든 모델의 기본값은 계속 평균 풀링입니다.

CausalLM 모델에서 평균 풀링에 의존했다면 풀링 모드를 명시적으로 설정할 수 있습니다.

```python
from sentence_transformers import SentenceTransformer
from sentence_transformers.sentence_transformer.modules import Transformer, Pooling

transformer = Transformer("Qwen/Qwen2-0.5B")
pooling = Pooling(transformer.get_embedding_dimension(), pooling_mode="mean")
model = SentenceTransformer(modules=[transformer, pooling])
```


### 사용자 지정 모듈과 손실 작성자를 위한 변경 사항

다음 변경 사항은 사용자 지정 [`InputModule`](https://www.sbert.net/docs/package_reference/base/modules.html#sentence_transformers.base.modules.InputModule) 서브클래스나 사용자 지정 [`CrossEncoder`](https://www.sbert.net/docs/package_reference/cross_encoder/model.html#sentence_transformers.cross_encoder.model.CrossEncoder) 손실을 작성하는 경우에만 해당합니다.

**tokenize가 preprocess로 대체됨**

[`InputModule`](https://www.sbert.net/docs/package_reference/base/modules.html#sentence_transformers.base.modules.InputModule) 서브클래스([`Transformer`](https://www.sbert.net/docs/package_reference/base/modules.html#sentence_transformers.base.modules.Transformer) 포함)의 `tokenize()` 메서드가, 프롬프트와 멀티모달 입력을 지원하는 더 넓은 시그니처의 [`preprocess()`](https://www.sbert.net/docs/package_reference/base/modules.html#sentence_transformers.base.modules.InputModule.preprocess)로 대체되었습니다. 이전 `tokenize` 메서드는 여전히 동작하지만 사용 중단되었으며 향후 버전에서 제거될 예정입니다. 사용자 지정 [`InputModule`](https://www.sbert.net/docs/package_reference/base/modules.html#sentence_transformers.base.modules.InputModule) 서브클래스가 있다면 `tokenize` 대신 [`preprocess()`](https://www.sbert.net/docs/package_reference/base/modules.html#sentence_transformers.base.modules.InputModule.preprocess)를 구현하세요. (사용자 지정 손실 등에서) `tokenize`를 직접 호출하지 않는다면 영향을 받지 않습니다.

**CrossEncoder.forward() 반환 유형**

`CrossEncoder.forward()`는 이제 `SequenceClassifierOutput` 대신 `"scores"` 키가 있는 `dict[str, Tensor]`를 반환합니다. [`predict()`](https://www.sbert.net/docs/package_reference/cross_encoder/model.html#sentence_transformers.cross_encoder.model.CrossEncoder.predict)만 사용한다면 영향을 받지 않습니다.

**CrossEncoder 손실의 prompt와 task 키워드 인수**

모든 CrossEncoder 손실의 `forward` 메서드는 이제 선택적인 `prompt`와 `task` 키워드 인수를 받습니다. 이 인수들은 학습 중에 [`CrossEncoder.preprocess`](https://www.sbert.net/docs/package_reference/cross_encoder/model.html#sentence_transformers.cross_encoder.model.CrossEncoder.preprocess)로 전달됩니다. 이런 키워드 인수를 받지 않는 기존 사용자 지정 손실도 트레이너가 하위 호환성을 처리하므로 계속 동작합니다. 사용자 지정 손실을 사용하지 않는다면 영향을 받지 않습니다.

=== "v5.x"

    ```python
    class MyCustomLoss(nn.Module):
        def forward(self, inputs, labels):
            pairs = list(zip(inputs[0], inputs[1]))
            tokens = self.model.tokenizer(pairs, ...)
            tokens.to(self.model.device)
            scores = self.model(tokens)[0]
            return self.compute_loss(scores, labels)
    ```

=== "v5.4+ (recommended)"

    ```python
    class MyCustomLoss(nn.Module):
        def forward(self, inputs, labels, prompt=None, task=None):
            pairs = list(zip(inputs[0], inputs[1]))
            tokens = self.model.preprocess(pairs, prompt=prompt, task=task)
            tokens.to(self.model.device)
            scores = self.model(tokens)["scores"]
            return self.compute_loss(scores, labels)
    ```


## v4.x에서 v5.x로 마이그레이션하기

Sentence Transformers v5 릴리스는 [`SparseEncoder`](https://www.sbert.net/docs/package_reference/sparse_encoder/model.html#sentence_transformers.sparse_encoder.model.SparseEncoder) 임베딩 모델(자세한 내용은 [Sparse Encoder 사용법](sparse_encoder/usage/usage.md) 참고)과 함께 [`SparseEncoderTrainer`](https://www.sbert.net/docs/package_reference/sparse_encoder/trainer.html#sentence_transformers.sparse_encoder.trainer.SparseEncoderTrainer), [`SparseEncoderTrainingArguments`](https://www.sbert.net/docs/package_reference/sparse_encoder/training_args.html#sentence_transformers.sparse_encoder.training_args.SparseEncoderTrainingArguments)를 포함한 폭넓은 학습 도구를 도입했습니다. v3([`SentenceTransformer`](https://www.sbert.net/docs/package_reference/sentence_transformer/model.html#sentence_transformers.sentence_transformer.model.SentenceTransformer) 갱신)나 v4([`CrossEncoder`](https://www.sbert.net/docs/package_reference/cross_encoder/model.html#sentence_transformers.cross_encoder.model.CrossEncoder) 갱신)와 달리 이 업데이트에서는 어떤 학습 메서드도 사용 중단되지 않습니다.


### model.encode 마이그레이션

두 개의 새 메서드 [`encode_query()`](https://www.sbert.net/docs/package_reference/sentence_transformer/model.html#sentence_transformers.sentence_transformer.model.SentenceTransformer.encode_query)와 [`encode_document()`](https://www.sbert.net/docs/package_reference/sentence_transformer/model.html#sentence_transformers.sentence_transformer.model.SentenceTransformer.encode_document)를 도입합니다. 정보 검색 작업에서는 [`encode()`](https://www.sbert.net/docs/package_reference/sentence_transformer/model.html#sentence_transformers.sentence_transformer.model.SentenceTransformer.encode) 메서드 대신 이 메서드를 사용하는 것이 좋습니다. 이 메서드들은 [`encode()`](https://www.sbert.net/docs/package_reference/sentence_transformer/model.html#sentence_transformers.sentence_transformer.model.SentenceTransformer.encode)의 특화된 버전으로, 정확히 두 가지 점에서 다릅니다.

1. `prompt_name`이나 `prompt`를 제공하지 않으면, 모델의 `prompts` 딕셔너리에 있는 경우 미리 정의된 "query" 프롬프트를 사용합니다.
2. `task`를 "query"로 설정합니다. 모델에 [`Router`](https://www.sbert.net/docs/package_reference/base/modules.html#sentence_transformers.base.modules.Router) 모듈이 있으면 "query" 작업 유형을 사용해 입력을 적절한 하위 모듈로 라우팅합니다.

같은 메서드가 [`SparseEncoder`](https://www.sbert.net/docs/package_reference/sparse_encoder/model.html#sentence_transformers.sparse_encoder.model.SparseEncoder) 모델에도 적용됩니다.

**encode_query와 encode_document**

=== "v4.x"

    ```python
    from sentence_transformers import SentenceTransformer

    model = SentenceTransformer("mixedbread-ai/mxbai-embed-large-v1")
    query = "What is the capital of France?"
    document = "Paris is the capital of France."

    # Use the prompt with the name "query" for the query
    query_embedding = model.encode(query, prompt_name="query")
    document_embedding = model.encode(document)

    print(query_embedding.shape, document_embedding.shape)
    # => (1, 768) (1, 768)
    ```

=== "v5.x (recommended)"

    ```python
    from sentence_transformers import SentenceTransformer

    model = SentenceTransformer("mixedbread-ai/mxbai-embed-large-v1")
    query = "What is the capital of France?"
    document = "Paris is the capital of France."

    # The new encode_query and encode_document methods call encode,
    # but with the prompt name set to "query" or "document" if the
    # model has prompts saved, and the task set to "query" or "document",
    # if the model has a Router module.
    query_embedding = model.encode_query(query)
    document_embedding = model.encode_document(document)

    print(query_embedding.shape, document_embedding.shape)
    # => (1, 768) (1, 768)
    ```

여러 프로세스를 사용해 대규모 데이터세트를 병렬로 인코딩하던 [`encode_multi_process()`](https://www.sbert.net/docs/package_reference/sentence_transformer/model.html#sentence_transformers.sentence_transformer.model.SentenceTransformer.encode_multi_process) 메서드도 사용 중단했습니다. 이 메서드는 이제 `device`, `pool`, `chunk_size` 인수가 있는 [`encode()`](https://www.sbert.net/docs/package_reference/sentence_transformer/model.html#sentence_transformers.sentence_transformer.model.SentenceTransformer.encode) 메서드에 통합되었습니다. 여러 프로세스를 사용하려면 `device` 인수에 디바이스 리스트를, 단일 프로세스를 사용하려면 디바이스 하나를 제공하세요. `pool` 인수로는 여러 호출에서 재사용할 다중 처리 풀을 전달할 수 있고, `chunk_size` 인수로는 각 프로세스에 병렬로 보내는 청크의 크기를 제어할 수 있습니다.

**encode_multi_process 사용 중단 -> encode**

=== "v4.x"

    ```python
    from sentence_transformers import SentenceTransformer

    def main():
        model = SentenceTransformer("sentence-transformers/all-mpnet-base-v2")
        texts = ["The weather is so nice!", "It's so sunny outside.", ...]

        pool = model.start_multi_process_pool(["cpu", "cpu", "cpu", "cpu"])
        embeddings = model.encode_multi_process(texts, pool, chunk_size=512)
        model.stop_multi_process_pool(pool)

        print(embeddings.shape)
        # => (4000, 768)

    if __name__ == "__main__":
        main()
    ```

=== "v5.x (recommended)"

    ```python
    from sentence_transformers import SentenceTransformer

    def main():
        model = SentenceTransformer("sentence-transformers/all-mpnet-base-v2")
        texts = ["The weather is so nice!", "It's so sunny outside.", ...]

        embeddings = model.encode(texts, device=["cpu", "cpu", "cpu", "cpu"], chunk_size=512)

        print(embeddings.shape)
        # => (4000, 768)

    if __name__ == "__main__":
        main()
    ```

`truncate_dim` 매개변수를 사용하면 임베딩을 잘라 내어 차원을 줄일 수 있습니다. 의미 정보를 대부분 유지하면서 저장과 검색을 최적화하는 데 유용합니다. 연구에 따르면 트랜스포머 임베딩의 중요한 정보는 대부분 처음 차원들에 있는 경우가 많습니다.

**encode에 truncate_dim 추가**

=== "v4.x"

    ```python
    from sentence_transformers import SentenceTransformer

    # To truncate embeddings to a specific dimension,
    # you had to specify the dimension when loading
    model = SentenceTransformer(
       "mixedbread-ai/mxbai-embed-large-v1",
       truncate_dim=384,
    )
    sentences = ["This is an example sentence", "Each sentence is converted"]

    embeddings = model.encode(sentences)
    print(embeddings.shape)
    # => (2, 384)
    ```

=== "v5.x (recommended)"

    ```python
    from sentence_transformers import SentenceTransformer

    # Now you can either specify the dimension when loading the model...
    model = SentenceTransformer(
       "mixedbread-ai/mxbai-embed-large-v1",
       truncate_dim=384,
    )
    sentences = ["This is an example sentence", "Each sentence is converted"]

    # ... or you can specify it when encoding
    embeddings = model.encode(sentences, truncate_dim=256)
    print(embeddings.shape)
    # => (2, 256)

    # The encode parameter has priority, but otherwise the model truncate_dim is used
    embeddings = model.encode(sentences)
    print(embeddings.shape)
    # => (2, 384)
    ```


### Asym에서 Router로 마이그레이션

`Asym` 모듈은 새로운 [`Router`](https://www.sbert.net/docs/package_reference/base/modules.html#sentence_transformers.base.modules.Router) 모듈로 이름이 바뀌고 갱신되었습니다. 이 모듈은 같은 기능을 더 일관된 API와 추가 기능으로 제공합니다. 새 [`Router`](https://www.sbert.net/docs/package_reference/base/modules.html#sentence_transformers.base.modules.Router) 모듈을 사용하면 쿼리 임베딩과 문서 임베딩 같은 여러 작업을 더 유연하게 라우팅할 수 있으며, 작업마다, 특히 쿼리와 문서마다 다른 처리가 필요한 비대칭 모델을 다룰 때 권장됩니다.

[`encode_query()`](https://www.sbert.net/docs/package_reference/sentence_transformer/model.html#sentence_transformers.sentence_transformer.model.SentenceTransformer.encode_query)와 [`encode_document()`](https://www.sbert.net/docs/package_reference/sentence_transformer/model.html#sentence_transformers.sentence_transformer.model.SentenceTransformer.encode_document) 메서드는 [`Router`](https://www.sbert.net/docs/package_reference/base/modules.html#sentence_transformers.base.modules.Router) 모듈이 입력을 각각 쿼리 또는 문서 하위 모듈로 라우팅하는 데 사용하는 `task` 매개변수를 자동으로 설정합니다.

??? note "Asym -> Router"

    === "v4.x"

        ```python
        from sentence_transformers import SentenceTransformer
        from sentence_transformers.models import Asym, Dense

        # Load a Sentence Transformer model and add an asymmetric router
        # for different query and document post-processing
        model = SentenceTransformer("microsoft/mpnet-base")
        dim = model.get_sentence_embedding_dimension()
        asym_model = Asym({
            'sts': [Dense(dim, dim)],
            'classification': [Dense(dim, dim)]
        })
        model.add_module("asym", asym_model)
        ```

    === "v5.x (recommended)"

        ```python
        from sentence_transformers import SentenceTransformer
        from sentence_transformers.base.modules import Dense, Router

        # Load a Sentence Transformer model and add a router
        # for different query and document post-processing
        model = SentenceTransformer("microsoft/mpnet-base")
        dim = model.get_sentence_embedding_dimension()
        router_model = Router({
            'sts': [Dense(dim, dim)],
            'classification': [Dense(dim, dim)]
        })
        model.add_module("router", router_model)
        ```

??? note "쿼리와 문서를 위한 Asym -> Router"

    === "v4.x"

        ```python
        from sentence_transformers import SentenceTransformer
        from sentence_transformers.sentence_transformer.modules import Router, Normalize

        # Use a regular SentenceTransformer for the document embeddings,
        # and a static embedding model for the query embeddings
        document_embedder = SentenceTransformer("mixedbread-ai/mxbai-embed-large-v1")
        query_embedder = SentenceTransformer("sentence-transformers/static-retrieval-mrl-en-v1")
        asym = Asym({
            "query": list(query_embedder.children()),
            "document": list(document_embedder.children()),
        })
        normalize = Normalize()

        # Create an asymmetric model with different encoders for queries and documents
        model = SentenceTransformer(
            modules=[asym, normalize],
        )

        # ... requires more training to align the vector spaces

        # Use the query & document routes
        query_embedding = model.encode({"query": "What is the capital of France?"})
        document_embedding = model.encode({"document": "Paris is the capital of France."})
        ```

    === "v5.x (recommended)"

        ```python
        from sentence_transformers import SentenceTransformer
        from sentence_transformers.sentence_transformer.modules import Router, Normalize

        # Use a regular SentenceTransformer for the document embeddings,
        # and a static embedding model for the query embeddings
        document_embedder = SentenceTransformer("mixedbread-ai/mxbai-embed-large-v1")
        query_embedder = SentenceTransformer("sentence-transformers/static-retrieval-mrl-en-v1")
        router = Router.for_query_document(
            query_modules=list(query_embedder.children()),
            document_modules=list(document_embedder.children()),
        )
        normalize = Normalize()

        # Create an asymmetric model with different encoders for queries and documents
        model = SentenceTransformer(
            modules=[router, normalize],
        )

        # ... requires more training to align the vector spaces

        # Use the query & document routes
        query_embedding = model.encode_query("What is the capital of France?")
        document_embedding = model.encode_document("Paris is the capital of France.")
        ```

??? note "Asym 추론 -> Router 추론"

    === "v4.x"

        ```python
        ...

        # Use the query & document routes as keys in dictionaries
        query_embedding = model.encode([{"query": "What is the capital of France?"}])
        document_embedding = model.encode([
            {"document": "Paris is the capital of France."},
            {"document": "Berlin is the capital of Germany."},
        ])
        class_embedding = model.encode(
            [{"classification": "S&P500 is down 2.1% today."}],
        )
        ```

    === "v5.x (recommended)"

        ```python
        ...

        # Use the query & document routes with encode_query/encode_document
        query_embedding = model.encode_query(["What is the capital of France?"])
        document_embedding = model.encode_document([
            "Paris is the capital of France.",
            "Berlin is the capital of Germany.",
        ])

        # When using routes other than "query" and "document", you can use the `task` parameter
        # on model.encode
        class_embedding = model.encode(
            ["S&P500 is down 2.1% today."],
            task="classification"  # or any other task defined in the model Router
        )
        ```

??? note "Asym 학습 -> Router 학습"

    === "v4.x"

        ```python
        ...

        # Prepare a training dataset for an Asym model with "query" and "document" keys
        train_dataset = Dataset.from_dict({
            "query": [
                "is toprol xl the same as metoprolol?",
                "are eyes always the same size?",
            ],
            "answer": [
                "Metoprolol succinate is also known by the brand name Toprol XL.",
                "The eyes are always the same size from birth to death.",
            ],
        })

        # This mapper turns normal texts into a dictionary mapping Asym keys to the text
        def mapper(sample):
            return {
                "question": {"query": sample["question"]},
                "answer": {"document": sample["answer"]},
            }

        train_dataset = train_dataset.map(mapper)
        print(train_dataset[0])
        """
        {
            "question": {"query": "is toprol xl the same as metoprolol?"},
            "answer": {"document": "Metoprolol succinate is also known by the ..."}
        }
        """

        trainer = SentenceTransformerTrainer(  # Or SparseEncoderTrainer
            model=model,
            args=training_args,
            train_dataset=train_dataset,
            ...
        )
        ```

    === "v5.x (recommended)"

        ```python
        ...

        # Prepare a training dataset for a Router model with "query" and "document" keys
        train_dataset = Dataset.from_dict({
            "query": [
                "is toprol xl the same as metoprolol?",
                "are eyes always the same size?",
            ],
            "answer": [
                "Metoprolol succinate is also known by the brand name Toprol XL.",
                "The eyes are always the same size from birth to death.",
            ],
        })
        train_dataset = train_dataset.map(mapper)
        print(train_dataset[0])
        """
        {
            "question": "is toprol xl the same as metoprolol?",
            "answer": "Metoprolol succinate is also known by the brand name Toprol XL."
        }
        """

        args = SentenceTransformerTrainingArguments(  # Or SparseEncoderTrainingArguments
            # Map dataset columns to the Router keys
            router_mapping={
                "question": "query",
                "answer": "document",
            }
        )

        trainer = SentenceTransformerTrainer(  # Or SparseEncoderTrainer
            model=model,
            args=training_args,
            train_dataset=train_dataset,
            ...
        )
        ```


### 고급 사용법 마이그레이션

??? note "Module과 InputModule 편의 슈퍼클래스"

    === "v4.x"

        ```python
        from sentence_transformers import SentenceTransformer
        import torch

        class MyModule(torch.nn.Module):
            def __init__(self):
                super().__init__()
                # Custom code here

        model = SentenceTransformer(modules=[MyModule()])
        ```

    === "v5.x (recommended)"

        ```python
        from sentence_transformers import SentenceTransformer
        from sentence_transformers.base.models import Module, InputModule

        # The new Module and InputModule superclasses provide convenience methods
        # like 'load', 'load_file_path', 'load_dir_path', 'load_torch_weights',
        # 'save_config', 'save_torch_weights', 'get_config_dict'
        # InputModule is meant to be used as the first module, is requires the
        # 'tokenize' method to be implemented
        class MyModule(Module):
            def __init__(self):
                super().__init__()
                # Custom initialization code here

        model = SentenceTransformer(modules=[MyModule()])
        ```

??? note "클래스나 함수를 사용하는 사용자 지정 배치 샘플러"

    === "v4.x"

        ```python
        from sentence_transformers import SentenceTransformer, SentenceTransformerTrainer

        class CustomSentenceTransformerTrainer(SentenceTransformerTrainer):
            # Custom batch samplers require subclassing the Trainer
            def get_batch_sampler(
                self,
                dataset,
                batch_size,
                drop_last,
                valid_label_columns=None,
                generator=None,
                seed=0,
            ):
                # Custom batch sampler logic here
                return ...

        ...

        trainer = CustomSentenceTransformerTrainer(
            model=model,
            args=args,
            train_dataset=train_dataset,
            ...
        )
        trainer.train()
        ```

    === "v5.x (recommended)"

        ```python
        from sentence_transformers import SentenceTransformer, SentenceTransformerTrainer
        from sentence_transformers.base.sampler import DefaultBatchSampler
        import torch

        class CustomBatchSampler(DefaultBatchSampler):
            def __init__(
                self,
                dataset: Dataset,
                batch_size: int,
                drop_last: bool,
                valid_label_columns: list[str] | None = None,
                generator: torch.Generator | None = None,
                seed: int = 0,
            ):
                super().__init__(dataset, batch_size, drop_last, valid_label_columns, generator, seed)
                # Custom batch sampler logic here

        args = SentenceTransformerTrainingArguments(
            # Other training arguments
            batch_sampler=CustomBatchSampler,  # Use the custom batch sampler class
        )
        trainer = SentenceTransformerTrainer(
            model=model,
            args=args,
            train_dataset=train_dataset,
            ...
        )
        trainer.train()

        # Or, use a function to initialize the batch sampler
        def custom_batch_sampler(
            dataset: Dataset,
            batch_size: int,
            drop_last: bool,
            valid_label_columns: list[str] | None = None,
            generator: torch.Generator | None = None,
            seed: int = 0,
        ):
            # Custom batch sampler logic here
            return ...

        args = SentenceTransformerTrainingArguments(
            # Other training arguments
            batch_sampler=custom_batch_sampler,  # Use the custom batch sampler function
        )
        trainer = SentenceTransformerTrainer(
            model=model,
            args=args,
            train_dataset=train_dataset,
            ...
        )
        trainer.train()
        ```

??? note "클래스나 함수를 사용하는 사용자 지정 다중 데이터세트 배치 샘플러"

    === "v4.x"

        ```python
        from sentence_transformers import SentenceTransformer, SentenceTransformerTrainer

        class CustomSentenceTransformerTrainer(SentenceTransformerTrainer):
            def get_multi_dataset_batch_sampler(
                self,
                dataset: ConcatDataset,
                batch_samplers: list[BatchSampler],
                generator: torch.Generator | None = None,
                seed: int | None = 0,
            ):
                # Custom multi-dataset batch sampler logic here
                return ...

        ...

        trainer = CustomSentenceTransformerTrainer(
            model=model,
            args=args,
            train_dataset=train_dataset,
            ...
        )
        trainer.train()
        ```

    === "v5.x (recommended)"

        ```python
        from sentence_transformers import SentenceTransformer, SentenceTransformerTrainer
        from sentence_transformers.base.sampler import MultiDatasetDefaultBatchSampler
        import torch

        class CustomMultiDatasetBatchSampler(MultiDatasetDefaultBatchSampler):
            def __init__(
                self,
                dataset: ConcatDataset,
                batch_samplers: list[BatchSampler],
                generator: torch.Generator | None = None,
                seed: int = 0,
            ):
                super().__init__(dataset, batch_samplers=batch_samplers, generator=generator, seed=seed)
                # Custom multi-dataset batch sampler logic here

        args = SentenceTransformerTrainingArguments(
            # Other training arguments
            multi_dataset_batch_sampler=CustomMultiDatasetBatchSampler,
        )
        trainer = SentenceTransformerTrainer(
            model=model,
            args=args,
            train_dataset=train_dataset,
            ...
        )
        trainer.train()

        # Or, use a function to initialize the batch sampler
        def custom_batch_sampler(
            dataset: ConcatDataset,
            batch_samplers: list[BatchSampler],
            generator: torch.Generator | None = None,
            seed: int = 0,
        ):
            # Custom multi-dataset batch sampler logic here
            return ...

        args = SentenceTransformerTrainingArguments(
            # Other training arguments
            multi_dataset_batch_sampler=custom_batch_sampler,  # Use the custom batch sampler function
        )
        trainer = SentenceTransformerTrainer(
            model=model,
            args=args,
            train_dataset=train_dataset,
            ...
        )
        trainer.train()
        ```

??? note "부분별 사용자 지정 학습률"

    === "v4.x"

        ```python
        # A bunch of hacky code to set different learning rates
        # for different sections of the model
        ```

    === "v5.x (recommended)"

        ```python
        from sentence_transformers import SentenceTransformer, SentenceTransformerTrainer

        # Custom learning rate for each section of the model,
        # mapping regular expressions of parameter names to learning rates
        # Matching is done with 'search', not just 'match' or 'fullmatch'
        learning_rate_mapping = {
            "SparseStaticEmbedding": 1e-4,
            "linear_.*": 1e-5,
        }

        args = SentenceTransformerTrainingArguments(
            ...,
            learning_rate=1e-5,  # Default learning rate
            learning_rate_mapping=learning_rate_mapping,
        )

        trainer = SentenceTransformerTrainer(
            model=model,
            args=args,
            train_dataset=train_dataset,
            ...
        )
        trainer.train()
        ```

??? note "복합 손실로 학습하기"

    === "v4.x"

        ```python
        class CustomLoss(torch.nn.Module):
            def __init__(self, model, ...):
                super().__init__()
                # Custom loss initialization code here

            def forward(self, features, labels):
                loss_component_one = self.compute_loss_one(features, labels)
                loss_component_two = self.compute_loss_two(features, labels)

                loss = loss_component_one * alpha + loss_component_two * beta
                return loss

         loss = CustomLoss(model, ...)
        ```

    === "v5.x (recommended)"

        ```python
        class CustomLoss(torch.nn.Module):
            def __init__(self, model, ...):
                super().__init__()
                # Custom loss initialization code here

            def forward(self, features, labels):
                loss_component_one = self.compute_loss_one(features, labels)
                loss_component_two = self.compute_loss_two(features, labels)

                # You can now return a dictionary of loss components.
                # The trainer considers the full loss as the sum of all
                # components, but each component will also be logged separately.
                return {
                    "loss_one": loss_component_one,
                    "loss_two": loss_component_two,
                }

        loss = CustomLoss(model, ...)
        ```

??? note "내부 Transformer 모델에 접근하기"

    === "v4.x"

        ```python
        from sentence_transformers import SentenceTransformer

        # Sometimes, for one reason or another, you need to access the underlying
        # Transformer directly. This was previously commonly done by accessing
        # the first module, often 'Transformer', and then accessing the
        # `auto_model` attribute.
        model = SentenceTransformer("sentence-transformers/all-MiniLM-L6-v2")
        print(model[0].auto_model)
        # BertModel(
        #   (embeddings): BertEmbeddings(
        # ...
        ```

    === "v5.x (recommended)"

        ```python
        from sentence_transformers import SentenceTransformer

        # Now, you can just use the `transformers_model` attribute on the model itself
        # even if your model has non-standard modules.
        model = SentenceTransformer("sentence-transformers/all-MiniLM-L6-v2")
        print(model.transformers_model)
        # BertModel(
        #   (embeddings): BertEmbeddings(
        # ...
        ```


## v3.x에서 v4.x로 마이그레이션하기

Sentence Transformers v4 릴리스는 [`CrossEncoder`](https://www.sbert.net/docs/package_reference/cross_encoder/model.html#sentence_transformers.cross_encoder.model.CrossEncoder) 리랭커/쌍 분류 모델의 학습을 리팩터링해 [`CrossEncoder.fit`](https://www.sbert.net/docs/package_reference/sentence_transformer/model.html#sentence_transformers.sentence_transformer.model.SentenceTransformer.fit)을 [`CrossEncoderTrainer`](https://www.sbert.net/docs/package_reference/cross_encoder/trainer.html#sentence_transformers.cross_encoder.trainer.CrossEncoderTrainer)와 [`CrossEncoderTrainingArguments`](https://www.sbert.net/docs/package_reference/cross_encoder/training_args.html#sentence_transformers.cross_encoder.training_args.CrossEncoderTrainingArguments)로 대체했습니다. v3에서 [`SentenceTransformer`](https://www.sbert.net/docs/package_reference/sentence_transformer/model.html#sentence_transformers.sentence_transformer.model.SentenceTransformer) 모델에 했던 것처럼, 이 업데이트는 [`CrossEncoder.fit`](https://www.sbert.net/docs/package_reference/cross_encoder/model.html#sentence_transformers.cross_encoder.model.CrossEncoder.fit)을 약하게 사용 중단했습니다. 즉, 여전히 동작하지만 새로운 v4.x 학습 형식으로 전환하는 것이 좋습니다. 내부적으로 이 메서드는 이제 새 트레이너를 사용합니다.

!!! warning

    [`CrossEncoder.fit`](https://www.sbert.net/docs/package_reference/cross_encoder/model.html#sentence_transformers.cross_encoder.model.CrossEncoder.fit)을 사용하는 코드가 없다면 v3.x에서 v4.x로 업데이트하기 위해 코드를 변경할 필요가 없습니다.

    사용하는 코드가 있다면 여전히 동작하지만, 더 많은 학습 인수와 기능을 사용할 수 있는 새로운 v4.x 학습 형식으로 전환하는 것이 좋습니다. 자세한 내용은 [학습 개요](cross_encoder/training_overview.md)를 참고하세요.

**이전 학습 흐름과 새 학습 흐름**

=== "v3.x"

    ```python
    from sentence_transformers import CrossEncoder, InputExample
    from torch.utils.data import DataLoader

    # 1. Define the model. Either from scratch of by loading a pre-trained model
    model = CrossEncoder("microsoft/mpnet-base")

    # 2. Define your train examples. You need more than just two examples...
    train_examples = [
        InputExample(texts=["What are pandas?", "The giant panda ..."], label=1),
        InputExample(texts=["What's a panda?", "Mount Vesuvius is a ..."], label=0),
    ]
    train_dataloader = DataLoader(train_examples, shuffle=True, batch_size=16)

    # 3. Finetune the model
    model.fit(train_dataloader=train_dataloader, epochs=1, warmup_steps=100)
    ```

=== "v4.x (recommended)"

    ```python
    from datasets import load_dataset
    from sentence_transformers import CrossEncoder, CrossEncoderTrainer
    from sentence_transformers.cross_encoder.losses import BinaryCrossEntropyLoss

    # 1. Define the model. Either from scratch of by loading a pre-trained model
    model = CrossEncoder("microsoft/mpnet-base")

    # 2. Load a dataset to finetune on, convert to required format
    dataset = load_dataset("sentence-transformers/hotpotqa", "triplet", split="train")

    def triplet_to_labeled_pair(batch):
        anchors = batch["anchor"]
        positives = batch["positive"]
        negatives = batch["negative"]
        return {
            "sentence_A": anchors * 2,
            "sentence_B": positives + negatives,
            "labels": [1] * len(positives) + [0] * len(negatives),
        }

    dataset = dataset.map(triplet_to_labeled_pair, batched=True, remove_columns=dataset.column_names)
    train_dataset = dataset.select(range(10_000))
    eval_dataset = dataset.select(range(10_000, 11_000))

    # 3. Define a loss function
    loss = BinaryCrossEntropyLoss(model)

    # 4. Create a trainer & train
    trainer = CrossEncoderTrainer(
        model=model,
        train_dataset=train_dataset,
        eval_dataset=eval_dataset,
        loss=loss,
    )
    trainer.train()

    # 5. Save the trained model
    model.save_pretrained("models/mpnet-base-hotpotqa")
    # model.push_to_hub("mpnet-base-hotpotqa")
    ```


### `CrossEncoder` 초기화와 메서드의 매개변수 마이그레이션

| v3.x | v4.x(권장) |
| --- | --- |
| `CrossEncoder(model_name=...)` | `CrossEncoder(model_name_or_path=...)`로 이름 변경 |
| `CrossEncoder(automodel_args=...)` | `CrossEncoder(model_kwargs=...)`로 이름 변경 |
| `CrossEncoder(tokenizer_args=...)` | `CrossEncoder(processor_kwargs=...)`로 이름 변경 |
| `CrossEncoder(config_args=...)` | `CrossEncoder(config_kwargs=...)`로 이름 변경 |
| `CrossEncoder(cache_dir=...)` | `CrossEncoder(cache_folder=...)`로 이름 변경 |
| `CrossEncoder(default_activation_function=...)` | `CrossEncoder(activation_fn=...)`으로 이름 변경 |
| `CrossEncoder(classifier_dropout=...)` | 대신 `CrossEncoder(config_kwargs={"classifier_dropout": ...})`을 사용하세요. |
| `CrossEncoder.predict(activation_fct=...)` | `CrossEncoder.predict(activation_fn=...)`으로 이름 변경 |
| `CrossEncoder.rank(activation_fct=...)` | `CrossEncoder.rank(activation_fn=...)`으로 이름 변경 |
| `CrossEncoder.predict(num_workers=...)` | 완전히 사용 중단되어 더 이상 아무 효과가 없습니다. |
| `CrossEncoder.rank(num_workers=...)` | 완전히 사용 중단되어 더 이상 아무 효과가 없습니다. |

!!! note

    이전 키워드 인수도 여전히 동작하지만, 대신 새 이름을 사용하라고 권장하는 경고가 발생합니다.


### `CrossEncoder.fit`의 개별 매개변수 마이그레이션

??? note "CrossEncoder.fit(train_dataloader)"

    === "v3.x"

        ```python
        from sentence_transformers import CrossEncoder, InputExample
        from torch.utils.data import DataLoader

        # 1. Define the model. Either from scratch of by loading a pre-trained model
        model = CrossEncoder("microsoft/mpnet-base")

        # 2. Define your train examples. You need more than just two examples...
        train_examples = [
            InputExample(texts=["What are pandas?", "The giant panda ..."], label=1),
            InputExample(texts=["What's a panda?", "Mount Vesuvius is a ..."], label=0),
        ]
        train_dataloader = DataLoader(train_examples, shuffle=True, batch_size=16)

        # 3. Finetune the model
        model.fit(train_dataloader=train_dataloader)
        ```

    === "v4.x (recommended)"

        ```python
        from datasets import Dataset
        from sentence_transformers import CrossEncoder, CrossEncoderTrainer
        from sentence_transformers.cross_encoder.losses import BinaryCrossEntropyLoss

        # Define a training dataset
        train_examples = [
            {
                "sentence_1": "A person on a horse jumps over a broken down airplane.",
                "sentence_2": "A person is outdoors, on a horse.",
                "label": 1,
            },
            {
                "sentence_1": "Children smiling and waving at camera",
                "sentence_2": "The kids are frowning",
                "label": 0,
            },
        ]
        train_dataset = Dataset.from_list(train_examples)

        # Define a loss function
        loss = BinaryCrossEntropyLoss(model)

        # Finetune the model
        trainer = CrossEncoderTrainer(
            model=model,
            train_dataset=train_dataset,
            loss=loss,
        )
        trainer.train()
        ```

??? note "CrossEncoder.fit(loss_fct)"

    === "v3.x"

        ```python
        ...

        # Finetune the model
        model.fit(
            train_dataloader=train_dataloader,
            loss_fct=torch.nn.MSELoss(),
        )
        ```

    === "v4.x (recommended)"

        ```python
        from sentence_transformers.cross_encoder.losses import MSELoss

        ...

        # Prepare the loss function
        # See all valid losses in https://sbert.net/docs/cross_encoder/loss_overview.html
        loss = MSELoss(model)

        # Finetune the model
        trainer = CrossEncoderTrainer(
            model=model,
            args=args,
            train_dataset=train_dataset,
            loss=loss,
        )
        trainer.train()
        ```

??? note "CrossEncoder.fit(evaluator)"

    === "v3.x"

        ```python
        ...

        # Load an evaluator
        evaluator = CrossEncoderNanoBEIREvaluator()

        # Finetune with an evaluator
        model.fit(
            train_dataloader=train_dataloader,
            evaluator=evaluator,
        )
        ```

    === "v4.x (recommended)"

        ```python
        # Load an evaluator
        evaluator = CrossEncoderNanoBEIREvaluator()

        # Finetune with an evaluator
        trainer = CrossEncoderTrainer(
            model=model,
            train_dataset=train_dataset,
            eval_dataset=eval_dataset,
            loss=loss,
            evaluator=evaluator,
        )
        trainer.train()
        ```

??? note "CrossEncoder.fit(epochs)"

    === "v3.x"

        ```python
        ...

        # Finetune the model
        model.fit(
            train_dataloader=train_dataloader,
            epochs=1,
        )
        ```

    === "v4.x (recommended)"

        ```python
        ...

        # Prepare the Training Arguments
        args = CrossEncoderTrainingArguments(
            num_train_epochs=1,
        )

        # Finetune the model
        trainer = CrossEncoderTrainer(
            model=model,
            args=args,
            train_dataset=train_dataset,
            loss=loss,
        )
        trainer.train()
        ```

??? note "CrossEncoder.fit(activation_fct)"

    === "v3.x"

        ```python
        ...

        # Finetune the model
        model.fit(
            train_dataloader=train_dataloader,
            activation_fct=torch.nn.Sigmoid(),
        )
        ```

    === "v4.x (recommended)"

        ```python
        ...

        # Prepare the loss function
        loss = MSELoss(model, activation_fn=torch.nn.Sigmoid())

        # Finetune the model
        trainer = CrossEncoderTrainer(
            model=model,
            args=args,
            train_dataset=train_dataset,
            loss=loss,
        )
        trainer.train()
        ```

??? note "CrossEncoder.fit(scheduler)"

    === "v3.x"

        ```python
        ...

        # Finetune the model
        model.fit(
            train_dataloader=train_dataloader,
            scheduler="WarmupLinear",
        )
        ```

    === "v4.x (recommended)"

        ```python
        ...

        # Prepare the Training Arguments
        args = CrossEncoderTrainingArguments(
            # See https://huggingface.co/docs/transformers/main_classes/optimizer_schedules#transformers.SchedulerType
            lr_scheduler_type="linear"
        )

        # Finetune the model
        trainer = CrossEncoderTrainer(
            model=model,
            args=args,
            train_dataset=train_dataset,
            loss=loss,
        )
        trainer.train()
        ```

??? note "CrossEncoder.fit(warmup_steps)"

    === "v3.x"

        ```python
        ...

        # Finetune the model
        model.fit(
            train_dataloader=train_dataloader,
            warmup_steps=1000,
        )
        ```

    === "v4.x (recommended)"

        ```python
        ...

        # Prepare the Training Arguments
        args = CrossEncoderTrainingArguments(
            warmup_steps=1000,
        )

        # Finetune the model
        trainer = CrossEncoderTrainer(
            model=model,
            args=args,
            train_dataset=train_dataset,
            loss=loss,
        )
        trainer.train()
        ```

??? note "CrossEncoder.fit(optimizer_class, optimizer_params)"

    === "v3.x"

        ```python
        ...

        # Finetune the model
        model.fit(
            train_dataloader=train_dataloader,
            optimizer_class=torch.optim.AdamW,
            optimizer_params={"eps": 1e-7},
        )
        ```

    === "v4.x (recommended)"

        ```python
        ...

        # Prepare the Training Arguments
        args = CrossEncoderTrainingArguments(
            # See https://github.com/huggingface/transformers/blob/main/src/transformers/training_args.py
            optim="adamw_torch",
            optim_args={"eps": 1e-7},
        )

        # Finetune the model
        trainer = CrossEncoderTrainer(
            model=model,
            args=args,
            train_dataset=train_dataset,
            loss=loss,
        )
        trainer.train()
        ```

??? note "CrossEncoder.fit(weight_decay)"

    === "v3.x"

        ```python
        ...

        # Finetune the model
        model.fit(
            train_dataloader=train_dataloader,
            weight_decay=0.02,
        )
        ```

    === "v4.x (recommended)"

        ```python
        ...

        # Prepare the Training Arguments
        args = CrossEncoderTrainingArguments(
            weight_decay=0.02,
        )

        # Finetune the model
        trainer = CrossEncoderTrainer(
            model=model,
            args=args,
            train_dataset=train_dataset,
            loss=loss,
        )
        trainer.train()
        ```

??? note "CrossEncoder.fit(evaluation_steps)"

    === "v3.x"

        ```python
        ...

        # Finetune the model
        model.fit(
            train_dataloader=train_dataloader,
            evaluator=evaluator,
            evaluation_steps=1000,
        )
        ```

    === "v4.x (recommended)"

        ```python
        ...

        # Prepare the Training Arguments
        args = CrossEncoderTrainingArguments(
            eval_strategy="steps",
            eval_steps=1000,
        )

        # Finetune the model
        # Note: You need an eval_dataset and/or evaluator to evaluate
        trainer = CrossEncoderTrainer(
            model=model,
            args=args,
            train_dataset=train_dataset,
            eval_dataset=eval_dataset,
            loss=loss,
            evaluator=evaluator,
        )
        trainer.train()
        ```

??? note "CrossEncoder.fit(output_path, save_best_model)"

    === "v3.x"

        ```python
        ...

        # Finetune the model
        model.fit(
            train_dataloader=train_dataloader,
            evaluator=evaluator,
            output_path="my/path",
            save_best_model=True,
        )
        ```

    === "v4.x (recommended)"

        ```python
        ...

        # Prepare the Training Arguments
        args = CrossEncoderTrainingArguments(
            load_best_model_at_end=True,
            metric_for_best_model="hotpotqa_ndcg@10", # E.g. `evaluator.primary_metric`
        )

        # Finetune the model
        trainer = CrossEncoderTrainer(
            model=model,
            args=args,
            train_dataset=train_dataset,
            loss=loss,
        )
        trainer.train()

        # Save the best model at my output path
        model.save_pretrained("my/path")
        ```

??? note "CrossEncoder.fit(max_grad_norm)"

    === "v3.x"

        ```python
        ...

        # Finetune the model
        model.fit(
            train_dataloader=train_dataloader,
            max_grad_norm=1,
        )
        ```

    === "v4.x (recommended)"

        ```python
        ...

        # Prepare the Training Arguments
        args = CrossEncoderTrainingArguments(
            max_grad_norm=1,
        )

        # Finetune the model
        trainer = CrossEncoderTrainer(
            model=model,
            args=args,
            train_dataset=train_dataset,
            loss=loss,
        )
        trainer.train()
        ```

??? note "CrossEncoder.fit(use_amp)"

    === "v3.x"

        ```python
        ...

        # Finetune the model
        model.fit(
            train_dataloader=train_dataloader,
            use_amp=True,
        )
        ```

    === "v4.x (recommended)"

        ```python
        ...

        # Prepare the Training Arguments
        args = CrossEncoderTrainingArguments(
            fp16=True,
            bf16=False, # If your GPU supports it, you can also use bf16 instead
        )

        # Finetune the model
        trainer = CrossEncoderTrainer(
            model=model,
            args=args,
            train_dataset=train_dataset,
            loss=loss,
        )
        trainer.train()
        ```

??? note "CrossEncoder.fit(callback)"

    === "v3.x"

        ```python
        ...

        def printer_callback(score, epoch, steps):
            print(f"Score: {score:.4f} at epoch {epoch:d}, step {steps:d}")

        # Finetune the model
        model.fit(
            train_dataloader=train_dataloader,
            callback=printer_callback,
        )
        ```

    === "v4.x (recommended)"

        ```python
        from transformers import TrainerCallback

        ...

        class PrinterCallback(TrainerCallback):
            # Subclass any method from https://huggingface.co/docs/transformers/main_classes/callback#transformers.TrainerCallback
            def on_evaluate(self, args, state, control, metrics=None, **kwargs):
                print(f"Metrics: {metrics} at epoch {state.epoch:d}, step {state.global_step:d}")

        printer_callback = PrinterCallback()

        # Finetune the model
        trainer = CrossEncoderTrainer(
            model=model,
            train_dataset=train_dataset,
            loss=loss,
            callbacks=[printer_callback],
        )
        trainer.train()
        ```

??? note "CrossEncoder.fit(show_progress_bar)"

    === "v3.x"

        ```python
        ...

        # Finetune the model
        model.fit(
            train_dataloader=train_dataloader,
            show_progress_bar=True,
        )
        ```

    === "v4.x (recommended)"

        ```python
        ...

        # Prepare the Training Arguments
        args = CrossEncoderTrainingArguments(
            disable_tqdm=False,
        )

        # Finetune the model
        trainer = CrossEncoderTrainer(
            model=model,
            args=args,
            train_dataset=train_dataset,
            loss=loss,
        )
        trainer.train()
        ```

!!! note

    이전 [`CrossEncoder.fit`](https://www.sbert.net/docs/package_reference/cross_encoder/model.html#sentence_transformers.cross_encoder.model.CrossEncoder.fit) 메서드는 약하게 사용 중단되었을 뿐 여전히 동작합니다. 이제 내부적으로 새로운 [`CrossEncoderTrainer`](https://www.sbert.net/docs/package_reference/cross_encoder/trainer.html#sentence_transformers.cross_encoder.trainer.CrossEncoderTrainer)를 사용합니다.


### CrossEncoder 평가기 마이그레이션

| v3.x | v4.x(권장) |
| --- | --- |
| `CEBinaryAccuracyEvaluator` | 같은 입력과 출력을 사용하는 포괄적인 평가기인 [`CrossEncoderClassificationEvaluator`](https://www.sbert.net/docs/package_reference/cross_encoder/evaluation.html#sentence_transformers.cross_encoder.evaluation.CrossEncoderClassificationEvaluator)를 사용하세요. |
| `CEBinaryClassificationEvaluator` | 같은 입력과 출력을 사용하는 포괄적인 평가기인 [`CrossEncoderClassificationEvaluator`](https://www.sbert.net/docs/package_reference/cross_encoder/evaluation.html#sentence_transformers.cross_encoder.evaluation.CrossEncoderClassificationEvaluator)를 사용하세요. |
| `CECorrelationEvaluator` | [`CrossEncoderCorrelationEvaluator`](https://www.sbert.net/docs/package_reference/cross_encoder/evaluation.html#sentence_transformers.cross_encoder.evaluation.CrossEncoderCorrelationEvaluator)를 사용하세요. 이 평가기는 이름이 바뀌었습니다. |
| `CEF1Evaluator` | 같은 입력과 출력을 사용하는 포괄적인 평가기인 [`CrossEncoderClassificationEvaluator`](https://www.sbert.net/docs/package_reference/cross_encoder/evaluation.html#sentence_transformers.cross_encoder.evaluation.CrossEncoderClassificationEvaluator)를 사용하세요. |
| `CESoftmaxAccuracyEvaluator` | 같은 입력과 출력을 사용하는 포괄적인 평가기인 [`CrossEncoderClassificationEvaluator`](https://www.sbert.net/docs/package_reference/cross_encoder/evaluation.html#sentence_transformers.cross_encoder.evaluation.CrossEncoderClassificationEvaluator)를 사용하세요. |
| `CERerankingEvaluator` | [`CrossEncoderRerankingEvaluator`](https://www.sbert.net/docs/package_reference/cross_encoder/evaluation.html#sentence_transformers.cross_encoder.evaluation.CrossEncoderRerankingEvaluator)로 이름 변경. 이 평가기는 이름이 바뀌었습니다 |

!!! note

    이전 평가기도 여전히 동작하며, 새 평가기로 업데이트하라는 경고만 표시합니다.


## v2.x에서 v3.x로 마이그레이션하기

Sentence Transformers v3 릴리스는 [`SentenceTransformer`](https://www.sbert.net/docs/package_reference/sentence_transformer/model.html#sentence_transformers.sentence_transformer.model.SentenceTransformer) 임베딩 모델의 학습을 리팩터링해 [`SentenceTransformer.fit`](https://www.sbert.net/docs/package_reference/sentence_transformer/model.html#sentence_transformers.sentence_transformer.model.SentenceTransformer.fit)을 [`SentenceTransformerTrainer`](https://www.sbert.net/docs/package_reference/sentence_transformer/trainer.html#sentence_transformers.sentence_transformer.trainer.SentenceTransformerTrainer)와 [`SentenceTransformerTrainingArguments`](https://www.sbert.net/docs/package_reference/sentence_transformer/training_args.html#sentence_transformers.sentence_transformer.training_args.SentenceTransformerTrainingArguments)로 대체했습니다. 이 업데이트는 [`SentenceTransformer.fit`](https://www.sbert.net/docs/package_reference/sentence_transformer/model.html#sentence_transformers.sentence_transformer.model.SentenceTransformer.fit)을 약하게 사용 중단했습니다. 즉, 여전히 동작하지만 새로운 v3.x 학습 형식으로 전환하는 것이 좋습니다. 내부적으로 이 메서드는 이제 새 트레이너를 사용합니다.

!!! warning

    [`SentenceTransformer.fit`](https://www.sbert.net/docs/package_reference/sentence_transformer/model.html#sentence_transformers.sentence_transformer.model.SentenceTransformer.fit)을 사용하는 코드가 없다면 v2.x에서 v3.x로 업데이트하기 위해 코드를 변경할 필요가 없습니다.

    사용하는 코드가 있다면 여전히 동작하지만, 더 많은 학습 인수와 기능을 사용할 수 있는 새로운 v3.x 학습 형식으로 전환하는 것이 좋습니다. 자세한 내용은 [학습 개요](sentence_transformer/training_overview.md)를 참고하세요.

**이전 학습 흐름과 새 학습 흐름**

=== "v2.x"

    ```python
    from sentence_transformers import SentenceTransformer, InputExample, losses
    from torch.utils.data import DataLoader

    # 1. Define the model. Either from scratch of by loading a pre-trained model
    model = SentenceTransformer("microsoft/mpnet-base")

    # 2. Define your train examples. You need more than just two examples...
    train_examples = [
        InputExample(texts=[
            "A person on a horse jumps over a broken down airplane.",
            "A person is outdoors, on a horse.",
            "A person is at a diner, ordering an omelette.",
        ]),
        InputExample(texts=[
            "Children smiling and waving at camera",
            "There are children present",
            "The kids are frowning",
        ]),
    ]
    train_dataloader = DataLoader(train_examples, shuffle=True, batch_size=16)

    # 3. Define a loss function
    train_loss = losses.MultipleNegativesRankingLoss(model)

    # 4. Finetune the model
    model.fit(
        train_objectives=[(train_dataloader, train_loss)],
        epochs=1,
        warmup_steps=100,
    )

    # 5. Save the trained model
    model.save_pretrained("models/mpnet-base-all-nli")
    ```

=== "v3.x (recommended)"

    ```python
    from datasets import load_dataset
    from sentence_transformers import SentenceTransformer, SentenceTransformerTrainer
    from sentence_transformers.sentence_transformer.losses import MultipleNegativesRankingLoss

    # 1. Define the model. Either from scratch of by loading a pre-trained model
    model = SentenceTransformer("microsoft/mpnet-base")

    # 2. Load a dataset to finetune on
    dataset = load_dataset("sentence-transformers/all-nli", "triplet")
    train_dataset = dataset["train"].select(range(10_000))
    eval_dataset = dataset["dev"].select(range(1_000))

    # 3. Define a loss function
    loss = MultipleNegativesRankingLoss(model)

    # 4. Create a trainer & train
    trainer = SentenceTransformerTrainer(
        model=model,
        train_dataset=train_dataset,
        eval_dataset=eval_dataset,
        loss=loss,
    )
    trainer.train()

    # 5. Save the trained model
    model.save_pretrained("models/mpnet-base-all-nli")
    # model.push_to_hub("mpnet-base-all-nli")
    ```


### `SentenceTransformer.fit`의 개별 매개변수 마이그레이션

??? note "SentenceTransformer.fit(train_objectives)"

    === "v2.x"

        ```python
        from sentence_transformers import SentenceTransformer, InputExample, losses
        from torch.utils.data import DataLoader

        # Define a training dataloader
        train_examples = [
            InputExample(texts=[
                "A person on a horse jumps over a broken down airplane.",
                "A person is outdoors, on a horse.",
                "A person is at a diner, ordering an omelette.",
            ]),
            InputExample(texts=[
                "Children smiling and waving at camera",
                "There are children present",
                "The kids are frowning",
            ]),
        ]
        train_dataloader = DataLoader(train_examples, shuffle=True, batch_size=16)

        # Define a loss function
        train_loss = losses.MultipleNegativesRankingLoss(model)

        # Finetune the model
        model.fit(train_objectives=[(train_dataloader, train_loss)])
        ```

    === "v3.x (recommended)"

        ```python
        from datasets import Dataset
        from sentence_transformers import SentenceTransformer, SentenceTransformerTrainer
        from sentence_transformers.sentence_transformer.losses import MultipleNegativesRankingLoss

        # Define a training dataset
        train_examples = [
            {
                "anchor": "A person on a horse jumps over a broken down airplane.",
                "positive": "A person is outdoors, on a horse.",
                "negative": "A person is at a diner, ordering an omelette.",
            },
            {
                "anchor": "Children smiling and waving at camera",
                "positive": "There are children present",
                "negative": "The kids are frowning",
            },
        ]
        train_dataset = Dataset.from_list(train_examples)

        # Define a loss function
        loss = MultipleNegativesRankingLoss(model)

        # Finetune the model
        trainer = SentenceTransformerTrainer(
            model=model,
            train_dataset=train_dataset,
            loss=loss,
        )
        trainer.train()
        ```

??? note "SentenceTransformer.fit(evaluator)"

    === "v2.x"

        ```python
        ...

        # Load an evaluator
        evaluator = NanoBEIREvaluator()

        # Finetune with an evaluator
        model.fit(
            train_objectives=[(train_dataloader, train_loss)],
            evaluator=evaluator,
        )
        ```

    === "v3.x (recommended)"

        ```python
        # Load an evaluator
        evaluator = NanoBEIREvaluator()

        # Finetune with an evaluator
        trainer = SentenceTransformerTrainer(
            model=model,
            train_dataset=train_dataset,
            eval_dataset=eval_dataset,
            loss=loss,
            evaluator=evaluator,
        )
        trainer.train()
        ```

??? note "SentenceTransformer.fit(epochs)"

    === "v2.x"

        ```python
        ...

        # Finetune the model
        model.fit(
            train_objectives=[(train_dataloader, train_loss)],
            epochs=1,
        )
        ```

    === "v3.x (recommended)"

        ```python
        ...

        # Prepare the Training Arguments
        args = SentenceTransformerTrainingArguments(
            num_train_epochs=1,
        )

        # Finetune the model
        trainer = SentenceTransformerTrainer(
            model=model,
            args=args,
            train_dataset=train_dataset,
            loss=loss,
        )
        trainer.train()
        ```

??? note "SentenceTransformer.fit(steps_per_epoch)"

    === "v2.x"

        ```python
        ...

        # Finetune the model
        model.fit(
            train_objectives=[(train_dataloader, train_loss)],
            steps_per_epoch=1000,
        )
        ```

    === "v3.x (recommended)"

        ```python
        ...

        # Prepare the Training Arguments
        args = SentenceTransformerTrainingArguments(
            max_steps=1000, # Note: max_steps is across all epochs, not per epoch
        )

        # Finetune the model
        trainer = SentenceTransformerTrainer(
            model=model,
            args=args,
            train_dataset=train_dataset,
            loss=loss,
        )
        trainer.train()
        ```

??? note "SentenceTransformer.fit(scheduler)"

    === "v2.x"

        ```python
        ...

        # Finetune the model
        model.fit(
            train_objectives=[(train_dataloader, train_loss)],
            scheduler="WarmupLinear",
        )
        ```

    === "v3.x (recommended)"

        ```python
        ...

        # Prepare the Training Arguments
        args = SentenceTransformerTrainingArguments(
            # See https://huggingface.co/docs/transformers/main_classes/optimizer_schedules#transformers.SchedulerType
            lr_scheduler_type="linear"
        )

        # Finetune the model
        trainer = SentenceTransformerTrainer(
            model=model,
            args=args,
            train_dataset=train_dataset,
            loss=loss,
        )
        trainer.train()
        ```

??? note "SentenceTransformer.fit(warmup_steps)"

    === "v2.x"

        ```python
        ...

        # Finetune the model
        model.fit(
            train_objectives=[(train_dataloader, train_loss)],
            warmup_steps=1000,
        )
        ```

    === "v3.x (recommended)"

        ```python
        ...

        # Prepare the Training Arguments
        args = SentenceTransformerTrainingArguments(
            warmup_steps=1000,
        )

        # Finetune the model
        trainer = SentenceTransformerTrainer(
            model=model,
            args=args,
            train_dataset=train_dataset,
            loss=loss,
        )
        trainer.train()
        ```

??? note "SentenceTransformer.fit(optimizer_class, optimizer_params)"

    === "v2.x"

        ```python
        ...

        # Finetune the model
        model.fit(
            train_objectives=[(train_dataloader, train_loss)],
            optimizer_class=torch.optim.AdamW,
            optimizer_params={"eps": 1e-7},
        )
        ```

    === "v3.x (recommended)"

        ```python
        ...

        # Prepare the Training Arguments
        args = SentenceTransformerTrainingArguments(
            # See https://github.com/huggingface/transformers/blob/main/src/transformers/training_args.py
            optim="adamw_torch",
            optim_args={"eps": 1e-7},
        )

        # Finetune the model
        trainer = SentenceTransformerTrainer(
            model=model,
            args=args,
            train_dataset=train_dataset,
            loss=loss,
        )
        trainer.train()
        ```

??? note "SentenceTransformer.fit(weight_decay)"

    === "v2.x"

        ```python
        ...

        # Finetune the model
        model.fit(
            train_objectives=[(train_dataloader, train_loss)],
            weight_decay=0.02,
        )
        ```

    === "v3.x (recommended)"

        ```python
        ...

        # Prepare the Training Arguments
        args = SentenceTransformerTrainingArguments(
            weight_decay=0.02,
        )

        # Finetune the model
        trainer = SentenceTransformerTrainer(
            model=model,
            args=args,
            train_dataset=train_dataset,
            loss=loss,
        )
        trainer.train()
        ```

??? note "SentenceTransformer.fit(evaluation_steps)"

    === "v2.x"

        ```python
        ...

        # Finetune the model
        model.fit(
            train_objectives=[(train_dataloader, train_loss)],
            evaluator=evaluator,
            evaluation_steps=1000,
        )
        ```

    === "v3.x (recommended)"

        ```python
        ...

        # Prepare the Training Arguments
        args = SentenceTransformerTrainingArguments(
            eval_strategy="steps",
            eval_steps=1000,
        )

        # Finetune the model
        # Note: You need an eval_dataset and/or evaluator to evaluate
        trainer = SentenceTransformerTrainer(
            model=model,
            args=args,
            train_dataset=train_dataset,
            eval_dataset=eval_dataset,
            loss=loss,
            evaluator=evaluator,
        )
        trainer.train()
        ```

??? note "SentenceTransformer.fit(output_path, save_best_model)"

    === "v2.x"

        ```python
        ...

        # Finetune the model
        model.fit(
            train_objectives=[(train_dataloader, train_loss)],
            evaluator=evaluator,
            output_path="my/path",
            save_best_model=True,
        )
        ```

    === "v3.x (recommended)"

        ```python
        ...

        # Prepare the Training Arguments
        args = SentenceTransformerTrainingArguments(
            load_best_model_at_end=True,
            metric_for_best_model="all_nli_cosine_accuracy", # E.g. `evaluator.primary_metric`
        )

        # Finetune the model
        trainer = SentenceTransformerTrainer(
            model=model,
            args=args,
            train_dataset=train_dataset,
            loss=loss,
        )
        trainer.train()

        # Save the best model at my output path
        model.save_pretrained("my/path")
        ```

??? note "SentenceTransformer.fit(max_grad_norm)"

    === "v2.x"

        ```python
        ...

        # Finetune the model
        model.fit(
            train_objectives=[(train_dataloader, train_loss)],
            max_grad_norm=1,
        )
        ```

    === "v3.x (recommended)"

        ```python
        ...

        # Prepare the Training Arguments
        args = SentenceTransformerTrainingArguments(
            max_grad_norm=1,
        )

        # Finetune the model
        trainer = SentenceTransformerTrainer(
            model=model,
            args=args,
            train_dataset=train_dataset,
            loss=loss,
        )
        trainer.train()
        ```

??? note "SentenceTransformer.fit(use_amp)"

    === "v2.x"

        ```python
        ...

        # Finetune the model
        model.fit(
            train_objectives=[(train_dataloader, train_loss)],
            use_amp=True,
        )
        ```

    === "v3.x (recommended)"

        ```python
        ...

        # Prepare the Training Arguments
        args = SentenceTransformerTrainingArguments(
            fp16=True,
            bf16=False, # If your GPU supports it, you can also use bf16 instead
        )

        # Finetune the model
        trainer = SentenceTransformerTrainer(
            model=model,
            args=args,
            train_dataset=train_dataset,
            loss=loss,
        )
        trainer.train()
        ```

??? note "SentenceTransformer.fit(callback)"

    === "v2.x"

        ```python
        ...

        def printer_callback(score, epoch, steps):
            print(f"Score: {score:.4f} at epoch {epoch:d}, step {steps:d}")

        # Finetune the model
        model.fit(
            train_objectives=[(train_dataloader, train_loss)],
            callback=printer_callback,
        )
        ```

    === "v3.x (recommended)"

        ```python
        from transformers import TrainerCallback

        ...

        class PrinterCallback(TrainerCallback):
            # Subclass any method from https://huggingface.co/docs/transformers/main_classes/callback#transformers.TrainerCallback
            def on_evaluate(self, args, state, control, metrics=None, **kwargs):
                print(f"Metrics: {metrics} at epoch {state.epoch:d}, step {state.global_step:d}")

        printer_callback = PrinterCallback()

        # Finetune the model
        trainer = SentenceTransformerTrainer(
            model=model,
            train_dataset=train_dataset,
            loss=loss,
            callbacks=[printer_callback],
        )
        trainer.train()
        ```

??? note "SentenceTransformer.fit(show_progress_bar)"

    === "v2.x"

        ```python
        ...

        # Finetune the model
        model.fit(
            train_objectives=[(train_dataloader, train_loss)],
            show_progress_bar=True,
        )
        ```

    === "v3.x (recommended)"

        ```python
        ...

        # Prepare the Training Arguments
        args = SentenceTransformerTrainingArguments(
            disable_tqdm=False,
        )

        # Finetune the model
        trainer = SentenceTransformerTrainer(
            model=model,
            args=args,
            train_dataset=train_dataset,
            loss=loss,
        )
        trainer.train()
        ```

??? note "SentenceTransformer.fit(checkpoint_path, checkpoint_save_steps, checkpoint_save_total_limit)"

    === "v2.x"

        ```python
        ...

        # Finetune the model
        model.fit(
            train_objectives=[(train_dataloader, train_loss)],
            checkpoint_path="checkpoints",
            checkpoint_save_steps=5000,
            checkpoint_save_total_limit=2,
        )
        ```

    === "v3.x (recommended)"

        ```python
        ...

        # Prepare the Training Arguments
        args = SentenceTransformerTrainingArguments(
            eval_strategy="steps",
            eval_steps=5000,
            save_strategy="steps",
            save_steps=5000,
            save_total_limit=2,
        )

        # Finetune the model
        # Note: You need an eval_dataset and/or evaluator to checkpoint
        trainer = SentenceTransformerTrainer(
            model=model,
            args=args,
            train_dataset=train_dataset,
            eval_dataset=eval_dataset,
            loss=loss,
        )
        trainer.train()
        ```


### `SentenceTransformer.fit`에서 사용하던 사용자 지정 Dataset과 DataLoader 마이그레이션

| v2.x | v3.x(권장) |
| --- | --- |
| `ParallelSentencesDataset` | [`Dataset`](https://huggingface.co/docs/datasets/main/en/package_reference/main_classes#datasets.Dataset)을 직접 만들고 임베딩용 `label` 열을 추가합니다. 또는 미리 제공하는 [병렬 문장 데이터세트](https://huggingface.co/collections/sentence-transformers/parallel-sentences-datasets-6644d644123d31ba5b1c8785) 중 하나를 불러오는 것도 고려해 보세요. |
| `SentenceLabelDataset` | [`Dataset`](https://huggingface.co/docs/datasets/main/en/package_reference/main_classes#datasets.Dataset)을 불러오거나 만들고 `SentenceTransformerTrainingArguments(batch_sampler=BatchSamplers.GROUP_BY_LABEL)`을 사용합니다([`GroupByLabelBatchSampler`](https://www.sbert.net/docs/package_reference/base/sampler.html#sentence_transformers.base.sampler.GroupByLabelBatchSampler) 사용). 서로 다른 레이블이 최소 2개, 레이블마다 샘플이 최소 2개 있도록 각 배치를 구성합니다. BatchTripletLosses에 권장됩니다. |
| `DenoisingAutoEncoderDataset` | [`Dataset.map`](https://huggingface.co/docs/datasets/main/en/package_reference/main_classes#datasets.Dataset.map) 등을 사용해 텍스트가 있는 [`Dataset`](https://huggingface.co/docs/datasets/main/en/package_reference/main_classes#datasets.Dataset)에 노이즈가 있는 텍스트 열을 직접 추가합니다. |
| `NoDuplicatesDataLoader` | [`Dataset`](https://huggingface.co/docs/datasets/main/en/package_reference/main_classes#datasets.Dataset)을 불러오거나 만들고 `SentenceTransformerTrainingArguments(batch_sampler=BatchSamplers.NO_DUPLICATES)`를 사용합니다([`NoDuplicatesBatchSampler`](https://www.sbert.net/docs/package_reference/base/sampler.html#sentence_transformers.base.sampler.NoDuplicatesBatchSampler) 사용). [`MultipleNegativesRankingLoss`](https://www.sbert.net/docs/package_reference/sentence_transformer/losses.html#sentence_transformers.sentence_transformer.losses.MultipleNegativesRankingLoss)에 권장됩니다. |
