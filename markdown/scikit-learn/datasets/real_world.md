<!-- 원문: https://scikit-learn.org/stable/datasets/real_world.html | scikit-learn 1.10.0 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 9.2. 실제 데이터셋

scikit-learn은 필요하면 다운로드해 더 큰 데이터셋을 불러오는 도구를 제공합니다.

다음 함수를 사용해 불러올 수 있습니다.

|  |  |
| --- | --- |
| [`fetch_olivetti_faces`](https://scikit-learn.org/stable/modules/generated/sklearn.datasets.fetch_olivetti_faces.html#sklearn.datasets.fetch_olivetti_faces "(sklref에서)")(*[, data_home, ...]) | AT&T의 Olivetti faces 데이터셋을 불러옵니다(분류). |
| [`fetch_20newsgroups`](https://scikit-learn.org/stable/modules/generated/sklearn.datasets.fetch_20newsgroups.html#sklearn.datasets.fetch_20newsgroups "(sklref에서)")(*[, data_home, subset, ...]) | 20 newsgroups 데이터셋의 파일 이름과 데이터를 불러옵니다(분류). |
| [`fetch_20newsgroups_vectorized`](https://scikit-learn.org/stable/modules/generated/sklearn.datasets.fetch_20newsgroups_vectorized.html#sklearn.datasets.fetch_20newsgroups_vectorized "(sklref에서)")(*[, subset, ...]) | 20 newsgroups 데이터셋을 불러와 벡터화합니다(분류). |
| [`fetch_lfw_people`](https://scikit-learn.org/stable/modules/generated/sklearn.datasets.fetch_lfw_people.html#sklearn.datasets.fetch_lfw_people "(sklref에서)")(*[, data_home, funneled, ...]) | Labeled Faces in the Wild(LFW) people 데이터셋을 불러옵니다(분류). |
| [`fetch_lfw_pairs`](https://scikit-learn.org/stable/modules/generated/sklearn.datasets.fetch_lfw_pairs.html#sklearn.datasets.fetch_lfw_pairs "(sklref에서)")(*[, subset, data_home, ...]) | Labeled Faces in the Wild(LFW) pairs 데이터셋을 불러옵니다(분류). |
| [`fetch_covtype`](https://scikit-learn.org/stable/modules/generated/sklearn.datasets.fetch_covtype.html#sklearn.datasets.fetch_covtype "(sklref에서)")(*[, data_home, ...]) | covertype 데이터셋을 불러옵니다(분류). |
| [`fetch_rcv1`](https://scikit-learn.org/stable/modules/generated/sklearn.datasets.fetch_rcv1.html#sklearn.datasets.fetch_rcv1 "(sklref에서)")(*[, data_home, subset, ...]) | RCV1 다중 레이블 데이터셋을 불러옵니다(분류). |
| [`fetch_kddcup99`](https://scikit-learn.org/stable/modules/generated/sklearn.datasets.fetch_kddcup99.html#sklearn.datasets.fetch_kddcup99 "(sklref에서)")(*[, subset, data_home, ...]) | kddcup99 데이터셋을 불러옵니다(분류). |
| [`fetch_california_housing`](https://scikit-learn.org/stable/modules/generated/sklearn.datasets.fetch_california_housing.html#sklearn.datasets.fetch_california_housing "(sklref에서)")(*[, data_home, ...]) | 캘리포니아 주택 데이터셋을 불러옵니다(회귀). |
| [`fetch_species_distributions`](https://scikit-learn.org/stable/modules/generated/sklearn.datasets.fetch_species_distributions.html#sklearn.datasets.fetch_species_distributions "(sklref에서)")(*[, data_home, ...]) | Phillips et. al.의 종 분포 데이터셋을 불러오는 로더입니다. |

## 9.2.1. Olivetti faces 데이터셋

[이 데이터셋에는 얼굴 이미지 집합이 들어 있습니다.](https://cam-orl.co.uk/facedatabase.html) 이미지는 1992년 4월부터 1994년 4월까지 AT&T Laboratories Cambridge에서 촬영되었습니다. [`sklearn.datasets.fetch_olivetti_faces`](https://scikit-learn.org/stable/modules/generated/sklearn.datasets.fetch_olivetti_faces.html#sklearn.datasets.fetch_olivetti_faces "(sklref에서)") 함수는 AT&T에서 데이터 아카이브를 다운로드하는 데이터 가져오기/캐싱 함수입니다.

원래 웹사이트의 설명은 다음과 같습니다.

> 서로 다른 40명의 대상 각각에 대해 서로 다른 이미지가 10개씩 있습니다. 일부 대상의 이미지는 조명, 얼굴 표정(뜬 눈/감은 눈, 웃음/웃지 않음), 얼굴의 세부 사항(안경 착용/미착용)을 바꾸어 가며 서로 다른 시간에 촬영되었습니다. 모든 이미지는 어둡고 균일한 배경에서 대상이 똑바로 정면을 향한 자세로(옆으로 조금 움직이는 것은 허용) 촬영되었습니다.

**데이터셋 특징:**

|  |  |
| --- | --- |
| 클래스 | 40 |
| 전체 샘플 | 400 |
| 차원 수 | 4096 |
| 특성 | 실수, 0과 1 사이 |

이미지는 256단계의 회색조로 양자화되어 부호 없는 8비트 정수로 저장되어 있습니다. 로더는 이를 많은 알고리즘에서 다루기 더 쉬운 구간 [0, 1]의 부동소수점 값으로 변환합니다.

이 데이터베이스의 “타깃”은 사진 속 인물의 신원을 나타내는 0부터 39까지의 정수입니다. 하지만 클래스마다 예제가 10개뿐이므로, 이 비교적 작은 데이터셋은 비지도 또는 준지도 관점에서 더 흥미롭습니다.

원래 데이터셋은 92 x 112 이미지로 이루어져 있었지만, 여기서 사용할 수 있는 버전은 64x64 이미지로 이루어져 있습니다.

이 이미지를 사용할 때는 AT&T Laboratories Cambridge를 출처로 밝혀 주세요.

## 9.2.2. 20 newsgroups 텍스트 데이터셋

20 newsgroups 데이터셋은 토픽 20개에 대한 약 18000개의 뉴스그룹 게시물로 이루어져 있으며, 훈련(또는 개발)용과 테스트(또는 성능 평가)용이라는 두 부분집합으로 나누어져 있습니다. 훈련 세트와 테스트 세트의 분할은 특정 날짜 전후에 게시된 메시지를 기준으로 합니다.

이 모듈에는 로더가 두 개 있습니다. 첫 번째 [`sklearn.datasets.fetch_20newsgroups`](https://scikit-learn.org/stable/modules/generated/sklearn.datasets.fetch_20newsgroups.html#sklearn.datasets.fetch_20newsgroups "(sklref에서)")는 원시 텍스트의 리스트를 반환하며, 사용자 정의 매개변수를 사용하는 [`CountVectorizer`](https://scikit-learn.org/stable/modules/generated/sklearn.feature_extraction.text.CountVectorizer.html#sklearn.feature_extraction.text.CountVectorizer "(sklref에서)") 같은 텍스트 특성 추출기에 입력해 특성 벡터를 추출할 수 있습니다. 두 번째 [`sklearn.datasets.fetch_20newsgroups_vectorized`](https://scikit-learn.org/stable/modules/generated/sklearn.datasets.fetch_20newsgroups_vectorized.html#sklearn.datasets.fetch_20newsgroups_vectorized "(sklref에서)")는 바로 사용할 수 있는 특성을 반환합니다. 즉 특성 추출기를 사용할 필요가 없습니다.

**데이터셋 특징:**

|  |  |
| --- | --- |
| 클래스 | 20 |
| 전체 샘플 | 18846 |
| 차원 수 | 1 |
| 특성 | 텍스트 |

사용법

[`sklearn.datasets.fetch_20newsgroups`](https://scikit-learn.org/stable/modules/generated/sklearn.datasets.fetch_20newsgroups.html#sklearn.datasets.fetch_20newsgroups "(sklref에서)") 함수는 원래의 [20 newsgroups 웹사이트](http://people.csail.mit.edu/jrennie/20Newsgroups/)에서 데이터 아카이브를 다운로드하고, 아카이브 내용을 `~/scikit_learn_data/20news_home` 폴더에 풀고, 훈련 세트 폴더나 테스트 세트 폴더 또는 둘 다에 대해 [`sklearn.datasets.load_files`](https://scikit-learn.org/stable/modules/generated/sklearn.datasets.load_files.html#sklearn.datasets.load_files "(sklref에서)")를 호출하는 데이터 가져오기/캐싱 함수입니다:

```python
>>> from sklearn.datasets import fetch_20newsgroups
>>> newsgroups_train = fetch_20newsgroups(subset='train')

>>> from pprint import pprint
>>> pprint(list(newsgroups_train.target_names))
['alt.atheism',
 'comp.graphics',
 'comp.os.ms-windows.misc',
 'comp.sys.ibm.pc.hardware',
 'comp.sys.mac.hardware',
 'comp.windows.x',
 'misc.forsale',
 'rec.autos',
 'rec.motorcycles',
 'rec.sport.baseball',
 'rec.sport.hockey',
 'sci.crypt',
 'sci.electronics',
 'sci.med',
 'sci.space',
 'soc.religion.christian',
 'talk.politics.guns',
 'talk.politics.mideast',
 'talk.politics.misc',
 'talk.religion.misc']
```

실제 데이터는 `filenames` 어트리뷰트와 `target` 어트리뷰트에 있습니다. target 어트리뷰트는 범주의 정수 인덱스입니다:

```python
>>> newsgroups_train.filenames.shape
(11314,)
>>> newsgroups_train.target.shape
(11314,)
>>> newsgroups_train.target[:10]
array([ 7,  4,  4,  1, 14, 16, 13,  3,  2,  4])
```

[`sklearn.datasets.fetch_20newsgroups`](https://scikit-learn.org/stable/modules/generated/sklearn.datasets.fetch_20newsgroups.html#sklearn.datasets.fetch_20newsgroups "(sklref에서)") 함수에 불러올 범주의 리스트를 전달하면 범주 중 일부만 선택해 불러올 수 있습니다:

```python
>>> cats = ['alt.atheism', 'sci.space']
>>> newsgroups_train = fetch_20newsgroups(subset='train', categories=cats)

>>> list(newsgroups_train.target_names)
['alt.atheism', 'sci.space']
>>> newsgroups_train.filenames.shape
(1073,)
>>> newsgroups_train.target.shape
(1073,)
>>> newsgroups_train.target[:10]
array([0, 1, 1, 1, 0, 1, 1, 0, 0, 0])
```

텍스트를 벡터로 변환하기

텍스트 데이터를 예측 모델이나 군집화 모델에 입력하려면 먼저 텍스트를 통계 분석에 적합한 숫자 값의 벡터로 바꿔야 합니다. 이는 `sklearn.feature_extraction.text`의 유틸리티로 할 수 있으며, 다음 예는 20news의 부분집합에서 유니그램 토큰의 [TF-IDF](https://en.wikipedia.org/wiki/Tf-idf) 벡터를 추출하는 방법을 보여 줍니다:

```python
>>> from sklearn.feature_extraction.text import TfidfVectorizer
>>> categories = ['alt.atheism', 'talk.religion.misc',
...               'comp.graphics', 'sci.space']
>>> newsgroups_train = fetch_20newsgroups(subset='train',
...                                       categories=categories)
>>> vectorizer = TfidfVectorizer()
>>> vectors = vectorizer.fit_transform(newsgroups_train.data)
>>> vectors.shape
(2034, 34118)
```

추출한 TF-IDF 벡터는 매우 희소합니다. 30000차원이 넘는 공간에서 샘플당 0이 아닌 성분이 평균 159개입니다(0이 아닌 특성이 .5% 미만):

```python
>>> vectors.nnz / float(vectors.shape[0])
159.01327...
```

[`sklearn.datasets.fetch_20newsgroups_vectorized`](https://scikit-learn.org/stable/modules/generated/sklearn.datasets.fetch_20newsgroups_vectorized.html#sklearn.datasets.fetch_20newsgroups_vectorized "(sklref에서)")는 파일 이름 대신 바로 사용할 수 있는 토큰 횟수 특성을 반환하는 함수입니다.

더 현실적인 훈련을 위해 텍스트 필터링하기

분류기는 뉴스그룹 헤더처럼 20 Newsgroups 데이터에 나타나는 특정한 것에 과대적합되기 쉽습니다. 많은 분류기가 매우 높은 F 점수를 달성하지만, 그 결과는 이 기간에 속하지 않는 다른 문서에는 일반화되지 않습니다.

예를 들어 훈련이 빠르고 준수한 F 점수를 달성하는 다항 나이브 베이즈 분류기의 결과를 살펴봅시다:

```python
>>> from sklearn.naive_bayes import MultinomialNB
>>> from sklearn import metrics
>>> newsgroups_test = fetch_20newsgroups(subset='test',
...                                      categories=categories)
>>> vectors_test = vectorizer.transform(newsgroups_test.data)
>>> clf = MultinomialNB(alpha=.01)
>>> clf.fit(vectors, newsgroups_train.target)
MultinomialNB(alpha=0.01, class_prior=None, fit_prior=True)

>>> pred = clf.predict(vectors_test)
>>> metrics.f1_score(newsgroups_test.target, pred, average='macro')
0.88213...
```

([Classification of text documents using sparse features](https://scikit-learn.org/stable/auto_examples/text/plot_document_classification_20newsgroups.html#sphx-glr-auto-examples-text-plot-document-classification-20newsgroups-py "(sklref에서)") 예제는 시간에 따라 나누는 대신 훈련 데이터와 테스트 데이터를 섞으며, 이 경우 다항 나이브 베이즈는 0.88이라는 훨씬 더 높은 F 점수를 얻습니다. 이 분류기 안에서 무슨 일이 일어나고 있는지 의심스럽지 않나요?)

가장 유용한 정보를 주는 특성이 무엇인지 살펴봅시다.

```python
>>> import numpy as np
>>> def show_top10(classifier, vectorizer, categories):
...     feature_names = vectorizer.get_feature_names_out()
...     for i, category in enumerate(categories):
...         top10 = np.argsort(classifier.coef_[i])[-10:]
...         print("%s: %s" % (category, " ".join(feature_names[top10])))
...
>>> show_top10(clf, vectorizer, newsgroups_train.target_names)
alt.atheism: edu it and in you that is of to the
comp.graphics: edu in graphics it is for and of to the
sci.space: edu it that is in and space to of the
talk.religion.misc: not it you in is that and to of the
```

이제 이 특성들이 많은 것에 과대적합되었음을 볼 수 있습니다.

- 거의 모든 그룹이 `NNTP-Posting-Host:`와 `Distribution:` 같은 헤더가 더 자주 또는 덜 자주 나타나는지로 구별됩니다.
- 또 다른 중요한 특성은 보낸 사람이 대학교에 소속되어 있는지 여부이며, 이는 헤더나 서명으로 드러납니다.
- “article”이라는 단어도 중요한 특성입니다. 이는 사람들이 이전 게시물을 다음과 같이 얼마나 자주 인용하는지에 기반합니다. “In article [article ID], [name] <[e-mail address]> wrote:”
- 다른 특성은 당시에 글을 게시하던 특정 사람들의 이름과 이메일 주소에 일치합니다.

뉴스그룹을 구별하는 단서가 이렇게 많으므로 분류기는 텍스트에서 토픽을 식별할 필요가 거의 없으며, 모두 똑같이 높은 수준의 성능을 냅니다.

이런 이유로 20 Newsgroups 데이터를 불러오는 함수는 각 파일에서 어떤 종류의 정보를 제거할지 지정하는 **remove**라는 매개변수를 제공합니다. **remove**는 `('headers', 'footers', 'quotes')`의 부분집합이 들어 있는 튜플이어야 하며, 각각 헤더, 서명 블록, 인용 블록을 제거하도록 지정합니다.

```python
>>> newsgroups_test = fetch_20newsgroups(subset='test',
...                                      remove=('headers', 'footers', 'quotes'),
...                                      categories=categories)
>>> vectors_test = vectorizer.transform(newsgroups_test.data)
>>> pred = clf.predict(vectors_test)
>>> metrics.f1_score(pred, newsgroups_test.target, average='macro')
0.77310...
```

토픽 분류와 거의 관련이 없는 메타데이터를 제거했을 뿐인데 이 분류기의 F 점수가 크게 떨어졌습니다. 훈련 데이터에서도 이 메타데이터를 제거하면 더 떨어집니다.

```python
>>> newsgroups_train = fetch_20newsgroups(subset='train',
...                                       remove=('headers', 'footers', 'quotes'),
...                                       categories=categories)
>>> vectors = vectorizer.fit_transform(newsgroups_train.data)
>>> clf = MultinomialNB(alpha=.01)
>>> clf.fit(vectors, newsgroups_train.target)
MultinomialNB(alpha=0.01, class_prior=None, fit_prior=True)
```

```python
>>> vectors_test = vectorizer.transform(newsgroups_test.data)
>>> pred = clf.predict(vectors_test)
>>> metrics.f1_score(newsgroups_test.target, pred, average='macro')
0.76995...
```

다른 일부 분류기는 이 더 어려운 버전의 작업에 더 잘 대처합니다. `remove` 옵션을 사용할 때와 사용하지 않을 때 [Sample pipeline for text feature extraction and evaluation](https://scikit-learn.org/stable/auto_examples/model_selection/plot_grid_search_text_feature_extraction.html#sphx-glr-auto-examples-model-selection-plot-grid-search-text-feature-extraction-py "(sklref에서)") 예제를 실행해 결과를 비교해 보세요.

데이터 고려 사항

클리블랜드 인디언스는 미국 오하이오주 클리블랜드를 연고로 하는 메이저 리그 야구팀입니다. 2020년 12월에 다음과 같이 보도되었습니다. “조지 플로이드의 죽음과 인종 및 식민주의에 대한 전국적인 성찰로 촉발된 몇 달간의 논의 끝에 클리블랜드 인디언스는 이름을 바꾸기로 결정했다.” 구단주 Paul Dolan은 “구단이 비공식 별명인 트라이브(the Tribe)를 새 팀 이름으로 삼지 않을 것임을 분명히 했다.” Dolan은 “인디언스에서 반걸음만 물러나지는 않을 것”이라며 “아메리카 원주민을 주제로 한 이름은 갖지 않을 것”이라고 말했습니다.

<https://www.mlb.com/news/cleveland-indians-team-name-change>

권장 사항

- 20 Newsgroups 데이터에서 텍스트 분류기를 평가할 때는 뉴스그룹 관련 메타데이터를 제거해야 합니다. scikit-learn에서는 `remove=('headers', 'footers', 'quotes')`로 설정해 이를 수행할 수 있습니다. 더 현실적이므로 F 점수는 낮아집니다.
- 이 텍스트 데이터셋에는 특정 NLP 애플리케이션에 부적절할 수 있는 데이터가 들어 있습니다. 한 예가 위의 “데이터 고려 사항” 절에 나와 있습니다. 문장 완성, 군집화, 그 밖의 애플리케이션 같은 작업을 위한 NLP에서 현재의 텍스트 데이터셋을 사용할 때의 어려움은, 문화적으로 편향되고 선동적인 텍스트가 편향을 전파한다는 것입니다. 데이터셋을 사용하고 출력을 검토할 때 이를 고려해야 하며, 편향을 문서화해야 합니다.

예제

- [Sample pipeline for text feature extraction and evaluation](https://scikit-learn.org/stable/auto_examples/model_selection/plot_grid_search_text_feature_extraction.html#sphx-glr-auto-examples-model-selection-plot-grid-search-text-feature-extraction-py "(sklref에서)")
- [Classification of text documents using sparse features](https://scikit-learn.org/stable/auto_examples/text/plot_document_classification_20newsgroups.html#sphx-glr-auto-examples-text-plot-document-classification-20newsgroups-py "(sklref에서)")
- [FeatureHasher and DictVectorizer Comparison](https://scikit-learn.org/stable/auto_examples/text/plot_hashing_vs_dict_vectorizer.html#sphx-glr-auto-examples-text-plot-hashing-vs-dict-vectorizer-py "(sklref에서)")
- [Clustering text documents using k-means](https://scikit-learn.org/stable/auto_examples/text/plot_document_clustering.html#sphx-glr-auto-examples-text-plot-document-clustering-py "(sklref에서)")

## 9.2.3. Labeled Faces in the Wild 얼굴 인식 데이터셋

이 데이터셋은 인터넷에서 수집한 유명인의 JPEG 사진 모음이며, 자세한 내용은 Kaggle 웹사이트에서 볼 수 있습니다.

<https://www.kaggle.com/datasets/jessicali9530/lfw-dataset>

각 사진은 단일 얼굴을 중심으로 합니다. 일반적인 작업은 얼굴 검증이라고 합니다. 사진 두 장의 쌍이 주어지면 이진 분류기가 두 이미지가 같은 사람의 것인지 예측해야 합니다.

다른 작업인 얼굴 인식 또는 얼굴 식별은 알 수 없는 사람의 얼굴 사진이 주어졌을 때, 이전에 본 신원이 확인된 사람들의 사진 모음을 참조해 그 사람의 이름을 식별하는 것입니다.

얼굴 검증과 얼굴 인식은 모두 보통 얼굴 검출을 수행하도록 훈련한 모델의 출력에 대해 수행하는 작업입니다. 얼굴 검출에 가장 널리 쓰이는 모델은 Viola-Jones라고 하며 OpenCV 라이브러리에 구현되어 있습니다. LFW 얼굴은 이 얼굴 검출기로 다양한 온라인 웹사이트에서 추출되었습니다.

**데이터셋 특징:**

|  |  |
| --- | --- |
| 클래스 | 5749 |
| 전체 샘플 | 13233 |
| 차원 수 | 5828 |
| 특성 | 실수, 0과 255 사이 |

사용법

`scikit-learn`은 자동으로 다운로드하고, 캐시하고, 메타데이터 파일을 파싱하고, jpeg를 디코딩하고, 흥미로운 부분을 메모리 매핑된 numpy 배열로 변환하는 로더 두 개를 제공합니다. 이 데이터셋의 크기는 200 MB가 넘습니다. 첫 번째 불러오기에서는 보통 JPEG 파일의 관련 부분을 numpy 배열로 완전히 디코딩하는 데 몇 분 이상 걸립니다. 데이터셋을 한 번 불러오면, 이후에는 `joblib`을 사용해 디스크의 `~/scikit_learn_data/lfw_home/` 폴더에 메모이제이션된 메모리 매핑 버전을 사용하므로 불러오는 시간이 200ms 미만입니다.

첫 번째 로더는 다중 클래스 분류 작업(따라서 지도 학습)인 얼굴 식별 작업에 사용합니다:

```python
>>> from sklearn.datasets import fetch_lfw_people
>>> lfw_people = fetch_lfw_people(min_faces_per_person=70, resize=0.4)

>>> for name in lfw_people.target_names:
...     print(name)
...
Ariel Sharon
Colin Powell
Donald Rumsfeld
George W Bush
Gerhard Schroeder
Hugo Chavez
Tony Blair
```

기본 슬라이스는 배경을 대부분 제거한, 얼굴 주위의 사각형 모양입니다:

```python
>>> lfw_people.data.dtype
dtype('float32')

>>> lfw_people.data.shape
(1288, 1850)

>>> lfw_people.images.shape
(1288, 50, 37)
```

얼굴 `1140`개 각각에는 `target` 배열에서 단일 사람 id가 할당됩니다:

```python
>>> lfw_people.target.shape
(1288,)

>>> list(lfw_people.target[:10])
[5, 6, 3, 1, 0, 1, 3, 4, 3, 0]
```

두 번째 로더는 보통 얼굴 검증 작업에 사용합니다. 각 샘플은 같은 사람의 것이거나 아닌 사진 두 장의 쌍입니다:

```python
>>> from sklearn.datasets import fetch_lfw_pairs
>>> lfw_pairs_train = fetch_lfw_pairs(subset='train')

>>> list(lfw_pairs_train.target_names)
['Different persons', 'Same person']

>>> lfw_pairs_train.pairs.shape
(2200, 2, 62, 47)

>>> lfw_pairs_train.data.shape
(2200, 5828)

>>> lfw_pairs_train.target.shape
(2200,)
```

[`sklearn.datasets.fetch_lfw_people`](https://scikit-learn.org/stable/modules/generated/sklearn.datasets.fetch_lfw_people.html#sklearn.datasets.fetch_lfw_people "(sklref에서)") 함수와 [`sklearn.datasets.fetch_lfw_pairs`](https://scikit-learn.org/stable/modules/generated/sklearn.datasets.fetch_lfw_pairs.html#sklearn.datasets.fetch_lfw_pairs "(sklref에서)") 함수 모두 `color=True`를 전달하면 RGB 색상 채널이 있는 추가 차원을 얻을 수 있습니다. 이 경우 형상은 `(2200, 2, 62, 47, 3)`이 됩니다.

[`sklearn.datasets.fetch_lfw_pairs`](https://scikit-learn.org/stable/modules/generated/sklearn.datasets.fetch_lfw_pairs.html#sklearn.datasets.fetch_lfw_pairs "(sklref에서)") 데이터셋은 부분집합 3개로 나누어져 있습니다. 개발용 `train` 세트, 개발용 `test` 세트, 그리고 10겹 교차 검증 방식으로 성능 지표를 계산하기 위한 평가용 `10_folds` 세트입니다.

참고 문헌

- [Labeled Faces in the Wild: A Database for Studying Face Recognition
  in Unconstrained Environments.](https://people.cs.umass.edu/~elm/papers/lfw.pdf)
  Gary B. Huang, Manu Ramesh, Tamara Berg, and Erik Learned-Miller.
  University of Massachusetts, Amherst, Technical Report 07-49, October, 2007.

예제

- [Faces recognition example using eigenfaces and kernel approximation](https://scikit-learn.org/stable/auto_examples/applications/plot_face_recognition.html#sphx-glr-auto-examples-applications-plot-face-recognition-py "(sklref에서)")

## 9.2.4. 산림 피복 유형

이 데이터셋의 샘플은 미국 산림의 30×30m 구획에 해당하며, 각 구획의 피복 유형, 즉 우점 수종을 예측하는 작업을 위해 수집되었습니다. 피복 유형은 일곱 가지이므로 다중 클래스 분류 문제입니다. 각 샘플에는 [데이터셋 홈페이지](https://archive.ics.uci.edu/ml/datasets/Covertype)에 설명된 특성이 54개 있습니다. 특성 중 일부는 불리언 지시자이고, 다른 것은 이산 또는 연속 측정값입니다.

**데이터셋 특징:**

|  |  |
| --- | --- |
| 클래스 | 7 |
| 전체 샘플 | 581012 |
| 차원 수 | 54 |
| 특성 | int |

[`sklearn.datasets.fetch_covtype`](https://scikit-learn.org/stable/modules/generated/sklearn.datasets.fetch_covtype.html#sklearn.datasets.fetch_covtype "(sklref에서)")은 covertype 데이터셋을 불러옵니다. 이 함수는 특성 행렬이 `data` 멤버에, 타깃값이 `target`에 있는 딕셔너리와 유사한 ‘Bunch’ 객체를 반환합니다. 선택적 인수 ‘as_frame’을 ‘True’로 설정하면 `data`와 `target`을 pandas 데이터프레임으로 반환하며, 추가 멤버 `frame`도 있습니다. 데이터셋은 필요하면 웹에서 다운로드됩니다.

## 9.2.5. RCV1 데이터셋

Reuters Corpus Volume I(RCV1)은 Reuters, Ltd.가 연구 목적으로 제공한, 사람이 직접 분류한 800,000개가 넘는 뉴스 기사의 아카이브입니다. 이 데이터셋은 [[1]](#id5)에 자세히 설명되어 있습니다.

**데이터셋 특징:**

|  |  |
| --- | --- |
| 클래스 | 103 |
| 전체 샘플 | 804414 |
| 차원 수 | 47236 |
| 특성 | 실수, 0과 1 사이 |

[`sklearn.datasets.fetch_rcv1`](https://scikit-learn.org/stable/modules/generated/sklearn.datasets.fetch_rcv1.html#sklearn.datasets.fetch_rcv1 "(sklref에서)")은 다음 버전을 불러옵니다: RCV1-v2, 벡터, 전체 세트, 토픽 다중 레이블:

```python
>>> from sklearn.datasets import fetch_rcv1
>>> rcv1 = fetch_rcv1()
```

다음 어트리뷰트가 있는 딕셔너리와 유사한 객체를 반환합니다.

`data`: 특성 행렬은 샘플이 804414개이고 특성이 47236개인 scipy CSR 희소 행렬입니다. 0이 아닌 값에는 코사인 정규화된 로그 TF-IDF 벡터가 들어 있습니다. [[1]](#id5)에서는 거의 시간순인 분할이 제안되었습니다. 처음 23149개 샘플은 훈련 세트이고, 마지막 781265개 샘플은 테스트 세트입니다. 이는 공식 LYRL2004 시간순 분할을 따릅니다. 배열의 0이 아닌 값은 0.16%입니다:

```python
>>> rcv1.data.shape
(804414, 47236)
```

`target`: 타깃값은 샘플이 804414개이고 범주가 103개인 scipy CSR 희소 행렬에 저장됩니다. 각 샘플은 해당 범주에서 값이 1이고 나머지에서는 0입니다. 배열의 0이 아닌 값은 3.15%입니다:

```python
>>> rcv1.target.shape
(804414, 103)
```

`sample_id`: 각 샘플은 2286부터 810596까지의 (중간에 빈 번호가 있는) ID로 식별할 수 있습니다:

```python
>>> rcv1.sample_id[:3]
array([2286, 2287, 2288], dtype=uint32)
```

`target_names`: 타깃값은 각 샘플의 토픽입니다. 각 샘플은 토픽 하나 이상, 최대 17개에 속합니다. 토픽은 103개이며 각각 문자열로 표현됩니다. 말뭉치에서의 빈도는 ‘GMIL’의 5회부터 ‘CCAT’의 381327회까지 다섯 자릿수에 걸쳐 있습니다:

```python
>>> rcv1.target_names[:3].tolist()
['E11', 'ECAT', 'M11']
```

데이터셋은 필요하면 [rcv1 홈페이지](http://jmlr.csail.mit.edu/papers/volume5/lewis04a/)에서 다운로드됩니다. 압축된 크기는 약 656 MB입니다.

참고 문헌

[1]
([1](#id3),[2](#id4))

Lewis, D. D., Yang, Y., Rose, T. G., & Li, F. (2004).
RCV1: A new benchmark collection for text categorization research.
The Journal of Machine Learning Research, 5, 361-397.

## 9.2.6. Kddcup 99 데이터셋

KDD Cup ‘99 데이터셋은 MIT Lincoln Lab이 만든 1998년 DARPA 침입 탐지 시스템(IDS) 평가 데이터셋 [[2]](#id8)의 tcpdump 부분을 처리해 만들었습니다. ([데이터셋 홈페이지](https://kdd.ics.uci.edu/databases/kddcup99/kddcup99.html)에 설명된) 인공 데이터는 폐쇄된 네트워크와 직접 주입한 공격을 사용해, 정상 활동을 배경으로 많은 수의 서로 다른 유형의 공격을 만들도록 생성되었습니다. 처음 목표는 지도 학습 알고리즘을 위한 큰 훈련 세트를 만드는 것이었으므로 비정상 데이터의 비율(80.1%)이 큽니다. 이는 실제 세계에서는 비현실적이며, 다음과 같은 ‘비정상’ 데이터를 탐지하는 것이 목표인 비지도 이상 탐지에는 부적절합니다.

- 정상 데이터와 질적으로 다름
- 관측값 중에서 극소수임

따라서 KDD 데이터셋을 SA와 SF라는 서로 다른 데이터셋 두 개로 변환합니다.

- SA는 단순히 모든 정상 데이터와 비정상 데이터의 작은 비율을 선택해 이상의 비율이 1%가 되게 한 것입니다.
- SF는 [[3]](#id9)에서처럼 단순히 logged_in 속성이 양수인 데이터를 골라 침입 공격에 초점을 맞춘 것으로, 공격의 비율은 0.3%입니다.
- http와 smtp는 세 번째 특성이 각각 ‘http’와 ‘smtp’인 SF의 두 부분집합입니다.

일반 KDD 구조:

|  |  |
| --- | --- |
| 전체 샘플 | 4898431 |
| 차원 수 | 41 |
| 특성 | 이산(int) 또는 연속(float) |
| 타깃 | str, ‘normal.’ 또는 이상 유형의 이름 |

SA 구조:

|  |  |
| --- | --- |
| 전체 샘플 | 976158 |
| 차원 수 | 41 |
| 특성 | 이산(int) 또는 연속(float) |
| 타깃 | str, ‘normal.’ 또는 이상 유형의 이름 |

SF 구조:

|  |  |
| --- | --- |
| 전체 샘플 | 699691 |
| 차원 수 | 4 |
| 특성 | 이산(int) 또는 연속(float) |
| 타깃 | str, ‘normal.’ 또는 이상 유형의 이름 |

http 구조:

|  |  |
| --- | --- |
| 전체 샘플 | 619052 |
| 차원 수 | 3 |
| 특성 | 이산(int) 또는 연속(float) |
| 타깃 | str, ‘normal.’ 또는 이상 유형의 이름 |

smtp 구조:

|  |  |
| --- | --- |
| 전체 샘플 | 95373 |
| 차원 수 | 3 |
| 특성 | 이산(int) 또는 연속(float) |
| 타깃 | str, ‘normal.’ 또는 이상 유형의 이름 |

[`sklearn.datasets.fetch_kddcup99`](https://scikit-learn.org/stable/modules/generated/sklearn.datasets.fetch_kddcup99.html#sklearn.datasets.fetch_kddcup99 "(sklref에서)")는 kddcup99 데이터셋을 불러옵니다. 이 함수는 특성 행렬이 `data` 멤버에, 타깃값이 `target`에 있는 딕셔너리와 유사한 객체를 반환합니다. 선택적 인수 “as_frame”은 `data`를 pandas DataFrame으로, `target`을 pandas Series로 변환합니다. 데이터셋은 필요하면 웹에서 다운로드됩니다.

참고 문헌

[[2](#id6)]

Analysis and Results of the 1999 DARPA Off-Line Intrusion
Detection Evaluation, Richard Lippmann, Joshua W. Haines,
David J. Fried, Jonathan Korba, Kumar Das.

[[3](#id7)]

K. Yamanishi, J.-I. Takeuchi, G. Williams, and P. Milne. Online
unsupervised outlier detection using finite mixtures with
discounting learning algorithms. In Proceedings of the sixth
ACM SIGKDD international conference on Knowledge discovery
and data mining, pages 320-324. ACM Press, 2000.

## 9.2.7. 캘리포니아 주택 데이터셋

**데이터셋 특징:**

**인스턴스 수:**
  20640

**속성 수:**
  수치형 예측 속성 8개와 타깃

**속성 정보:**
  - MedInc 블록 그룹의 중위 소득
  - HouseAge 블록 그룹의 중위 주택 연식
  - AveRooms 가구당 평균 방 수
  - AveBedrms 가구당 평균 침실 수
  - Population 블록 그룹의 인구
  - AveOccup 평균 가구원 수
  - Latitude 블록 그룹의 위도
  - Longitude 블록 그룹의 경도

**결측 속성값:**
  없음

이 데이터셋은 StatLib에서 얻었습니다: <https://lib.stat.cmu.edu/datasets/houses.zip>

타깃 변수는 캘리포니아 구역의 중위 주택 가격이며, 십만 달러($100,000) 단위로 표현됩니다.

이 데이터셋은 1990년 미국 인구 조사에서 도출했으며, 인구 조사 블록 그룹마다 행 하나를 사용합니다. 블록 그룹은 미국 인구 조사국이 표본 데이터를 공개하는 가장 작은 지리적 단위입니다(블록 그룹의 인구는 보통 600명에서 3,000명입니다).

가구는 한 집에 거주하는 사람들의 집단입니다. 이 데이터셋의 평균 방 수와 평균 침실 수는 가구당으로 제공되므로, 휴양지처럼 가구가 적고 빈집이 많은 블록 그룹에서는 이 열의 값이 놀랄 만큼 클 수 있습니다.

[`sklearn.datasets.fetch_california_housing`](https://scikit-learn.org/stable/modules/generated/sklearn.datasets.fetch_california_housing.html#sklearn.datasets.fetch_california_housing "(sklref에서)") 함수를 사용해 다운로드하고 불러올 수 있습니다.

참고 문헌

- Pace, R. Kelley and Ronald Barry, Sparse Spatial Autoregressions,
  Statistics and Probability Letters, 33:291-297, 1997.

## 9.2.8. 종 분포 데이터셋

이 데이터셋은 중앙아메리카와 남아메리카에서 두 종의 지리적 분포를 나타냅니다. 두 종은 다음과 같습니다.

- 갈색목세발가락나무늘보인 [“Bradypus variegatus”](http://www.iucnredlist.org/details/3038/0).
- Forest Small Rice Rat이라고도 하며 페루, 콜롬비아, 에콰도르, 페루, 베네수엘라에 사는 설치류인 [“Microryzomys minutus”](http://www.iucnredlist.org/details/13408/0).

`data` 어트리뷰트와 `target` 어트리뷰트가 들어 있는 `Bunch`가 반환되지 않으므로 일반적인 데이터셋이 아닙니다. 대신 여러 종의 “밀도” 지도를 만들 수 있게 해 주는 정보가 있습니다.

지도의 격자는 `x_left_lower_corner`, `y_left_lower_corner`, `Nx`, `Ny`, `grid_size` 어트리뷰트를 사용해 만들 수 있습니다. 이들은 각각 격자 왼쪽 아래 모서리의 x 좌표와 y 좌표, x축과 y축 방향의 점의 수, 격자의 간격 크기에 해당합니다.

격자의 각 위치에서의 밀도는 `coverage` 어트리뷰트에 들어 있습니다.

마지막으로 `train` 어트리뷰트와 `test` 어트리뷰트에는 특정 위치에 있는 종의 위치에 관한 정보가 들어 있습니다.

이 데이터셋은 Phillips et. al. (2006)이 제공했습니다.

참고 문헌

- [“Maximum entropy modeling of species geographic distributions”](http://rob.schapire.net/papers/ecolmod.pdf) S. J. Phillips,
  R. P. Anderson, R. E. Schapire - Ecological Modelling, 190:231-259, 2006.

예제

- [Species distribution modeling](https://scikit-learn.org/stable/auto_examples/applications/plot_species_distribution_modeling.html#sphx-glr-auto-examples-applications-plot-species-distribution-modeling-py "(sklref에서)")
