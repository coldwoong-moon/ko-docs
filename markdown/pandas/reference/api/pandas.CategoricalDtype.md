<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.CategoricalDtype.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.CategoricalDtype

**class pandas.CategoricalDtype(*categories=None*, *ordered=False*)**
  범주와 순서 여부를 가진 범주형 데이터를 위한 타입입니다.

  범주형 데이터를 나타내는 dtype으로, 고정된 값의 집합을 정의하고 선택적으로 순서를 부여할 수 있습니다. object dtype을 사용할 때보다 메모리 사용량을 크게 줄일 수 있으므로 범주형 변수를 효율적으로 다루는 데 특히 유용합니다.

  **매개변수:**
    **categories : sequence, optional**
      고유해야 하며 null을 포함해서는 안 됩니다. 범주는 Index에 저장되며, 인덱스를 제공하면 그 인덱스의 dtype이 사용됩니다.

    **ordered : bool or None, default False**
      이 범주형을 순서가 있는 범주형으로 취급할지 여부입니다. None은 astype처럼 범주형을 결합하는 연산에서 기존 범주형의 순서 여부 값을 유지하는 데 사용할 수 있으며, 유지할 기존 ordered 값이 없으면 False로 처리됩니다.

  어트리뷰트

  |  |  |
  | --- | --- |
  | [`categories`](https://pandas.pydata.org/docs/reference/api/pandas.CategoricalDtype.categories.html#pandas.CategoricalDtype.categories "(pandasref에서)") | 허용되는 고유한 범주를 담은 `Index`입니다. |
  | [`ordered`](https://pandas.pydata.org/docs/reference/api/pandas.CategoricalDtype.ordered.html#pandas.CategoricalDtype.ordered "(pandasref에서)") | 범주에 순서 관계가 있는지를 나타냅니다. |

  더 보기

  **[`Categorical`](pandas.Categorical.md#pandas.Categorical "pandas.Categorical")**
    고전적인 R / S-plus 방식으로 범주형 변수를 나타냅니다.

  비고

  이 클래스는 값과 무관하게 `Categorical`의 타입을 지정할 때 유용합니다. 자세한 내용은 [CategoricalDtype](../../user_guide/categorical.md#categorical-categoricaldtype)을 참고하세요.

  예제

  ```python
  >>> t = pd.CategoricalDtype(categories=["b", "a"], ordered=True)
  >>> pd.Series(["a", "b", "a", None], dtype=t)
  0      a
  1      b
  2      a
  3    NaN
  dtype: category
  Categories (2, str): ['b' < 'a']
  ```

  빈 인덱스를 제공하면 특정 dtype을 가진 빈 CategoricalDtype을 만들 수 있습니다. 방법은 다음과 같습니다.

  ```python
  >>> pd.CategoricalDtype(pd.DatetimeIndex([])).categories.dtype
  dtype('<M8[s]')
  ```
