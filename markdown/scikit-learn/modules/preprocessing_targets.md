<!-- 원문: https://scikit-learn.org/stable/modules/preprocessing_targets.html | scikit-learn 1.10.0 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 8.9. 예측 타깃(`y`) 변환하기

이들은 특성이 아니라 지도 학습 타깃에만 사용하기 위한 변환기입니다. 학습을 위해 예측 타깃을 변환하지만 원래의(변환되지 않은) 공간에서 모델을 평가하려면 [회귀에서 타깃 변환하기](compose.md#transformed-target-regressor)도 참고하세요.

## 8.9.1. 레이블 이진화

### 8.9.1.1. LabelBinarizer

[`LabelBinarizer`](https://scikit-learn.org/stable/modules/generated/sklearn.preprocessing.LabelBinarizer.html#sklearn.preprocessing.LabelBinarizer "(sklref에서)")는 [다중 클래스](../glossary.md#term-multiclass) 레이블의 리스트에서 [레이블 지시 행렬](../glossary.md#term-label-indicator-matrix)을 만드는 것을 돕는 유틸리티 클래스입니다:

```python
>>> from sklearn import preprocessing
>>> lb = preprocessing.LabelBinarizer()
>>> lb.fit([1, 2, 6, 4, 2])
LabelBinarizer()
>>> lb.classes_
array([1, 2, 4, 6])
>>> lb.transform([1, 6])
array([[1, 0, 0, 0],
       [0, 0, 0, 1]])
```

이 형식을 사용하면 레이블 지시 행렬 형식을 지원하는 추정기에서 다중 클래스 분류를 할 수 있습니다.

경고

이미 [다중 클래스](../glossary.md#term-multiclass) 데이터를 지원하는 추정기를 사용한다면 LabelBinarizer는 필요하지 않습니다.

다중 클래스 분류에 관한 자세한 내용은 [다중 클래스 분류](multiclass.md#multiclass-classification)를 참고하세요.

### 8.9.1.2. MultiLabelBinarizer

[다중 레이블](../glossary.md#term-multilabel) 학습에서 이진 분류 작업의 결합 집합은 레이블 이진 지시 배열로 표현됩니다. 각 샘플은 형상이 (n_samples, n_classes)인 이진값 2d 배열의 행 하나이며, 여기서 1, 즉 0이 아닌 요소는 그 샘플의 레이블 부분집합에 해당합니다. `np.array([[1, 0, 0], [0, 1, 1], [0, 0, 0]])` 같은 배열은 첫 번째 샘플의 레이블 0, 두 번째 샘플의 레이블 1과 2를 나타내며, 세 번째 샘플에는 레이블이 없음을 나타냅니다.

다중 레이블 데이터를 레이블 집합의 리스트로 만드는 것이 더 직관적일 수 있습니다. [`MultiLabelBinarizer`](https://scikit-learn.org/stable/modules/generated/sklearn.preprocessing.MultiLabelBinarizer.html#sklearn.preprocessing.MultiLabelBinarizer "(sklref에서)") 변환기를 사용하면 레이블 모음의 모음과 지시자 형식 사이를 변환할 수 있습니다:

```python
>>> from sklearn.preprocessing import MultiLabelBinarizer
>>> y = [[2, 3, 4], [2], [0, 1, 3], [0, 1, 2, 3, 4], [0, 1, 2]]
>>> MultiLabelBinarizer().fit_transform(y)
array([[0, 0, 1, 1, 1],
       [0, 0, 1, 0, 0],
       [1, 1, 0, 1, 0],
       [1, 1, 1, 1, 1],
       [1, 1, 1, 0, 0]])
```

다중 레이블 분류에 관한 자세한 내용은 [다중 레이블 분류](multiclass.md#multilabel-classification)를 참고하세요.

## 8.9.2. 레이블 인코딩

[`LabelEncoder`](https://scikit-learn.org/stable/modules/generated/sklearn.preprocessing.LabelEncoder.html#sklearn.preprocessing.LabelEncoder "(sklref에서)")는 레이블이 0과 n_classes-1 사이의 값만 갖도록 정규화하는 것을 돕는 유틸리티 클래스입니다. 효율적인 Cython 루틴을 작성할 때 유용할 수 있습니다. [`LabelEncoder`](https://scikit-learn.org/stable/modules/generated/sklearn.preprocessing.LabelEncoder.html#sklearn.preprocessing.LabelEncoder "(sklref에서)")는 다음과 같이 사용할 수 있습니다:

```python
>>> from sklearn import preprocessing
>>> le = preprocessing.LabelEncoder()
>>> le.fit([1, 2, 2, 6])
LabelEncoder()
>>> le.classes_
array([1, 2, 6])
>>> le.transform([1, 1, 2, 6])
array([0, 0, 1, 2])
>>> le.inverse_transform([0, 0, 1, 2])
array([1, 1, 2, 6])
```

(해시 가능하고 비교 가능하기만 하면) 숫자가 아닌 레이블을 숫자 레이블로 변환하는 데도 사용할 수 있습니다:

```python
>>> le = preprocessing.LabelEncoder()
>>> le.fit(["paris", "paris", "tokyo", "amsterdam"])
LabelEncoder()
>>> list(le.classes_)
[np.str_('amsterdam'), np.str_('paris'), np.str_('tokyo')]
>>> le.transform(["tokyo", "tokyo", "paris"])
array([2, 2, 1])
>>> list(le.inverse_transform([2, 2, 1]))
[np.str_('tokyo'), np.str_('tokyo'), np.str_('paris')]
```
