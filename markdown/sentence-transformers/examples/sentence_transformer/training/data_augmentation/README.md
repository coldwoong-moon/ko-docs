<!-- 원문: https://www.sbert.net/examples/sentence_transformer/training/data_augmentation/README.html | Sentence Transformers 6.3.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Augmented SBERT

## 동기

바이 인코더(문장 임베딩 모델이라고도 함)가 경쟁력 있는 성능을 달성하려면 상당한 양의 학습 데이터와 대상 작업에 대한 파인튜닝이 필요합니다. 하지만 많은 시나리오에서 사용할 수 있는 학습 데이터는 매우 적습니다.

이 실질적인 문제를 해결하기 위해 <b>Augmented SBERT</b>라는 효과적인 데이터 증강 전략을 공개합니다. 이 전략에서는 성능이 높고 느린 Cross-Encoder(BERT)로 더 많은 입력 쌍에 레이블을 지정해 바이 인코더(SBERT)의 학습 데이터를 증강합니다.

자세한 내용은 TU Darmstadt의 UKP Lab 소속 Nandan Thakur, Nils Reimers, Johannes Daxenberger가 함께 작업한 저희 논문 [Augmented SBERT: Data Augmentation Method for Improving Bi-Encoders for Pairwise Sentence Scoring Tasks](https://huggingface.co/papers/2010.08240)를 참고하세요.

Chien Vu도 이 기법에 관한 좋은 블로그 글을 썼습니다. [Advance BERT model via transferring knowledge from Cross-Encoders to Bi-Encoders](https://resources.experfy.com/ai-ml/bert-model-transferring-knowledge-cross-encoders-bi-encoders/)

## 자신의 데이터세트로 확장하기

**시나리오 1: 제한적이거나 작은 주석 데이터세트(레이블이 있는 문장 쌍이 적음(1천~3천 개))**<br>
회사나 연구에서 사용하는 특화된 데이터세트가 작거나 레이블이 있는 문장 쌍이 적은 경우입니다. 작은 골드 데이터세트로 Cross-Encoder를 학습하고 BM25 샘플링을 사용해 이전에 보지 못한 조합을 생성하여 Augmented SBERT(도메인 내) 전략의 발상을 확장할 수 있습니다. Cross-Encoder로 이 레이블이 없는 쌍에 레이블을 지정해 실버 데이터세트를 만드세요. 마지막으로 [train_sts_indomain_bm25.py](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/examples/sentence_transformer/training/data_augmentation/train_sts_indomain_bm25.py)에 나온 것처럼 확장된 데이터세트(골드+실버)로 바이 인코더(즉, SBERT)를 학습합니다.

**시나리오 2: 주석 데이터세트가 없음(레이블이 없는 문장 쌍만 있음)**<br>
회사나 연구에서 사용하는 특화된 데이터세트에 레이블이 없는 문장 쌍만 있는 경우입니다. 주석이 있는 소스 데이터세트(예: QQP)로 Cross-Encoder를 학습하여 Augmented SBERT(도메인 전이) 전략의 발상을 확장할 수 있습니다. 이 Cross-Encoder를 사용해 레이블이 없는 특화된 데이터세트, 즉 대상 데이터세트에 레이블을 지정하세요. 마지막으로 [train_sts_qqp_crossdomain.py](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/examples/sentence_transformer/training/data_augmentation/train_sts_qqp_crossdomain.py)에 나온 것처럼 레이블을 지정한 대상 데이터세트로 바이 인코더, 즉 SBERT를 학습합니다.

## 방법론

문장 쌍 회귀 또는 분류 작업에 Augmented SBERT 접근 방식을 적용할 때는 두 가지 주요 시나리오가 있습니다.

## 시나리오 1: 제한적이거나 작은 주석 데이터세트(레이블이 있는 문장 쌍이 적음)

Augmented SBERT(<b>도메인 내</b>) 전략을 적용하며, 이 전략은 세 단계로 이루어집니다.

- 1단계: 작은 (골드 또는 주석) 데이터세트로 Cross-Encoder(BERT)를 학습합니다

- 2.1단계: 재조합으로 쌍을 만들고 BM25나 시맨틱 검색으로 쌍을 줄입니다

- 2.2단계: Cross-Encoder(BERT)로 새로운 쌍에 약한 레이블을 지정합니다. 이것이 실버 쌍 또는 (실버) 데이터세트입니다

- 3단계: 마지막으로 확장된 (골드 + 실버) 학습 데이터세트로 바이 인코더(SBERT)를 학습합니다

<img src="https://raw.githubusercontent.com/huggingface/sentence-transformers/main/docs/img/augsbert-indomain.png" width="400" height="500">

## 시나리오 2: 주석 데이터세트가 없음(레이블이 없는 문장 쌍만 있음)

Augmented SBERT(<b>도메인 전이</b>) 전략을 적용하며, 이 전략은 세 단계로 이루어집니다.

- 1단계: 주석이 있는 소스 데이터세트로 Cross-Encoder(BERT)를 처음부터 학습합니다

- 2단계: 이 Cross-Encoder(BERT)로 대상 데이터세트, 즉 레이블이 없는 문장 쌍에 레이블을 지정합니다

- 3단계: 마지막으로 레이블을 지정한 대상 데이터세트로 바이 인코더(SBERT)를 학습합니다

<img src="https://raw.githubusercontent.com/huggingface/sentence-transformers/main/docs/img/augsbert-domain-transfer.png" width="500" height="300">

## 학습

[examples/sentence_transformer/training/data_augmentation](https://github.com/huggingface/sentence-transformers/blob/main/examples/sentence_transformer/training/data_augmentation/) 폴더에는 아래에서 설명하는 각 시나리오의 간단한 학습 예제가 있습니다.

- [train_sts_seed_optimization.py](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/examples/sentence_transformer/training/data_augmentation/train_sts_seed_optimization.py)

    - 이 스크립트는 시드 최적화를 사용해 STS 벤치마크 데이터세트로 바이 인코더(SBERT) 모델을 처음부터 학습합니다.
    - 시드 최적화 기법은 [(Dodge et al., 2020)](https://huggingface.co/papers/2002.06305)에서 영감을 받았습니다.
    - 시드 최적화를 위해 다양한 시드로 바이 인코더를 학습하고 조기 종료 알고리즘을 사용해 평가합니다.
    - 마지막으로 시드별 dev 성능을 측정해 성능이 가장 높은 시드를 얻습니다.

- [train_sts_indomain_nlpaug.py](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/examples/sentence_transformer/training/data_augmentation/train_sts_indomain_nlpaug.py)

    - 이 스크립트는 쉬운 데이터 증강을 사용해 STS 벤치마크 데이터세트로 바이 인코더(SBERT) 모델을 처음부터 학습합니다.
    - 널리 쓰이는 [nlpaug](https://github.com/makcedward/nlpaug) 패키지의 데이터 증강 전략을 사용합니다.
    - (word2vec, BERT 또는 WordNet)을 사용해 동의어로 단일 문장을 증강합니다. 이것이 실버 데이터세트가 됩니다.
    - 원래의 작은 학습 데이터세트와 동의어 기반 실버 데이터세트를 모두 사용해 바이 인코더 모델을 학습합니다.

- [train_sts_indomain_bm25.py](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/examples/sentence_transformer/training/data_augmentation/train_sts_indomain_bm25.py)

    - 스크립트는 먼저 작은 STS 벤치마크 데이터세트로 Cross-Encoder(BERT) 모델을 처음부터 학습합니다.
    - 작은 학습 데이터세트의 문장을 재조합해 많은 문장 쌍을 만듭니다.
    - [Elasticsearch](https://www.elastic.co/)를 사용한 BM25 샘플링으로 조합 수를 제한합니다.
    - 주어진 문장에 대해 상위 k개 문장을 검색하고 Cross-Encoder로 이 쌍들에 레이블을 지정합니다(실버 데이터세트).
    - 골드 + 실버 STSb 데이터세트로 바이 인코더(SBERT) 모델을 학습합니다. (Augmented SBERT(도메인 내) 전략).

- [train_sts_indomain_semantic.py](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/examples/sentence_transformer/training/data_augmentation/train_sts_indomain_semantic.py)

    - 이 스크립트는 먼저 작은 STS 벤치마크 데이터세트로 Cross-Encoder(BERT) 모델을 처음부터 학습합니다.
    - 작은 학습 데이터세트의 문장을 재조합해 많은 문장 쌍을 만듭니다.
    - 사전 학습된 SBERT 모델을 사용한 시맨틱 검색 샘플링으로 조합 수를 제한합니다.
    - 주어진 문장에 대해 상위 k개 문장을 검색하고 Cross-Encoder로 이 쌍들에 레이블을 지정합니다(실버 데이터세트).
    - 골드 + 실버 STSb 데이터세트로 바이 인코더(SBERT) 모델을 학습합니다. (Augmented SBERT(도메인 내) 전략).

- [train_sts_qqp_crossdomain.py](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/examples/sentence_transformer/training/data_augmentation/train_sts_qqp_crossdomain.py)

    - 이 스크립트는 먼저 STS 벤치마크 데이터세트로 Cross-Encoder(BERT) 모델을 처음부터 학습합니다.
    - Cross-Encoder를 사용해 Quora Questions Pair(QQP) 학습 데이터세트에 레이블을 지정합니다(레이블이 없다고 가정).
    - QQP 데이터세트로 바이 인코더(SBERT) 모델을 학습합니다. (Augmented SBERT(도메인 전이) 전략).

## 인용

augmented sbert용 코드를 사용한다면 저희 논문 [Augmented SBERT: Data Augmentation Method for Improving Bi-Encoders for Pairwise Sentence Scoring Tasks](https://huggingface.co/papers/2010.08240)를 인용해 주세요.

```
@article{thakur-2020-AugSBERT,
    title = "Augmented SBERT: Data Augmentation Method for Improving Bi-Encoders for Pairwise Sentence Scoring Tasks",
    author = "Thakur, Nandan and Reimers, Nils and Daxenberger, Johannes and  Gurevych, Iryna", 
    journal= "arXiv preprint arXiv:2010.08240",
    month = "10",
    year = "2020",
    url = "https://arxiv.org/abs/2010.08240",
}
```
