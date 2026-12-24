<!-- 원문: https://scikit-learn.org/stable/datasets/loading_other_datasets.html | scikit-learn 1.10.0 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 9.4. 다른 데이터셋 불러오기

## 9.4.1. 샘플 이미지

Scikit-learn은 저작자가 크리에이티브 커먼즈 라이선스로 공개한 샘플 JPEG 이미지도 몇 개 포함하고 있습니다. 이 이미지들은 2D 데이터에서 알고리즘과 파이프라인을 테스트하는 데 유용할 수 있습니다.

|  |  |
| --- | --- |
| [`load_sample_images`](https://scikit-learn.org/stable/modules/generated/sklearn.datasets.load_sample_images.html#sklearn.datasets.load_sample_images "(sklref에서)")() | 이미지 처리를 위한 샘플 이미지를 불러옵니다. |
| [`load_sample_image`](https://scikit-learn.org/stable/modules/generated/sklearn.datasets.load_sample_image.html#sklearn.datasets.load_sample_image "(sklref에서)")(image_name) | 단일 샘플 이미지의 numpy 배열을 불러옵니다. |

[![../../../../scikit-learn/_images/loading_other_datasets-1.png.webp](../../../scikit-learn/_images/loading_other_datasets-1.png.webp)](../../../scikit-learn/_images/loading_other_datasets-1.png.webp)

경고

이미지의 기본 인코딩은 메모리를 절약하기 위해 `uint8` dtype에 기반합니다. 머신러닝 알고리즘은 입력을 먼저 부동소수점 표현으로 변환하면 가장 잘 작동하는 경우가 많습니다. 또한 `matplotlib.pyplot.imshow`를 사용할 계획이라면 다음 예에서처럼 0 - 1 범위로 스케일링하는 것을 잊지 마세요.

## 9.4.2. svmlight/libsvm 형식의 데이터셋

scikit-learn에는 svmlight/libsvm 형식의 데이터셋을 불러오는 유틸리티 함수가 있습니다. 이 형식에서 각 줄은 `<label> <feature-id>:<feature-value> <feature-id>:<feature-value> ...` 형태입니다. 이 형식은 희소 데이터셋에 특히 적합합니다. 이 모듈에서 `X`에는 scipy 희소 CSR 행렬을, `y`에는 numpy 배열을 사용합니다.

이런 데이터셋은 다음과 같이 불러올 수 있습니다:

```python
>>> from sklearn.datasets import load_svmlight_file
>>> X_train, y_train = load_svmlight_file("/path/to/train_dataset.txt")
...
```

데이터셋 두 개(또는 그 이상)를 한 번에 불러올 수도 있습니다:

```python
>>> X_train, y_train, X_test, y_test = load_svmlight_files(
...     ("/path/to/train_dataset.txt", "/path/to/test_dataset.txt"))
...
```

이 경우 `X_train`과 `X_test`는 특성 수가 같다는 것이 보장됩니다. 같은 결과를 얻는 또 다른 방법은 특성의 수를 고정하는 것입니다:

```python
>>> X_test, y_test = load_svmlight_file(
...     "/path/to/test_dataset.txt", n_features=X_train.shape[1])
...
```

관련 링크

- `svmlight/libsvm 형식의 공개 데이터셋`: <https://www.csie.ntu.edu.tw/~cjlin/libsvmtools/datasets>
- `API가 호환되는 더 빠른 구현`: <https://github.com/mblondel/svmlight-loader>

## 9.4.3. openml.org 저장소에서 데이터셋 다운로드하기

[openml.org](https://openml.org)는 누구나 공개 데이터셋을 업로드할 수 있는, 머신러닝 데이터와 실험을 위한 공개 저장소입니다.

`sklearn.datasets` 패키지는 [`sklearn.datasets.fetch_openml`](https://scikit-learn.org/stable/modules/generated/sklearn.datasets.fetch_openml.html#sklearn.datasets.fetch_openml "(sklref에서)") 함수를 사용해 이 저장소에서 데이터셋을 다운로드할 수 있습니다.

예를 들어 생쥐 뇌의 유전자 발현 데이터셋을 다운로드하려면 다음과 같이 하세요:

```python
>>> from sklearn.datasets import fetch_openml
>>> mice = fetch_openml(name='miceprotein', version=4)
```

데이터셋을 완전히 지정하려면 이름과 버전을 제공해야 하지만 버전은 선택 사항입니다. 아래의 [데이터셋 버전](#openml-versions)을 참고하세요. 데이터셋에는 서로 다른 클래스 8개에 속하는 예제가 총 1080개 들어 있습니다:

```python
>>> mice.data.shape
(1080, 77)
>>> mice.target.shape
(1080,)
>>> np.unique(mice.target)
array(['c-CS-m', 'c-CS-s', 'c-SC-m', 'c-SC-s', 't-CS-m', 't-CS-s', 't-SC-m', 't-SC-s'], dtype=object)
```

`DESCR` 어트리뷰트와 `details` 어트리뷰트를 보면 데이터셋에 관한 자세한 정보를 얻을 수 있습니다:

```python
>>> print(mice.DESCR)
**Author**: Clara Higuera, Katheleen J. Gardiner, Krzysztof J. Cios
**Source**: [UCI](https://archive.ics.uci.edu/ml/datasets/Mice+Protein+Expression) - 2015
**Please cite**: Higuera C, Gardiner KJ, Cios KJ (2015) Self-Organizing
Feature Maps Identify Proteins Critical to Learning in a Mouse Model of Down
Syndrome. PLoS ONE 10(6): e0129126...

>>> mice.details
{'id': '40966', 'name': 'MiceProtein', 'version': '4', 'format': 'ARFF',
'upload_date': '2017-11-08T16:00:15', 'licence': 'Public',
'url': 'https://www.openml.org/data/v1/download/17928620/MiceProtein.arff',
'file_id': '17928620', 'default_target_attribute': 'class',
'row_id_attribute': 'MouseID',
'ignore_attribute': ['Genotype', 'Treatment', 'Behavior'],
'tag': ['OpenML-CC18', 'study_135', 'study_98', 'study_99'],
'visibility': 'public', 'status': 'active',
'md5_checksum': '3c479a6885bfa0438971388283a1ce32'}
```

`DESCR`에는 데이터에 대한 자유 형식의 텍스트 설명이 들어 있고, `details`에는 데이터셋 id 같은 openml이 저장한 메타데이터의 딕셔너리가 들어 있습니다. 자세한 내용은 [OpenML 문서](https://docs.openml.org/#data)를 참고하세요. 생쥐 단백질 데이터셋의 `data_id`는 40966이며, 이것(또는 이름)을 사용해 openml 웹사이트에서 데이터셋에 관한 자세한 정보를 얻을 수 있습니다:

```python
>>> mice.url
'https://www.openml.org/d/40966'
```

`data_id`도 OpenML의 데이터셋을 고유하게 식별합니다:

```python
>>> mice = fetch_openml(data_id=40966)
>>> mice.details
{'id': '4550', 'name': 'MiceProtein', 'version': '1', 'format': 'ARFF',
'creator': ...,
'upload_date': '2016-02-17T14:32:49', 'licence': 'Public', 'url':
'https://www.openml.org/data/v1/download/1804243/MiceProtein.ARFF', 'file_id':
'1804243', 'default_target_attribute': 'class', 'citation': 'Higuera C,
Gardiner KJ, Cios KJ (2015) Self-Organizing Feature Maps Identify Proteins
Critical to Learning in a Mouse Model of Down Syndrome. PLoS ONE 10(6):
e0129126. [Web Link] journal.pone.0129126', 'tag': ['OpenML100', 'study_14',
'study_34'], 'visibility': 'public', 'status': 'active', 'md5_checksum':
'3c479a6885bfa0438971388283a1ce32'}
```

### 9.4.3.1. 데이터셋 버전

데이터셋은 `data_id`로 고유하게 지정되지만, 이름으로 반드시 그런 것은 아닙니다. 같은 이름을 가진 데이터셋의 서로 다른 “버전”이 여러 개 존재할 수 있으며, 완전히 다른 데이터셋이 들어 있을 수도 있습니다. 데이터셋의 특정 버전에 중대한 문제가 있는 것으로 밝혀지면 비활성화될 수 있습니다. 이름을 사용해 데이터셋을 지정하면 아직 활성화된 가장 이른 버전의 데이터셋을 가져옵니다. 즉 이전 버전이 비활성화되면 `fetch_openml(name="miceprotein")`은 시점에 따라 다른 결과를 낼 수 있습니다. 위에서 가져온 `data_id`가 40966인 데이터셋은 “miceprotein” 데이터셋의 첫 번째 버전입니다:

```python
>>> mice.details['version']
'1'
```

사실 이 데이터셋에는 버전이 하나만 있습니다. 반면 iris 데이터셋에는 버전이 여러 개 있습니다:

```python
>>> iris = fetch_openml(name="iris")
>>> iris.details['version']
'1'
>>> iris.details['id']
'61'

>>> iris_61 = fetch_openml(data_id=61)
>>> iris_61.details['version']
'1'
>>> iris_61.details['id']
'61'

>>> iris_969 = fetch_openml(data_id=969)
>>> iris_969.details['version']
'3'
>>> iris_969.details['id']
'969'
```

데이터셋을 이름 “iris”로 지정하면 가장 낮은 버전, 즉 `data_id`가 61인 버전 1을 가져옵니다. 항상 정확히 이 데이터셋을 얻으려면 데이터셋의 `data_id`로 지정하는 것이 가장 안전합니다. `data_id`가 969인 다른 데이터셋은 버전 3이며(버전 2는 비활성화되었습니다) 데이터의 이진화된 버전이 들어 있습니다:

```python
>>> np.unique(iris_969.target)
array(['N', 'P'], dtype=object)
```

이름과 버전을 모두 지정할 수도 있으며, 이 방법도 데이터셋을 고유하게 식별합니다:

```python
>>> iris_version_3 = fetch_openml(name="iris", version=3)
>>> iris_version_3.details['version']
'3'
>>> iris_version_3.details['id']
'969'
```

참고 문헌

- [Vanschoren, van Rijn, Bischl and Torgo. “OpenML: networked science in
  machine learning” ACM SIGKDD Explorations Newsletter, 15(2), 49-60, 2014.](https://arxiv.org/abs/1407.7722)

### 9.4.3.2. ARFF 파서

scikit-learn은 버전 1.2부터 OpenML이 제공하는 ARFF 파일을 파싱하는 여러 옵션을 제공하는 새로운 키워드 인수 `parser`를 제공합니다. 레거시 파서(즉 `parser="liac-arff"`)는 [LIAC-ARFF](https://github.com/renatopp/liac-arff) 프로젝트에 기반합니다. 하지만 이 파서는 느리고 필요한 것보다 더 많은 메모리를 소비합니다. pandas에 기반한 새로운 파서(즉 `parser="pandas"`)는 더 빠르고 메모리 효율도 더 좋습니다. 하지만 이 파서는 희소 데이터를 지원하지 않습니다. 따라서 요청한 데이터셋에 사용할 수 있는 가장 좋은 파서를 사용하는 `parser="auto"`를 권장합니다.

`"pandas"` 파서와 `"liac-arff"` 파서는 출력의 데이터 타입이 서로 다를 수 있습니다. 눈에 띄는 차이는 다음과 같습니다.

- `"liac-arff"` 파서는 항상 범주형 특성을 `str` 객체로 인코딩합니다. 반대로 `"pandas"` 파서는 읽는 동안 타입을 추론하며, 가능하면 숫자 범주를 정수로 변환합니다.
- `"liac-arff"` 파서는 메타데이터에 ‘REAL’과 ‘NUMERICAL’로 태그된 수치형 특성을 인코딩하는 데 float64를 사용합니다. `"pandas"` 파서는 이 수치형 특성이 정수에 해당하는지 추론하고 pandas의 Integer 확장 dtype을 사용합니다.
- 특히 정수 범주를 가진 분류 데이터셋은 보통 `"pandas"` 파서에서 그대로 `(0, 1, ...)`로 불러오지만, `"liac-arff"`는 `"0"`, `"1"` 등과 같은 문자열로 인코딩된 클래스 레이블을 강제로 사용합니다.
- `"pandas"` 파서는 문자열 열에서 작은따옴표, 즉 `'`를 제거하지 않습니다. 예를 들어 문자열 `'my string'`은 그대로 유지되지만, `"liac-arff"` 파서는 작은따옴표를 제거합니다. 범주형 열에서는 값에서 작은따옴표가 제거됩니다.

또한 `as_frame=False`를 사용하면 `"liac-arff"` 파서는 순서형으로 인코딩된 데이터를 반환하며, 범주는 `Bunch` 인스턴스의 `categories` 어트리뷰트로 제공됩니다. 대신 `"pandas"`는 범주가 들어 있는 NumPy 배열을 반환합니다. 그러면 범주형 열을 명시적으로 전처리하기 위해, 보통 `ColumnTransformer`로 감싼 `OneHotEncoder` 인스턴스나 `OrdinalEncoder` 인스턴스를 사용하는 특성 공학 파이프라인을 설계하는 것은 사용자의 몫입니다. 예를 들어 다음을 참고하세요: [Column Transformer with Mixed Types](https://scikit-learn.org/stable/auto_examples/compose/plot_column_transformer_mixed_types.html#sphx-glr-auto-examples-compose-plot-column-transformer-mixed-types-py "(sklref에서)").

## 9.4.4. 외부 데이터셋에서 불러오기

scikit-learn은 numpy 배열이나 scipy 희소 행렬로 저장된 모든 숫자 데이터에서 작동합니다. pandas DataFrame처럼 숫자 배열로 변환할 수 있는 다른 타입도 사용할 수 있습니다.

다음은 표준 열 형식 데이터를 scikit-learn에서 사용할 수 있는 형식으로 불러오는 권장 방법입니다.

- [pandas.io](https://pandas.pydata.org/pandas-docs/stable/io.html)는 CSV, Excel, JSON, SQL을 비롯한 일반적인 형식에서 데이터를 읽는 도구를 제공합니다. DataFrame은 튜플이나 딕셔너리의 리스트에서도 만들 수 있습니다. Pandas는 이질적인 데이터를 매끄럽게 처리하며, scikit-learn에 적합한 숫자 배열로 조작하고 변환하는 도구를 제공합니다.
- [scipy.io](https://docs.scipy.org/doc/scipy/reference/io.html)는 .mat과 .arff처럼 과학 컴퓨팅 분야에서 자주 사용하는 이진 형식에 특화되어 있습니다
- [numpy/routines.io](https://docs.scipy.org/doc/numpy/reference/routines.io.html)는 열 형식 데이터를 numpy 배열로 불러오는 표준적인 방법입니다
- scikit-learn의 [`load_svmlight_file`](https://scikit-learn.org/stable/modules/generated/sklearn.datasets.load_svmlight_file.html#sklearn.datasets.load_svmlight_file "(sklref에서)")은 svmlight 또는 libSVM 희소 형식에 사용합니다
- scikit-learn의 [`load_files`](https://scikit-learn.org/stable/modules/generated/sklearn.datasets.load_files.html#sklearn.datasets.load_files "(sklref에서)")는 텍스트 파일의 디렉터리에 사용하며, 각 디렉터리의 이름은 각 범주의 이름이고 각 디렉터리 안의 각 파일은 그 범주의 샘플 하나에 해당합니다

이미지, 비디오, 오디오 같은 기타 데이터는 다음을 참고할 수 있습니다.

- 이미지와 비디오를 numpy 배열로 불러오는 [skimage.io](https://scikit-image.org/docs/dev/api/skimage.io.html) 또는 [Imageio](https://imageio.readthedocs.io/en/stable/reference/core_v3.html)
- WAV 파일을 numpy 배열로 읽는 [scipy.io.wavfile.read](https://docs.scipy.org/doc/scipy/reference/generated/scipy.io.wavfile.read.html)

문자열로 저장된 범주형(또는 명목형) 특성(pandas DataFrame에서 흔함)은 [`OneHotEncoder`](https://scikit-learn.org/stable/modules/generated/sklearn.preprocessing.OneHotEncoder.html#sklearn.preprocessing.OneHotEncoder "(sklref에서)"), [`OrdinalEncoder`](https://scikit-learn.org/stable/modules/generated/sklearn.preprocessing.OrdinalEncoder.html#sklearn.preprocessing.OrdinalEncoder "(sklref에서)") 등을 사용해 수치형 특성으로 변환해야 합니다. [데이터 전처리](../modules/preprocessing.md#preprocessing)를 참고하세요.

참고: 자신의 숫자 데이터를 직접 관리한다면 데이터를 불러오는 시간을 줄이기 위해 HDF5 같은 최적화된 파일 형식을 사용하는 것이 좋습니다. H5Py, PyTables, pandas 같은 다양한 라이브러리가 이 형식의 데이터를 읽고 쓰는 Python 인터페이스를 제공합니다.
