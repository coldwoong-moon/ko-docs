<!-- 원문: https://www.sbert.net/examples/sentence_transformer/training/peft/README.html | Sentence Transformers 6.3.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# PEFT 어댑터로 학습하기

Sentence Transformers는 [PEFT](https://huggingface.co/docs/peft/en/index)(매개변수 효율적 파인튜닝, Parameter-Efficient Fine-Tuning)와 통합되어 있어, 모델 매개변수를 모두 파인튜닝하지 않고도 임베딩 모델을 파인튜닝할 수 있습니다. PEFT 방법을 사용하면 전체 모델 파인튜닝에 비해 성능을 약간만 잃으면서 (추가된) 모델 매개변수의 일부만 파인튜닝합니다.

긴 컨텍스트와 추가 최적화를 갖춘 고처리량 LoRA/QLoRA 학습에는 `FastSentenceTransformer`를 통해 Sentence Transformers 위에 구축된 [Unsloth 기반 학습 예제](../unsloth/README.md)를 사용할 수도 있습니다.

PEFT 어댑터 모델은 다른 모델과 똑같이 불러올 수 있습니다. 예를 들어 [tomaarsen/bert-base-uncased-gooaq-peft](https://huggingface.co/tomaarsen/bert-base-uncased-gooaq-peft)에는 `model.safetensors`가 없고 아주 작은 `adapter_model.safetensors`만 있습니다.

```python
from sentence_transformers import SentenceTransformer

# Download from the 🤗 Hub
model = SentenceTransformer("tomaarsen/bert-base-uncased-gooaq-peft")
# Run inference
sentences = [
    "is toprol xl the same as metoprolol?",
    "Metoprolol succinate is also known by the brand name Toprol XL. It is the extended-release form of metoprolol. Metoprolol succinate is approved to treat high blood pressure, chronic chest pain, and congestive heart failure.",
    "Metoprolol starts to work after about 2 hours, but it can take up to 1 week to fully take effect. You may not feel any different when you take metoprolol, but this doesn't mean it's not working. It's important to keep taking your medicine"
]
embeddings = model.encode(sentences)
print(embeddings.shape)
# [3, 768]

# Get the similarity scores for the embeddings
similarities = model.similarity(embeddings[0], embeddings[1:])
print(similarities)
# tensor([[0.7913, 0.4976]])
```

## 호환 메서드

[`SentenceTransformer`](https://www.sbert.net/docs/package_reference/sentence_transformer/model.html#sentence_transformers.sentence_transformer.model.SentenceTransformer)는 PEFT 어댑터를 다루는 메서드 7개를 지원합니다.

> - [`add_adapter()`](https://www.sbert.net/docs/package_reference/sentence_transformer/model.html#sentence_transformers.sentence_transformer.model.SentenceTransformer.add_adapter): 학습을 위해 현재 모델에 새 어댑터를 추가합니다.
> - [`load_adapter()`](https://www.sbert.net/docs/package_reference/sentence_transformer/model.html#sentence_transformers.sentence_transformer.model.SentenceTransformer.load_adapter): 파일이나 Hugging Face Hub 저장소에서 어댑터 가중치를 불러옵니다.
> - [`active_adapters()`](https://www.sbert.net/docs/package_reference/sentence_transformer/model.html#sentence_transformers.sentence_transformer.model.SentenceTransformer.active_adapters): 현재 활성화된 어댑터를 가져옵니다.
> - [`set_adapter()`](https://www.sbert.net/docs/package_reference/sentence_transformer/model.html#sentence_transformers.sentence_transformer.model.SentenceTransformer.set_adapter): 모델이 특정 어댑터를 사용하고 다른 어댑터는 모두 비활성화하도록 합니다.
> - [`enable_adapters()`](https://www.sbert.net/docs/package_reference/sentence_transformer/model.html#sentence_transformers.sentence_transformer.model.SentenceTransformer.enable_adapters): 모든 어댑터를 활성화합니다.
> - [`disable_adapters()`](https://www.sbert.net/docs/package_reference/sentence_transformer/model.html#sentence_transformers.sentence_transformer.model.SentenceTransformer.disable_adapters): 모든 어댑터를 비활성화합니다.
> - [`get_adapter_state_dict()`](https://www.sbert.net/docs/package_reference/sentence_transformer/model.html#sentence_transformers.sentence_transformer.model.SentenceTransformer.get_adapter_state_dict): 가중치가 있는 어댑터 상태 딕셔너리를 가져옵니다.
> - [`delete_adapter()`](https://www.sbert.net/docs/package_reference/sentence_transformer/model.html#sentence_transformers.sentence_transformer.model.SentenceTransformer.delete_adapter): 모델에서 어댑터를 삭제합니다.


## 새 어댑터 추가하기

모델에 새 어댑터를 추가하려면 초기화된 Sentence Transformer 모델에서 `PeftConfig`(의 서브클래스)로 [`add_adapter()`](https://www.sbert.net/docs/package_reference/sentence_transformer/model.html#sentence_transformers.sentence_transformer.model.SentenceTransformer.add_adapter)를 호출하기만 하면 됩니다. 다음 예제에서는 `LoraConfig` 인스턴스를 사용합니다.


```python
from sentence_transformers import SentenceTransformer

# 1. Load a model to finetune with 2. (Optional) model card data
# Loading in fp32 is preferred for training if your memory can handle it
model = SentenceTransformer(
    "sentence-transformers/all-MiniLM-L6-v2",
    model_card_data=SentenceTransformerModelCardData(
        language="en",
        license="apache-2.0",
        model_name="all-MiniLM-L6-v2 adapter finetuned on GooAQ pairs",
    ),
    model_kwargs={"torch_dtype": "float32"},
)

# 3. Create a LoRA adapter for the model & add it
peft_config = LoraConfig(
    task_type=TaskType.FEATURE_EXTRACTION,
    inference_mode=False,
    r=64,
    lora_alpha=128,
    lora_dropout=0.1,
)
model.add_adapter(peft_config)

# Proceed as usual... See https://sbert.net/docs/sentence_transformer/training_overview.html
```

## 사전 학습된 어댑터 불러오기

[google-bert/bert-base-uncased](https://huggingface.co/google-bert/bert-base-uncased) 베이스 모델 위에 [tomaarsen/bert-base-uncased-gooaq-peft](https://huggingface.co/tomaarsen/bert-base-uncased-gooaq-peft)라는 작은 어댑터 모델을 만들었습니다.

`adapter_model.safetensors`는 9.44MB로, 베이스 모델의 `model.safetensors` 크기의 2.14%에 불과합니다. 이런 어댑터 모델을 불러오려면 다음과 같이 어댑터를 직접 불러올 수 있습니다.

```python
from sentence_transformers import SentenceTransformer

model = SentenceTransformer("tomaarsen/bert-base-uncased-gooaq-peft")
embeddings = model.encode(["This is an example sentence", "Each sentence is converted"])
print(embeddings.shape)
# (2, 768)
```

또는 베이스 모델을 불러온 다음 어댑터를 불러와 넣을 수 있습니다.

```python
from sentence_transformers import SentenceTransformer

model = SentenceTransformer("google-bert/bert-base-uncased")
model.load_adapter("tomaarsen/bert-base-uncased-gooaq-peft")
embeddings = model.encode(["This is an example sentence", "Each sentence is converted"])
print(embeddings.shape)
# (2, 768)
```

대부분의 경우 모델이 어댑터 모델인지와 관계없이 동작하는 첫 번째 방법이 가장 쉽습니다.

## 학습 스크립트

PEFT를 Sentence Transformers와 함께 사용하는 전체 예제는 다음 예제 파일을 참고하세요.

- **[training_gooaq_lora.py](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/examples/sentence_transformer/training/peft/training_gooaq_lora.py)**: 뛰어난 MultipleNegativesRankingLoss를 사용해 GooAQ 질문-답변 데이터세트로 [google-bert/bert-base-uncased](https://huggingface.co/google-bert/bert-base-uncased)를 파인튜닝하는 간단한 레시피이며, PEFT의 [LoRA 어댑터](https://huggingface.co/docs/peft/en/package_reference/lora)를 사용하도록 바꾼 것입니다.

이 스크립트로 [tomaarsen/bert-base-uncased-gooaq-peft](https://huggingface.co/tomaarsen/bert-base-uncased-gooaq-peft)를 학습했으며, NanoBEIR 벤치마크에서 NDCG@10 0.4705를 달성했습니다. 전체 모델 파인튜닝을 사용하도록 수정한 스크립트로 NDCG@10 0.4728을 기록한 [tomaarsen/bert-base-uncased-gooaq](https://huggingface.co/tomaarsen/bert-base-uncased-gooaq)보다 아주 조금 뒤처질 뿐입니다.

Unsloth와 `FastSentenceTransformer`로 구현한 비슷한 GooAQ 레시피는 [training_gooaq_unsloth.py](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/examples/sentence_transformer/training/unsloth/training_gooaq_unsloth.py)를 참고하세요. `google/embeddinggemma-300m`과 MIRIAD를 사용하는 더 큰 의료 검색 예제는 [training_medical_unsloth.py](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/examples/sentence_transformer/training/unsloth/training_medical_unsloth.py)를 참고하세요.
