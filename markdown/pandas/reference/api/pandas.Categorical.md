<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.Categorical.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.Categorical

**class pandas.Categorical(*values*, *categories=None*, *ordered=None*, *dtype=None*, *copy=True*)**
  고전적인 R / S-plus 방식으로 범주형 변수를 나타냅니다.

  Categoricals는 제한된, 보통은 고정된 수의 가능한 값(categories)만 가질 수 있습니다. 통계학의 범주형 변수와 달리 Categorical에는 순서가 있을 수 있지만, 수치 연산(덧셈, 나눗셈 등)은 할 수 없습니다.

  Categorical의 모든 값은 categories에 있거나 np.nan입니다. categories에 없는 값을 할당하면 ValueError가 발생합니다. 순서는 값의 사전순이 아니라 categories의 순서로 정의됩니다.

  **매개변수:**
    **values : list-like**
      범주형의 값입니다. categories가 주어지면 categories에 없는 값은 NaN으로 대체됩니다.

    **categories : 인덱스형(고유한 값), optional**
      이 범주형의 고유한 범주입니다. 주어지지 않으면 values의 고유한 값을 범주로 간주합니다(가능하면 정렬하고, 그렇지 않으면 나타나는 순서대로).

    **ordered : bool, default False**
      이 범주형을 순서가 있는 범주형으로 취급할지 여부입니다. True이면 결과 범주형에 순서가 있습니다. 순서가 있는 범주형은 정렬할 때 자신의 categories 어트리뷰트(제공된 경우 categories 인수와 같음)의 순서를 따릅니다.

    **dtype : CategoricalDtype**
      이 범주형에 사용할 `CategoricalDtype` 인스턴스입니다.

    **copy : bool, default True**
      코드가 바뀌지 않은 경우 복사할지 여부입니다.

  어트리뷰트

  |  |  |
  | --- | --- |
  | [`categories`](https://pandas.pydata.org/docs/reference/api/pandas.Categorical.categories.html#pandas.Categorical.categories "(pandasref에서)") | 이 범주형의 범주입니다. |
  | [`codes`](https://pandas.pydata.org/docs/reference/api/pandas.Categorical.codes.html#pandas.Categorical.codes "(pandasref에서)") | 이 범주형 인덱스의 범주 코드입니다. |
  | [`ordered`](https://pandas.pydata.org/docs/reference/api/pandas.Categorical.ordered.html#pandas.Categorical.ordered "(pandasref에서)") | 범주에 순서 관계가 있는지를 나타냅니다. |
  | [`dtype`](https://pandas.pydata.org/docs/reference/api/pandas.Categorical.dtype.html#pandas.Categorical.dtype "(pandasref에서)") | 이 인스턴스의 `CategoricalDtype`입니다. |

  메서드

  |  |  |
  | --- | --- |
  | [`from_codes`](https://pandas.pydata.org/docs/reference/api/pandas.Categorical.from_codes.html#pandas.Categorical.from_codes "(pandasref에서)")(codes[, categories, ordered, ...]) | 코드와 범주 또는 dtype으로 Categorical 타입을 만듭니다. |
  | [`as_ordered`](https://pandas.pydata.org/docs/reference/api/pandas.Categorical.as_ordered.html#pandas.Categorical.as_ordered "(pandasref에서)")() | Categorical을 순서가 있는 것으로 설정합니다. |
  | [`as_unordered`](https://pandas.pydata.org/docs/reference/api/pandas.Categorical.as_unordered.html#pandas.Categorical.as_unordered "(pandasref에서)")() | Categorical을 순서가 없는 것으로 설정합니다. |
  | [`set_categories`](https://pandas.pydata.org/docs/reference/api/pandas.Categorical.set_categories.html#pandas.Categorical.set_categories "(pandasref에서)")(new_categories[, ordered, rename]) | 범주를 지정한 새 범주로 설정합니다. |
  | [`rename_categories`](https://pandas.pydata.org/docs/reference/api/pandas.Categorical.rename_categories.html#pandas.Categorical.rename_categories "(pandasref에서)")(new_categories) | 범주의 이름을 바꿉니다. |
  | [`reorder_categories`](https://pandas.pydata.org/docs/reference/api/pandas.Categorical.reorder_categories.html#pandas.Categorical.reorder_categories "(pandasref에서)")(new_categories[, ordered]) | new_categories에 지정된 대로 범주의 순서를 바꿉니다. |
  | [`add_categories`](https://pandas.pydata.org/docs/reference/api/pandas.Categorical.add_categories.html#pandas.Categorical.add_categories "(pandasref에서)")(new_categories) | 새 범주를 추가합니다. |
  | [`remove_categories`](https://pandas.pydata.org/docs/reference/api/pandas.Categorical.remove_categories.html#pandas.Categorical.remove_categories "(pandasref에서)")(removals) | 지정한 범주를 제거합니다. |
  | [`remove_unused_categories`](https://pandas.pydata.org/docs/reference/api/pandas.Categorical.remove_unused_categories.html#pandas.Categorical.remove_unused_categories "(pandasref에서)")() | 사용되지 않는 범주를 제거합니다. |
  | [`map`](https://pandas.pydata.org/docs/reference/api/pandas.Categorical.map.html#pandas.Categorical.map "(pandasref에서)")(mapper[, na_action]) | 입력 매핑이나 함수를 사용해 범주를 매핑합니다. |
  | [`__array__`](https://pandas.pydata.org/docs/reference/api/pandas.Categorical.__array__.html#pandas.Categorical.__array__ "(pandasref에서)")([dtype, copy]) | numpy 배열 인터페이스입니다. |

  **예외:**
    **ValueError**
      범주가 유효성 검사를 통과하지 못한 경우.

    **TypeError**
      명시적으로 `ordered=True`를 지정했지만 categories가 없고 values를 정렬할 수 없는 경우.

  더 보기

  **[`CategoricalDtype`](pandas.CategoricalDtype.md#pandas.CategoricalDtype "pandas.CategoricalDtype")**
    범주형 데이터의 타입입니다.

  **[`CategoricalIndex`](https://pandas.pydata.org/docs/reference/api/pandas.CategoricalIndex.html)**
    내부적으로 `Categorical`을 사용하는 Index입니다.

  비고

  자세한 내용은 [사용자 가이드](https://pandas.pydata.org/pandas-docs/stable/user_guide/categorical.html)를 참고하세요.

  예제

  ```python
  >>> pd.Categorical([1, 2, 3, 1, 2, 3])
  [1, 2, 3, 1, 2, 3]
  Categories (3, int64): [1, 2, 3]
  ```

  ```python
  >>> pd.Categorical(["a", "b", "c", "a", "b", "c"])
  ['a', 'b', 'c', 'a', 'b', 'c']
  Categories (3, str): ['a', 'b', 'c']
  ```

  결측값은 범주로 포함되지 않습니다.

  ```python
  >>> c = pd.Categorical([1, 2, 3, 1, 2, 3, np.nan])
  >>> c
  [1, 2, 3, 1, 2, 3, NaN]
  Categories (3, int64): [1, 2, 3]
  ```

  그러나 결측값의 존재는 codes 어트리뷰트에서 코드 -1로 표시됩니다.

  ```python
  >>> c.codes
  array([ 0,  1,  2,  0,  1,  2, -1], dtype=int8)
  ```

  순서가 있는 Categoricals는 범주의 사용자 지정 순서에 따라 정렬할 수 있으며 최솟값과 최댓값을 가질 수 있습니다.

  ```python
  >>> c = pd.Categorical(
  ...     ["a", "b", "c", "a", "b", "c"], ordered=True, categories=["c", "b", "a"]
  ... )
  >>> c
  ['a', 'b', 'c', 'a', 'b', 'c']
  Categories (3, str): ['c' < 'b' < 'a']
  >>> c.min()
  'c'
  ```
