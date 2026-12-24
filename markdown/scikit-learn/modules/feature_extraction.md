<!-- 원문: https://scikit-learn.org/stable/modules/feature_extraction.html | scikit-learn 1.10.0 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 8.2. 특성 추출

[`sklearn.feature_extraction`](https://scikit-learn.org/stable/api/sklearn.feature_extraction.html#module-sklearn.feature_extraction "(sklref에서)") 모듈은 텍스트와 이미지 같은 형식으로 이루어진 데이터셋에서 머신러닝 알고리즘이 지원하는 형식의 특성을 추출하는 데 사용할 수 있습니다.

참고

특성 추출은 [특성 선택](feature_selection.md#feature-selection)과 매우 다릅니다. 전자는 텍스트나 이미지 같은 임의의 데이터를 머신러닝에 사용할 수 있는 수치형 특성으로 변환하는 것이고, 후자는 이런 특성에 적용하는 머신러닝 기법입니다.

## 8.2.1. 딕셔너리에서 특성 불러오기

[`DictVectorizer`](https://scikit-learn.org/stable/modules/generated/sklearn.feature_extraction.DictVectorizer.html#sklearn.feature_extraction.DictVectorizer "(sklref에서)") 클래스는 표준 Python `dict` 객체의 리스트로 표현된 특성 배열을 scikit-learn 추정기가 사용하는 NumPy/SciPy 표현으로 변환하는 데 사용할 수 있습니다.

Python의 `dict`는 처리 속도가 특별히 빠르지는 않지만, 사용하기 편리하고, 희소하며(없는 특성은 저장할 필요가 없음), 값 외에 특성 이름도 저장한다는 장점이 있습니다.

[`DictVectorizer`](https://scikit-learn.org/stable/modules/generated/sklearn.feature_extraction.DictVectorizer.html#sklearn.feature_extraction.DictVectorizer "(sklref에서)")는 범주형(명목형, 이산형이라고도 함) 특성에 대해 K개 중 1개 또는 “원-핫” 인코딩이라고 하는 것을 구현합니다. 범주형 특성은 값이 순서가 없는 이산적인 가능성의 목록(예: 토픽 식별자, 객체의 유형, 태그, 이름 등)으로 제한되는 “속성-값” 쌍입니다.

다음에서 “city”는 범주형 속성이고 “temperature”는 일반적인 수치형 특성입니다:

```python
>>> measurements = [
...     {'city': 'Dubai', 'temperature': 33.},
...     {'city': 'London', 'temperature': 12.},
...     {'city': 'San Francisco', 'temperature': 18.},
... ]

>>> from sklearn.feature_extraction import DictVectorizer
>>> vec = DictVectorizer()

>>> vec.fit_transform(measurements).toarray()
array([[ 1.,  0.,  0., 33.],
       [ 0.,  1.,  0., 12.],
       [ 0.,  0.,  1., 18.]])

>>> vec.get_feature_names_out()
array(['city=Dubai', 'city=London', 'city=San Francisco', 'temperature'], ...)
```

[`DictVectorizer`](https://scikit-learn.org/stable/modules/generated/sklearn.feature_extraction.DictVectorizer.html#sklearn.feature_extraction.DictVectorizer "(sklref에서)")는 예를 들어 영화의 여러 범주처럼 한 특성에 대해 여러 문자열 값을 받습니다.

데이터베이스가 각 영화를 (필수는 아닌) 몇 가지 범주와 개봉 연도로 분류한다고 가정해 봅시다.

```python
>>> movie_entry = [{'category': ['thriller', 'drama'], 'year': 2003},
...                {'category': ['animation', 'family'], 'year': 2011},
...                {'year': 1974}]
>>> vec.fit_transform(movie_entry).toarray()
array([[0.000e+00, 1.000e+00, 0.000e+00, 1.000e+00, 2.003e+03],
       [1.000e+00, 0.000e+00, 1.000e+00, 0.000e+00, 2.011e+03],
       [0.000e+00, 0.000e+00, 0.000e+00, 0.000e+00, 1.974e+03]])
>>> vec.get_feature_names_out()
array(['category=animation', 'category=drama', 'category=family',
       'category=thriller', 'year'], ...)
>>> vec.transform({'category': ['thriller'],
...                'unseen_feature': '3'}).toarray()
array([[0., 0., 0., 1., 0.]])
```

[`DictVectorizer`](https://scikit-learn.org/stable/modules/generated/sklearn.feature_extraction.DictVectorizer.html#sklearn.feature_extraction.DictVectorizer "(sklref에서)")는 자연어 처리 모델에서 시퀀스 분류기를 훈련하는 데도 유용한 표현 변환입니다. 이런 모델은 보통 관심 있는 특정 단어 주변에서 특성 윈도우를 추출해 작동합니다.

예를 들어 시퀀스 분류기(예: 청커)를 훈련하기 위한 보조 태그로 사용하려는 품사(PoS) 태그를 추출하는 첫 번째 알고리즘이 있다고 합시다. 다음 딕셔너리는 ‘The cat sat on the mat.’라는 문장에서 ‘sat’이라는 단어 주변에서 추출한 이런 특성 윈도우일 수 있습니다:

```python
>>> pos_window = [
...     {
...         'word-2': 'the',
...         'pos-2': 'DT',
...         'word-1': 'cat',
...         'pos-1': 'NN',
...         'word+1': 'on',
...         'pos+1': 'PP',
...     },
...     # in a real application one would extract many such dictionaries
... ]
```

이 설명은 (정규화를 위해 [`TfidfTransformer`](https://scikit-learn.org/stable/modules/generated/sklearn.feature_extraction.text.TfidfTransformer.html#sklearn.feature_extraction.text.TfidfTransformer "(sklref에서)")로 전달한 다음에) 분류기에 입력하기에 적합한 희소 2차원 행렬로 벡터화할 수 있습니다:

```python
>>> vec = DictVectorizer()
>>> pos_vectorized = vec.fit_transform(pos_window)
>>> pos_vectorized
<Compressed Sparse...dtype 'float64'
  with 6 stored elements and shape (1, 6)>
>>> pos_vectorized.toarray()
array([[1., 1., 1., 1., 1., 1.]])
>>> vec.get_feature_names_out()
array(['pos+1=PP', 'pos-1=NN', 'pos-2=DT', 'word+1=on', 'word-1=cat',
       'word-2=the'], ...)
```

짐작할 수 있듯이 문서 말뭉치의 개별 단어마다 이런 맥락을 추출하면 결과 행렬은 매우 넓어지고(원-핫 특성이 많음), 대부분은 거의 항상 값이 0입니다. 결과 데이터 구조가 메모리에 들어갈 수 있도록 `DictVectorizer` 클래스는 기본적으로 `numpy.ndarray` 대신 `scipy.sparse` 행렬을 사용합니다.

## 8.2.2. 특성 해싱

[`FeatureHasher`](https://scikit-learn.org/stable/modules/generated/sklearn.feature_extraction.FeatureHasher.html#sklearn.feature_extraction.FeatureHasher "(sklref에서)") 클래스는 [특성 해싱](https://en.wikipedia.org/wiki/Feature_hashing) 또는 “해싱 트릭”이라고 알려진 기법을 사용하는, 빠르고 메모리를 적게 사용하는 벡터화기입니다. 벡터화기처럼 훈련에서 만난 특성의 해시 테이블을 만드는 대신, [`FeatureHasher`](https://scikit-learn.org/stable/modules/generated/sklearn.feature_extraction.FeatureHasher.html#sklearn.feature_extraction.FeatureHasher "(sklref에서)") 인스턴스는 특성에 해시 함수를 적용해 샘플 행렬에서의 열 인덱스를 직접 결정합니다. 그 결과 속도가 빨라지고 메모리 사용량이 줄지만 검사 가능성은 희생됩니다. 해셔는 입력 특성이 어떤 모습이었는지 기억하지 않으며 `inverse_transform` 메서드가 없습니다.

해시 함수는 (관련 없는) 특성 사이에 충돌을 일으킬 수 있으므로, 부호가 있는 해시 함수를 사용하고 해시값의 부호가 특성에 대해 출력 행렬에 저장되는 값의 부호를 결정합니다. 이렇게 하면 충돌이 오차를 누적하기보다 서로 상쇄될 가능성이 크고, 모든 출력 특성 값의 예상 평균은 0입니다. 이 메커니즘은 기본적으로 `alternate_sign=True`로 활성화되어 있으며 해시 테이블 크기가 작을 때(`n_features < 10000`) 특히 유용합니다. 해시 테이블 크기가 크면 음수가 아닌 입력을 기대하는 [`MultinomialNB`](https://scikit-learn.org/stable/modules/generated/sklearn.naive_bayes.MultinomialNB.html#sklearn.naive_bayes.MultinomialNB "(sklref에서)") 같은 추정기나 [`chi2`](https://scikit-learn.org/stable/modules/generated/sklearn.feature_selection.chi2.html#sklearn.feature_selection.chi2 "(sklref에서)") 특성 선택기에 출력을 전달할 수 있도록 비활성화할 수 있습니다.

[`FeatureHasher`](https://scikit-learn.org/stable/modules/generated/sklearn.feature_extraction.FeatureHasher.html#sklearn.feature_extraction.FeatureHasher "(sklref에서)")는 생성자 매개변수 `input_type`에 따라 매핑(Python의 `dict`와 `collections` 모듈에 있는 그 변형 등), `(feature, value)` 쌍 또는 문자열을 받습니다. 매핑은 `(feature, value)` 쌍의 리스트로 취급하고, 단일 문자열은 암묵적으로 값이 1입니다. 따라서 `['feat1', 'feat2', 'feat3']`은 `[('feat1', 1), ('feat2', 1), ('feat3', 1)]`로 해석됩니다. 샘플에 단일 특성이 여러 번 나타나면 연결된 값을 합합니다(따라서 `('feat', 2)`와 `('feat', 3.5)`는 `('feat', 5.5)`가 됩니다). [`FeatureHasher`](https://scikit-learn.org/stable/modules/generated/sklearn.feature_extraction.FeatureHasher.html#sklearn.feature_extraction.FeatureHasher "(sklref에서)")의 출력은 항상 CSR 형식의 `scipy.sparse` 행렬입니다.

특성 해싱은 문서 분류에 사용할 수 있지만, [`CountVectorizer`](https://scikit-learn.org/stable/modules/generated/sklearn.feature_extraction.text.CountVectorizer.html#sklearn.feature_extraction.text.CountVectorizer "(sklref에서)")와 달리 [`FeatureHasher`](https://scikit-learn.org/stable/modules/generated/sklearn.feature_extraction.FeatureHasher.html#sklearn.feature_extraction.FeatureHasher "(sklref에서)")는 유니코드를 UTF-8로 인코딩하는 것 외에는 단어 분할이나 다른 전처리를 하지 않습니다. 토크나이저와 해셔를 결합한 것은 아래의 [해싱 트릭으로 큰 텍스트 말뭉치 벡터화하기](#hashing-vectorizer)를 참고하세요.

예를 들어 `(token, part_of_speech)` 쌍에서 추출한 특성이 필요한 단어 수준의 자연어 처리 작업을 생각해 봅시다. Python 제너레이터 함수를 사용해 특성을 추출할 수 있습니다:

```python
def token_features(token, part_of_speech):
    if token.isdigit():
        yield "numeric"
    else:
        yield "token={}".format(token.lower())
        yield "token,pos={},{}".format(token, part_of_speech)
    if token[0].isupper():
        yield "uppercase_initial"
    if token.isupper():
        yield "all_uppercase"
    yield "pos={}".format(part_of_speech)
```

그러면 `FeatureHasher.transform`에 입력할 `raw_X`는 다음과 같이 구성할 수 있습니다:

```python
raw_X = (token_features(tok, pos_tagger(tok)) for tok in corpus)
```

그리고 다음과 같이 해셔에 입력하면:

```python
hasher = FeatureHasher(input_type='string')
X = hasher.transform(raw_X)
```

`scipy.sparse` 행렬 `X`를 얻습니다.

특성 추출에 지연 평가를 도입하는 제너레이터 컴프리헨션을 사용한다는 점에 주목하세요. 토큰은 해셔가 요청할 때만 처리됩니다.

구현 세부 사항

[`FeatureHasher`](https://scikit-learn.org/stable/modules/generated/sklearn.feature_extraction.FeatureHasher.html#sklearn.feature_extraction.FeatureHasher "(sklref에서)")는 MurmurHash3의 부호 있는 32비트 변형을 사용합니다. 그 결과(그리고 `scipy.sparse`의 한계 때문에) 현재 지원되는 최대 특성 수는 \(2^{31} - 1\)입니다.

Weinberger et al.의 원래 해싱 트릭 정식화에서는 두 개의 별도 해시 함수 \(h\)와 \(\xi\)를 사용해 각각 특성의 열 인덱스와 부호를 결정했습니다. 현재 구현은 MurmurHash3의 부호 비트가 다른 비트와 독립이라는 가정 아래 작동합니다.

해시 함수를 열 인덱스로 변환하는 데 단순한 나머지 연산을 사용하므로 `n_features` 매개변수로 2의 거듭제곱을 사용하는 것이 좋습니다. 그렇지 않으면 특성이 열에 고르게 매핑되지 않습니다.

참고 문헌

- [MurmurHash3](https://github.com/aappleby/smhasher).

참고 문헌

- Kilian Weinberger, Anirban Dasgupta, John Langford, Alex Smola and
  Josh Attenberg (2009). [Feature hashing for large scale multitask learning](https://alex.smola.org/papers/2009/Weinbergeretal09.pdf). Proc. ICML.

## 8.2.3. 텍스트 특성 추출

### 8.2.3.1. Bag of Words 표현

텍스트 분석은 머신러닝 알고리즘의 주요 응용 분야입니다. 하지만 기호의 시퀀스인 원시 데이터를 알고리즘에 직접 입력할 수는 없습니다. 대부분의 알고리즘은 길이가 가변적인 원시 텍스트 문서가 아니라 크기가 고정된 수치형 특성 벡터를 기대하기 때문입니다.

이를 해결하기 위해 scikit-learn은 텍스트 콘텐츠에서 수치형 특성을 추출하는 가장 일반적인 방법을 위한 유틸리티를 제공합니다. 구체적으로 다음과 같습니다.

- 문자열을 **토큰화**하고 가능한 각 토큰에 정수 id를 부여합니다. 예를 들어 공백과 구두점을 토큰 구분자로 사용합니다.
- 각 문서에서 토큰이 나타나는 횟수를 **계수**합니다.
- 대부분의 샘플/문서에 나타나는 토큰의 중요도를 줄이면서 **정규화**하고 가중치를 부여합니다.

이 방식에서 특성과 샘플은 다음과 같이 정의됩니다.

- 각 **개별 토큰의 출현 빈도**(정규화 여부와 무관)를 **특성**으로 취급합니다.
- 주어진 **문서**의 모든 토큰 빈도 벡터를 다변량 **샘플**로 간주합니다.

따라서 문서 말뭉치는 문서마다 행이 하나, 말뭉치에 나타나는 토큰(예: 단어)마다 열이 하나 있는 행렬로 표현할 수 있습니다.

텍스트 문서의 모음을 수치형 특성 벡터로 바꾸는 일반적인 과정을 **벡터화**라고 합니다. 이 특정한 전략(토큰화, 계수, 정규화)을 **Bag of Words** 또는 “Bag of n-grams” 표현이라고 합니다. 문서는 단어의 출현으로 기술되며, 문서에서 단어의 상대적인 위치 정보는 완전히 무시됩니다.

### 8.2.3.2. 희소성

대부분의 문서는 보통 말뭉치에 사용된 단어의 매우 작은 부분집합만 사용하므로, 결과 행렬에는 0인 특성값이 많습니다(보통 99% 이상).

예를 들어 (이메일 같은) 짧은 텍스트 문서 10,000개의 모음은 전체적으로 고유 단어가 100,000개 정도인 어휘를 사용하지만, 각 문서는 개별적으로 고유 단어를 100개에서 1000개 사용합니다.

이런 행렬을 메모리에 저장하고 행렬/벡터 대수 연산의 속도를 높이기 위해, 구현에서는 보통 `scipy.sparse` 패키지에서 사용할 수 있는 구현 같은 희소 표현을 사용합니다.

### 8.2.3.3. 일반적인 벡터화기 사용법

[`CountVectorizer`](https://scikit-learn.org/stable/modules/generated/sklearn.feature_extraction.text.CountVectorizer.html#sklearn.feature_extraction.text.CountVectorizer "(sklref에서)")는 토큰화와 출현 횟수 계수를 단일 클래스에 구현합니다:

```python
>>> from sklearn.feature_extraction.text import CountVectorizer
```

이 모델에는 매개변수가 많지만 기본값은 상당히 합리적입니다(자세한 내용은 [참조 문서](https://scikit-learn.org/stable/api/sklearn.feature_extraction.html#feature-extraction-ref-from-text "(sklref에서)")를 참고하세요):

```python
>>> vectorizer = CountVectorizer()
>>> vectorizer
CountVectorizer()
```

이를 사용해 최소한의 텍스트 문서 말뭉치를 토큰화하고 단어 출현 횟수를 세어 봅시다:

```python
>>> corpus = [
...     'This is the first document.',
...     'This is the second second document.',
...     'And the third one.',
...     'Is this the first document?',
... ]
>>> X = vectorizer.fit_transform(corpus)
>>> X
<Compressed Sparse...dtype 'int64'
  with 19 stored elements and shape (4, 9)>
```

기본 구성은 2글자 이상인 단어를 추출해 문자열을 토큰화합니다. 이 단계를 수행하는 특정 함수를 명시적으로 요청할 수 있습니다:

```python
>>> analyze = vectorizer.build_analyzer()
>>> analyze("This is a text document to analyze.") == (
...     ['this', 'is', 'text', 'document', 'to', 'analyze'])
True
```

학습 중에 분석기가 찾은 각 용어에는 결과 행렬의 열에 해당하는 고유한 정수 인덱스가 할당됩니다. 열에 대한 이 해석은 다음과 같이 가져올 수 있습니다:

```python
>>> vectorizer.get_feature_names_out()
array(['and', 'document', 'first', 'is', 'one', 'second', 'the',
       'third', 'this'], ...)

>>> X.toarray()
array([[0, 1, 1, 1, 0, 0, 1, 0, 1],
       [0, 1, 0, 1, 0, 2, 1, 0, 1],
       [1, 0, 0, 0, 1, 0, 1, 1, 0],
       [0, 1, 1, 1, 0, 0, 1, 0, 1]]...)
```

특성 이름에서 열 인덱스로의 역방향 매핑은 벡터화기의 `vocabulary_` 어트리뷰트에 저장됩니다:

```python
>>> vectorizer.vocabulary_.get('document')
1
```

따라서 훈련 말뭉치에서 보지 못한 단어는 이후에 transform 메서드를 호출할 때 완전히 무시됩니다:

```python
>>> vectorizer.transform(['Something completely new.']).toarray()
array([[0, 0, 0, 0, 0, 0, 0, 0, 0]]...)
```

앞의 말뭉치에서 첫 번째 문서와 마지막 문서의 단어가 정확히 같으므로 같은 벡터로 인코딩된다는 점에 주목하세요. 특히 마지막 문서가 의문문이라는 정보를 잃습니다. 국소적인 순서 정보의 일부를 보존하기 위해 1-gram(개별 단어)에 더해 단어의 2-gram을 추출할 수 있습니다:

```python
>>> bigram_vectorizer = CountVectorizer(ngram_range=(1, 2),
...                                     token_pattern=r'\b\w+\b', min_df=1)
>>> analyze = bigram_vectorizer.build_analyzer()
>>> analyze('Bi-grams are cool!') == (
...     ['bi', 'grams', 'are', 'cool', 'bi grams', 'grams are', 'are cool'])
True
```

따라서 이 벡터화기가 추출한 어휘는 훨씬 크며, 이제 국소적인 위치 패턴에 인코딩된 모호성을 해소할 수 있습니다:

```python
>>> X_2 = bigram_vectorizer.fit_transform(corpus).toarray()
>>> X_2
array([[0, 0, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0, 1, 1, 0],
       [0, 0, 1, 0, 0, 1, 1, 0, 0, 2, 1, 1, 1, 0, 1, 0, 0, 0, 1, 1, 0],
       [1, 1, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 1, 1, 1, 0, 0, 0],
       [0, 0, 1, 1, 1, 1, 0, 1, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0, 1, 0, 1]]...)
```

특히 의문형 “Is this”는 마지막 문서에만 나타납니다:

```python
>>> feature_index = bigram_vectorizer.vocabulary_.get('is this')
>>> X_2[:, feature_index]
array([0, 0, 0, 1]...)
```

### 8.2.3.4. 불용어 사용하기

불용어는 “and”, “the”, “him” 같은 단어로, 텍스트의 내용을 나타내는 데 유용한 정보를 주지 않는다고 추정되며, 예측에 유용한 정보로 해석되는 것을 피하기 위해 제거할 수 있습니다. 하지만 문체나 성격을 분류할 때처럼 비슷한 단어가 예측에 유용할 때도 있습니다.

제공되는 ‘english’ 불용어 목록에는 알려진 문제가 여러 가지 있습니다. 어떤 작업에는 더 맞춤화된 해결책이 필요할 수 있으므로, 이 목록은 일반적인 ‘만능’ 해결책을 목표로 하지 않습니다. 자세한 내용은 [[NQY18]](#nqy18)을 참고하세요.

불용어 목록을 선택할 때 주의하세요. 널리 쓰이는 불용어 목록에는 *computer*처럼 일부 작업에 매우 유용한 정보를 주는 단어가 포함되어 있을 수 있습니다.

불용어 목록에 벡터화기에서 사용한 것과 같은 전처리와 토큰화가 적용되었는지도 확인해야 합니다. CountVectorizer의 기본 토크나이저는 *we’ve*라는 단어를 *we*와 *ve*로 분할하므로, `stop_words`에 *we’ve*는 있지만 *ve*가 없으면 변환된 텍스트에 *we’ve*에서 나온 *ve*가 유지됩니다. scikit-learn의 벡터화기는 일부 종류의 불일치를 식별해 경고하려고 합니다.

참고 문헌

[[NQY18](#id5)]

J. Nothman, H. Qin and R. Yurchak (2018).
[“Stop Word Lists in Free Open-source Software Packages”](https://aclweb.org/anthology/W18-2502).
In *Proc. Workshop for NLP Open Source Software*.

### 8.2.3.5. Tf-idf 용어 가중치

큰 텍스트 말뭉치에서 일부 단어(예: 영어의 “the”, “a”, “is”)는 매우 많이 나타나므로 문서의 실제 내용에 관한 의미 있는 정보를 거의 담고 있지 않습니다. 횟수 데이터를 그대로 분류기에 입력하면 이런 매우 빈번한 용어가 더 드물지만 더 흥미로운 용어의 빈도를 가리게 됩니다.

횟수 특성을 분류기가 사용하기에 적합한 부동소수점 값으로 다시 가중하기 위해 tf-idf 변환을 매우 흔히 사용합니다.

Tf는 **용어 빈도(term-frequency)**를 의미하고, tf-idf는 용어 빈도에 **역문서 빈도(inverse document-frequency)**를 곱한 것을 의미합니다: \(\text{tf-idf(t,d)}=\text{tf(t,d)} \times \text{idf(t)}\).

`TfidfTransformer`의 기본 설정 `TfidfTransformer(norm='l2', use_idf=True, smooth_idf=True, sublinear_tf=False)`를 사용하면, 주어진 문서에 용어가 나타나는 횟수인 용어 빈도에 다음과 같이 계산하는 idf 성분을 곱합니다.

\(\text{idf}(t) = \log{\frac{1 + n}{1+\text{df}(t)}} + 1\),

여기서 \(n\)은 문서 집합에 있는 전체 문서의 수이고, \(\text{df}(t)\)는 문서 집합에서 용어 \(t\)가 들어 있는 문서의 수입니다. 그런 다음 결과 tf-idf 벡터를 유클리드 노름으로 정규화합니다.

\(v_{norm} = \frac{v}{||v||_2} = \frac{v}{\sqrt{v{_1}^2 +
v{_2}^2 + \dots + v{_n}^2}}\).

이는 원래 정보 검색을 위해 (검색 엔진 결과의 순위 함수로) 개발된 용어 가중 방식이지만, 문서 분류와 군집화에서도 유용하게 쓰이게 되었습니다.

다음 절들에서는 tf-idf를 정확히 어떻게 계산하는지, 그리고 scikit-learn의 [`TfidfTransformer`](https://scikit-learn.org/stable/modules/generated/sklearn.feature_extraction.text.TfidfTransformer.html#sklearn.feature_extraction.text.TfidfTransformer "(sklref에서)")와 [`TfidfVectorizer`](https://scikit-learn.org/stable/modules/generated/sklearn.feature_extraction.text.TfidfVectorizer.html#sklearn.feature_extraction.text.TfidfVectorizer "(sklref에서)")에서 계산하는 tf-idf가 idf를 다음과 같이 정의하는 표준 교과서 표기법과 어떻게 조금 다른지에 관한 추가 설명과 예를 제공합니다.

\(\text{idf}(t) = \log{\frac{n}{1+\text{df}(t)}}.\)

`smooth_idf=False`인 [`TfidfTransformer`](https://scikit-learn.org/stable/modules/generated/sklearn.feature_extraction.text.TfidfTransformer.html#sklearn.feature_extraction.text.TfidfTransformer "(sklref에서)")와 [`TfidfVectorizer`](https://scikit-learn.org/stable/modules/generated/sklearn.feature_extraction.text.TfidfVectorizer.html#sklearn.feature_extraction.text.TfidfVectorizer "(sklref에서)")에서는 “1”을 idf의 분모가 아니라 idf에 더합니다.

\(\text{idf}(t) = \log{\frac{n}{\text{df}(t)}} + 1\)

이 정규화는 [`TfidfTransformer`](https://scikit-learn.org/stable/modules/generated/sklearn.feature_extraction.text.TfidfTransformer.html#sklearn.feature_extraction.text.TfidfTransformer "(sklref에서)") 클래스로 구현되어 있습니다:

```python
>>> from sklearn.feature_extraction.text import TfidfTransformer
>>> transformer = TfidfTransformer(smooth_idf=False)
>>> transformer
TfidfTransformer(smooth_idf=False)
```

여기서도 모든 매개변수에 관한 자세한 내용은 [참조 문서](https://scikit-learn.org/stable/api/sklearn.feature_extraction.html#feature-extraction-ref-from-text "(sklref에서)")를 참고하세요.

tf-idf 행렬의 수치 예

다음과 같은 횟수의 예를 들어 봅시다. 첫 번째 용어는 100% 나타나므로 별로 흥미롭지 않습니다. 다른 두 특성은 50% 미만으로만 나타나므로 문서의 내용을 더 잘 대표할 가능성이 큽니다:

```python
>>> counts = [[3, 0, 1],
...           [2, 0, 0],
...           [3, 0, 0],
...           [4, 0, 0],
...           [3, 2, 0],
...           [3, 0, 2]]
...
>>> tfidf = transformer.fit_transform(counts)
>>> tfidf
<Compressed Sparse...dtype 'float64'
  with 9 stored elements and shape (6, 3)>

>>> tfidf.toarray()
array([[0.81940995, 0.        , 0.57320793],
      [1.        , 0.        , 0.        ],
      [1.        , 0.        , 0.        ],
      [1.        , 0.        , 0.        ],
      [0.47330339, 0.88089948, 0.        ],
      [0.58149261, 0.        , 0.81355169]])
```

각 행은 유클리드 노름이 1이 되도록 정규화됩니다.

\(v_{norm} = \frac{v}{||v||_2} = \frac{v}{\sqrt{v{_1}^2 +
v{_2}^2 + \dots + v{_n}^2}}\)

예를 들어 `counts` 배열에 있는 첫 번째 문서의 첫 번째 용어의 tf-idf는 다음과 같이 계산할 수 있습니다.

\(n = 6\)

\(\text{df}(t)_{\text{term1}} = 6\)

\(\text{idf}(t)_{\text{term1}} =
\log \frac{n}{\text{df}(t)} + 1 = \log(1)+1 = 1\)

\(\text{tf-idf}_{\text{term1}} = \text{tf} \times \text{idf} = 3 \times 1 = 3\)

이제 문서의 나머지 용어 2개에 대해 이 계산을 반복하면 다음을 얻습니다.

\(\text{tf-idf}_{\text{term2}} = 0 \times (\log(6/1)+1) = 0\)

\(\text{tf-idf}_{\text{term3}} = 1 \times (\log(6/2)+1) \approx 2.0986\)

그리고 원시 tf-idf 벡터는 다음과 같습니다.

\(\text{tf-idf}_{\text{raw}} = [3, 0, 2.0986].\)

그런 다음 유클리드(L2) 노름을 적용하면 문서 1에 대해 다음과 같은 tf-idf를 얻습니다.

\(\frac{[3, 0, 2.0986]}{\sqrt{\big(3^2 + 0^2 + 2.0986^2\big)}}
= [ 0.819, 0, 0.573].\)

게다가 기본 매개변수 `smooth_idf=True`는 모음에 있는 모든 용어가 정확히 한 번씩 들어 있는 추가 문서를 본 것처럼 분자와 분모에 “1”을 더해 0으로 나누기를 방지합니다.

\(\text{idf}(t) = \log{\frac{1 + n}{1+\text{df}(t)}} + 1\)

이 수정을 사용하면 문서 1의 세 번째 용어의 tf-idf는 1.8473으로 바뀝니다.

\(\text{tf-idf}_{\text{term3}} = 1 \times \log(7/3)+1 \approx 1.8473\)

그리고 L2 정규화된 tf-idf는 다음과 같이 바뀝니다.

\(\frac{[3, 0, 1.8473]}{\sqrt{\big(3^2 + 0^2 + 1.8473^2\big)}}
= [0.8515, 0, 0.5243]\):

```python
>>> transformer = TfidfTransformer()
>>> transformer.fit_transform(counts).toarray()
array([[0.85151335, 0.        , 0.52433293],
      [1.        , 0.        , 0.        ],
      [1.        , 0.        , 0.        ],
      [1.        , 0.        , 0.        ],
      [0.55422893, 0.83236428, 0.        ],
      [0.63035731, 0.        , 0.77630514]])
```

`fit` 메서드 호출로 계산된 각 특성의 가중치는 모델 어트리뷰트에 저장됩니다:

```python
>>> transformer.idf_
array([1., 2.25, 1.84])
```

tf-idf는 텍스트 특성에 매우 자주 사용되므로, [`CountVectorizer`](https://scikit-learn.org/stable/modules/generated/sklearn.feature_extraction.text.CountVectorizer.html#sklearn.feature_extraction.text.CountVectorizer "(sklref에서)")와 [`TfidfTransformer`](https://scikit-learn.org/stable/modules/generated/sklearn.feature_extraction.text.TfidfTransformer.html#sklearn.feature_extraction.text.TfidfTransformer "(sklref에서)")의 모든 옵션을 단일 모델에 결합한 [`TfidfVectorizer`](https://scikit-learn.org/stable/modules/generated/sklearn.feature_extraction.text.TfidfVectorizer.html#sklearn.feature_extraction.text.TfidfVectorizer "(sklref에서)")라는 클래스도 있습니다:

```python
>>> from sklearn.feature_extraction.text import TfidfVectorizer
>>> vectorizer = TfidfVectorizer()
>>> vectorizer.fit_transform(corpus)
<Compressed Sparse...dtype 'float64'
  with 19 stored elements and shape (4, 9)>
```

tf-idf 정규화는 매우 유용한 경우가 많지만, 이진 출현 표시가 더 좋은 특성을 제공하는 경우도 있습니다. 이는 [`CountVectorizer`](https://scikit-learn.org/stable/modules/generated/sklearn.feature_extraction.text.CountVectorizer.html#sklearn.feature_extraction.text.CountVectorizer "(sklref에서)")의 `binary` 매개변수를 사용해 할 수 있습니다. 특히 [베르누이 나이브 베이즈](naive_bayes.md#bernoulli-naive-bayes) 같은 일부 추정기는 이산 불리언 확률 변수를 명시적으로 모델링합니다. 또한 매우 짧은 텍스트는 tf-idf 값에 잡음이 많을 가능성이 큰 반면, 이진 출현 정보는 더 안정적입니다.

언제나처럼 특성 추출 매개변수를 조정하는 가장 좋은 방법은 교차 검증된 그리드 검색을 사용하는 것입니다. 예를 들어 특성 추출기를 분류기와 파이프라인으로 연결합니다.

- [Sample pipeline for text feature extraction and evaluation](https://scikit-learn.org/stable/auto_examples/model_selection/plot_grid_search_text_feature_extraction.html#sphx-glr-auto-examples-model-selection-plot-grid-search-text-feature-extraction-py "(sklref에서)")

예제

- [Classification of text documents using sparse features](https://scikit-learn.org/stable/auto_examples/text/plot_document_classification_20newsgroups.html#sphx-glr-auto-examples-text-plot-document-classification-20newsgroups-py "(sklref에서)"): Tf-idf로 가중된 문서-용어 희소 행렬을 사용한 특성 인코딩.
- [FeatureHasher and DictVectorizer Comparison](https://scikit-learn.org/stable/auto_examples/text/plot_hashing_vs_dict_vectorizer.html#sphx-glr-auto-examples-text-plot-hashing-vs-dict-vectorizer-py "(sklref에서)"): 여러 특성 추출기의 효율 비교.
- [Clustering text documents using k-means](https://scikit-learn.org/stable/auto_examples/text/plot_document_clustering.html#sphx-glr-auto-examples-text-plot-document-clustering-py "(sklref에서)"): 문서 군집화 및 [`HashingVectorizer`](https://scikit-learn.org/stable/modules/generated/sklearn.feature_extraction.text.HashingVectorizer.html#sklearn.feature_extraction.text.HashingVectorizer "(sklref에서)")와의 비교.
- [Sample pipeline for text feature extraction and evaluation](https://scikit-learn.org/stable/auto_examples/model_selection/plot_grid_search_text_feature_extraction.html#sphx-glr-auto-examples-model-selection-plot-grid-search-text-feature-extraction-py "(sklref에서)"): 파이프라인의 일부로 [`TfidfVectorizer`](https://scikit-learn.org/stable/modules/generated/sklearn.feature_extraction.text.TfidfVectorizer.html#sklearn.feature_extraction.text.TfidfVectorizer "(sklref에서)")의 하이퍼파라미터 튜닝하기.

### 8.2.3.6. 텍스트 파일 디코딩하기

텍스트는 문자로 이루어져 있지만 파일은 바이트로 이루어져 있습니다. 이 바이트들은 어떤 *인코딩*에 따라 문자를 나타냅니다. Python에서 텍스트 파일을 다루려면 그 바이트를 유니코드라는 문자 집합으로 *디코딩*해야 합니다. 일반적인 인코딩으로는 ASCII, Latin-1(서유럽), KOI8-R(러시아어)과 범용 인코딩인 UTF-8, UTF-16이 있습니다. 그 밖에도 많은 인코딩이 있습니다.

참고

인코딩을 ‘문자 집합’이라고도 하지만 이 용어는 덜 정확합니다. 단일 문자 집합에 여러 인코딩이 있을 수 있기 때문입니다.

scikit-learn의 텍스트 특성 추출기는 텍스트 파일을 디코딩하는 방법을 알고 있지만, 파일의 인코딩이 무엇인지 알려 주어야만 합니다. [`CountVectorizer`](https://scikit-learn.org/stable/modules/generated/sklearn.feature_extraction.text.CountVectorizer.html#sklearn.feature_extraction.text.CountVectorizer "(sklref에서)")는 이를 위해 `encoding` 매개변수를 받습니다. 현대적인 텍스트 파일의 올바른 인코딩은 아마 UTF-8일 것이므로 이것이 기본값입니다(`encoding="utf-8"`).

하지만 불러오는 텍스트가 실제로 UTF-8로 인코딩되어 있지 않으면 `UnicodeDecodeError`가 발생합니다. `decode_error` 매개변수를 `"ignore"`나 `"replace"`로 설정하면 벡터화기가 디코딩 오류를 알리지 않게 할 수 있습니다. 자세한 내용은 Python 함수 `bytes.decode`의 문서를 참고하세요(Python 프롬프트에서 `help(bytes.decode)`를 입력하세요).

텍스트 디코딩 문제 해결

텍스트를 디코딩하는 데 문제가 있으면 다음을 시도해 보세요.

- 텍스트의 실제 인코딩이 무엇인지 알아보세요. 파일에 인코딩을 알려 주는 헤더나 README가 함께 제공될 수도 있고, 텍스트의 출처에 따라 가정할 수 있는 표준 인코딩이 있을 수도 있습니다.
- UNIX 명령 `file`을 사용하면 일반적으로 어떤 종류의 인코딩인지 알아낼 수 있습니다. Python `chardet` 모듈에는 특정 인코딩을 추측하는 `chardetect.py`라는 스크립트가 있지만, 추측이 항상 올바르다고 믿을 수는 없습니다.
- UTF-8을 시도하고 오류를 무시할 수 있습니다. `bytes.decode(errors='replace')`로 바이트 문자열을 디코딩해 모든 디코딩 오류를 의미 없는 문자로 바꾸거나, 벡터화기에서 `decode_error='replace'`로 설정할 수 있습니다. 이렇게 하면 특성의 유용성이 손상될 수 있습니다.
- 실제 텍스트는 서로 다른 인코딩을 사용했을 수 있는 다양한 출처에서 올 수 있으며, 인코딩된 것과 다른 인코딩으로 부주의하게 디코딩된 것일 수도 있습니다. 이는 웹에서 가져온 텍스트에서 흔합니다. Python 패키지 [ftfy](https://github.com/LuminosoInsight/python-ftfy)는 일부 종류의 디코딩 오류를 자동으로 정리할 수 있으므로, 알 수 없는 텍스트를 `latin-1`로 디코딩한 다음 `ftfy`를 사용해 오류를 고쳐 볼 수 있습니다.
- 텍스트에 인코딩이 뒤죽박죽 섞여 있어 정리하기가 너무 어려우면(20 Newsgroups 데이터셋이 그렇습니다) `latin-1` 같은 단순한 단일 바이트 인코딩을 대신 사용할 수 있습니다. 일부 텍스트가 잘못 표시될 수 있지만, 적어도 같은 바이트 시퀀스는 항상 같은 특성을 나타냅니다.

예를 들어 다음 코드 조각은 `chardet`(scikit-learn에 포함되어 있지 않으며 별도로 설치해야 함)를 사용해 세 텍스트의 인코딩을 알아냅니다. 그런 다음 텍스트를 벡터화하고 학습된 어휘를 출력합니다. 출력은 여기에 표시하지 않습니다.

```python
>>> import chardet
>>> text1 = b"Sei mir gegr\xc3\xbc\xc3\x9ft mein Sauerkraut"
>>> text2 = b"holdselig sind deine Ger\xfcche"
>>> text3 = b"\xff\xfeA\x00u\x00f\x00 \x00F\x00l\x00\xfc\x00g\x00e\x00l\x00n\x00 \x00d\x00e\x00s\x00 \x00G\x00e\x00s\x00a\x00n\x00g\x00e\x00s\x00,\x00 \x00H\x00e\x00r\x00z\x00l\x00i\x00e\x00b\x00c\x00h\x00e\x00n\x00,\x00 \x00t\x00r\x00a\x00g\x00 \x00i\x00c\x00h\x00 \x00d\x00i\x00c\x00h\x00 \x00f\x00o\x00r\x00t\x00"
>>> decoded = [x.decode(chardet.detect(x)['encoding'])
...            for x in (text1, text2, text3)]
>>> v = CountVectorizer().fit(decoded).vocabulary_
>>> for term in v: print(v)
```

(`chardet`의 버전에 따라 첫 번째 텍스트의 인코딩을 잘못 추측할 수 있습니다.)

유니코드와 문자 인코딩 전반에 대한 소개는 Joel Spolsky의 [모든 소프트웨어 개발자가 유니코드에 관해 반드시 알아야 할 최소한의 지식](https://www.joelonsoftware.com/articles/Unicode.html)을 참고하세요.

### 8.2.3.7. 응용과 예제

Bag of Words 표현은 상당히 단순하지만 실제로 놀랄 만큼 유용합니다.

특히 **지도 설정**에서는 빠르고 확장 가능한 선형 모델과 성공적으로 결합해 **문서 분류기**를 훈련할 수 있습니다. 예를 들면 다음과 같습니다.

- [Classification of text documents using sparse features](https://scikit-learn.org/stable/auto_examples/text/plot_document_classification_20newsgroups.html#sphx-glr-auto-examples-text-plot-document-classification-20newsgroups-py "(sklref에서)")

**비지도 설정**에서는 [K-평균](clustering.md#k-means) 같은 군집화 알고리즘을 적용해 비슷한 문서를 함께 묶는 데 사용할 수 있습니다.

- [Clustering text documents using k-means](https://scikit-learn.org/stable/auto_examples/text/plot_document_clustering.html#sphx-glr-auto-examples-text-plot-document-clustering-py "(sklref에서)")

마지막으로 예를 들어 [비음수 행렬 분해(NMF 또는 NNMF)](decomposition.md#nmf)를 사용해 군집화의 하드 할당 제약을 완화하면 말뭉치의 주요 토픽을 발견할 수 있습니다.

- [Topic extraction with Non-negative Matrix Factorization and Latent Dirichlet Allocation](https://scikit-learn.org/stable/auto_examples/applications/plot_topics_extraction_with_nmf_lda.html#sphx-glr-auto-examples-applications-plot-topics-extraction-with-nmf-lda-py "(sklref에서)")

### 8.2.3.8. Bag of Words 표현의 한계

유니그램의 모음(Bag of Words가 바로 이것입니다)은 구와 여러 단어로 이루어진 표현을 포착할 수 없으며, 사실상 단어 순서에 대한 의존성을 모두 무시합니다. 또한 Bag of Words 모델은 있을 수 있는 철자 오류나 단어 파생을 고려하지 않습니다.

N-gram이 해결책입니다! 단순한 유니그램(n=1) 모음을 만드는 대신, 연속된 단어 쌍의 출현 횟수를 세는 바이그램(n=2) 모음을 선호할 수 있습니다.

다른 방법으로 철자 오류와 파생에 강한 표현인 문자 n-gram의 모음을 고려할 수도 있습니다.

예를 들어 문서 두 개로 이루어진 말뭉치 `['words', 'wprds']`를 다룬다고 합시다. 두 번째 문서에는 단어 ‘words’의 철자 오류가 있습니다. 단순한 Bag of Words 표현은 이 둘을 가능한 특성 두 개가 모두 다른, 매우 다른 문서로 간주합니다. 하지만 문자 2-gram 표현은 특성 8개 중 4개에서 문서가 일치한다는 것을 찾아내며, 이는 사용하는 분류기가 더 잘 결정하는 데 도움이 될 수 있습니다:

```python
>>> ngram_vectorizer = CountVectorizer(analyzer='char_wb', ngram_range=(2, 2))
>>> counts = ngram_vectorizer.fit_transform(['words', 'wprds'])
>>> ngram_vectorizer.get_feature_names_out()
array([' w', 'ds', 'or', 'pr', 'rd', 's ', 'wo', 'wp'], ...)
>>> counts.toarray().astype(int)
array([[1, 1, 1, 0, 1, 1, 1, 0],
       [1, 1, 0, 1, 1, 1, 0, 1]])
```

위 예에서는 단어 경계 안의 문자에서만 n-gram을 만드는(양쪽을 공백으로 채움) `char_wb` 분석기를 사용합니다. 반면 `char` 분석기는 단어에 걸쳐 있는 n-gram을 만듭니다:

```python
>>> ngram_vectorizer = CountVectorizer(analyzer='char_wb', ngram_range=(5, 5))
>>> ngram_vectorizer.fit_transform(['jumpy fox'])
<Compressed Sparse...dtype 'int64'
  with 4 stored elements and shape (1, 4)>

>>> ngram_vectorizer.get_feature_names_out()
array([' fox ', ' jump', 'jumpy', 'umpy '], ...)

>>> ngram_vectorizer = CountVectorizer(analyzer='char', ngram_range=(5, 5))
>>> ngram_vectorizer.fit_transform(['jumpy fox'])
<Compressed Sparse...dtype 'int64'
  with 5 stored elements and shape (1, 5)>
>>> ngram_vectorizer.get_feature_names_out()
array(['jumpy', 'mpy f', 'py fo', 'umpy ', 'y fox'], ...)
```

단어 경계를 고려하는 변형 `char_wb`는 공백으로 단어를 구분하는 언어에서 특히 흥미롭습니다. 이런 경우 원시 `char` 변형보다 잡음이 상당히 적은 특성을 생성하기 때문입니다. 이런 언어에서는 철자 오류와 단어 파생에 대한 강건성을 유지하면서, 이런 특성을 사용해 훈련한 분류기의 예측 정확도와 수렴 속도를 모두 높일 수 있습니다.

개별 단어 대신 n-gram을 추출해 일부 국소적인 위치 정보를 보존할 수 있지만, Bag of Words와 Bag of n-grams는 문서의 내부 구조 대부분을 파괴하고, 따라서 그 내부 구조가 담고 있는 의미의 대부분도 파괴합니다.

따라서 자연어 이해라는 더 넓은 작업을 다루려면 문장과 단락의 국소 구조를 고려해야 합니다. 그래서 이런 모델 중 다수는 현재 scikit-learn의 범위 밖에 있는 “구조화된 출력” 문제로 다루어집니다.

### 8.2.3.9. 해싱 트릭으로 큰 텍스트 말뭉치 벡터화하기

위의 벡터화 방식은 간단하지만 **문자열 토큰에서 정수 특성 인덱스로의 매핑을 메모리에** 유지한다는(`vocabulary_` 어트리뷰트) 사실 때문에 **큰 데이터셋을 다룰 때 여러 문제**가 생깁니다.

- 말뭉치가 클수록 어휘가 커지고, 따라서 메모리 사용량도 커집니다.
- 학습하려면 원래 데이터셋의 크기에 비례하는 크기의 중간 데이터 구조를 할당해야 합니다.
- 단어 매핑을 만들려면 데이터셋을 한 번 모두 훑어야 하므로 텍스트 분류기를 엄격한 온라인 방식으로 학습시킬 수 없습니다.
- `vocabulary_`가 큰 벡터화기를 피클링하고 언피클링하는 것은 매우 느릴 수 있습니다(보통 같은 크기의 NumPy 배열 같은 평면 데이터 구조를 피클링/언피클링하는 것보다 훨씬 느립니다).
- `vocabulary_` 어트리뷰트는 세밀한 동기화 장벽이 있는 공유 상태여야 하므로 벡터화 작업을 동시에 실행되는 하위 작업으로 쉽게 분할할 수 없습니다. 토큰 문자열에서 특성 인덱스로의 매핑은 각 토큰이 처음 나타나는 순서에 따라 달라지므로 공유해야 하며, 이는 동시 작업자의 성능을 떨어뜨려 순차 변형보다 더 느리게 만들 수도 있습니다.

[`FeatureHasher`](https://scikit-learn.org/stable/modules/generated/sklearn.feature_extraction.FeatureHasher.html#sklearn.feature_extraction.FeatureHasher "(sklref에서)") 클래스가 구현하는 “해싱 트릭”([특성 해싱](#feature-hashing))과 [`CountVectorizer`](https://scikit-learn.org/stable/modules/generated/sklearn.feature_extraction.text.CountVectorizer.html#sklearn.feature_extraction.text.CountVectorizer "(sklref에서)")의 텍스트 전처리 및 토큰화 기능을 결합하면 이런 한계를 극복할 수 있습니다.

이 조합은 [`CountVectorizer`](https://scikit-learn.org/stable/modules/generated/sklearn.feature_extraction.text.CountVectorizer.html#sklearn.feature_extraction.text.CountVectorizer "(sklref에서)")와 API가 대부분 호환되는 변환기 클래스인 [`HashingVectorizer`](https://scikit-learn.org/stable/modules/generated/sklearn.feature_extraction.text.HashingVectorizer.html#sklearn.feature_extraction.text.HashingVectorizer "(sklref에서)")에 구현되어 있습니다. [`HashingVectorizer`](https://scikit-learn.org/stable/modules/generated/sklearn.feature_extraction.text.HashingVectorizer.html#sklearn.feature_extraction.text.HashingVectorizer "(sklref에서)")는 상태가 없으므로 `fit`을 호출할 필요가 없습니다:

```python
>>> from sklearn.feature_extraction.text import HashingVectorizer
>>> hv = HashingVectorizer(n_features=10)
>>> hv.transform(corpus)
<Compressed Sparse...dtype 'float64'
  with 16 stored elements and shape (4, 10)>
```

벡터 출력에서 0이 아닌 특성 토큰이 16개 추출된 것을 볼 수 있습니다. 이는 앞에서 같은 토이 말뭉치에서 [`CountVectorizer`](https://scikit-learn.org/stable/modules/generated/sklearn.feature_extraction.text.CountVectorizer.html#sklearn.feature_extraction.text.CountVectorizer "(sklref에서)")가 추출한 0이 아닌 값 19개보다 적습니다. 이 차이는 `n_features` 매개변수의 값이 작아 생긴 해시 함수 충돌 때문입니다.

실제 환경에서는 `n_features` 매개변수를 기본값 `2 ** 20`(약 백만 개의 가능한 특성)으로 둘 수 있습니다. 메모리나 뒤따르는 모델의 크기가 문제이면 `2 ** 18` 같은 더 작은 값을 선택하는 것이 일반적인 텍스트 분류 작업에서 추가 충돌을 너무 많이 일으키지 않으면서 도움이 될 수 있습니다.

차원 수는 CSR 행렬에서 작동하는 알고리즘(`LinearSVC(dual=True)`, `Perceptron`, `SGDClassifier`)의 CPU 훈련 시간에는 영향을 주지 않지만, CSC 행렬에서 작동하는 알고리즘(`LinearSVC(dual=False)`, `Lasso()` 등)에는 영향을 준다는 점에 유의하세요.

기본 설정으로 다시 시도해 봅시다:

```python
>>> hv = HashingVectorizer()
>>> hv.transform(corpus)
<Compressed Sparse...dtype 'float64'
  with 19 stored elements and shape (4, 1048576)>
```

더 이상 충돌이 생기지 않지만, 대신 출력 공간의 차원 수가 훨씬 커집니다. 물론 여기서 사용한 19개 이외의 다른 용어는 여전히 서로 충돌할 수 있습니다.

[`HashingVectorizer`](https://scikit-learn.org/stable/modules/generated/sklearn.feature_extraction.text.HashingVectorizer.html#sklearn.feature_extraction.text.HashingVectorizer "(sklref에서)")에는 다음과 같은 한계도 있습니다.

- 매핑을 수행하는 해시 함수의 단방향 성질 때문에 모델을 역변환할 수 없고(`inverse_transform` 메서드 없음), 특성의 원래 문자열 표현에 접근할 수도 없습니다.
- IDF 가중치는 모델에 상태를 도입하므로 제공하지 않습니다. 필요하면 파이프라인에서 뒤에 [`TfidfTransformer`](https://scikit-learn.org/stable/modules/generated/sklearn.feature_extraction.text.TfidfTransformer.html#sklearn.feature_extraction.text.TfidfTransformer "(sklref에서)")를 추가할 수 있습니다.

HashingVectorizer로 코어 외부 확장 수행하기

[`HashingVectorizer`](https://scikit-learn.org/stable/modules/generated/sklearn.feature_extraction.text.HashingVectorizer.html#sklearn.feature_extraction.text.HashingVectorizer "(sklref에서)")를 사용할 때의 흥미로운 점은 [코어 외부](https://en.wikipedia.org/wiki/Out-of-core_algorithm) 확장을 수행할 수 있다는 것입니다. 즉 컴퓨터의 주 메모리에 들어가지 않는 데이터에서 학습할 수 있습니다.

코어 외부 확장을 구현하는 전략 하나는 데이터를 미니배치로 추정기에 스트리밍하는 것입니다. 추정기의 입력 공간이 항상 같은 차원 수를 갖도록 각 미니배치를 [`HashingVectorizer`](https://scikit-learn.org/stable/modules/generated/sklearn.feature_extraction.text.HashingVectorizer.html#sklearn.feature_extraction.text.HashingVectorizer "(sklref에서)")로 벡터화합니다. 따라서 어느 시점에서든 사용하는 메모리의 양은 미니배치의 크기로 제한됩니다. 이런 접근법으로 받아들일 수 있는 데이터의 양에는 제한이 없지만, 실용적인 관점에서 학습 시간은 작업에 쓰려는 CPU 시간으로 제한되는 경우가 많습니다.

텍스트 분류 작업에서의 본격적인 코어 외부 확장 예는 [Out-of-core classification of text documents](https://scikit-learn.org/stable/auto_examples/applications/plot_out_of_core_classification.html#sphx-glr-auto-examples-applications-plot-out-of-core-classification-py "(sklref에서)")를 참고하세요.

### 8.2.3.10. 벡터화기 클래스 사용자 정의하기

벡터화기 생성자에 콜러블을 전달해 동작을 사용자 정의할 수 있습니다:

```python
>>> def my_tokenizer(s):
...     return s.split()
...
>>> vectorizer = CountVectorizer(tokenizer=my_tokenizer)
>>> vectorizer.build_analyzer()(u"Some... punctuation!") == (
...     ['some...', 'punctuation!'])
True
```

구체적으로 다음과 같이 부릅니다.

- `preprocessor`: 전체 문서를 (단일 문자열로) 입력받아, 변환되었을 수 있는 버전의 문서를 여전히 전체 문자열로 반환하는 콜러블. HTML 태그를 제거하거나 전체 문서를 소문자로 바꾸는 등의 작업에 사용할 수 있습니다.
- `tokenizer`: 전처리기의 출력을 받아 토큰으로 분할한 다음 토큰의 리스트를 반환하는 콜러블.
- `analyzer`: 전처리기와 토크나이저를 대체하는 콜러블. 기본 분석기는 모두 전처리기와 토크나이저를 호출하지만, 사용자 정의 분석기는 이를 건너뜁니다. N-gram 추출과 불용어 필터링은 분석기 수준에서 이루어지므로, 사용자 정의 분석기는 이 단계들을 다시 구현해야 할 수 있습니다.

(Lucene 사용자는 이 이름들을 알아볼 수 있지만, scikit-learn의 개념이 Lucene의 개념에 일대일로 대응하지 않을 수 있다는 점에 유의하세요.)

전처리기, 토크나이저, 분석기가 모델 매개변수를 알게 하려면 사용자 정의 함수를 전달하는 대신 클래스를 상속해 `build_preprocessor`, `build_tokenizer`, `build_analyzer` 팩터리 메서드를 재정의할 수 있습니다.

팁과 요령

- 외부 패키지가 문서를 미리 토큰화했다면, 토큰을 공백으로 구분해 파일(또는 문자열)에 저장하고 `analyzer=str.split`을 전달하세요
- 어간 추출, 표제어 추출, 복합어 분할, 품사 기반 필터링 등 정교한 토큰 수준 분석은 scikit-learn 코드베이스에 포함되어 있지 않지만, 토크나이저나 분석기를 사용자 정의해 추가할 수 있습니다. 다음은 [NLTK](https://www.nltk.org/)를 사용하는 토크나이저와 표제어 추출기가 있는 `CountVectorizer`입니다:

  ```python
  >>> from nltk import word_tokenize
  >>> from nltk.stem import WordNetLemmatizer
  >>> class LemmaTokenizer:
  ...     def __init__(self):
  ...         self.wnl = WordNetLemmatizer()
  ...     def __call__(self, doc):
  ...         return [self.wnl.lemmatize(t) for t in word_tokenize(doc)]
  ...
  >>> vect = CountVectorizer(tokenizer=LemmaTokenizer())
  ```

  (이 코드는 구두점을 걸러내지 않는다는 점에 유의하세요.)

  예를 들어 다음 예는 일부 영국식 철자를 미국식 철자로 변환합니다:

  ```python
  >>> import re
  >>> def to_british(tokens):
  ...     for t in tokens:
  ...         t = re.sub(r"(...)our$", r"\1or", t)
  ...         t = re.sub(r"([bt])re$", r"\1er", t)
  ...         t = re.sub(r"([iy])s(e$|ing|ation)", r"\1z\2", t)
  ...         t = re.sub(r"ogue$", "og", t)
  ...         yield t
  ...
  >>> class CustomVectorizer(CountVectorizer):
  ...     def build_tokenizer(self):
  ...         tokenize = super().build_tokenizer()
  ...         return lambda doc: list(to_british(tokenize(doc)))
  ...
  >>> print(CustomVectorizer().build_analyzer()(u"color colour"))
  [...'color', ...'color']
  ```

  다른 방식의 전처리에도 사용할 수 있습니다. 예로는 어간 추출, 표제어 추출, 숫자 토큰 정규화가 있으며, 마지막 것은 다음 예제에 나와 있습니다.

  - [Biclustering documents with the Spectral Co-clustering algorithm](https://scikit-learn.org/stable/auto_examples/bicluster/plot_bicluster_newsgroups.html#sphx-glr-auto-examples-bicluster-plot-bicluster-newsgroups-py "(sklref에서)")

벡터화기를 사용자 정의하는 것은 공백 같은 명시적인 단어 구분자를 사용하지 않는 아시아 언어를 처리할 때도 유용할 수 있습니다.

## 8.2.4. 이미지 특성 추출

### 8.2.4.1. 패치 추출

[`extract_patches_2d`](https://scikit-learn.org/stable/modules/generated/sklearn.feature_extraction.image.extract_patches_2d.html#sklearn.feature_extraction.image.extract_patches_2d "(sklref에서)") 함수는 2차원 배열로 저장된 이미지나, 세 번째 축에 색상 정보가 있는 3차원 배열로 저장된 이미지에서 패치를 추출합니다. 모든 패치에서 이미지를 재구성하려면 [`reconstruct_from_patches_2d`](https://scikit-learn.org/stable/modules/generated/sklearn.feature_extraction.image.reconstruct_from_patches_2d.html#sklearn.feature_extraction.image.reconstruct_from_patches_2d "(sklref에서)")를 사용하세요. 예를 들어 색상 채널이 3개(예: RGB 형식)인 4x4 픽셀 그림을 생성해 봅시다:

```python
>>> import numpy as np
>>> from sklearn.feature_extraction import image

>>> one_image = np.arange(4 * 4 * 3).reshape((4, 4, 3))
>>> one_image[:, :, 0]  # R channel of a fake RGB picture
array([[ 0,  3,  6,  9],
       [12, 15, 18, 21],
       [24, 27, 30, 33],
       [36, 39, 42, 45]])

>>> patches = image.extract_patches_2d(one_image, (2, 2), max_patches=2,
...     random_state=0)
>>> patches.shape
(2, 2, 2, 3)
>>> patches[:, :, :, 0]
array([[[ 0,  3],
        [12, 15]],

       [[15, 18],
        [27, 30]]])
>>> patches = image.extract_patches_2d(one_image, (2, 2))
>>> patches.shape
(9, 2, 2, 3)
>>> patches[4, :, :, 0]
array([[15, 18],
       [27, 30]])
```

이제 겹치는 영역에서 평균을 내어 패치에서 원래 이미지를 재구성해 봅시다:

```python
>>> reconstructed = image.reconstruct_from_patches_2d(patches, (4, 4, 3))
>>> np.testing.assert_array_equal(one_image, reconstructed)
```

[`PatchExtractor`](https://scikit-learn.org/stable/modules/generated/sklearn.feature_extraction.image.PatchExtractor.html#sklearn.feature_extraction.image.PatchExtractor "(sklref에서)") 클래스는 [`extract_patches_2d`](https://scikit-learn.org/stable/modules/generated/sklearn.feature_extraction.image.extract_patches_2d.html#sklearn.feature_extraction.image.extract_patches_2d "(sklref에서)")와 같은 방식으로 작동하지만, 여러 이미지를 입력으로 지원합니다. scikit-learn 변환기로 구현되어 있으므로 파이프라인에서 사용할 수 있습니다. 다음을 참고하세요:

```python
>>> five_images = np.arange(5 * 4 * 4 * 3).reshape(5, 4, 4, 3)
>>> patches = image.PatchExtractor(patch_size=(2, 2)).transform(five_images)
>>> patches.shape
(45, 2, 2, 3)
```

### 8.2.4.2. 이미지의 연결성 그래프

scikit-learn의 여러 추정기는 특성이나 샘플 사이의 연결성 정보를 사용할 수 있습니다. 예를 들어 Ward 군집화([계층적 군집화](clustering.md#hierarchical-clustering))는 이미지의 이웃한 픽셀만 함께 군집화해 연속된 패치를 이룰 수 있습니다.

[![../../../../scikit-learn/_images/sphx_glr_plot_coin_ward_segmentation_001.png.webp](../../../scikit-learn/_images/sphx_glr_plot_coin_ward_segmentation_001.png.webp)](https://scikit-learn.org/stable/auto_examples/cluster/plot_coin_ward_segmentation.html)

이를 위해 추정기는 어떤 샘플이 연결되어 있는지 나타내는 ‘연결성’ 행렬을 사용합니다.

[`img_to_graph`](https://scikit-learn.org/stable/modules/generated/sklearn.feature_extraction.image.img_to_graph.html#sklearn.feature_extraction.image.img_to_graph "(sklref에서)") 함수는 2D 또는 3D 이미지에서 이런 행렬을 반환합니다. 마찬가지로 [`grid_to_graph`](https://scikit-learn.org/stable/modules/generated/sklearn.feature_extraction.image.grid_to_graph.html#sklearn.feature_extraction.image.grid_to_graph "(sklref에서)")는 이미지의 형상이 주어지면 그 이미지의 연결성 행렬을 만듭니다.

이 행렬들은 Ward 군집화([계층적 군집화](clustering.md#hierarchical-clustering))처럼 연결성 정보를 사용하는 추정기에 연결성을 부과하는 데 사용할 수 있으며, 미리 계산된 커널이나 유사도 행렬을 만드는 데도 사용할 수 있습니다.

참고

**예제**

- [A demo of structured Ward hierarchical clustering on an image of coins](https://scikit-learn.org/stable/auto_examples/cluster/plot_coin_ward_segmentation.html#sphx-glr-auto-examples-cluster-plot-coin-ward-segmentation-py "(sklref에서)")
- [Spectral clustering for image segmentation](https://scikit-learn.org/stable/auto_examples/cluster/plot_segmentation_toy.html#sphx-glr-auto-examples-cluster-plot-segmentation-toy-py "(sklref에서)")
- [Feature agglomeration vs. univariate selection](https://scikit-learn.org/stable/auto_examples/cluster/plot_feature_agglomeration_vs_univariate_selection.html#sphx-glr-auto-examples-cluster-plot-feature-agglomeration-vs-univariate-selection-py "(sklref에서)")
