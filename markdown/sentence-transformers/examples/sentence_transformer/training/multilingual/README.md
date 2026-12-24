<!-- 원문: https://www.sbert.net/examples/sentence_transformer/training/multilingual/README.html | Sentence Transformers 6.3.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 다국어 모델

다국어 BERT(mBERT)와 XLM-RoBERTa의 문제는 별도의 조치 없이는 품질이 다소 나쁜 문장 표현을 만든다는 것입니다. 또한 언어 간 벡터 공간이 정렬되어 있지 않습니다. 즉, 서로 다른 언어로 된 같은 내용의 문장이 벡터 공간에서 서로 다른 위치에 매핑됩니다.

제 논문 [Making Monolingual Sentence Embeddings Multilingual using Knowledge Distillation](https://huggingface.co/papers/2004.09813)에서는 문장 임베딩을 다른 언어로 확장하는 쉬운 접근 방식을 설명합니다.

Chien Vu도 이 기법에 관한 좋은 블로그 글을 썼습니다. [A complete guide to transfer learning from English to other Languages using Sentence Embeddings BERT Models](https://medium.com/data-science/a-complete-guide-to-transfer-learning-from-english-to-other-languages-using-sentence-embeddings-8c427f8804a9)

## 자신의 모델 확장하기

![Multilingual Knowledge Distillation](https://raw.githubusercontent.com/huggingface/sentence-transformers/main/docs/img/multilingual-distillation.png)

이 발상은 한 언어(예: 영어)에서 원하는 속성을 가진 문장 임베딩을 만드는 고정된 (단일 언어) **교사 모델**을 바탕으로 합니다. **학생 모델**은 교사 모델을 모방해야 합니다. 즉, 같은 영어 문장을 교사 모델과 학생 모델이 같은 벡터로 매핑해야 합니다. 또한 학생 모델이 다른 언어에서도 동작하도록 병렬(번역된) 문장으로 학생 모델을 학습합니다. 각 문장의 번역도 원래 문장과 같은 벡터로 매핑되어야 합니다.

위 그림에서 학생 모델은 *Hello World*와 독일어 번역인 *Hallo Welt*를 `teacher_model('Hello World')`의 벡터로 매핑해야 합니다. 이를 위해 평균 제곱 오차(MSE) 손실을 사용해 학생 모델을 학습합니다.

저희 실험에서는 다국어 [XLM-RoBERTa 모델](https://huggingface.co/FacebookAI/xlm-roberta-base)로 학생 모델을 초기화했습니다.

## 학습

**완전히 자동화된 코드 예제**는 [make_multilingual.py](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/examples/sentence_transformer/training/multilingual/make_multilingual.py)를 참고하세요.

이 스크립트는 강연의 대본과 번역으로 이루어진 병렬 문장 말뭉치를 내려받습니다. 그런 다음 단일 언어 모델을 여러 언어(en, de, es, it, fr, ar, tr)로 확장합니다. 이 말뭉치에는 100개가 넘는 언어의 병렬 데이터가 있으므로, 스크립트를 간단히 바꾸어 원하는 언어로 다국어 모델을 학습할 수 있습니다.

## 데이터세트

학습 데이터로는 병렬 문장, 즉 여러 언어로 번역된 문장이 필요합니다. 구체적으로는 `"english"` 열과 `"non_english"` 열이 있는 [`Dataset`](https://huggingface.co/docs/datasets/main/en/package_reference/main_classes#datasets.Dataset) 인스턴스를 사용합니다. [병렬 문장 데이터세트 컬렉션](https://huggingface.co/collections/sentence-transformers/parallel-sentences-datasets-6644d644123d31ba5b1c8785)에 이런 데이터세트를 많이 준비해 두었습니다.


학습 스크립트는 `"english"` 열을 받아 영어 텍스트의 임베딩이 담긴 `"label"` 열을 추가합니다. 그런 다음 학생 모델의 `"english"`와 `"non_english"`가 이 `"label"`과 유사해지도록 학습합니다. 이런 학습 데이터세트는 다음과 같이 불러올 수 있습니다.

```python
from datasets import load_dataset

train_dataset = load_dataset("sentence-transformers/parallel-sentences-talks", "en-de", split="train")
print(train_dataset[0])
# {"english": "So I think practicality is one case where it's worth teaching people by hand.", "non_english": "Ich denke, dass es sich aus diesem Grund lohnt, den Leuten das Rechnen von Hand beizubringen."}
```

## 학습 데이터 출처

방대한 병렬(번역된) 데이터세트를 제공하는 훌륭한 웹사이트로 [OPUS](http://opus.nlpl.eu/)가 있습니다. 이곳에서 400개가 넘는 언어의 병렬 데이터세트를 찾을 수 있습니다. 원한다면 이를 사용해 자신만의 병렬 문장 데이터세트를 만들 수 있습니다.

## 평가

학습은 여러 방법으로 평가할 수 있습니다. 이 평가 방법들을 사용하는 예는 [make_multilingual.py](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/examples/sentence_transformer/training/multilingual/make_multilingual.py)를 참고하세요.

### MSE 평가

학생 임베딩과 교사 임베딩 사이의 평균 제곱 오차(MSE)를 측정할 수 있습니다.

```python
from datasets import load_dataset

eval_dataset = load_dataset("sentence-transformers/parallel-sentences-talks", "en-fr", split="dev")

dev_mse = MSEEvaluator(
    source_sentences=eval_dataset["english"],
    target_sentences=eval_dataset["non_english"],
    name="en-fr-dev",
    teacher_model=teacher_model,
    batch_size=32,
)
```

이 평가기는 `source_sentences`(예: 영어)의 교사 임베딩을 계산합니다. 학습 중에는 학생 모델을 사용해 `target_sentences`(예: 프랑스어)의 임베딩을 계산합니다. 그리고 교사 임베딩과 학생 임베딩 사이의 거리를 측정합니다. 점수가 낮을수록 성능이 좋습니다.

### 번역 정확도

번역 정확도도 측정할 수 있습니다. 이 평가기는 입력으로 `source_sentences` 리스트(예: 영어)와 `target_sentences` 리스트(예: 스페인어)를 받으며, `target_sentences[i]`는 `source_sentences[i]`의 번역입니다.

각 문장 쌍에 대해 `source_sentences[i]`와의 유사도가 모든 대상 문장 중에서 `target_sentences[i]`가 가장 높은지 확인합니다. 그렇다면 적중이고, 그렇지 않으면 오류입니다. 이 평가기는 정확도를 보고합니다(높을수록 좋음).

```python
from datasets import load_dataset

eval_dataset = load_dataset("sentence-transformers/parallel-sentences-talks", "en-fr", split="dev")

dev_trans_acc = TranslationEvaluator(
    source_sentences=eval_dataset["english"],
    target_sentences=eval_dataset["non_english"],
    name="en-fr-dev",
    batch_size=32,
)
```

### 다국어 의미적 텍스트 유사도

서로 다른 언어로 된 문장 쌍 사이의 의미적 텍스트 유사도(STS)도 측정할 수 있습니다.

```python
from datasets import load_dataset

test_dataset = load_dataset("mteb/sts17-crosslingual-sts", "nl-en", split="test")

test_emb_similarity = EmbeddingSimilarityEvaluator(
    sentences1=test_dataset["sentence1"],
    sentences2=test_dataset["sentence2"],
    scores=[score / 5.0 for score in test_dataset["score"]],  # Convert 0-5 scores to 0-1 scores
    batch_size=32,
    name=f"sts17-nl-en-test",
    show_progress_bar=False,
)
```

여기서 `sentences1`과 `sentences2`는 문장 리스트이고, score는 `sentences1[i]`와 `sentences2[i]` 사이의 의미적 유사도를 나타내는 숫자 값입니다.

## 사용할 수 있는 사전 학습된 모델

사용할 수 있는 모델 목록은 [사전 학습된 모델](../../../../docs/sentence_transformer/pretrained_models.md#multilingual-models)을 참고하세요.

## 사용법

모델은 다음과 같이 사용할 수 있습니다.

```python
from sentence_transformers import SentenceTransformer

model = SentenceTransformer("sentence-transformers/paraphrase-multilingual-MiniLM-L12-v2")
embeddings = model.encode(["Hello World", "Hallo Welt", "Hola mundo", "Bye, Moon!"])
similarities = model.similarity(embeddings, embeddings)
# tensor([[1.0000, 0.9429, 0.8880, 0.4558],
#         [0.9429, 1.0000, 0.9680, 0.5307],
#         [0.8880, 0.9680, 1.0000, 0.4933],
#         [0.4558, 0.5307, 0.4933, 1.0000]])
```

## 성능

성능은 [의미적 텍스트 유사도(STS) 2017 데이터세트](https://web.archive.org/web/20230321115929/http://ixa2.si.ehu.eus/stswiki/index.php/Main_Page)에서 평가했습니다. 주어진 두 문장의 의미적 유사도(0~5점 척도)를 예측하는 작업입니다. STS2017에는 영어, 아랍어, 스페인어의 단일 언어 테스트 데이터와 영어-아랍어, 영어-스페인어, 영어-튀르키예어의 교차 언어 테스트 데이터가 있습니다.

저희는 STS2017을 확장해 영어-독일어, 프랑스어-영어, 이탈리아어-영어, 네덜란드어-영어의 교차 언어 테스트 데이터를 추가했습니다([STS2017-extended.zip](https://public.ukp.informatik.tu-darmstadt.de/reimers/sentence-transformers/datasets/STS2017-extended.zip)). 성능은 예측한 유사도 점수와 정답 점수 사이의 스피어만 상관계수로 측정합니다.

| 모델 | AR-AR | AR-EN | ES-ES | ES-EN | EN-EN | TR-EN | EN-DE | FR-EN | IT-EN | NL-EN | 평균 |
|---|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| XLM-RoBERTa 평균 풀링 | 25.7 | 17.4 | 51.8 | 10.9 | 50.7 | 9.2 | 21.3 | 16.6 | 22.9 | 26.0 | 25.2 |
| mBERT 평균 풀링 | 50.9 | 16.7 | 56.7 | 21.5 | 54.4 | 16.0 | 33.9 | 33.0 | 34.0 | 35.6 | 35.3 |
| LASER | 68.9 | 66.5 | 79.7 | 57.9 | 77.6 | 72.0 | 64.2 | 69.1 | 70.8 | 68.5 | 69.5 |
| **Sentence Transformer 모델** | | | | | | | | | | | |
| sentence-transformers/distiluse-base-multilingual-cased | 75.9 | 77.6 | 85.3 | 78.7 | 85.4 | 75.5 | 80.3 | 80.2 | 80.5 | 81.7 | 80.1 |

## 인용

다국어 모델용 코드를 사용한다면 저희 논문 [Making Monolingual Sentence Embeddings Multilingual using Knowledge Distillation](https://huggingface.co/papers/2004.09813)을 인용해 주세요.

```
@article{reimers-2020-multilingual-sentence-bert,
    title = "Making Monolingual Sentence Embeddings Multilingual using Knowledge Distillation",
    author = "Reimers, Nils and Gurevych, Iryna",
    journal= "arXiv preprint arXiv:2004.09813",
    month = "04",
    year = "2020",
    url = "http://arxiv.org/abs/2004.09813",
}
```
