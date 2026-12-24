<!-- 원문: https://github.com/dorianbrown/rank_bm25/blob/0.2.2/README.md | BM25 (rank_bm25) 0.2.2 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Rank-BM25: 두 줄짜리 검색 엔진

![빌드 상태](https://github.com/dorianbrown/rank_bm25/workflows/pytest/badge.svg)
[![PyPI 버전](https://badge.fury.io/py/rank-bm25.svg)](https://badge.fury.io/py/rank-bm25)
[![DOI](https://zenodo.org/badge/166720547.svg)](https://zenodo.org/badge/latestdoi/166720547)

문서 집합에 쿼리를 보내 쿼리와 가장 관련 있는 문서를 반환하는 알고리즘 모음입니다. 짐작하셨겠지만, 이 알고리즘의 가장 흔한 용도는 검색 엔진을 만드는 것입니다.

지금까지 구현된 알고리즘은 다음과 같습니다:

- ☑ Okapi BM25
- ☑ BM25L
- ☑ BM25+
- ☐ BM25-Adpt
- ☐ BM25T 

이 알고리즘들은 [이 논문](http://www.cs.otago.ac.nz/homepages/andrew/papers/2014-2.pdf)에서 가져왔습니다. 논문은 각 방법을 잘 개관하고 서로 벤치마크합니다. 어간 추출을 한 경우와 하지 않은 경우, 불용어를 제거한 경우와 그렇지 않은 경우 등 여러 전처리 방식을 비교한 점도 좋습니다. 이 주제가 처음이라면 읽어 볼 만한 훌륭한 글입니다.

## 설치
이 패키지를 설치하는 가장 쉬운 방법은 `pip`를 사용하는 것입니다
```bash
pip install rank_bm25
```
확실히 최신 버전을 받고 싶다면 다음과 같이 github에서 직접 설치할 수 있습니다
```bash
pip install git+ssh://git@github.com/dorianbrown/rank_bm25.git
```

## 사용법
이 예제에서는 `BM25Okapi` 알고리즘을 사용하지만, 다른 알고리즘도 거의 같은 방식으로 사용합니다.

### 초기화

가장 먼저 할 일은 BM25 클래스의 인스턴스를 만드는 것입니다. 이 클래스는 텍스트 코퍼스를 읽어 들여 인덱싱합니다:
```python
from rank_bm25 import BM25Okapi

corpus = [
    "Hello there good man!",
    "It is quite windy in London",
    "How is the weather today?"
]

tokenized_corpus = [doc.split(" ") for doc in corpus]

bm25 = BM25Okapi(tokenized_corpus)
# <rank_bm25.BM25Okapi at 0x1047881d0>
```
이 패키지는 텍스트 전처리를 전혀 하지 않는다는 점에 유의하세요. 소문자 변환, 불용어 제거, 어간 추출 등을 하고 싶다면 직접 해야 합니다.

유일한 요구 사항은 클래스가 문서 토큰인 문자열의 리스트의 리스트를 받아야 한다는 것입니다.

### 문서 순위 매기기

이제 문서 인덱스를 만들었으니, 쿼리를 주고 어떤 문서가 가장 관련 있는지 볼 수 있습니다:
```python
query = "windy London"
tokenized_query = query.split(" ")

doc_scores = bm25.get_scores(tokenized_query)
# array([0.        , 0.93729472, 0.        ])
```
동등한 조건에서 비교하려면 쿼리도 토큰화하고 문서에 했던 것과 같은 전처리 단계를 적용해야 한다는 점을 알아 두세요

문서 점수를 얻는 대신, 다음과 같이 가장 좋은 문서만 가져올 수도 있습니다
```python
bm25.get_top_n(tokenized_query, corpus, n=1)
# ['It is quite windy in London']
```
이게 거의 전부입니다!
