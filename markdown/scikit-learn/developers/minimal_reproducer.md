<!-- 원문: https://scikit-learn.org/stable/developers/minimal_reproducer.html | scikit-learn 1.10.0 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# scikit-learn을 위한 최소 재현 예제 만들기

버그 보고서를 제출하든, 테스트 모음을 설계하든, 단순히 토론에 질문을 올리든, 최소한의 재현 가능한 예제(또는 최소한의 동작하는 예제)를 만들 수 있는 능력은 커뮤니티와 효과적이고 효율적으로 의사소통하는 열쇠입니다.

인터넷에는 최소한의 완전하고 검증 가능한 예제(Minimal Complete Verifiable Example, 아래에서는 MCVE)를 만드는 방법에 관한 [이 StackOverflow 문서](https://stackoverflow.com/help/mcve)나 [Matthew Rocklin의 이 블로그 글](https://matthewrocklin.com/blog/work/2018/02/28/minimal-bug-reports) 같은 아주 좋은 지침이 있습니다. 여기서는 이런 자료를 되풀이하는 대신, 버그를 재현하는 가장 짧은 코드에 이를 때까지 버그의 범위를 좁히는 방법을 단계별로 안내합니다.

scikit-learn에 버그 보고서를 제출하기 전의 첫 단계는 [이슈 템플릿](https://github.com/scikit-learn/scikit-learn/blob/main/.github/ISSUE_TEMPLATE/bug_report.yml)을 읽는 것입니다. 여기에는 제공해야 할 정보가 이미 꽤 자세히 나와 있습니다.

## 좋은 관행

이 절에서는 [이슈 템플릿](https://github.com/scikit-learn/scikit-learn/blob/main/.github/ISSUE_TEMPLATE/bug_report.yml)의 **Steps/Code to Reproduce** 부분에 초점을 맞춥니다. 이미 실패하는 예제를 제공하지만 가독성을 개선할 여지가 있는 코드 조각에서 시작해, 이를 바탕으로 MCVE를 만듭니다.

**예제**

```python
# I am currently working in an ML project and when I tried to fit a
# GradientBoostingRegressor instance to my_data.csv I get a UserWarning:
# "X has feature names, but DecisionTreeRegressor was fitted without
# feature names". You can get a copy of my dataset from
# https://example.com/my_data.csv and verify my features do have
# names. The problem seems to arise during fit when I pass an integer
# to the n_iter_no_change parameter.

df = pd.read_csv('my_data.csv')
X = df[["feature_name"]] # my features do have names
y = df["target"]

# We set random_state=42 for the train_test_split
X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.33, random_state=42
)

scaler = StandardScaler(with_mean=False)
X_train = scaler.fit_transform(X_train)
X_test = scaler.transform(X_test)

# An instance with default n_iter_no_change raises no error nor warnings
gbdt = GradientBoostingRegressor(random_state=0)
gbdt.fit(X_train, y_train)
default_score = gbdt.score(X_test, y_test)

# the bug appears when I change the value for n_iter_no_change
gbdt = GradientBoostingRegressor(random_state=0, n_iter_no_change=5)
gbdt.fit(X_train, y_train)
other_score = gbdt.score(X_test, y_test)

other_score = gbdt.score(X_test, y_test)
```

### 최소한의 주석과 함께 실패하는 코드 예제 제공하기

문제를 재현하는 방법을 영어로 설명하면 모호한 경우가 많습니다. 모호함을 피하려면 문제를 재현하는 데 필요한 모든 세부 사항이 Python 코드 조각에 드러나게 하는 것이 좋습니다. 게다가 이 시점에는 이미 [이슈 템플릿](https://github.com/scikit-learn/scikit-learn/blob/main/.github/ISSUE_TEMPLATE/bug_report.yml)의 **Describe the bug** 부분에 간결한 설명을 제공했습니다.

다음 코드는 **아직 최소한은 아니지만** Python 터미널에 복사해 붙여 넣어 한 번에 문제를 재현할 수 있으므로 이미 **훨씬 낫습니다**. 특히 다음과 같습니다.

- **필요한 모든 import 문** 을 포함합니다.
- 파일을 수동으로 내려받아 디스크의 정해진 위치에 둘 필요 없이 공개 데이터셋을 가져올 수 있습니다.

**개선된 예제**

```python
import pandas as pd

df = pd.read_csv("https://example.com/my_data.csv")
X = df[["feature_name"]]
y = df["target"]

from sklearn.model_selection import train_test_split

X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.33, random_state=42
)

from sklearn.preprocessing import StandardScaler

scaler = StandardScaler(with_mean=False)
X_train = scaler.fit_transform(X_train)
X_test = scaler.transform(X_test)

from sklearn.ensemble import GradientBoostingRegressor

gbdt = GradientBoostingRegressor(random_state=0)
gbdt.fit(X_train, y_train)  # no warning
default_score = gbdt.score(X_test, y_test)

gbdt = GradientBoostingRegressor(random_state=0, n_iter_no_change=5)
gbdt.fit(X_train, y_train)  # raises warning
other_score = gbdt.score(X_test, y_test)
other_score = gbdt.score(X_test, y_test)
```

### 스크립트를 최대한 작게 줄이기

버그를 재현하는 데 어떤 코드 줄이 관련 있고 어떤 줄이 관련 없는지 스스로 물어봐야 합니다. 불필요한 코드 줄을 삭제하거나 관련 없는 기본값이 아닌 옵션을 빼서 함수 호출을 단순화하면, 자신과 다른 기여자가 버그의 원인을 좁히는 데 도움이 됩니다.

특히 이 예제에서는 다음과 같습니다.

- 경고는 테스트 세트를 사용하기 전인 훈련 단계에서 이미 나타나므로 `train_test_split`과는 관련이 없습니다.
- 마찬가지로 테스트 세트에서 점수를 계산하는 줄도 필요 없습니다.
- 버그는 `random_state`의 어떤 값에서도 재현되므로 기본값으로 둡니다.
- 버그는 `StandardScaler`로 데이터를 전처리하지 않아도 재현됩니다.

**개선된 예제**

```python
import pandas as pd
df = pd.read_csv("https://example.com/my_data.csv")
X = df[["feature_name"]]
y = df["target"]

from sklearn.ensemble import GradientBoostingRegressor

gbdt = GradientBoostingRegressor()
gbdt.fit(X, y)  # no warning

gbdt = GradientBoostingRegressor(n_iter_no_change=5)
gbdt.fit(X, y)  # raises warning
```

### 꼭 필요한 경우가 아니면 자신의 데이터를 **보고하지 마세요**

코드를 최대한 자체적으로 완결되게 만드는 것이 핵심입니다. 이를 위해 [합성 데이터셋](#synth-data)을 사용할 수 있습니다. numpy, pandas 또는 [`sklearn.datasets`](https://scikit-learn.org/stable/api/sklearn.datasets.html#module-sklearn.datasets "(sklref에서)") 모듈로 생성할 수 있습니다. 대부분의 경우 버그는 데이터의 특정 구조와 관련이 없습니다. 관련이 있더라도 자신의 데이터와 특성이 비슷하고 문제를 재현하는 공개된 데이터셋을 찾아보세요. 이 사례에서는 특성 이름이 레이블로 붙은 데이터가 필요합니다.

**개선된 예제**

```python
import pandas as pd
from sklearn.ensemble import GradientBoostingRegressor

df = pd.DataFrame(
    {
        "feature_name": [-12.32, 1.43, 30.01, 22.17],
        "target": [72, 55, 32, 43],
    }
)
X = df[["feature_name"]]
y = df["target"]

gbdt = GradientBoostingRegressor()
gbdt.fit(X, y) # no warning
gbdt = GradientBoostingRegressor(n_iter_no_change=5)
gbdt.fit(X, y) # raises warning
```

앞서 말했듯이 의사소통의 핵심은 코드의 가독성이며, 좋은 서식은 큰 도움이 됩니다. 앞의 코드 조각에서 다음과 같이 했다는 점에 주목하세요.

- GitHub 이슈에 렌더링된 코드 블록에 가로 스크롤바가 생기지 않도록 모든 줄을 최대 79자로 제한하려고 했습니다.
- 빈 줄로 관련된 함수 그룹을 구분했습니다.
- 모든 임포트를 맨 앞에 별도의 그룹으로 모았습니다.

이 안내서에서 제시한 단순화 단계는 여기서 보여 준 순서와 다르게 수행해도 됩니다. 중요한 점은 다음과 같습니다.

- 최소 재현 예제는 Python 터미널에 단순히 복사해 붙여 넣는 것만으로 실행할 수 있어야 합니다.
- 원래 문제를 재현하는 데 꼭 필요하지 않은 코드 단계를 제거해 최대한 단순화해야 합니다.
- 가능하면 외부 데이터에 의존하지 않고, 코드를 실행할 때 즉석에서 생성되는 최소한의 데이터셋에만 의존하는 것이 이상적입니다.

### Markdown 서식 사용하기

코드나 텍스트를 별도의 블록으로 만들려면 백틱 세 개를 사용합니다. [Markdown](https://docs.github.com/en/get-started/writing-on-github/getting-started-with-writing-and-formatting-on-github/basic-writing-and-formatting-syntax)은 울타리 코드 블록에서 구문 강조를 활성화하는 선택적 언어 식별자를 지원합니다. 예를 들어 다음과 같이 쓰면:

````python
```python
from sklearn.datasets import make_blobs

n_samples = 100
n_components = 3
X, y = make_blobs(n_samples=n_samples, centers=n_components)
```
````

다음과 같이 Python 서식이 적용된 코드 조각이 렌더링됩니다.

```python
from sklearn.datasets import make_blobs

n_samples = 100
n_components = 3
X, y = make_blobs(n_samples=n_samples, centers=n_components)
```

버그 보고서를 제출할 때 코드 블록을 여러 개 만들 필요는 없습니다. 다른 리뷰어가 코드를 복사해 붙여 넣는다는 점을 기억하세요. 셀이 하나이면 작업이 더 쉬워집니다.

[이슈 템플릿](https://github.com/scikit-learn/scikit-learn/blob/main/.github/ISSUE_TEMPLATE/bug_report.yml)의 **Actual results** 부분에서는 예외의 전체 트레이스백을 포함한 오류 메시지를 제공해야 합니다. 이 경우 `python-traceback` 식별자를 사용하세요. 예를 들어 다음과 같이 쓰면:

````python
```python-traceback
---------------------------------------------------------------------------
TypeError                                 Traceback (most recent call last)
<ipython-input-1-a674e682c281> in <module>
    4 vectorizer = CountVectorizer(input=docs, analyzer='word')
    5 lda_features = vectorizer.fit_transform(docs)
----> 6 lda_model = LatentDirichletAllocation(
    7     n_topics=10,
    8     learning_method='online',

TypeError: __init__() got an unexpected keyword argument 'n_topics'
```
````

렌더링 결과는 다음과 같습니다.

```python
---------------------------------------------------------------------------
TypeError                                 Traceback (most recent call last)
<ipython-input-1-a674e682c281> in <module>
    4 vectorizer = CountVectorizer(input=docs, analyzer='word')
    5 lda_features = vectorizer.fit_transform(docs)
----> 6 lda_model = LatentDirichletAllocation(
    7     n_topics=10,
    8     learning_method='online',

TypeError: __init__() got an unexpected keyword argument 'n_topics'
```

## 합성 데이터셋

특정 합성 데이터셋을 고르기 전에 먼저 풀고 있는 문제의 유형을 파악해야 합니다. 분류인가요, 회귀인가요, 군집화인가요, 아니면 다른 것인가요?

문제 유형을 좁혔다면 그에 맞는 합성 데이터셋을 제공해야 합니다. 대부분의 경우 최소한의 데이터셋만 있으면 됩니다. 다음은 도움이 될 만한 도구의 목록이며 전부는 아닙니다.

### NumPy

[numpy.random.randn](https://numpy.org/doc/stable/reference/random/generated/numpy.random.randn.html)과 [numpy.random.randint](https://numpy.org/doc/stable/reference/random/generated/numpy.random.randint.html) 같은 NumPy 도구로 가상의 숫자 데이터를 만들 수 있습니다.

- 회귀

  회귀는 연속적인 숫자 데이터를 특성과 타깃으로 받습니다.

  ```python
  import numpy as np

  rng = np.random.RandomState(0)
  n_samples, n_features = 5, 5
  X = rng.randn(n_samples, n_features)
  y = rng.randn(n_samples)
  ```

[`sklearn.preprocessing.StandardScaler`](https://scikit-learn.org/stable/modules/generated/sklearn.preprocessing.StandardScaler.html#sklearn.preprocessing.StandardScaler "(sklref에서)") 같은 스케일링 도구를 테스트할 때도 비슷한 코드 조각을 합성 데이터로 사용할 수 있습니다.

- 분류

  범주형 변수를 인코딩할 때 발생하는 버그가 아니라면 분류기에 숫자 데이터를 넣을 수 있습니다. 타깃이 실제로 정수인지만 확인하세요.

  ```python
  import numpy as np

  rng = np.random.RandomState(0)
  n_samples, n_features = 5, 5
  X = rng.randn(n_samples, n_features)
  y = rng.randint(0, 2, n_samples)  # binary target with values in {0, 1}
  ```

  숫자가 아닌 클래스 레이블에서만 버그가 발생한다면 [numpy.random.choice](https://numpy.org/doc/stable/reference/random/generated/numpy.random.choice.html)로 무작위 타깃을 생성할 수 있습니다.

  ```python
  import numpy as np

  rng = np.random.RandomState(0)
  n_samples, n_features = 50, 5
  X = rng.randn(n_samples, n_features)
  y = np.random.choice(
      ["male", "female", "other"], size=n_samples, p=[0.49, 0.49, 0.02]
  )
  ```

### Pandas

일부 scikit-learn 객체는 입력으로 pandas 데이터프레임을 기대합니다. 이 경우 [pandas.DataFrame](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html)이나 [pandas.Series](https://pandas.pydata.org/docs/reference/api/pandas.Series.html)로 numpy 배열을 pandas 객체로 변환할 수 있습니다.

```python
import numpy as np
import pandas as pd

rng = np.random.RandomState(0)
n_samples, n_features = 5, 5
X = pd.DataFrame(
    {
        "continuous_feature": rng.randn(n_samples),
        "positive_feature": rng.uniform(low=0.0, high=100.0, size=n_samples),
        "categorical_feature": rng.choice(["a", "b", "c"], size=n_samples),
    }
)
y = pd.Series(rng.randn(n_samples))
```

또한 scikit-learn에는 크기와 복잡도를 제어할 수 있는 인공 데이터셋을 만드는 다양한 [생성된 데이터셋](../datasets/sample_generators.md#sample-generators)이 있습니다.

### `make_regression`

이름에서 짐작할 수 있듯이 [`sklearn.datasets.make_regression`](https://scikit-learn.org/stable/modules/generated/sklearn.datasets.make_regression.html#sklearn.datasets.make_regression "(sklref에서)")은 무작위 특성의 (선택적으로 희소한) 무작위 선형 결합에 잡음을 더한 회귀 타깃을 생성합니다.

```python
from sklearn.datasets import make_regression

X, y = make_regression(n_samples=1000, n_features=20)
```

### `make_classification`

[`sklearn.datasets.make_classification`](https://scikit-learn.org/stable/modules/generated/sklearn.datasets.make_classification.html#sklearn.datasets.make_classification "(sklref에서)")은 클래스마다 가우스 클러스터가 여러 개 있는 다중 클래스 데이터셋을 만듭니다. 상관되거나 중복되거나 정보가 없는 특성을 통해 잡음을 넣을 수 있습니다.

```python
from sklearn.datasets import make_classification

X, y = make_classification(
    n_features=2, n_redundant=0, n_informative=2, n_clusters_per_class=1
)
```

### `make_blobs`

`make_classification`과 비슷하게 [`sklearn.datasets.make_blobs`](https://scikit-learn.org/stable/modules/generated/sklearn.datasets.make_blobs.html#sklearn.datasets.make_blobs "(sklref에서)")는 정규 분포를 따르는 점들의 클러스터를 사용해 다중 클래스 데이터셋을 만듭니다. 각 클러스터의 중심과 표준 편차를 더 세밀하게 제어할 수 있으므로 군집화를 시연하는 데 유용합니다.

```python
from sklearn.datasets import make_blobs

X, y = make_blobs(n_samples=10, centers=3, n_features=2)
```

### 데이터셋 불러오기 유틸리티

[데이터셋 불러오기 유틸리티](../datasets.md#datasets)를 사용하면 널리 쓰이는 여러 참조 데이터셋을 불러오고 가져올 수 있습니다. 결측값 처리나 이미지 인식처럼 버그가 데이터의 특정 구조와 관련될 때 유용한 방법입니다.

```python
from sklearn.datasets import load_breast_cancer

X, y = load_breast_cancer(return_X_y=True)
```
