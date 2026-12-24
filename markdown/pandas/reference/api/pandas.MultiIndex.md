<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.MultiIndex.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.MultiIndex

**class pandas.MultiIndex(*levels=None*, *codes=None*, *sortorder=None*, *names=None*, *copy=False*, *name=None*, *verify_integrity=True*)**
  pandas 객체를 위한 다중 레벨 또는 계층적 인덱스 객체입니다.

  MultiIndex를 사용하면 여러 키로 인덱싱할 수 있어, 사실상 단일 축에서 여러 차원의 인덱싱이 가능합니다. 각 튜플이 고유한 튜플의 배열로 생각할 수 있습니다.

  **매개변수:**
    **levels : 배열의 시퀀스**
      각 레벨의 고유한 레이블입니다. 고유성은 동등 비교로 결정되므로, 비교했을 때 같은 값(예: `1`, `1.0`, `True`)은 같은 레벨에 나타날 수 없습니다.

    **codes : 배열의 시퀀스**
      각 위치에 어떤 레이블이 있는지를 지정하는 레벨별 정수입니다.

    **sortorder : optional int**
      정렬된 정도를 나타내는 레벨입니다(그 레벨까지 사전순으로 정렬되어 있어야 합니다).

    **names : optional sequence of objects**
      각 인덱스 레벨의 이름입니다. (호환성을 위해 name도 허용됩니다.)

    **copy : bool, default False**
      메타데이터를 복사합니다.

    **name : 레이블**
      1차원 Index와의 호환성을 위해 유지됩니다. 사용해서는 안 됩니다.

    **verify_integrity : bool, default True**
      레벨/코드가 일관되고 유효한지 검사합니다.

  어트리뷰트

  |  |  |
  | --- | --- |
  | [`names`](https://pandas.pydata.org/docs/reference/api/pandas.MultiIndex.names.html#pandas.MultiIndex.names "(pandasref에서)") | MultiIndex에 있는 레벨의 이름입니다. |
  | [`levels`](https://pandas.pydata.org/docs/reference/api/pandas.MultiIndex.levels.html#pandas.MultiIndex.levels "(pandasref에서)") | MultiIndex의 레벨입니다. |
  | [`codes`](https://pandas.pydata.org/docs/reference/api/pandas.MultiIndex.codes.html#pandas.MultiIndex.codes "(pandasref에서)") | MultiIndex의 코드입니다. |
  | [`nlevels`](https://pandas.pydata.org/docs/reference/api/pandas.MultiIndex.nlevels.html#pandas.MultiIndex.nlevels "(pandasref에서)") | 이 MultiIndex에 있는 레벨의 수(정수)입니다. |
  | [`levshape`](https://pandas.pydata.org/docs/reference/api/pandas.MultiIndex.levshape.html#pandas.MultiIndex.levshape "(pandasref에서)") | MultiIndex에 있는 각 레벨의 길이를 나타내는 튜플입니다. |
  | [`dtypes`](https://pandas.pydata.org/docs/reference/api/pandas.MultiIndex.dtypes.html#pandas.MultiIndex.dtypes "(pandasref에서)") | 기반 MultiIndex의 dtype들을 Series로 반환합니다. |

  메서드

  |  |  |
  | --- | --- |
  | [`from_arrays`](pandas.MultiIndex.from_arrays.md#pandas.MultiIndex.from_arrays "pandas.MultiIndex.from_arrays")(arrays[, sortorder, names]) | 배열들을 MultiIndex로 변환합니다. |
  | [`from_tuples`](pandas.MultiIndex.from_tuples.md#pandas.MultiIndex.from_tuples "pandas.MultiIndex.from_tuples")(tuples[, sortorder, names]) | 튜플의 리스트를 MultiIndex로 변환합니다. |
  | [`from_product`](pandas.MultiIndex.from_product.md#pandas.MultiIndex.from_product "pandas.MultiIndex.from_product")(iterables[, sortorder, names]) | 여러 이터러블의 데카르트 곱으로 MultiIndex를 만듭니다. |
  | [`from_frame`](https://pandas.pydata.org/docs/reference/api/pandas.MultiIndex.from_frame.html#pandas.MultiIndex.from_frame "(pandasref에서)")(df[, sortorder, names]) | DataFrame으로 MultiIndex를 만듭니다. |
  | [`set_levels`](https://pandas.pydata.org/docs/reference/api/pandas.MultiIndex.set_levels.html#pandas.MultiIndex.set_levels "(pandasref에서)")(levels, *[, level, verify_integrity]) | MultiIndex에 새 레벨을 설정합니다. |
  | [`set_codes`](https://pandas.pydata.org/docs/reference/api/pandas.MultiIndex.set_codes.html#pandas.MultiIndex.set_codes "(pandasref에서)")(codes, *[, level, verify_integrity]) | MultiIndex에 새 코드를 설정합니다. |
  | [`to_frame`](https://pandas.pydata.org/docs/reference/api/pandas.MultiIndex.to_frame.html#pandas.MultiIndex.to_frame "(pandasref에서)")([index, name, allow_duplicates]) | MultiIndex의 레벨을 열로 하는 DataFrame을 만듭니다. |
  | [`to_flat_index`](https://pandas.pydata.org/docs/reference/api/pandas.MultiIndex.to_flat_index.html#pandas.MultiIndex.to_flat_index "(pandasref에서)")() | MultiIndex를 레벨 값을 담은 튜플의 Index로 변환합니다. |
  | [`sortlevel`](https://pandas.pydata.org/docs/reference/api/pandas.MultiIndex.sortlevel.html#pandas.MultiIndex.sortlevel "(pandasref에서)")([level, ascending, ...]) | 요청한 레벨을 기준으로 MultiIndex를 정렬합니다. |
  | [`droplevel`](https://pandas.pydata.org/docs/reference/api/pandas.MultiIndex.droplevel.html#pandas.MultiIndex.droplevel "(pandasref에서)")([level]) | 요청한 레벨을 제거한 인덱스를 반환합니다. |
  | [`swaplevel`](https://pandas.pydata.org/docs/reference/api/pandas.MultiIndex.swaplevel.html#pandas.MultiIndex.swaplevel "(pandasref에서)")([i, j]) | 레벨 i와 레벨 j를 맞바꿉니다. |
  | [`reorder_levels`](https://pandas.pydata.org/docs/reference/api/pandas.MultiIndex.reorder_levels.html#pandas.MultiIndex.reorder_levels "(pandasref에서)")(order) | 입력 순서에 따라 레벨을 재배열합니다. |
  | [`remove_unused_levels`](https://pandas.pydata.org/docs/reference/api/pandas.MultiIndex.remove_unused_levels.html#pandas.MultiIndex.remove_unused_levels "(pandasref에서)")() | 현재 MultiIndex에서 사용되지 않는 레벨을 제거한 새 MultiIndex를 만듭니다. |
  | [`get_level_values`](pandas.MultiIndex.get_level_values.md#pandas.MultiIndex.get_level_values "pandas.MultiIndex.get_level_values")(level) | 요청한 레벨의 레이블 값 벡터를 반환합니다. |
  | [`get_indexer`](https://pandas.pydata.org/docs/reference/api/pandas.MultiIndex.get_indexer.html#pandas.MultiIndex.get_indexer "(pandasref에서)")(target[, method, limit, tolerance]) | 현재 인덱스를 기준으로 새 인덱스에 대한 인덱서와 마스크를 계산합니다. |
  | [`get_loc`](https://pandas.pydata.org/docs/reference/api/pandas.MultiIndex.get_loc.html#pandas.MultiIndex.get_loc "(pandasref에서)")(key) | 레이블 또는 레이블 튜플의 위치를 가져옵니다. |
  | [`get_locs`](https://pandas.pydata.org/docs/reference/api/pandas.MultiIndex.get_locs.html#pandas.MultiIndex.get_locs "(pandasref에서)")(seq) | 레이블 시퀀스의 위치를 가져옵니다. |
  | [`get_loc_level`](https://pandas.pydata.org/docs/reference/api/pandas.MultiIndex.get_loc_level.html#pandas.MultiIndex.get_loc_level "(pandasref에서)")(key[, level, drop_level]) | 요청한 레이블/레벨의 위치와 슬라이싱된 인덱스를 가져옵니다. |
  | [`drop`](https://pandas.pydata.org/docs/reference/api/pandas.MultiIndex.drop.html#pandas.MultiIndex.drop "(pandasref에서)")(codes[, level, errors]) | 전달된 코드 리스트를 삭제한 새 [`pandas.MultiIndex`](#pandas.MultiIndex "pandas.MultiIndex")를 만듭니다. |

  **예외:**
    **ValueError**
      `verify_integrity`가 True이고 레벨이 고유하지 않거나 코드와 일관되지 않은 경우.

  더 보기

  **[`MultiIndex.from_arrays`](pandas.MultiIndex.from_arrays.md#pandas.MultiIndex.from_arrays "pandas.MultiIndex.from_arrays")**
    배열의 리스트를 MultiIndex로 변환합니다.

  **[`MultiIndex.from_product`](pandas.MultiIndex.from_product.md#pandas.MultiIndex.from_product "pandas.MultiIndex.from_product")**
    이터러블의 데카르트 곱으로 MultiIndex를 만듭니다.

  **[`MultiIndex.from_tuples`](pandas.MultiIndex.from_tuples.md#pandas.MultiIndex.from_tuples "pandas.MultiIndex.from_tuples")**
    튜플의 리스트를 MultiIndex로 변환합니다.

  **[`MultiIndex.from_frame`](https://pandas.pydata.org/docs/reference/api/pandas.MultiIndex.from_frame.html)**
    DataFrame으로 MultiIndex를 만듭니다.

  **[`Index`](pandas.Index.md#pandas.Index "pandas.Index")**
    기본 pandas Index 타입입니다.

  비고

  자세한 내용은 [사용자 가이드](https://pandas.pydata.org/pandas-docs/stable/user_guide/advanced.html)를 참고하세요.

  예제

  새 `MultiIndex`는 일반적으로 도우미 메서드 [`MultiIndex.from_arrays()`](pandas.MultiIndex.from_arrays.md#pandas.MultiIndex.from_arrays "pandas.MultiIndex.from_arrays"), [`MultiIndex.from_product()`](pandas.MultiIndex.from_product.md#pandas.MultiIndex.from_product "pandas.MultiIndex.from_product"), [`MultiIndex.from_tuples()`](pandas.MultiIndex.from_tuples.md#pandas.MultiIndex.from_tuples "pandas.MultiIndex.from_tuples") 중 하나를 사용해 만듭니다. 예를 들어 `.from_arrays`를 사용하면 다음과 같습니다.

  ```python
  >>> arrays = [[1, 1, 2, 2], ["red", "blue", "red", "blue"]]
  >>> pd.MultiIndex.from_arrays(arrays, names=("number", "color"))
  MultiIndex([(1,  'red'),
              (1, 'blue'),
              (2,  'red'),
              (2, 'blue')],
             names=['number', 'color'])
  ```

  MultiIndex를 만드는 방법에 대한 더 많은 예제는 언급한 도우미 메서드의 독스트링을 참고하세요.
