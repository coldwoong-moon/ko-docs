<!-- 원문: https://www.sbert.net/examples/sentence_transformer/training/unsloth/README.html | Sentence Transformers 6.3.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Unsloth로 학습하기

Sentence Transformers는 [Unsloth](https://unsloth.ai/docs)와 통합됩니다. Unsloth는 인코더 방식 모델(많은 Sentence Transformers 체크포인트 포함)을 빠르고 메모리 효율적으로 파인튜닝하는 데 중점을 둔 오픈 소스 학습 프레임워크입니다. Unsloth는 VRAM 사용량을 낮게 유지하면서 높은 처리량과 긴 컨텍스트로 임베딩, 분류기, BERT, 리랭커 모델을 학습할 수 있습니다.

이 디렉터리에는 Unsloth를 Sentence Transformers와 함께 사용하는 예제가 있습니다. Sentence Transformers 위에 직접 구축된 더 일반적인 PEFT 기반 어댑터 워크플로를 찾고 있다면 [PEFT 학습 README](../peft/README.md)를 참고하세요.

Unsloth는 Hugging Face `sentence-transformers` 위에 구축되어 Qwen3-Embedding, EmbeddingGemma, BERT 등 Sentence Transformers와 호환되는 대부분의 모델을 지원합니다. `google/embeddinggemma-300m` 같은 모델은 VRAM이 3GB에 불과한 GPU에서도 파인튜닝할 수 있으며, 그런 다음 Sentence Transformers, Transformers, LangChain, LlamaIndex, Haystack, Txtai, vLLM, llama.cpp, TEI, FAISS/벡터 DB 등 어디서나 사용할 수 있습니다.

## 이 저장소의 예제

다음 스크립트는 Sentence Transformers 모델의 Unsloth 기반 파인튜닝을 보여 줍니다.

- [training_gooaq_unsloth.py](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/examples/sentence_transformer/training/unsloth/training_gooaq_unsloth.py): `CachedMultipleNegativesRankingLoss`와 NanoBEIR 평가를 사용하고, `FastSentenceTransformer`와 LoRA 어댑터로 GooAQ 질문-답변 데이터세트에서 BERT 방식 인코더를 파인튜닝합니다.
- [training_medical_unsloth.py](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/examples/sentence_transformer/training/unsloth/training_medical_unsloth.py): LoRA, InformationRetrievalEvaluator, LoRA별 오버헤드에 대한 GPU 메모리 추적을 사용해 MIRIAD 의료 검색 데이터세트로 `google/embeddinggemma-300m`을 파인튜닝합니다.

Unsloth에 의존하지 않는 PEFT 기반 학습은 다음을 참고하세요.

- [어댑터를 사용한 PEFT 학습](../peft/README.md): `training_gooaq_lora.py` 같은 예제가 있는, Sentence Transformers의 네이티브 PEFT 통합(LoRA 및 기타 어댑터 유형).

## Unsloth Colab 노트북

Unsloth 프로젝트는 자체 학습 파이프라인을 Sentence Transformers와 호환되는 모델과 결합한 여러 Colab 노트북을 관리합니다.

- [EmbeddingGemma (300M)](https://colab.research.google.com/github/unslothai/notebooks/blob/main/nb/EmbeddingGemma_(300M).ipynb)
- [Qwen3-Embedding 4B](https://colab.research.google.com/github/unslothai/notebooks/blob/main/nb/Qwen3_Embedding_(4B).ipynb) • [0.6B](https://colab.research.google.com/github/unslothai/notebooks/blob/main/nb/Qwen3_Embedding_(0_6B).ipynb)
- [BGE M3](https://colab.research.google.com/github/unslothai/notebooks/blob/main/nb/BGE_M3.ipynb)
- [ModernBERT-large](https://colab.research.google.com/github/unslothai/notebooks/blob/main/nb/ModernBert.ipynb)
- [All-MiniLM-L6-v2](https://colab.research.google.com/github/unslothai/notebooks/blob/main/nb/All_MiniLM_L6_v2.ipynb)
- [GTE ModernBert](https://colab.research.google.com/github/unslothai/notebooks/blob/main/nb/ModernBert.ipynb)

## FastSentenceTransformer로 파인튜닝하기

Sentence Transformers용 Unsloth 통합의 중심은 `FastSentenceTransformer`입니다. 이 클래스는 일반적인 Sentence Transformers API를 그대로 따르면서 최적화된 학습 경로를 추가합니다. `modules.json`이 없는 모델에서는 기본 Sentence Transformers 풀링 모듈로 대체합니다. 사용자 지정 헤드나 표준이 아닌 풀링을 사용한다면 만들어진 임베딩을 다시 확인하세요.

`FastSentenceTransformer`의 주요 저장/푸시 메서드는 다음과 같습니다.

- `save_pretrained()`: LoRA 어댑터를 로컬 폴더에 저장합니다.
- `save_pretrained_merged()`: 병합된 모델(베이스 모델 + 어댑터)을 로컬 폴더에 저장합니다.
- `push_to_hub()`: LoRA 어댑터를 Hugging Face Hub에 푸시합니다.
- `push_to_hub_merged()`: 병합된 모델을 Hugging Face Hub에 푸시합니다.

중요한 세부 사항이 하나 있습니다. `FastSentenceTransformer`로 추론용 모델을 불러올 때는 `for_inference=True`를 전달해야 합니다.

```python
from unsloth import FastSentenceTransformer

model = FastSentenceTransformer.from_pretrained(
    "sentence-transformers/all-MiniLM-L6-v2",
    for_inference=True,
)
```

Hugging Face Hub 인증을 위해 Hub 메서드를 호출하기 전에 같은 환경에서 다음을 실행할 수 있습니다.

```bash
hf auth login
```

그런 다음에는 `push_to_hub()`와 `push_to_hub_merged()`에 토큰 인수를 명시할 필요가 없습니다.

## 추론과 배포

Unsloth로 모델을 파인튜닝한 뒤에는 Sentence Transformers나 호환되는 다른 스택으로 다시 불러와 평소처럼 추론을 실행할 수 있습니다. 예를 들어 LoRA 어댑터를 Hub에 푸시했다면 다음과 같이 할 수 있습니다.

```python
from sentence_transformers import SentenceTransformer

model = SentenceTransformer("<your-unsloth-finetuned-model>")

query = "Which planet is known as the Red Planet?"
documents = [
    "Venus is often called Earth's twin because of its similar size and proximity.",
    "Mars, known for its reddish appearance, is often referred to as the Red Planet.",
    "Jupiter, the largest planet in our solar system, has a prominent red spot.",
    "Saturn, famous for its rings, is sometimes mistaken for the Red Planet.",
]

query_embedding = model.encode_query(query)
document_embedding = model.encode_document(documents)
similarity = model.similarity(query_embedding, document_embedding)
```

그런 다음 Unsloth로 파인튜닝한 모델을 사용자 지정 API, 벡터 데이터베이스, RAG 파이프라인, TEI와 vLLM 같은 추론 서버 등 Sentence Transformers 모델이 동작하는 곳 어디에나 배포할 수 있습니다.

## 벤치마크

Unsloth 벤치마크에 따르면 128에서 2048 이상의 시퀀스 길이 전반에서 강력한 FlashAttention 2 기준선보다 임베딩 파인튜닝이 1.8~3.3배 빠릅니다. 예를 들어 `google/embeddinggemma-300m`은 QLoRA로 약 3GB VRAM, LoRA로 약 6GB VRAM에서 학습할 수 있습니다.

최신 벤치마크 시각화와 세부 정보는 Unsloth 문서의 [임베딩 파인튜닝 벤치마크](https://unsloth.ai/docs/new/embedding-finetuning#unsloth-benchmarks)를 참고하세요.

### 자료

자세한 내용은 다음을 참고하세요.

- [Unsloth 임베딩 파인튜닝 문서](https://unsloth.ai/docs/new/embedding-finetuning)
- [Unsloth GitHub 저장소](https://github.com/unslothai/unsloth)
