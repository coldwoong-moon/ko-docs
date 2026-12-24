<!-- 원문: https://www.sbert.net/docs/sentence_transformer/dataset_overview.html | Sentence Transformers 6.3.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 데이터세트 개요

!!! hint

    **빠른 시작:** [엄선된 데이터세트](https://huggingface.co/collections/sentence-transformers/embedding-model-datasets-6644d7a3673a511914aa7552)나 [커뮤니티 데이터세트](https://huggingface.co/datasets?other=sentence-transformers)를 찾고, 이 [손실 개요](loss_overview.md)로 손실 함수를 선택한 다음, 데이터세트와 맞는지 [확인](training_overview.md#dataset-format)하세요.


데이터세트 형식이 손실 함수와 맞아야 합니다(또는 데이터세트 형식에 맞는 손실 함수를 선택해야 합니다). 데이터세트 형식이 손실 함수와 맞는지 확인하는 방법은 [학습 개요 > 데이터세트 형식](training_overview.md#dataset-format)을 참고하세요.

실제로 대부분의 데이터세트 구성은 다음 네 가지 형태 중 하나입니다.

- **포지티브 쌍**: 서로 관련된 문장의 쌍. 대칭 작업(의미적 텍스트 유사도)과 비대칭 작업(시맨틱 검색) 모두에 사용할 수 있으며, 패러프레이즈 쌍, 전체 텍스트와 요약의 쌍, 중복 질문 쌍, (`query`, `response`) 쌍, (`source_language`, `target_language`) 쌍 등이 그 예입니다. 자연어 추론 데이터세트도 함의 관계에 있는 문장을 짝지어 이 형식으로 만들 수 있습니다.
    - **예:** [sentence-transformers/sentence-compression](https://huggingface.co/datasets/sentence-transformers/sentence-compression), [sentence-transformers/coco-captions](https://huggingface.co/datasets/sentence-transformers/coco-captions), [sentence-transformers/codesearchnet](https://huggingface.co/datasets/sentence-transformers/codesearchnet), [sentence-transformers/natural-questions](https://huggingface.co/datasets/sentence-transformers/natural-questions), [sentence-transformers/gooaq](https://huggingface.co/datasets/sentence-transformers/gooaq), [sentence-transformers/squad](https://huggingface.co/datasets/sentence-transformers/squad), [sentence-transformers/wikihow](https://huggingface.co/datasets/sentence-transformers/wikihow), [sentence-transformers/eli5](https://huggingface.co/datasets/sentence-transformers/eli5)
- **트리플렛**: (anchor, positive, negative) 텍스트 트리플렛. 이런 데이터세트에는 레이블이 필요하지 않습니다.
    - **예:** [sentence-transformers/quora-duplicates](https://huggingface.co/datasets/sentence-transformers/quora-duplicates), [nirantk/triplets](https://huggingface.co/datasets/nirantk/triplets), [sentence-transformers/all-nli](https://huggingface.co/datasets/sentence-transformers/all-nli)
- **유사도 점수가 있는 쌍**: 유사도를 나타내는 점수가 있는 문장 쌍. "의미적 텍스트 유사도" 데이터세트가 흔한 예입니다.
    - **예:** [sentence-transformers/stsb](https://huggingface.co/datasets/sentence-transformers/stsb), [PhilipMay/stsb_multi_mt](https://huggingface.co/datasets/PhilipMay/stsb_multi_mt).
- **클래스가 있는 텍스트**: 대응하는 클래스가 있는 텍스트. 이 데이터 형식은 손실 함수가 세 문장(트리플렛)으로 쉽게 변환합니다. 첫 번째는 "앵커", 두 번째는 앵커와 같은 클래스의 "포지티브", 세 번째는 다른 클래스의 "네거티브"입니다.
    - **예:** [trec](https://huggingface.co/datasets/CogComp/trec), [yahoo_answers_topics](https://huggingface.co/datasets/community-datasets/yahoo_answers_topics).

데이터세트를 한 형식에서 다른 형식으로 변환해 원하는 손실 함수와 맞추는 것은 간단한 경우가 많습니다.

!!! tip

    [`mine_hard_negatives()`](https://www.sbert.net/docs/package_reference/util/hard_negatives.html#sentence_transformers.util.hard_negatives.mine_hard_negatives)를 사용해 포지티브 쌍 데이터세트를 트리플렛 데이터세트로 변환할 수 있습니다. 이 함수는 [`SentenceTransformer`](https://www.sbert.net/docs/package_reference/sentence_transformer/model.html#sentence_transformers.sentence_transformer.model.SentenceTransformer) 모델로 어려운 네거티브를 찾습니다. 어려운 네거티브란 데이터세트의 첫 번째 열과 비슷하지만 두 번째 열의 텍스트만큼 비슷하지는 않은 텍스트입니다. 어려운 트리플렛이 있는 데이터세트는 포지티브 쌍만 있는 데이터세트보다 성능이 좋은 경우가 많습니다.

    예를 들어 [sentence-transformers/gooaq](https://huggingface.co/datasets/sentence-transformers/gooaq)에서 어려운 네거티브를 마이닝해 [tomaarsen/gooaq-hard-negatives](https://huggingface.co/datasets/tomaarsen/gooaq-hard-negatives)를 만들고, 두 데이터세트로 각각 [tomaarsen/mpnet-base-gooaq](https://huggingface.co/tomaarsen/mpnet-base-gooaq)와 [tomaarsen/mpnet-base-gooaq-hard-negatives](https://huggingface.co/tomaarsen/mpnet-base-gooaq-hard-negatives)를 학습했습니다. 아쉽게도 두 모델은 서로 다른 평가 분할을 사용하므로 성능을 직접 비교할 수는 없습니다.


## 멀티모달 데이터세트

!!! tip

    멀티모달 모델에는 추가 의존성이 필요합니다. 예를 들어 이미지 지원은 `pip install -U "sentence-transformers[image]"`로 설치합니다. 모든 옵션은 [설치](../installation.md)를 참고하세요.


데이터세트 열은 텍스트로 한정되지 않습니다. 멀티모달 모델(예: [Qwen/Qwen3-VL-Embedding-2B](https://huggingface.co/Qwen/Qwen3-VL-Embedding-2B) 같은 비전 언어 모델)을 사용할 때는 열에 이미지, 오디오, 비디오 또는 이 모달리티들의 조합이 들어갈 수 있습니다. 위에서 설명한 데이터세트 형식 범주(포지티브 쌍, 트리플렛 등)가 똑같이 적용됩니다. 하나 이상의 열이 문자열 대신 텍스트가 아닌 데이터를 담는다는 점만 다릅니다.

### 허용되는 열 유형

허용되는 표현, 배열 형상, 메타데이터는 [입력 형식](../input_formats.md)을 참고하세요. 데이터세트의 각 열에는 이 형식의 개별 입력이 들어갑니다. 모델은 데이터세트에서 사용하는 모달리티를 지원해야 합니다.

### 교차 모달 데이터세트 예제

흔한 사용 사례는 텍스트 쿼리를 문서 스크린샷(이미지)과 매칭하는 것입니다. 이는 첫 번째 열에 텍스트가, 두 번째 열에 이미지가 들어 있는 **포지티브 쌍** 데이터세트일 뿐입니다.

```python
from datasets import load_dataset

dataset = load_dataset("tomaarsen/llamaindex-vdr-en-train-preprocessed", "train", split="train")
"""
Dataset({
    features: ['query', 'image', 'negative_0', 'negative_1', 'negative_2', 'negative_3'],
    num_rows: 10000
})
"""
print(dataset[0]["query"])
# "What are the new anthropological perspectives on development as discussed by Quarles Van Ufford and Giri in 2003?"

print(dataset[0]["image"])
# <PIL.Image.Image image mode=RGB size=...>
```

여기서 `query`는 텍스트 열이고 `image`는 이미지 열입니다. 표준 포지티브 쌍 데이터세트처럼 첫 번째 열이 앵커이고 두 번째 열이 포지티브입니다. 네거티브 열(`negative_0`부터 `negative_3`까지)에는 추가적인 어려운 네거티브 이미지가 들어 있습니다.

### 자동 전처리

학습 전에 텍스트를 직접 토큰화하거나 이미지를 변환할 필요가 없습니다. 데이터 콜레이터가 각 열에 대해 모델의 ``preprocess`` 메서드를 호출하며, 이 메서드가 모달리티(텍스트, 이미지, 오디오, 비디오)를 자동으로 감지하고 적절한 전처리(토큰화, 픽셀 처리, 오디오 특징 추출 등)를 적용합니다. 따라서 원시 `PIL.Image` 객체, 파일 경로, URL을 데이터세트에 그대로 전달해도 올바르게 처리됩니다.

## Hugging Face Hub의 데이터세트

[Datasets 라이브러리](https://huggingface.co/docs/datasets/index)(`pip install datasets`)를 사용하면 [`load_dataset()`](https://huggingface.co/docs/datasets/main/en/package_reference/loading_methods#datasets.load_dataset) 함수로 Hugging Face Hub에서 데이터세트를 불러올 수 있습니다.

```python
from datasets import load_dataset

# Indicate the dataset id from the Hub
dataset_id = "sentence-transformers/natural-questions"
dataset = load_dataset(dataset_id, split="train")
"""
Dataset({
   features: ['query', 'answer'],
   num_rows: 100231
})
"""
print(dataset[0])
"""
{
   'query': 'when did richmond last play in a preliminary final',
   'answer': "Richmond Football Club Richmond began 2017 with 5 straight wins, a feat it had not achieved since 1995. A series of close losses hampered the Tigers throughout the middle of the season, including a 5-point loss to the Western Bulldogs, 2-point loss to Fremantle, and a 3-point loss to the Giants. Richmond ended the season strongly with convincing victories over Fremantle and St Kilda in the final two rounds, elevating the club to 3rd on the ladder. Richmond's first final of the season against the Cats at the MCG attracted a record qualifying final crowd of 95,028; the Tigers won by 51 points. Having advanced to the first preliminary finals for the first time since 2001, Richmond defeated Greater Western Sydney by 36 points in front of a crowd of 94,258 to progress to the Grand Final against Adelaide, their first Grand Final appearance since 1982. The attendance was 100,021, the largest crowd to a grand final since 1986. The Crows led at quarter time and led by as many as 13, but the Tigers took over the game as it progressed and scored seven straight goals at one point. They eventually would win by 48 points – 16.12 (108) to Adelaide's 8.12 (60) – to end their 37-year flag drought.[22] Dustin Martin also became the first player to win a Premiership medal, the Brownlow Medal and the Norm Smith Medal in the same season, while Damien Hardwick was named AFL Coaches Association Coach of the Year. Richmond's jump from 13th to premiers also marked the biggest jump from one AFL season to the next."
}
"""
```


데이터세트를 조작하는 방법에 관한 자세한 내용은 [Datasets 문서](https://huggingface.co/docs/datasets/access)를 참고하세요.

!!! tip

    Hugging Face Datasets에는 sample_id, metadata, source, type 같은 불필요한 열이 있는 경우가 흔합니다. 입력으로 사용되지 않도록 [`Dataset.remove_columns`](https://huggingface.co/docs/datasets/main/en/package_reference/main_classes#datasets.Dataset.remove_columns)로 이런 열을 제거할 수 있습니다. [`Dataset.select_columns`](https://huggingface.co/docs/datasets/main/en/package_reference/main_classes#datasets.Dataset.select_columns)로 원하는 열만 남길 수도 있습니다.


## 기존 데이터세트

[Hugging Face Hub](https://huggingface.co/datasets)에는 150k개가 넘는 데이터세트가 있으며, 그중 다수를 임베딩 모델 학습용으로 변환할 수 있습니다.
Sentence Transformers에서 바로 사용할 수 있는 모든 Hugging Face 데이터세트에 `sentence-transformers` 태그를 붙여, [https://huggingface.co/datasets?other=sentence-transformers](https://huggingface.co/datasets?other=sentence-transformers)에서 쉽게 찾을 수 있게 하는 것을 목표로 하고 있습니다. 작업에 유용한 학습 데이터세트를 찾을 수 있도록 이 데이터세트들을 둘러보기를 강력히 권장합니다.

다음은 ``sentence-transformers`` 태그가 붙은 인기 있는 기존 데이터세트의 일부로, SentenceTransformer 모델의 학습과 파인튜닝에 사용할 수 있습니다.

| 데이터세트 | 설명 |
|---|---|
| [GooAQ](https://huggingface.co/datasets/sentence-transformers/gooaq) | Google 자동 완성에서 가져온 (질문, 답변) 쌍 |
| [Yahoo Answers](https://huggingface.co/datasets/sentence-transformers/yahoo-answers) | Yahoo Answers에서 가져온 (제목+질문, 답변), (제목, 답변), (제목, 질문), (질문, 답변) 쌍 |
| [MS MARCO Triplets (msmarco-distilbert-base-tas-b)](https://huggingface.co/datasets/sentence-transformers/msmarco-msmarco-distilbert-base-tas-b) | 네거티브를 마이닝한 MS MARCO Passages 데이터세트의 (질문, 답변, 네거티브) 트리플렛 |
| [MS MARCO Triplets (msmarco-distilbert-base-v3)](https://huggingface.co/datasets/sentence-transformers/msmarco-msmarco-distilbert-base-v3) | 네거티브를 마이닝한 MS MARCO Passages 데이터세트의 (질문, 답변, 네거티브) 트리플렛 |
| [MS MARCO Triplets (msmarco-MiniLM-L6-v3)](https://huggingface.co/datasets/sentence-transformers/msmarco-msmarco-MiniLM-L6-v3) | 네거티브를 마이닝한 MS MARCO Passages 데이터세트의 (질문, 답변, 네거티브) 트리플렛 |
| [MS MARCO Triplets (distilbert-margin-mse-cls-dot-v2)](https://huggingface.co/datasets/sentence-transformers/msmarco-distilbert-margin-mse-cls-dot-v2) | 네거티브를 마이닝한 MS MARCO Passages 데이터세트의 (질문, 답변, 네거티브) 트리플렛 |
| [MS MARCO Triplets (distilbert-margin-mse-cls-dot-v1)](https://huggingface.co/datasets/sentence-transformers/msmarco-distilbert-margin-mse-cls-dot-v1) | 네거티브를 마이닝한 MS MARCO Passages 데이터세트의 (질문, 답변, 네거티브) 트리플렛 |
| [MS MARCO Triplets (distilbert-margin-mse-mean-dot-v1)](https://huggingface.co/datasets/sentence-transformers/msmarco-distilbert-margin-mse-mean-dot-v1) | 네거티브를 마이닝한 MS MARCO Passages 데이터세트의 (질문, 답변, 네거티브) 트리플렛 |
| [MS MARCO Triplets (mpnet-margin-mse-mean-v1)](https://huggingface.co/datasets/sentence-transformers/msmarco-mpnet-margin-mse-mean-v1) | 네거티브를 마이닝한 MS MARCO Passages 데이터세트의 (질문, 답변, 네거티브) 트리플렛 |
| [MS MARCO Triplets (co-condenser-margin-mse-cls-v1)](https://huggingface.co/datasets/sentence-transformers/msmarco-co-condenser-margin-mse-cls-v1) | 네거티브를 마이닝한 MS MARCO Passages 데이터세트의 (질문, 답변, 네거티브) 트리플렛 |
| [MS MARCO Triplets (distilbert-margin-mse-mnrl-mean-v1)](https://huggingface.co/datasets/sentence-transformers/msmarco-distilbert-margin-mse-mnrl-mean-v1) | 네거티브를 마이닝한 MS MARCO Passages 데이터세트의 (질문, 답변, 네거티브) 트리플렛 |
| [MS MARCO Triplets (distilbert-margin-mse-sym-mnrl-mean-v1)](https://huggingface.co/datasets/sentence-transformers/msmarco-distilbert-margin-mse-sym-mnrl-mean-v1) | 네거티브를 마이닝한 MS MARCO Passages 데이터세트의 (질문, 답변, 네거티브) 트리플렛 |
| [MS MARCO Triplets (distilbert-margin-mse-sym-mnrl-mean-v2)](https://huggingface.co/datasets/sentence-transformers/msmarco-distilbert-margin-mse-sym-mnrl-mean-v2) | 네거티브를 마이닝한 MS MARCO Passages 데이터세트의 (질문, 답변, 네거티브) 트리플렛 |
| [MS MARCO Triplets (co-condenser-margin-mse-sym-mnrl-mean-v1)](https://huggingface.co/datasets/sentence-transformers/msmarco-co-condenser-margin-mse-sym-mnrl-mean-v1) | 네거티브를 마이닝한 MS MARCO Passages 데이터세트의 (질문, 답변, 네거티브) 트리플렛 |
| [MS MARCO Triplets (BM25)](https://huggingface.co/datasets/sentence-transformers/msmarco-bm25) | 네거티브를 마이닝한 MS MARCO Passages 데이터세트의 (질문, 답변, 네거티브) 트리플렛 |
| [Stack Exchange Duplicates](https://huggingface.co/datasets/sentence-transformers/stackexchange-duplicates) | StackExchange 중복 질문의 (제목, 제목), (제목+본문, 제목+본문), (본문, 본문) 쌍 |
| [ELI5](https://huggingface.co/datasets/sentence-transformers/eli5) | ELI5 데이터세트의 (질문, 답변) 쌍 |
| [SQuAD](https://huggingface.co/datasets/sentence-transformers/squad) | SQuAD 데이터세트의 (질문, 답변) 쌍 |
| [WikiHow](https://huggingface.co/datasets/sentence-transformers/wikihow) | WikiHow의 (요약, 텍스트) 쌍 |
| [Amazon Reviews 2018](https://huggingface.co/datasets/sentence-transformers/amazon-reviews) | Amazon Reviews의 (제목, 리뷰) 쌍 |
| [Natural Questions](https://huggingface.co/datasets/sentence-transformers/natural-questions) | Natural Questions 데이터세트의 (쿼리, 답변) 쌍 |
| [Amazon QA](https://huggingface.co/datasets/sentence-transformers/amazon-qa) | Amazon의 (질문, 답변) 쌍 |
| [S2ORC](https://huggingface.co/datasets/sentence-transformers/s2orc) | 과학 논문의 (제목, 초록), (초록, 인용), (제목, 인용) 쌍 |
| [Quora Duplicates](https://huggingface.co/datasets/sentence-transformers/quora-duplicates) | Quora의 중복 질문 쌍 |
| [WikiAnswers](https://huggingface.co/datasets/sentence-transformers/wikianswers-duplicates) | WikiAnswers의 중복 질문 쌍 |
| [AGNews](https://huggingface.co/datasets/sentence-transformers/agnews) | AG News 데이터세트 뉴스 기사의 (제목, 설명) 쌍 |
| [AllNLI](https://huggingface.co/datasets/sentence-transformers/all-nli) | SNLI + MultiNLI의 (앵커, 함의, 모순) 트리플렛 |
| [NPR](https://huggingface.co/datasets/sentence-transformers/npr) | npr.org 웹사이트의 (제목, 본문) 쌍 |
| [SPECTER](https://huggingface.co/datasets/sentence-transformers/specter) | Specter의 과학 출판물 (제목, 포지티브 제목, 네거티브 제목) 트리플렛 |
| [Simple Wiki](https://huggingface.co/datasets/sentence-transformers/simple-wiki) | Wikipedia의 (영어, 쉬운 영어) 쌍 |
| [PAQ](https://huggingface.co/datasets/sentence-transformers/paq) | Probably-Asked Questions 데이터세트의 (쿼리, 답변) |
| [altlex](https://huggingface.co/datasets/sentence-transformers/altlex) | Wikipedia의 (영어, 쉬운 영어) 쌍 |
| [CC News](https://huggingface.co/datasets/sentence-transformers/ccnews) | CC News 데이터세트의 (제목, 기사) 쌍 |
| [CodeSearchNet](https://huggingface.co/datasets/sentence-transformers/codesearchnet) | GitHub 오픈 소스 라이브러리의 (주석, 코드) 쌍 |
| [Sentence Compression](https://huggingface.co/datasets/sentence-transformers/sentence-compression) | Sentence Compression 데이터세트의 (긴 텍스트, 짧은 텍스트) 쌍 |
| [Trivia QA](https://huggingface.co/datasets/sentence-transformers/trivia-qa) | TriviaQA 데이터세트의 (쿼리, 답변) 쌍 |
| [Flickr30k Captions](https://huggingface.co/datasets/sentence-transformers/flickr30k-captions) | Flickr30k 데이터세트의 중복 캡션 |
| [xsum](https://huggingface.co/datasets/sentence-transformers/xsum) | XSUM 데이터세트의 (뉴스 기사, 요약) 쌍 |
| [Coco Captions](https://huggingface.co/datasets/sentence-transformers/coco-captions) | Coco Captions 데이터세트의 중복 캡션 |
| [Parallel Sentences: Europarl](https://huggingface.co/datasets/sentence-transformers/parallel-sentences-europarl) | 수많은 언어에 걸친 (영어, 비영어) 쌍 |
| [Parallel Sentences: Global Voices](https://huggingface.co/datasets/sentence-transformers/parallel-sentences-global-voices) | 수많은 언어에 걸친 (영어, 비영어) 쌍 |
| [Parallel Sentences: MUSE](https://huggingface.co/datasets/sentence-transformers/parallel-sentences-muse) | 수많은 언어에 걸친 (영어, 비영어) 쌍 |
| [Parallel Sentences: JW300](https://huggingface.co/datasets/sentence-transformers/parallel-sentences-jw300) | 수많은 언어에 걸친 (영어, 비영어) 쌍 |
| [Parallel Sentences: News Commentary](https://huggingface.co/datasets/sentence-transformers/parallel-sentences-news-commentary) | 수많은 언어에 걸친 (영어, 비영어) 쌍 |
| [Parallel Sentences: OpenSubtitles](https://huggingface.co/datasets/sentence-transformers/parallel-sentences-opensubtitles) | 수많은 언어에 걸친 (영어, 비영어) 쌍 |
| [Parallel Sentences: Talks](https://huggingface.co/datasets/sentence-transformers/parallel-sentences-talks) | 수많은 언어에 걸친 (영어, 비영어) 쌍 |
| [Parallel Sentences: Tatoeba](https://huggingface.co/datasets/sentence-transformers/parallel-sentences-tatoeba) | 수많은 언어에 걸친 (영어, 비영어) 쌍 |
| [Parallel Sentences: WikiMatrix](https://huggingface.co/datasets/sentence-transformers/parallel-sentences-wikimatrix) | 수많은 언어에 걸친 (영어, 비영어) 쌍 |
| [Parallel Sentences: WikiTitles](https://huggingface.co/datasets/sentence-transformers/parallel-sentences-wikititles) | 수많은 언어에 걸친 (영어, 비영어) 쌍 |

!!! note

    임베딩 모델 학습에 사용할 수 있는 데이터세트에는 `tags: sentence-transformers`를 추가해 `sentence-transformers` 태그를 붙이기를 권장합니다. 모두가 보고 사용할 수 있도록 위 목록에 고품질 데이터세트를 추가하는 제안도 기꺼이 받겠습니다.
