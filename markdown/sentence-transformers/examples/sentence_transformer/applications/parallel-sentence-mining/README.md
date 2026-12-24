<!-- 원문: https://www.sbert.net/examples/sentence_transformer/applications/parallel-sentence-mining/README.html | Sentence Transformers 6.3.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 번역 문장 마이닝

이중 언어 텍스트 마이닝(bitext mining)은 단일 언어 말뭉치에서 병렬(번역된) 문장 쌍을 찾는 과정입니다. 예를 들어 다음과 같은 영어 문장 집합이 있다고 합시다.

```
This is an example sentence.
Hello World!
My final third sentence in this list.
```

그리고 다음과 같은 독일어 문장 집합이 있습니다.

```
Hallo Welt!
Dies ist ein Beispielsatz.
Dieser Satz taucht im Englischen nicht auf.
```

여기서 영어 집합과 독일어 집합 사이의 모든 번역 쌍을 찾으려고 합니다.

올바른 (두) 번역은 다음과 같습니다.

```
Hello World!    Hallo Welt!
This is an example sentence.   Dies ist ein Beispielsatz.
```

보통 이 방법은 큰 말뭉치에 적용합니다. 예를 들어 영어 Wikipedia와 중국어 Wikipedia에서 번역된 문장을 모두 찾는 경우입니다.

## 마진 기반 마이닝

[Artetxe와 Schwenk, 4.3절](https://huggingface.co/papers/1812.10464)의 구성을 따라 두 데이터세트에서 번역된 문장을 찾습니다.

1. 먼저 모든 문장을 각각의 임베딩으로 인코딩합니다. [논문](https://huggingface.co/papers/2004.09813)에서 보였듯이 현재 이중 언어 텍스트 마이닝에 가장 좋은 방법은 [sentence-transformers/LaBSE](https://huggingface.co/sentence-transformers/LaBSE)입니다. 이 모델은 Sentence-Transformers에 통합되어 있습니다.
1. 모든 임베딩을 얻으면 양방향으로 모든 문장의 *k*개 최근접 이웃 문장을 찾습니다. 일반적인 k 값은 4에서 16 사이입니다.
1. 그런 다음 4.3절에 나온 공식으로 가능한 모든 문장 조합의 점수를 계산합니다.
1. 점수가 가장 높은 쌍은 번역된 문장일 가능성이 가장 큽니다. 점수는 1보다 클 수 있다는 점에 유의하세요. 보통은 그 아래의 쌍을 무시할 기준값을 찾아야 합니다. 높은 품질을 얻으려면 약 1.2 - 1.3의 임곗값이 상당히 잘 동작합니다.

## 예제

- **[bucc2018.py](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/examples/sentence_transformer/applications/parallel-sentence-mining/bucc2018.py)** - 이 스크립트에는 병렬 문장을 찾는 [BUCC 2018 공유 과제](https://comparable.limsi.fr/bucc2018/bucc2018-task.html)의 예제가 있습니다. 두 말뭉치에서 어떤 문장이 병렬인지 알고 있으므로 이 데이터세트로 여러 전략을 평가할 수 있습니다. 스크립트는 병렬 문장을 마이닝한 다음 F1 점수가 가장 높은 최적의 임곗값을 출력합니다.
- **[bitext_mining.py](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/examples/sentence_transformer/applications/parallel-sentence-mining/bitext_mining.py)** - 이 파일은 (각 줄에 문장이 하나씩 있는) 텍스트 파일 두 개를 읽고 병렬 문장을 \*parallel-sentences-out.tsv.gz에 출력합니다.
- **[기계 번역을 위한 도메인 내 데이터 선택](https://www.clinjournal.org/clinj/article/view/137)** - 이 논문도 Sentence Transformers를 사용해 단일 언어 텍스트에서 기계 번역 시스템용 도메인 내 병렬 데이터를 생성/선택했습니다.
