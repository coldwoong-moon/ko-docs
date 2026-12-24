<!-- 원문: https://pandas.pydata.org/docs/reference/indexing.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# Index 객체

## Index

참고

개요는 [Index 객체](../user_guide/indexing.md#indexing-class)를 참고하세요.

**이 메서드들 또는 그 변형 가운데 상당수는 인덱스를 담고 있는 객체(Series/DataFrame)에서 사용할 수 있으며, 이 메서드들을 직접 호출하기 전에 대개 그쪽을 먼저 사용해야 합니다.**

|  |  |
| --- | --- |
| [`Index`](https://pandas.pydata.org/docs/reference/api/pandas.Index.html#pandas.Index "(pandasref에서)")([data, dtype, copy, name, tupleize_cols]) | 인덱싱과 정렬에 사용되는 불변 시퀀스입니다. |

### 프로퍼티

|  |  |
| --- | --- |
| [`Index.values`](https://pandas.pydata.org/docs/reference/api/pandas.Index.values.html#pandas.Index.values "(pandasref에서)") | Index의 데이터를 나타내는 배열을 반환합니다. |
| [`Index.is_monotonic_increasing`](https://pandas.pydata.org/docs/reference/api/pandas.Index.is_monotonic_increasing.html#pandas.Index.is_monotonic_increasing "(pandasref에서)") | 값이 같거나 증가하는지를 나타내는 불리언을 반환합니다. |
| [`Index.is_monotonic_decreasing`](https://pandas.pydata.org/docs/reference/api/pandas.Index.is_monotonic_decreasing.html#pandas.Index.is_monotonic_decreasing "(pandasref에서)") | 값이 같거나 감소하는지를 나타내는 불리언을 반환합니다. |
| [`Index.is_unique`](https://pandas.pydata.org/docs/reference/api/pandas.Index.is_unique.html#pandas.Index.is_unique "(pandasref에서)") | 인덱스의 값이 고유한지를 반환합니다. |
| [`Index.has_duplicates`](https://pandas.pydata.org/docs/reference/api/pandas.Index.has_duplicates.html#pandas.Index.has_duplicates "(pandasref에서)") | Index에 중복 값이 있는지 확인합니다. |
| [`Index.hasnans`](https://pandas.pydata.org/docs/reference/api/pandas.Index.hasnans.html#pandas.Index.hasnans "(pandasref에서)") | NaN이 하나라도 있으면 True를 반환합니다. |
| [`Index.dtype`](https://pandas.pydata.org/docs/reference/api/pandas.Index.dtype.html#pandas.Index.dtype "(pandasref에서)") | 기반 데이터의 dtype 객체를 반환합니다. |
| [`Index.inferred_type`](https://pandas.pydata.org/docs/reference/api/pandas.Index.inferred_type.html#pandas.Index.inferred_type "(pandasref에서)") | 값에서 추론한 타입의 문자열을 반환합니다. |
| [`Index.shape`](https://pandas.pydata.org/docs/reference/api/pandas.Index.shape.html#pandas.Index.shape "(pandasref에서)") | 기반 데이터의 형상을 나타내는 튜플을 반환합니다. |
| [`Index.name`](https://pandas.pydata.org/docs/reference/api/pandas.Index.name.html#pandas.Index.name "(pandasref에서)") | Index 또는 MultiIndex의 이름을 반환합니다. |
| [`Index.names`](https://pandas.pydata.org/docs/reference/api/pandas.Index.names.html#pandas.Index.names "(pandasref에서)") | 인덱스의 이름들을 가져옵니다. |
| [`Index.nbytes`](https://pandas.pydata.org/docs/reference/api/pandas.Index.nbytes.html#pandas.Index.nbytes "(pandasref에서)") | 기반 데이터의 바이트 수를 반환합니다. |
| [`Index.ndim`](https://pandas.pydata.org/docs/reference/api/pandas.Index.ndim.html#pandas.Index.ndim "(pandasref에서)") | 기반 데이터의 차원 수이며, 정의상 1입니다. |
| [`Index.size`](https://pandas.pydata.org/docs/reference/api/pandas.Index.size.html#pandas.Index.size "(pandasref에서)") | 기반 데이터의 요소 수를 반환합니다. |
| [`Index.empty`](https://pandas.pydata.org/docs/reference/api/pandas.Index.empty.html#pandas.Index.empty "(pandasref에서)") | Index가 비어 있는지를 나타냅니다. |
| [`Index.T`](https://pandas.pydata.org/docs/reference/api/pandas.Index.T.html#pandas.Index.T "(pandasref에서)") | 전치를 반환합니다. 정의상 자기 자신입니다. |
| [`Index.memory_usage`](https://pandas.pydata.org/docs/reference/api/pandas.Index.memory_usage.html#pandas.Index.memory_usage "(pandasref에서)")([deep]) | 값의 메모리 사용량입니다. |
| [`Index.array`](https://pandas.pydata.org/docs/reference/api/pandas.Index.array.html#pandas.Index.array "(pandasref에서)") | 이 Index를 뒷받침하는 데이터의 ExtensionArray입니다. |

### 수정과 계산

|  |  |
| --- | --- |
| [`Index.all`](https://pandas.pydata.org/docs/reference/api/pandas.Index.all.html#pandas.Index.all "(pandasref에서)")(*args, **kwargs) | 모든 요소가 참으로 평가되는지를 반환합니다. |
| [`Index.any`](https://pandas.pydata.org/docs/reference/api/pandas.Index.any.html#pandas.Index.any "(pandasref에서)")(*args, **kwargs) | 참으로 평가되는 요소가 하나라도 있는지를 반환합니다. |
| [`Index.argmin`](https://pandas.pydata.org/docs/reference/api/pandas.Index.argmin.html#pandas.Index.argmin "(pandasref에서)")([axis, skipna]) | Index에서 가장 작은 값의 정수 위치를 반환합니다. |
| [`Index.argmax`](https://pandas.pydata.org/docs/reference/api/pandas.Index.argmax.html#pandas.Index.argmax "(pandasref에서)")([axis, skipna]) | Index에서 가장 큰 값의 정수 위치를 반환합니다. |
| [`Index.copy`](https://pandas.pydata.org/docs/reference/api/pandas.Index.copy.html#pandas.Index.copy "(pandasref에서)")([name, deep]) | 이 객체의 사본을 만듭니다. |
| [`Index.delete`](https://pandas.pydata.org/docs/reference/api/pandas.Index.delete.html#pandas.Index.delete "(pandasref에서)")(loc) | 전달된 위치를 삭제한 새 Index를 만듭니다. |
| [`Index.drop`](https://pandas.pydata.org/docs/reference/api/pandas.Index.drop.html#pandas.Index.drop "(pandasref에서)")(labels[, errors]) | 전달된 레이블 리스트를 삭제한 새 Index를 만듭니다. |
| [`Index.drop_duplicates`](https://pandas.pydata.org/docs/reference/api/pandas.Index.drop_duplicates.html#pandas.Index.drop_duplicates "(pandasref에서)")(*[, keep]) | 중복 값을 제거한 Index를 반환합니다. |
| [`Index.duplicated`](https://pandas.pydata.org/docs/reference/api/pandas.Index.duplicated.html#pandas.Index.duplicated "(pandasref에서)")([keep]) | 중복된 인덱스 값을 표시합니다. |
| [`Index.equals`](https://pandas.pydata.org/docs/reference/api/pandas.Index.equals.html#pandas.Index.equals "(pandasref에서)")(other) | 두 Index 객체가 같은지 판별합니다. |
| [`Index.factorize`](https://pandas.pydata.org/docs/reference/api/pandas.Index.factorize.html#pandas.Index.factorize "(pandasref에서)")([sort, use_na_sentinel]) | 객체를 열거형 또는 범주형 변수로 인코딩합니다. |
| [`Index.identical`](https://pandas.pydata.org/docs/reference/api/pandas.Index.identical.html#pandas.Index.identical "(pandasref에서)")(other) | equals와 비슷하지만, 객체 어트리뷰트와 타입도 같은지 확인합니다. |
| [`Index.insert`](https://pandas.pydata.org/docs/reference/api/pandas.Index.insert.html#pandas.Index.insert "(pandasref에서)")(loc, item) | 해당 위치에 새 항목을 삽입한 새 Index를 만듭니다. |
| [`Index.is_`](https://pandas.pydata.org/docs/reference/api/pandas.Index.is_.html#pandas.Index.is_ "(pandasref에서)")(other) | `is`와 비슷하지만 뷰를 통해서도 동작하는, 더 유연하고 빠른 검사입니다. |
| [`Index.min`](https://pandas.pydata.org/docs/reference/api/pandas.Index.min.html#pandas.Index.min "(pandasref에서)")([axis, skipna]) | Index의 최솟값을 반환합니다. |
| [`Index.max`](https://pandas.pydata.org/docs/reference/api/pandas.Index.max.html#pandas.Index.max "(pandasref에서)")([axis, skipna]) | Index의 최댓값을 반환합니다. |
| [`Index.reindex`](https://pandas.pydata.org/docs/reference/api/pandas.Index.reindex.html#pandas.Index.reindex "(pandasref에서)")(target[, method, level, ...]) | target의 값으로 인덱스를 만듭니다. |
| [`Index.rename`](https://pandas.pydata.org/docs/reference/api/pandas.Index.rename.html#pandas.Index.rename "(pandasref에서)")(name, *[, inplace]) | Index 또는 MultiIndex의 이름을 변경합니다. |
| [`Index.repeat`](https://pandas.pydata.org/docs/reference/api/pandas.Index.repeat.html#pandas.Index.repeat "(pandasref에서)")(repeats[, axis]) | Index의 요소를 반복합니다. |
| [`Index.replace`](https://pandas.pydata.org/docs/reference/api/pandas.Index.replace.html#pandas.Index.replace "(pandasref에서)")([to_replace, value, regex]) | Index의 값을 바꿉니다. |
| [`Index.where`](https://pandas.pydata.org/docs/reference/api/pandas.Index.where.html#pandas.Index.where "(pandasref에서)")(cond[, other]) | 조건이 False인 곳의 값을 바꿉니다. |
| [`Index.take`](https://pandas.pydata.org/docs/reference/api/pandas.Index.take.html#pandas.Index.take "(pandasref에서)")(indices[, axis, allow_fill, ...]) | 인덱스들로 선택한 값의 새 Index를 반환합니다. |
| [`Index.putmask`](https://pandas.pydata.org/docs/reference/api/pandas.Index.putmask.html#pandas.Index.putmask "(pandasref에서)")(mask, value) | 마스크로 설정한 값의 새 Index를 반환합니다. |
| [`Index.unique`](https://pandas.pydata.org/docs/reference/api/pandas.Index.unique.html#pandas.Index.unique "(pandasref에서)")([level]) | 인덱스의 고유한 값을 반환합니다. |
| [`Index.nunique`](https://pandas.pydata.org/docs/reference/api/pandas.Index.nunique.html#pandas.Index.nunique "(pandasref에서)")([dropna]) | 객체에 있는 고유한 요소의 수를 반환합니다. |
| [`Index.value_counts`](https://pandas.pydata.org/docs/reference/api/pandas.Index.value_counts.html#pandas.Index.value_counts "(pandasref에서)")([normalize, sort, ...]) | 고유한 값의 개수를 담은 Series를 반환합니다. |

### MultiIndex와의 호환성

|  |  |
| --- | --- |
| [`Index.set_names`](https://pandas.pydata.org/docs/reference/api/pandas.Index.set_names.html#pandas.Index.set_names "(pandasref에서)")(names, *[, level, inplace]) | Index 또는 MultiIndex의 이름을 설정합니다. |
| [`Index.droplevel`](https://pandas.pydata.org/docs/reference/api/pandas.Index.droplevel.html#pandas.Index.droplevel "(pandasref에서)")([level]) | 요청한 레벨을 제거한 인덱스를 반환합니다. |

### 결측값

|  |  |
| --- | --- |
| [`Index.fillna`](https://pandas.pydata.org/docs/reference/api/pandas.Index.fillna.html#pandas.Index.fillna "(pandasref에서)")(value) | 지정한 값으로 NA/NaN 값을 채웁니다. |
| [`Index.dropna`](https://pandas.pydata.org/docs/reference/api/pandas.Index.dropna.html#pandas.Index.dropna "(pandasref에서)")([how]) | NA/NaN 값이 없는 Index를 반환합니다. |
| [`Index.isna`](https://pandas.pydata.org/docs/reference/api/pandas.Index.isna.html#pandas.Index.isna "(pandasref에서)")() | 결측값을 감지합니다. |
| [`Index.notna`](https://pandas.pydata.org/docs/reference/api/pandas.Index.notna.html#pandas.Index.notna "(pandasref에서)")() | 존재하는(결측이 아닌) 값을 감지합니다. |

### 변환

|  |  |
| --- | --- |
| [`Index.astype`](https://pandas.pydata.org/docs/reference/api/pandas.Index.astype.html#pandas.Index.astype "(pandasref에서)")(dtype[, copy]) | 값을 dtype으로 형 변환한 Index를 만듭니다. |
| [`Index.infer_objects`](https://pandas.pydata.org/docs/reference/api/pandas.Index.infer_objects.html#pandas.Index.infer_objects "(pandasref에서)")([copy]) | object dtype이면 object가 아닌 dtype의 추론을 시도합니다. |
| [`Index.item`](https://pandas.pydata.org/docs/reference/api/pandas.Index.item.html#pandas.Index.item "(pandasref에서)")() | 기반 데이터의 첫 번째 요소를 Python 스칼라로 반환합니다. |
| [`Index.map`](https://pandas.pydata.org/docs/reference/api/pandas.Index.map.html#pandas.Index.map "(pandasref에서)")(mapper[, na_action]) | 입력 매핑 또는 함수를 사용해 값을 매핑합니다. |
| [`Index.ravel`](https://pandas.pydata.org/docs/reference/api/pandas.Index.ravel.html#pandas.Index.ravel "(pandasref에서)")([order]) | 자기 자신의 뷰를 반환합니다. |
| [`Index.to_list`](https://pandas.pydata.org/docs/reference/api/pandas.Index.to_list.html#pandas.Index.to_list "(pandasref에서)")() | 값의 리스트를 반환합니다. |
| [`Index.to_series`](https://pandas.pydata.org/docs/reference/api/pandas.Index.to_series.html#pandas.Index.to_series "(pandasref에서)")([index, name]) | 인덱스와 값이 모두 인덱스 키와 같은 Series를 만듭니다. |
| [`Index.to_frame`](https://pandas.pydata.org/docs/reference/api/pandas.Index.to_frame.html#pandas.Index.to_frame "(pandasref에서)")([index, name]) | Index를 담은 열이 있는 DataFrame을 만듭니다. |
| [`Index.to_numpy`](https://pandas.pydata.org/docs/reference/api/pandas.Index.to_numpy.html#pandas.Index.to_numpy "(pandasref에서)")([dtype, copy, na_value]) | 이 Series 또는 Index의 값을 나타내는 NumPy ndarray입니다. |
| [`Index.view`](https://pandas.pydata.org/docs/reference/api/pandas.Index.view.html#pandas.Index.view "(pandasref에서)")([cls]) | 지정한 dtype의 Index 뷰 또는 새 Index 인스턴스를 반환합니다. |

### 정렬

|  |  |
| --- | --- |
| [`Index.argsort`](https://pandas.pydata.org/docs/reference/api/pandas.Index.argsort.html#pandas.Index.argsort "(pandasref에서)")(*args, **kwargs) | 인덱스를 정렬하게 되는 정수 인덱스를 반환합니다. |
| [`Index.searchsorted`](https://pandas.pydata.org/docs/reference/api/pandas.Index.searchsorted.html#pandas.Index.searchsorted "(pandasref에서)")(value[, side, sorter]) | 순서를 유지하려면 요소를 삽입해야 하는 인덱스를 찾습니다. |
| [`Index.sort_values`](https://pandas.pydata.org/docs/reference/api/pandas.Index.sort_values.html#pandas.Index.sort_values "(pandasref에서)")(*[, return_indexer, ...]) | 인덱스의 정렬된 사본을 반환합니다. |

### 시간 관련 연산

|  |  |
| --- | --- |
| [`Index.shift`](https://pandas.pydata.org/docs/reference/api/pandas.Index.shift.html#pandas.Index.shift "(pandasref에서)")([periods, freq]) | 원하는 시간 빈도 증분의 수만큼 인덱스를 이동합니다. |

### 결합 / 조인 / 집합 연산

|  |  |
| --- | --- |
| [`Index.append`](https://pandas.pydata.org/docs/reference/api/pandas.Index.append.html#pandas.Index.append "(pandasref에서)")(other) | Index 옵션의 모음을 이어 붙입니다. |
| [`Index.join`](https://pandas.pydata.org/docs/reference/api/pandas.Index.join.html#pandas.Index.join "(pandasref에서)")(other, *[, how, level, ...]) | 데이터 구조를 새 인덱스에 맞추기 위한 join_index와 인덱서를 계산합니다. |
| [`Index.intersection`](https://pandas.pydata.org/docs/reference/api/pandas.Index.intersection.html#pandas.Index.intersection "(pandasref에서)")(other[, sort]) | 두 Index 객체의 교집합을 만듭니다. |
| [`Index.union`](https://pandas.pydata.org/docs/reference/api/pandas.Index.union.html#pandas.Index.union "(pandasref에서)")(other[, sort]) | 두 Index 객체의 합집합을 만듭니다. |
| [`Index.difference`](https://pandas.pydata.org/docs/reference/api/pandas.Index.difference.html#pandas.Index.difference "(pandasref에서)")(other[, sort]) | 인덱스의 요소 가운데 other에 없는 것을 담은 새 Index를 반환합니다. |
| [`Index.symmetric_difference`](https://pandas.pydata.org/docs/reference/api/pandas.Index.symmetric_difference.html#pandas.Index.symmetric_difference "(pandasref에서)")(other[, ...]) | 두 Index 객체의 대칭 차집합을 계산합니다. |

### 선택

|  |  |
| --- | --- |
| [`Index.asof`](https://pandas.pydata.org/docs/reference/api/pandas.Index.asof.html#pandas.Index.asof "(pandasref에서)")(label) | 인덱스에서 레이블을 반환하거나, 없으면 그 이전 레이블을 반환합니다. |
| [`Index.asof_locs`](https://pandas.pydata.org/docs/reference/api/pandas.Index.asof_locs.html#pandas.Index.asof_locs "(pandasref에서)")(where, mask) | 인덱스에서 레이블의 위치(인덱스)를 반환합니다. |
| [`Index.get_indexer`](https://pandas.pydata.org/docs/reference/api/pandas.Index.get_indexer.html#pandas.Index.get_indexer "(pandasref에서)")(target[, method, limit, ...]) | 현재 인덱스를 기준으로 새 인덱스에 대한 인덱서와 마스크를 계산합니다. |
| [`Index.get_indexer_for`](https://pandas.pydata.org/docs/reference/api/pandas.Index.get_indexer_for.html#pandas.Index.get_indexer_for "(pandasref에서)")(target) | 고유하지 않은 경우에도 인덱서의 반환을 보장합니다. |
| [`Index.get_indexer_non_unique`](https://pandas.pydata.org/docs/reference/api/pandas.Index.get_indexer_non_unique.html#pandas.Index.get_indexer_non_unique "(pandasref에서)")(target) | 현재 인덱스를 기준으로 새 인덱스에 대한 인덱서와 마스크를 계산합니다. |
| [`Index.get_level_values`](https://pandas.pydata.org/docs/reference/api/pandas.Index.get_level_values.html#pandas.Index.get_level_values "(pandasref에서)")(level) | 요청한 레벨의 값으로 이루어진 Index를 반환합니다. |
| [`Index.get_loc`](https://pandas.pydata.org/docs/reference/api/pandas.Index.get_loc.html#pandas.Index.get_loc "(pandasref에서)")(key) | 요청한 레이블의 정수 위치, 슬라이스 또는 불리언 마스크를 가져옵니다. |
| [`Index.get_slice_bound`](https://pandas.pydata.org/docs/reference/api/pandas.Index.get_slice_bound.html#pandas.Index.get_slice_bound "(pandasref에서)")(label, side) | 주어진 레이블에 해당하는 슬라이스 경계를 계산합니다. |
| [`Index.isin`](https://pandas.pydata.org/docs/reference/api/pandas.Index.isin.html#pandas.Index.isin "(pandasref에서)")(values[, level]) | 인덱스 값이 values에 있는지를 나타내는 불리언 배열을 반환합니다. |
| [`Index.slice_indexer`](https://pandas.pydata.org/docs/reference/api/pandas.Index.slice_indexer.html#pandas.Index.slice_indexer "(pandasref에서)")([start, end, step]) | 입력 레이블과 step에 대한 슬라이스 인덱서를 계산합니다. |
| [`Index.slice_locs`](https://pandas.pydata.org/docs/reference/api/pandas.Index.slice_locs.html#pandas.Index.slice_locs "(pandasref에서)")([start, end, step]) | 입력 레이블에 대한 슬라이스 위치를 계산합니다. |

## 숫자 Index

|  |  |
| --- | --- |
| [`RangeIndex`](https://pandas.pydata.org/docs/reference/api/pandas.RangeIndex.html#pandas.RangeIndex "(pandasref에서)")([start, stop, step, dtype, copy, ...]) | 단조로운 정수 범위를 구현하는 불변 Index입니다. |

|  |  |
| --- | --- |
| [`RangeIndex.start`](https://pandas.pydata.org/docs/reference/api/pandas.RangeIndex.start.html#pandas.RangeIndex.start "(pandasref에서)") | start 매개변수의 값입니다(제공되지 않았으면 `0`). |
| [`RangeIndex.stop`](https://pandas.pydata.org/docs/reference/api/pandas.RangeIndex.stop.html#pandas.RangeIndex.stop "(pandasref에서)") | stop 매개변수의 값입니다. |
| [`RangeIndex.step`](https://pandas.pydata.org/docs/reference/api/pandas.RangeIndex.step.html#pandas.RangeIndex.step "(pandasref에서)") | step 매개변수의 값입니다(제공되지 않았으면 `1`). |
| [`RangeIndex.from_range`](https://pandas.pydata.org/docs/reference/api/pandas.RangeIndex.from_range.html#pandas.RangeIndex.from_range "(pandasref에서)")(data[, name, dtype]) | `range` 객체로부터 [`pandas.RangeIndex`](https://pandas.pydata.org/docs/reference/api/pandas.RangeIndex.html#pandas.RangeIndex "(pandasref에서)")를 만듭니다. |

## CategoricalIndex

|  |  |
| --- | --- |
| [`CategoricalIndex`](https://pandas.pydata.org/docs/reference/api/pandas.CategoricalIndex.html#pandas.CategoricalIndex "(pandasref에서)")([data, categories, ...]) | 기반이 되는 [`Categorical`](https://pandas.pydata.org/docs/reference/api/pandas.Categorical.html#pandas.Categorical "(pandasref에서)")에 근거한 인덱스입니다. |

### 범주형 구성 요소

|  |  |
| --- | --- |
| [`CategoricalIndex.append`](https://pandas.pydata.org/docs/reference/api/pandas.CategoricalIndex.append.html#pandas.CategoricalIndex.append "(pandasref에서)")(other) | Index 옵션의 모음을 이어 붙입니다. |
| [`CategoricalIndex.codes`](https://pandas.pydata.org/docs/reference/api/pandas.CategoricalIndex.codes.html#pandas.CategoricalIndex.codes "(pandasref에서)") | 이 범주형 인덱스의 범주 코드입니다. |
| [`CategoricalIndex.categories`](https://pandas.pydata.org/docs/reference/api/pandas.CategoricalIndex.categories.html#pandas.CategoricalIndex.categories "(pandasref에서)") | 이 CategoricalIndex의 범주입니다. |
| [`CategoricalIndex.ordered`](https://pandas.pydata.org/docs/reference/api/pandas.CategoricalIndex.ordered.html#pandas.CategoricalIndex.ordered "(pandasref에서)") | 범주에 순서 관계가 있는지를 나타냅니다. |
| [`CategoricalIndex.rename_categories`](https://pandas.pydata.org/docs/reference/api/pandas.CategoricalIndex.rename_categories.html#pandas.CategoricalIndex.rename_categories "(pandasref에서)")(...) | 범주의 이름을 바꿉니다. |
| [`CategoricalIndex.reorder_categories`](https://pandas.pydata.org/docs/reference/api/pandas.CategoricalIndex.reorder_categories.html#pandas.CategoricalIndex.reorder_categories "(pandasref에서)")(...[, ...]) | new_categories에 지정된 대로 범주의 순서를 바꿉니다. |
| [`CategoricalIndex.add_categories`](https://pandas.pydata.org/docs/reference/api/pandas.CategoricalIndex.add_categories.html#pandas.CategoricalIndex.add_categories "(pandasref에서)")(new_categories) | 새 범주를 추가합니다. |
| [`CategoricalIndex.remove_categories`](https://pandas.pydata.org/docs/reference/api/pandas.CategoricalIndex.remove_categories.html#pandas.CategoricalIndex.remove_categories "(pandasref에서)")(removals) | 지정한 범주를 제거합니다. |
| [`CategoricalIndex.remove_unused_categories`](https://pandas.pydata.org/docs/reference/api/pandas.CategoricalIndex.remove_unused_categories.html#pandas.CategoricalIndex.remove_unused_categories "(pandasref에서)")() | 사용되지 않는 범주를 제거합니다. |
| [`CategoricalIndex.set_categories`](https://pandas.pydata.org/docs/reference/api/pandas.CategoricalIndex.set_categories.html#pandas.CategoricalIndex.set_categories "(pandasref에서)")(new_categories) | 범주를 지정한 새 범주로 설정합니다. |
| [`CategoricalIndex.as_ordered`](https://pandas.pydata.org/docs/reference/api/pandas.CategoricalIndex.as_ordered.html#pandas.CategoricalIndex.as_ordered "(pandasref에서)")() | CategoricalIndex를 순서가 있는 것으로 설정합니다. |
| [`CategoricalIndex.as_unordered`](https://pandas.pydata.org/docs/reference/api/pandas.CategoricalIndex.as_unordered.html#pandas.CategoricalIndex.as_unordered "(pandasref에서)")() | CategoricalIndex를 순서가 없는 것으로 설정합니다. |

### 수정과 계산

|  |  |
| --- | --- |
| [`CategoricalIndex.map`](https://pandas.pydata.org/docs/reference/api/pandas.CategoricalIndex.map.html#pandas.CategoricalIndex.map "(pandasref에서)")(mapper[, na_action]) | 입력 매핑 또는 함수를 사용해 값을 매핑합니다. |
| [`CategoricalIndex.equals`](https://pandas.pydata.org/docs/reference/api/pandas.CategoricalIndex.equals.html#pandas.CategoricalIndex.equals "(pandasref에서)")(other) | 두 CategoricalIndex 객체가 같은 요소를 담고 있는지 판별합니다. |

## IntervalIndex

|  |  |
| --- | --- |
| [`IntervalIndex`](https://pandas.pydata.org/docs/reference/api/pandas.IntervalIndex.html#pandas.IntervalIndex "(pandasref에서)")(data[, closed, dtype, copy, ...]) | 같은 쪽이 닫힌 구간들의 불변 인덱스입니다. |

### IntervalIndex 구성 요소

|  |  |
| --- | --- |
| [`IntervalIndex.from_arrays`](https://pandas.pydata.org/docs/reference/api/pandas.IntervalIndex.from_arrays.html#pandas.IntervalIndex.from_arrays "(pandasref에서)")(left, right[, ...]) | 왼쪽과 오른쪽 경계를 정의하는 두 배열로부터 생성합니다. |
| [`IntervalIndex.from_tuples`](https://pandas.pydata.org/docs/reference/api/pandas.IntervalIndex.from_tuples.html#pandas.IntervalIndex.from_tuples "(pandasref에서)")(data[, closed, ...]) | 튜플로 이루어진 배열 유사 객체로부터 IntervalIndex를 생성합니다. |
| [`IntervalIndex.from_breaks`](https://pandas.pydata.org/docs/reference/api/pandas.IntervalIndex.from_breaks.html#pandas.IntervalIndex.from_breaks "(pandasref에서)")(breaks[, closed, ...]) | 분할점의 배열로부터 IntervalIndex를 생성합니다. |
| [`IntervalIndex.left`](https://pandas.pydata.org/docs/reference/api/pandas.IntervalIndex.left.html#pandas.IntervalIndex.left "(pandasref에서)") | IntervalIndex에 있는 구간들의 왼쪽 경계를 반환합니다. |
| [`IntervalIndex.right`](https://pandas.pydata.org/docs/reference/api/pandas.IntervalIndex.right.html#pandas.IntervalIndex.right "(pandasref에서)") | IntervalIndex에 있는 구간들의 오른쪽 경계를 반환합니다. |
| [`IntervalIndex.mid`](https://pandas.pydata.org/docs/reference/api/pandas.IntervalIndex.mid.html#pandas.IntervalIndex.mid "(pandasref에서)") | IntervalIndex에 있는 각 구간의 중간점을 Index로 반환합니다. |
| [`IntervalIndex.closed`](https://pandas.pydata.org/docs/reference/api/pandas.IntervalIndex.closed.html#pandas.IntervalIndex.closed "(pandasref에서)") | 구간에서 경계를 포함하는 쪽을 설명하는 문자열입니다. |
| [`IntervalIndex.closed_left`](https://pandas.pydata.org/docs/reference/api/pandas.IntervalIndex.closed_left.html#pandas.IntervalIndex.closed_left "(pandasref에서)") | 구간의 왼쪽이 닫혀 있는지 확인합니다. |
| [`IntervalIndex.closed_right`](https://pandas.pydata.org/docs/reference/api/pandas.IntervalIndex.closed_right.html#pandas.IntervalIndex.closed_right "(pandasref에서)") | 구간의 오른쪽이 닫혀 있는지 확인합니다. |
| [`IntervalIndex.open_left`](https://pandas.pydata.org/docs/reference/api/pandas.IntervalIndex.open_left.html#pandas.IntervalIndex.open_left "(pandasref에서)") | 구간의 왼쪽이 열려 있는지 확인합니다. |
| [`IntervalIndex.open_right`](https://pandas.pydata.org/docs/reference/api/pandas.IntervalIndex.open_right.html#pandas.IntervalIndex.open_right "(pandasref에서)") | 구간의 오른쪽이 열려 있는지 확인합니다. |
| [`IntervalIndex.length`](https://pandas.pydata.org/docs/reference/api/pandas.IntervalIndex.length.html#pandas.IntervalIndex.length "(pandasref에서)") | IntervalIndex에 있는 각 구간의 길이를 계산합니다. |
| [`IntervalIndex.values`](https://pandas.pydata.org/docs/reference/api/pandas.IntervalIndex.values.html#pandas.IntervalIndex.values "(pandasref에서)") | Index의 데이터를 나타내는 배열을 반환합니다. |
| [`IntervalIndex.is_empty`](https://pandas.pydata.org/docs/reference/api/pandas.IntervalIndex.is_empty.html#pandas.IntervalIndex.is_empty "(pandasref에서)") | 구간이 비어 있는지, 즉 아무 점도 포함하지 않는지를 나타냅니다. |
| [`IntervalIndex.is_non_overlapping_monotonic`](https://pandas.pydata.org/docs/reference/api/pandas.IntervalIndex.is_non_overlapping_monotonic.html#pandas.IntervalIndex.is_non_overlapping_monotonic "(pandasref에서)") | IntervalIndex가 겹치지 않고 단조로우면 True를 반환합니다. |
| [`IntervalIndex.is_overlapping`](https://pandas.pydata.org/docs/reference/api/pandas.IntervalIndex.is_overlapping.html#pandas.IntervalIndex.is_overlapping "(pandasref에서)") | IntervalIndex에 겹치는 구간이 있으면 True를, 그렇지 않으면 False를 반환합니다. |
| [`IntervalIndex.get_loc`](https://pandas.pydata.org/docs/reference/api/pandas.IntervalIndex.get_loc.html#pandas.IntervalIndex.get_loc "(pandasref에서)")(key) | 요청한 레이블의 정수 위치, 슬라이스 또는 불리언 마스크를 가져옵니다. |
| [`IntervalIndex.get_indexer`](https://pandas.pydata.org/docs/reference/api/pandas.IntervalIndex.get_indexer.html#pandas.IntervalIndex.get_indexer "(pandasref에서)")(target[, method, ...]) | 현재 인덱스를 기준으로 새 인덱스에 대한 인덱서와 마스크를 계산합니다. |
| [`IntervalIndex.set_closed`](https://pandas.pydata.org/docs/reference/api/pandas.IntervalIndex.set_closed.html#pandas.IntervalIndex.set_closed "(pandasref에서)")(closed) | 지정한 쪽이 닫힌 동일한 IntervalIndex를 반환합니다. |
| [`IntervalIndex.contains`](https://pandas.pydata.org/docs/reference/api/pandas.IntervalIndex.contains.html#pandas.IntervalIndex.contains "(pandasref에서)")(other) | Interval이 값을 포함하는지 요소별로 확인합니다. |
| [`IntervalIndex.overlaps`](https://pandas.pydata.org/docs/reference/api/pandas.IntervalIndex.overlaps.html#pandas.IntervalIndex.overlaps "(pandasref에서)")(other) | Interval이 IntervalIndex의 값과 겹치는지 요소별로 확인합니다. |
| [`IntervalIndex.to_tuples`](https://pandas.pydata.org/docs/reference/api/pandas.IntervalIndex.to_tuples.html#pandas.IntervalIndex.to_tuples "(pandasref에서)")([na_tuple]) | (left, right) 형태의 튜플로 이루어진 Index를 반환합니다. |

## MultiIndex

|  |  |
| --- | --- |
| [`MultiIndex`](https://pandas.pydata.org/docs/reference/api/pandas.MultiIndex.html#pandas.MultiIndex "(pandasref에서)")([levels, codes, sortorder, ...]) | pandas 객체를 위한 다중 레벨 또는 계층적 인덱스 객체입니다. |

### MultiIndex 생성자

|  |  |
| --- | --- |
| [`MultiIndex.from_arrays`](https://pandas.pydata.org/docs/reference/api/pandas.MultiIndex.from_arrays.html#pandas.MultiIndex.from_arrays "(pandasref에서)")(arrays[, sortorder, ...]) | 배열들을 MultiIndex로 변환합니다. |
| [`MultiIndex.from_tuples`](https://pandas.pydata.org/docs/reference/api/pandas.MultiIndex.from_tuples.html#pandas.MultiIndex.from_tuples "(pandasref에서)")(tuples[, sortorder, ...]) | 튜플의 리스트를 MultiIndex로 변환합니다. |
| [`MultiIndex.from_product`](https://pandas.pydata.org/docs/reference/api/pandas.MultiIndex.from_product.html#pandas.MultiIndex.from_product "(pandasref에서)")(iterables[, ...]) | 여러 이터러블의 데카르트 곱으로 MultiIndex를 만듭니다. |
| [`MultiIndex.from_frame`](https://pandas.pydata.org/docs/reference/api/pandas.MultiIndex.from_frame.html#pandas.MultiIndex.from_frame "(pandasref에서)")(df[, sortorder, names]) | DataFrame으로 MultiIndex를 만듭니다. |

### MultiIndex 프로퍼티

|  |  |
| --- | --- |
| [`MultiIndex.names`](https://pandas.pydata.org/docs/reference/api/pandas.MultiIndex.names.html#pandas.MultiIndex.names "(pandasref에서)") | MultiIndex에 있는 레벨의 이름입니다. |
| [`MultiIndex.levels`](https://pandas.pydata.org/docs/reference/api/pandas.MultiIndex.levels.html#pandas.MultiIndex.levels "(pandasref에서)") | MultiIndex의 레벨입니다. |
| [`MultiIndex.codes`](https://pandas.pydata.org/docs/reference/api/pandas.MultiIndex.codes.html#pandas.MultiIndex.codes "(pandasref에서)") | MultiIndex의 코드입니다. |
| [`MultiIndex.nlevels`](https://pandas.pydata.org/docs/reference/api/pandas.MultiIndex.nlevels.html#pandas.MultiIndex.nlevels "(pandasref에서)") | 이 MultiIndex에 있는 레벨의 수(정수)입니다. |
| [`MultiIndex.levshape`](https://pandas.pydata.org/docs/reference/api/pandas.MultiIndex.levshape.html#pandas.MultiIndex.levshape "(pandasref에서)") | MultiIndex에 있는 각 레벨의 길이를 나타내는 튜플입니다. |
| [`MultiIndex.dtypes`](https://pandas.pydata.org/docs/reference/api/pandas.MultiIndex.dtypes.html#pandas.MultiIndex.dtypes "(pandasref에서)") | 기반 MultiIndex의 dtype들을 Series로 반환합니다. |

### MultiIndex 구성 요소

|  |  |
| --- | --- |
| [`MultiIndex.set_levels`](https://pandas.pydata.org/docs/reference/api/pandas.MultiIndex.set_levels.html#pandas.MultiIndex.set_levels "(pandasref에서)")(levels, *[, level, ...]) | MultiIndex에 새 레벨을 설정합니다. |
| [`MultiIndex.set_codes`](https://pandas.pydata.org/docs/reference/api/pandas.MultiIndex.set_codes.html#pandas.MultiIndex.set_codes "(pandasref에서)")(codes, *[, level, ...]) | MultiIndex에 새 코드를 설정합니다. |
| [`MultiIndex.to_flat_index`](https://pandas.pydata.org/docs/reference/api/pandas.MultiIndex.to_flat_index.html#pandas.MultiIndex.to_flat_index "(pandasref에서)")() | MultiIndex를 레벨 값을 담은 튜플의 Index로 변환합니다. |
| [`MultiIndex.to_frame`](https://pandas.pydata.org/docs/reference/api/pandas.MultiIndex.to_frame.html#pandas.MultiIndex.to_frame "(pandasref에서)")([index, name, ...]) | MultiIndex의 레벨을 열로 하는 DataFrame을 만듭니다. |
| [`MultiIndex.sortlevel`](https://pandas.pydata.org/docs/reference/api/pandas.MultiIndex.sortlevel.html#pandas.MultiIndex.sortlevel "(pandasref에서)")([level, ascending, ...]) | 요청한 레벨을 기준으로 MultiIndex를 정렬합니다. |
| [`MultiIndex.droplevel`](https://pandas.pydata.org/docs/reference/api/pandas.MultiIndex.droplevel.html#pandas.MultiIndex.droplevel "(pandasref에서)")([level]) | 요청한 레벨을 제거한 인덱스를 반환합니다. |
| [`MultiIndex.swaplevel`](https://pandas.pydata.org/docs/reference/api/pandas.MultiIndex.swaplevel.html#pandas.MultiIndex.swaplevel "(pandasref에서)")([i, j]) | 레벨 i와 레벨 j를 맞바꿉니다. |
| [`MultiIndex.reorder_levels`](https://pandas.pydata.org/docs/reference/api/pandas.MultiIndex.reorder_levels.html#pandas.MultiIndex.reorder_levels "(pandasref에서)")(order) | 입력 순서에 따라 레벨을 재배열합니다. |
| [`MultiIndex.remove_unused_levels`](https://pandas.pydata.org/docs/reference/api/pandas.MultiIndex.remove_unused_levels.html#pandas.MultiIndex.remove_unused_levels "(pandasref에서)")() | 현재 MultiIndex에서 사용되지 않는 레벨을 제거한 새 MultiIndex를 만듭니다. |
| [`MultiIndex.drop`](https://pandas.pydata.org/docs/reference/api/pandas.MultiIndex.drop.html#pandas.MultiIndex.drop "(pandasref에서)")(codes[, level, errors]) | 전달된 코드 리스트를 삭제한 새 [`pandas.MultiIndex`](https://pandas.pydata.org/docs/reference/api/pandas.MultiIndex.html#pandas.MultiIndex "(pandasref에서)")를 만듭니다. |
| [`MultiIndex.copy`](https://pandas.pydata.org/docs/reference/api/pandas.MultiIndex.copy.html#pandas.MultiIndex.copy "(pandasref에서)")([names, deep, name]) | 이 객체의 사본을 만듭니다. |
| [`MultiIndex.append`](https://pandas.pydata.org/docs/reference/api/pandas.MultiIndex.append.html#pandas.MultiIndex.append "(pandasref에서)")(other) | Index 옵션의 모음을 이어 붙입니다. |
| [`MultiIndex.truncate`](https://pandas.pydata.org/docs/reference/api/pandas.MultiIndex.truncate.html#pandas.MultiIndex.truncate "(pandasref에서)")([before, after]) | 두 레이블 / 튜플 사이에서 인덱스를 슬라이싱하여 새 MultiIndex를 반환합니다. |

### MultiIndex 선택

|  |  |
| --- | --- |
| [`MultiIndex.get_loc`](https://pandas.pydata.org/docs/reference/api/pandas.MultiIndex.get_loc.html#pandas.MultiIndex.get_loc "(pandasref에서)")(key) | 레이블 또는 레이블 튜플의 위치를 가져옵니다. |
| [`MultiIndex.get_locs`](https://pandas.pydata.org/docs/reference/api/pandas.MultiIndex.get_locs.html#pandas.MultiIndex.get_locs "(pandasref에서)")(seq) | 레이블 시퀀스의 위치를 가져옵니다. |
| [`MultiIndex.get_loc_level`](https://pandas.pydata.org/docs/reference/api/pandas.MultiIndex.get_loc_level.html#pandas.MultiIndex.get_loc_level "(pandasref에서)")(key[, level, ...]) | 요청한 레이블/레벨의 위치와 슬라이싱된 인덱스를 가져옵니다. |
| [`MultiIndex.get_indexer`](https://pandas.pydata.org/docs/reference/api/pandas.MultiIndex.get_indexer.html#pandas.MultiIndex.get_indexer "(pandasref에서)")(target[, method, ...]) | 현재 인덱스를 기준으로 새 인덱스에 대한 인덱서와 마스크를 계산합니다. |
| [`MultiIndex.get_level_values`](https://pandas.pydata.org/docs/reference/api/pandas.MultiIndex.get_level_values.html#pandas.MultiIndex.get_level_values "(pandasref에서)")(level) | 요청한 레벨의 레이블 값 벡터를 반환합니다. |

|  |  |
| --- | --- |
| [`IndexSlice`](https://pandas.pydata.org/docs/reference/api/pandas.IndexSlice.html#pandas.IndexSlice "(pandasref에서)") | 다중 인덱스 슬라이싱을 더 쉽게 수행하기 위한 객체를 만듭니다. |

## DatetimeIndex

|  |  |
| --- | --- |
| [`DatetimeIndex`](https://pandas.pydata.org/docs/reference/api/pandas.DatetimeIndex.html#pandas.DatetimeIndex "(pandasref에서)")([data, freq, tz, ambiguous, ...]) | datetime64 데이터의 ndarray와 유사한 불변 객체입니다. |

### 시간/날짜 구성 요소

|  |  |
| --- | --- |
| [`DatetimeIndex.year`](https://pandas.pydata.org/docs/reference/api/pandas.DatetimeIndex.year.html#pandas.DatetimeIndex.year "(pandasref에서)") | datetime의 연도입니다. |
| [`DatetimeIndex.month`](https://pandas.pydata.org/docs/reference/api/pandas.DatetimeIndex.month.html#pandas.DatetimeIndex.month "(pandasref에서)") | 월이며, 1월=1, 12월=12입니다. |
| [`DatetimeIndex.day`](https://pandas.pydata.org/docs/reference/api/pandas.DatetimeIndex.day.html#pandas.DatetimeIndex.day "(pandasref에서)") | datetime의 일입니다. |
| [`DatetimeIndex.hour`](https://pandas.pydata.org/docs/reference/api/pandas.DatetimeIndex.hour.html#pandas.DatetimeIndex.hour "(pandasref에서)") | datetime의 시입니다. |
| [`DatetimeIndex.minute`](https://pandas.pydata.org/docs/reference/api/pandas.DatetimeIndex.minute.html#pandas.DatetimeIndex.minute "(pandasref에서)") | datetime의 분입니다. |
| [`DatetimeIndex.second`](https://pandas.pydata.org/docs/reference/api/pandas.DatetimeIndex.second.html#pandas.DatetimeIndex.second "(pandasref에서)") | datetime의 초입니다. |
| [`DatetimeIndex.microsecond`](https://pandas.pydata.org/docs/reference/api/pandas.DatetimeIndex.microsecond.html#pandas.DatetimeIndex.microsecond "(pandasref에서)") | datetime의 마이크로초입니다. |
| [`DatetimeIndex.nanosecond`](https://pandas.pydata.org/docs/reference/api/pandas.DatetimeIndex.nanosecond.html#pandas.DatetimeIndex.nanosecond "(pandasref에서)") | datetime의 나노초입니다. |
| [`DatetimeIndex.date`](https://pandas.pydata.org/docs/reference/api/pandas.DatetimeIndex.date.html#pandas.DatetimeIndex.date "(pandasref에서)") | python [`datetime.date`](../../python/library/datetime.md#datetime.date "(in Python v3.15)") 객체의 numpy 배열을 반환합니다. |
| [`DatetimeIndex.time`](https://pandas.pydata.org/docs/reference/api/pandas.DatetimeIndex.time.html#pandas.DatetimeIndex.time "(pandasref에서)") | [`datetime.time`](../../python/library/datetime.md#datetime.time "(in Python v3.15)") 객체의 numpy 배열을 반환합니다. |
| [`DatetimeIndex.timetz`](https://pandas.pydata.org/docs/reference/api/pandas.DatetimeIndex.timetz.html#pandas.DatetimeIndex.timetz "(pandasref에서)") | 시간대가 있는 [`datetime.time`](../../python/library/datetime.md#datetime.time "(in Python v3.15)") 객체의 numpy 배열을 반환합니다. |
| [`DatetimeIndex.dayofyear`](https://pandas.pydata.org/docs/reference/api/pandas.DatetimeIndex.dayofyear.html#pandas.DatetimeIndex.dayofyear "(pandasref에서)") | (사용 중단됨) 연중 몇 번째 날인지를 나타냅니다. |
| [`DatetimeIndex.day_of_year`](https://pandas.pydata.org/docs/reference/api/pandas.DatetimeIndex.day_of_year.html#pandas.DatetimeIndex.day_of_year "(pandasref에서)") | 연중 몇 번째 날인지를 나타냅니다. |
| [`DatetimeIndex.dayofweek`](https://pandas.pydata.org/docs/reference/api/pandas.DatetimeIndex.dayofweek.html#pandas.DatetimeIndex.dayofweek "(pandasref에서)") | (사용 중단됨) 요일이며, 월요일=0, 일요일=6입니다. |
| [`DatetimeIndex.day_of_week`](https://pandas.pydata.org/docs/reference/api/pandas.DatetimeIndex.day_of_week.html#pandas.DatetimeIndex.day_of_week "(pandasref에서)") | 요일이며, 월요일=0, 일요일=6입니다. |
| [`DatetimeIndex.weekday`](https://pandas.pydata.org/docs/reference/api/pandas.DatetimeIndex.weekday.html#pandas.DatetimeIndex.weekday "(pandasref에서)") | (사용 중단됨) 요일이며, 월요일=0, 일요일=6입니다. |
| [`DatetimeIndex.quarter`](https://pandas.pydata.org/docs/reference/api/pandas.DatetimeIndex.quarter.html#pandas.DatetimeIndex.quarter "(pandasref에서)") | 날짜의 분기입니다. |
| [`DatetimeIndex.tz`](https://pandas.pydata.org/docs/reference/api/pandas.DatetimeIndex.tz.html#pandas.DatetimeIndex.tz "(pandasref에서)") | 시간대를 반환합니다. |
| [`DatetimeIndex.freq`](https://pandas.pydata.org/docs/reference/api/pandas.DatetimeIndex.freq.html#pandas.DatetimeIndex.freq "(pandasref에서)") | 빈도 객체가 설정되어 있으면 그것을, 그렇지 않으면 None을 반환합니다. |
| [`DatetimeIndex.freqstr`](https://pandas.pydata.org/docs/reference/api/pandas.DatetimeIndex.freqstr.html#pandas.DatetimeIndex.freqstr "(pandasref에서)") | 빈도 객체가 설정되어 있으면 그것을 문자열로, 그렇지 않으면 None을 반환합니다. |
| [`DatetimeIndex.is_month_start`](https://pandas.pydata.org/docs/reference/api/pandas.DatetimeIndex.is_month_start.html#pandas.DatetimeIndex.is_month_start "(pandasref에서)") | 날짜가 월의 첫째 날인지를 나타냅니다. |
| [`DatetimeIndex.is_month_end`](https://pandas.pydata.org/docs/reference/api/pandas.DatetimeIndex.is_month_end.html#pandas.DatetimeIndex.is_month_end "(pandasref에서)") | 날짜가 월의 마지막 날인지를 나타냅니다. |
| [`DatetimeIndex.is_quarter_start`](https://pandas.pydata.org/docs/reference/api/pandas.DatetimeIndex.is_quarter_start.html#pandas.DatetimeIndex.is_quarter_start "(pandasref에서)") | 날짜가 분기의 첫째 날인지를 나타냅니다. |
| [`DatetimeIndex.is_quarter_end`](https://pandas.pydata.org/docs/reference/api/pandas.DatetimeIndex.is_quarter_end.html#pandas.DatetimeIndex.is_quarter_end "(pandasref에서)") | 날짜가 분기의 마지막 날인지를 나타냅니다. |
| [`DatetimeIndex.is_year_start`](https://pandas.pydata.org/docs/reference/api/pandas.DatetimeIndex.is_year_start.html#pandas.DatetimeIndex.is_year_start "(pandasref에서)") | 날짜가 연도의 첫째 날인지를 나타냅니다. |
| [`DatetimeIndex.is_year_end`](https://pandas.pydata.org/docs/reference/api/pandas.DatetimeIndex.is_year_end.html#pandas.DatetimeIndex.is_year_end "(pandasref에서)") | 날짜가 연도의 마지막 날인지를 나타냅니다. |
| [`DatetimeIndex.is_leap_year`](https://pandas.pydata.org/docs/reference/api/pandas.DatetimeIndex.is_leap_year.html#pandas.DatetimeIndex.is_leap_year "(pandasref에서)") | 날짜가 윤년에 속하는지를 나타내는 불리언입니다. |
| [`DatetimeIndex.inferred_freq`](https://pandas.pydata.org/docs/reference/api/pandas.DatetimeIndex.inferred_freq.html#pandas.DatetimeIndex.inferred_freq "(pandasref에서)") | (사용 중단됨) 인덱스의 추론된 빈도를 반환합니다. |
| [`DatetimeIndex.asi8`](https://pandas.pydata.org/docs/reference/api/pandas.DatetimeIndex.asi8.html#pandas.DatetimeIndex.asi8 "(pandasref에서)") | 값의 정수 표현을 반환합니다. |
| [`DatetimeIndex.unit`](https://pandas.pydata.org/docs/reference/api/pandas.DatetimeIndex.unit.html#pandas.DatetimeIndex.unit "(pandasref에서)") | datetime 데이터의 정밀도 단위입니다. |

### 선택

|  |  |
| --- | --- |
| [`DatetimeIndex.indexer_at_time`](https://pandas.pydata.org/docs/reference/api/pandas.DatetimeIndex.indexer_at_time.html#pandas.DatetimeIndex.indexer_at_time "(pandasref에서)")(time[, asof]) | 하루 중 특정 시각에 해당하는 값의 인덱스 위치를 반환합니다. |
| [`DatetimeIndex.indexer_between_time`](https://pandas.pydata.org/docs/reference/api/pandas.DatetimeIndex.indexer_between_time.html#pandas.DatetimeIndex.indexer_between_time "(pandasref에서)")(...[, ...]) | 하루 중 특정 시각 사이에 해당하는 값의 인덱스 위치를 반환합니다. |

### 시간 관련 연산

|  |  |
| --- | --- |
| [`DatetimeIndex.normalize`](https://pandas.pydata.org/docs/reference/api/pandas.DatetimeIndex.normalize.html#pandas.DatetimeIndex.normalize "(pandasref에서)")() | 시각을 자정으로 변환합니다. |
| [`DatetimeIndex.strftime`](https://pandas.pydata.org/docs/reference/api/pandas.DatetimeIndex.strftime.html#pandas.DatetimeIndex.strftime "(pandasref에서)")(date_format) | 지정한 date_format을 사용해 Index로 변환합니다. |
| [`DatetimeIndex.snap`](https://pandas.pydata.org/docs/reference/api/pandas.DatetimeIndex.snap.html#pandas.DatetimeIndex.snap "(pandasref에서)")([freq]) | 타임스탬프를 가장 가까운 빈도 발생 시점에 맞춥니다. |
| [`DatetimeIndex.tz_convert`](https://pandas.pydata.org/docs/reference/api/pandas.DatetimeIndex.tz_convert.html#pandas.DatetimeIndex.tz_convert "(pandasref에서)")(tz) | 시간대 정보가 있는(tz-aware) Datetime Array/Index를 한 시간대에서 다른 시간대로 변환합니다. |
| [`DatetimeIndex.tz_localize`](https://pandas.pydata.org/docs/reference/api/pandas.DatetimeIndex.tz_localize.html#pandas.DatetimeIndex.tz_localize "(pandasref에서)")(tz[, ambiguous, ...]) | 시간대 정보가 없는(tz-naive) Datetime Array/Index를 시간대 정보가 있는(tz-aware) Datetime Array/Index로 현지화합니다. |
| [`DatetimeIndex.round`](https://pandas.pydata.org/docs/reference/api/pandas.DatetimeIndex.round.html#pandas.DatetimeIndex.round "(pandasref에서)")(freq[, ambiguous, ...]) | 지정한 freq로 데이터에 반올림 연산을 수행합니다. |
| [`DatetimeIndex.floor`](https://pandas.pydata.org/docs/reference/api/pandas.DatetimeIndex.floor.html#pandas.DatetimeIndex.floor "(pandasref에서)")(freq[, ambiguous, ...]) | 지정한 freq로 데이터에 내림 연산을 수행합니다. |
| [`DatetimeIndex.ceil`](https://pandas.pydata.org/docs/reference/api/pandas.DatetimeIndex.ceil.html#pandas.DatetimeIndex.ceil "(pandasref에서)")(freq[, ambiguous, ...]) | 지정한 freq로 데이터에 올림 연산을 수행합니다. |
| [`DatetimeIndex.month_name`](https://pandas.pydata.org/docs/reference/api/pandas.DatetimeIndex.month_name.html#pandas.DatetimeIndex.month_name "(pandasref에서)")([locale]) | 지정한 로캘로 월 이름을 반환합니다. |
| [`DatetimeIndex.day_name`](https://pandas.pydata.org/docs/reference/api/pandas.DatetimeIndex.day_name.html#pandas.DatetimeIndex.day_name "(pandasref에서)")([locale]) | 지정한 로캘로 요일 이름을 반환합니다. |

### 변환

|  |  |
| --- | --- |
| [`DatetimeIndex.as_unit`](https://pandas.pydata.org/docs/reference/api/pandas.DatetimeIndex.as_unit.html#pandas.DatetimeIndex.as_unit "(pandasref에서)")(unit) | 주어진 단위 해상도를 가진 dtype으로 변환합니다. |
| [`DatetimeIndex.to_period`](https://pandas.pydata.org/docs/reference/api/pandas.DatetimeIndex.to_period.html#pandas.DatetimeIndex.to_period "(pandasref에서)")([freq]) | 특정 빈도의 PeriodArray/PeriodIndex로 형 변환합니다. |
| [`DatetimeIndex.to_pydatetime`](https://pandas.pydata.org/docs/reference/api/pandas.DatetimeIndex.to_pydatetime.html#pandas.DatetimeIndex.to_pydatetime "(pandasref에서)")() | `datetime.datetime` 객체의 ndarray를 반환합니다. |
| [`DatetimeIndex.to_series`](https://pandas.pydata.org/docs/reference/api/pandas.DatetimeIndex.to_series.html#pandas.DatetimeIndex.to_series "(pandasref에서)")([index, name]) | 인덱스와 값이 모두 인덱스 키와 같은 Series를 만듭니다. |
| [`DatetimeIndex.to_frame`](https://pandas.pydata.org/docs/reference/api/pandas.DatetimeIndex.to_frame.html#pandas.DatetimeIndex.to_frame "(pandasref에서)")([index, name]) | Index를 담은 열이 있는 DataFrame을 만듭니다. |
| [`DatetimeIndex.to_julian_date`](https://pandas.pydata.org/docs/reference/api/pandas.DatetimeIndex.to_julian_date.html#pandas.DatetimeIndex.to_julian_date "(pandasref에서)")() | Timestamp를 율리우스일(Julian Date)로 변환합니다. |

### 메서드

|  |  |
| --- | --- |
| [`DatetimeIndex.mean`](https://pandas.pydata.org/docs/reference/api/pandas.DatetimeIndex.mean.html#pandas.DatetimeIndex.mean "(pandasref에서)")(*[, skipna, axis]) | Array의 평균값을 반환합니다. |
| [`DatetimeIndex.std`](https://pandas.pydata.org/docs/reference/api/pandas.DatetimeIndex.std.html#pandas.DatetimeIndex.std "(pandasref에서)")([axis, dtype, out, ddof, ...]) | 요청한 축을 따라 표본 표준 편차를 반환합니다. |

## TimedeltaIndex

|  |  |
| --- | --- |
| [`TimedeltaIndex`](https://pandas.pydata.org/docs/reference/api/pandas.TimedeltaIndex.html#pandas.TimedeltaIndex "(pandasref에서)")([data, freq, dtype, copy, name]) | timedelta64 데이터의 불변 Index입니다. |

### 구성 요소

|  |  |
| --- | --- |
| [`TimedeltaIndex.days`](https://pandas.pydata.org/docs/reference/api/pandas.TimedeltaIndex.days.html#pandas.TimedeltaIndex.days "(pandasref에서)") | 각 요소의 일수입니다. |
| [`TimedeltaIndex.seconds`](https://pandas.pydata.org/docs/reference/api/pandas.TimedeltaIndex.seconds.html#pandas.TimedeltaIndex.seconds "(pandasref에서)") | 각 요소의 초 수(0 이상 1일 미만)입니다. |
| [`TimedeltaIndex.microseconds`](https://pandas.pydata.org/docs/reference/api/pandas.TimedeltaIndex.microseconds.html#pandas.TimedeltaIndex.microseconds "(pandasref에서)") | 각 요소의 마이크로초 수(0 이상 1초 미만)입니다. |
| [`TimedeltaIndex.nanoseconds`](https://pandas.pydata.org/docs/reference/api/pandas.TimedeltaIndex.nanoseconds.html#pandas.TimedeltaIndex.nanoseconds "(pandasref에서)") | 각 요소의 나노초 수(0 이상 1마이크로초 미만)입니다. |
| [`TimedeltaIndex.components`](https://pandas.pydata.org/docs/reference/api/pandas.TimedeltaIndex.components.html#pandas.TimedeltaIndex.components "(pandasref에서)") | Timedelta의 개별 해상도 구성 요소를 담은 DataFrame을 반환합니다. |
| [`TimedeltaIndex.inferred_freq`](https://pandas.pydata.org/docs/reference/api/pandas.TimedeltaIndex.inferred_freq.html#pandas.TimedeltaIndex.inferred_freq "(pandasref에서)") | (사용 중단됨) 인덱스의 추론된 빈도를 반환합니다. |
| [`TimedeltaIndex.asi8`](https://pandas.pydata.org/docs/reference/api/pandas.TimedeltaIndex.asi8.html#pandas.TimedeltaIndex.asi8 "(pandasref에서)") | 값의 정수 표현을 반환합니다. |
| [`TimedeltaIndex.unit`](https://pandas.pydata.org/docs/reference/api/pandas.TimedeltaIndex.unit.html#pandas.TimedeltaIndex.unit "(pandasref에서)") | datetime 데이터의 정밀도 단위입니다. |

### 변환

|  |  |
| --- | --- |
| [`TimedeltaIndex.as_unit`](https://pandas.pydata.org/docs/reference/api/pandas.TimedeltaIndex.as_unit.html#pandas.TimedeltaIndex.as_unit "(pandasref에서)")(unit) | 주어진 단위 해상도를 가진 dtype으로 변환합니다. |
| [`TimedeltaIndex.to_pytimedelta`](https://pandas.pydata.org/docs/reference/api/pandas.TimedeltaIndex.to_pytimedelta.html#pandas.TimedeltaIndex.to_pytimedelta "(pandasref에서)")() | datetime.timedelta 객체의 ndarray를 반환합니다. |
| [`TimedeltaIndex.to_series`](https://pandas.pydata.org/docs/reference/api/pandas.TimedeltaIndex.to_series.html#pandas.TimedeltaIndex.to_series "(pandasref에서)")([index, name]) | 인덱스와 값이 모두 인덱스 키와 같은 Series를 만듭니다. |
| [`TimedeltaIndex.round`](https://pandas.pydata.org/docs/reference/api/pandas.TimedeltaIndex.round.html#pandas.TimedeltaIndex.round "(pandasref에서)")(freq[, ambiguous, ...]) | 지정한 freq로 데이터에 반올림 연산을 수행합니다. |
| [`TimedeltaIndex.floor`](https://pandas.pydata.org/docs/reference/api/pandas.TimedeltaIndex.floor.html#pandas.TimedeltaIndex.floor "(pandasref에서)")(freq[, ambiguous, ...]) | 지정한 freq로 데이터에 내림 연산을 수행합니다. |
| [`TimedeltaIndex.ceil`](https://pandas.pydata.org/docs/reference/api/pandas.TimedeltaIndex.ceil.html#pandas.TimedeltaIndex.ceil "(pandasref에서)")(freq[, ambiguous, ...]) | 지정한 freq로 데이터에 올림 연산을 수행합니다. |
| [`TimedeltaIndex.to_frame`](https://pandas.pydata.org/docs/reference/api/pandas.TimedeltaIndex.to_frame.html#pandas.TimedeltaIndex.to_frame "(pandasref에서)")([index, name]) | Index를 담은 열이 있는 DataFrame을 만듭니다. |

### 메서드

|  |  |
| --- | --- |
| [`TimedeltaIndex.mean`](https://pandas.pydata.org/docs/reference/api/pandas.TimedeltaIndex.mean.html#pandas.TimedeltaIndex.mean "(pandasref에서)")(*[, skipna, axis]) | Array의 평균값을 반환합니다. |

## PeriodIndex

|  |  |
| --- | --- |
| [`PeriodIndex`](https://pandas.pydata.org/docs/reference/api/pandas.PeriodIndex.html#pandas.PeriodIndex "(pandasref에서)")([data, freq, dtype, copy, name]) | 시간상의 규칙적인 기간을 나타내는 서수 값을 담은 불변 ndarray입니다. |

### 프로퍼티

|  |  |
| --- | --- |
| [`PeriodIndex.day`](https://pandas.pydata.org/docs/reference/api/pandas.PeriodIndex.day.html#pandas.PeriodIndex.day "(pandasref에서)") | 기간의 일입니다. |
| [`PeriodIndex.dayofweek`](https://pandas.pydata.org/docs/reference/api/pandas.PeriodIndex.dayofweek.html#pandas.PeriodIndex.dayofweek "(pandasref에서)") | (사용 중단됨) 요일이며, 월요일=0, 일요일=6입니다. |
| [`PeriodIndex.day_of_week`](https://pandas.pydata.org/docs/reference/api/pandas.PeriodIndex.day_of_week.html#pandas.PeriodIndex.day_of_week "(pandasref에서)") | 요일이며, 월요일=0, 일요일=6입니다. |
| [`PeriodIndex.dayofyear`](https://pandas.pydata.org/docs/reference/api/pandas.PeriodIndex.dayofyear.html#pandas.PeriodIndex.dayofyear "(pandasref에서)") | (사용 중단됨) 연중 몇 번째 날인지를 나타냅니다. |
| [`PeriodIndex.day_of_year`](https://pandas.pydata.org/docs/reference/api/pandas.PeriodIndex.day_of_year.html#pandas.PeriodIndex.day_of_year "(pandasref에서)") | 연중 몇 번째 날인지를 나타냅니다. |
| [`PeriodIndex.days_in_month`](https://pandas.pydata.org/docs/reference/api/pandas.PeriodIndex.days_in_month.html#pandas.PeriodIndex.days_in_month "(pandasref에서)") | 해당 월의 일수입니다. |
| [`PeriodIndex.daysinmonth`](https://pandas.pydata.org/docs/reference/api/pandas.PeriodIndex.daysinmonth.html#pandas.PeriodIndex.daysinmonth "(pandasref에서)") | (사용 중단됨) 해당 월의 일수입니다. |
| [`PeriodIndex.end_time`](https://pandas.pydata.org/docs/reference/api/pandas.PeriodIndex.end_time.html#pandas.PeriodIndex.end_time "(pandasref에서)") | 기간의 끝에 해당하는 Timestamp를 가져옵니다. |
| [`PeriodIndex.freq`](https://pandas.pydata.org/docs/reference/api/pandas.PeriodIndex.freq.html#pandas.PeriodIndex.freq "(pandasref에서)") | 빈도 객체가 설정되어 있으면 그것을, 그렇지 않으면 None을 반환합니다. |
| [`PeriodIndex.freqstr`](https://pandas.pydata.org/docs/reference/api/pandas.PeriodIndex.freqstr.html#pandas.PeriodIndex.freqstr "(pandasref에서)") | 빈도 객체가 설정되어 있으면 그것을 문자열로, 그렇지 않으면 None을 반환합니다. |
| [`PeriodIndex.hour`](https://pandas.pydata.org/docs/reference/api/pandas.PeriodIndex.hour.html#pandas.PeriodIndex.hour "(pandasref에서)") | 기간의 시입니다. |
| [`PeriodIndex.is_leap_year`](https://pandas.pydata.org/docs/reference/api/pandas.PeriodIndex.is_leap_year.html#pandas.PeriodIndex.is_leap_year "(pandasref에서)") | 날짜가 윤년에 속하는지를 나타내는 논리값입니다. |
| [`PeriodIndex.minute`](https://pandas.pydata.org/docs/reference/api/pandas.PeriodIndex.minute.html#pandas.PeriodIndex.minute "(pandasref에서)") | 기간의 분입니다. |
| [`PeriodIndex.month`](https://pandas.pydata.org/docs/reference/api/pandas.PeriodIndex.month.html#pandas.PeriodIndex.month "(pandasref에서)") | 월이며, 1월=1, 12월=12입니다. |
| [`PeriodIndex.quarter`](https://pandas.pydata.org/docs/reference/api/pandas.PeriodIndex.quarter.html#pandas.PeriodIndex.quarter "(pandasref에서)") | 날짜의 분기입니다. |
| [`PeriodIndex.qyear`](https://pandas.pydata.org/docs/reference/api/pandas.PeriodIndex.qyear.html#pandas.PeriodIndex.qyear "(pandasref에서)") | 시작 분기에 따라 Period가 속하는 회계 연도입니다. |
| [`PeriodIndex.second`](https://pandas.pydata.org/docs/reference/api/pandas.PeriodIndex.second.html#pandas.PeriodIndex.second "(pandasref에서)") | 기간의 초입니다. |
| [`PeriodIndex.start_time`](https://pandas.pydata.org/docs/reference/api/pandas.PeriodIndex.start_time.html#pandas.PeriodIndex.start_time "(pandasref에서)") | 기간의 시작에 해당하는 Timestamp를 가져옵니다. |
| [`PeriodIndex.week`](https://pandas.pydata.org/docs/reference/api/pandas.PeriodIndex.week.html#pandas.PeriodIndex.week "(pandasref에서)") | 연중 몇 번째 주인지를 나타냅니다. |
| [`PeriodIndex.weekday`](https://pandas.pydata.org/docs/reference/api/pandas.PeriodIndex.weekday.html#pandas.PeriodIndex.weekday "(pandasref에서)") | (사용 중단됨) 요일이며, 월요일=0, 일요일=6입니다. |
| [`PeriodIndex.weekofyear`](https://pandas.pydata.org/docs/reference/api/pandas.PeriodIndex.weekofyear.html#pandas.PeriodIndex.weekofyear "(pandasref에서)") | 연중 몇 번째 주인지를 나타냅니다. |
| [`PeriodIndex.year`](https://pandas.pydata.org/docs/reference/api/pandas.PeriodIndex.year.html#pandas.PeriodIndex.year "(pandasref에서)") | 기간의 연도입니다. |
| [`PeriodIndex.asi8`](https://pandas.pydata.org/docs/reference/api/pandas.PeriodIndex.asi8.html#pandas.PeriodIndex.asi8 "(pandasref에서)") | 값의 정수 표현을 반환합니다. |

### 메서드

|  |  |
| --- | --- |
| [`PeriodIndex.asfreq`](https://pandas.pydata.org/docs/reference/api/pandas.PeriodIndex.asfreq.html#pandas.PeriodIndex.asfreq "(pandasref에서)")([freq, how]) | PeriodIndex를 지정한 빈도 freq로 변환합니다. |
| [`PeriodIndex.strftime`](https://pandas.pydata.org/docs/reference/api/pandas.PeriodIndex.strftime.html#pandas.PeriodIndex.strftime "(pandasref에서)")(date_format) | 지정한 date_format을 사용해 Index로 변환합니다. |
| [`PeriodIndex.to_timestamp`](https://pandas.pydata.org/docs/reference/api/pandas.PeriodIndex.to_timestamp.html#pandas.PeriodIndex.to_timestamp "(pandasref에서)")([freq, how]) | DatetimeIndex로 형 변환합니다. |
| [`PeriodIndex.from_fields`](https://pandas.pydata.org/docs/reference/api/pandas.PeriodIndex.from_fields.html#pandas.PeriodIndex.from_fields "(pandasref에서)")(*[, year, quarter, ...]) | 필드(연, 월, 일 등)로부터 PeriodIndex를 생성합니다. |
| [`PeriodIndex.from_ordinals`](https://pandas.pydata.org/docs/reference/api/pandas.PeriodIndex.from_ordinals.html#pandas.PeriodIndex.from_ordinals "(pandasref에서)")(ordinals, *, freq) | 서수로부터 PeriodIndex를 생성합니다. |
