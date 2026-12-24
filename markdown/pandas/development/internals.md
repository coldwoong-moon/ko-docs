<!-- 원문: https://pandas.pydata.org/docs/development/internals.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 내부 구조

이 절에서는 pandas의 내부 구조 일부를 살펴봅니다. 주로 pandas 자체의 개발자를 위한 내용입니다.

## 인덱싱

pandas에는 축 레이블의 유효한 컨테이너로 쓸 수 있는 몇 가지 객체가 구현되어 있습니다.

- [`Index`](https://pandas.pydata.org/docs/reference/api/pandas.Index.html#pandas.Index "(pandasref에서)"): 지원하는 모든 dtype(numpy 숫자 dtype, `object`, `str`, `ExtensionArray` dtype)의 축 레이블을 담는 일반적인 “순서 있는 집합” 객체입니다. 레이블은 해시 가능해야 하지만(그리고 아마 불변이어야 하지만) 고유할 필요는 없습니다. Cython에서 레이블과 위치를 대응시키는 딕셔너리를 채워 `O(1)` 조회를 수행합니다.
- [`MultiIndex`](https://pandas.pydata.org/docs/reference/api/pandas.MultiIndex.html#pandas.MultiIndex "(pandasref에서)"): 표준 계층적 인덱스 객체입니다
- [`DatetimeIndex`](https://pandas.pydata.org/docs/reference/api/pandas.DatetimeIndex.html#pandas.DatetimeIndex "(pandasref에서)"): `DatetimeArray`로 뒷받침되는 [`Index`](https://pandas.pydata.org/docs/reference/api/pandas.Index.html#pandas.Index "(pandasref에서)") 객체로, [`Timestamp`](https://pandas.pydata.org/docs/reference/api/pandas.Timestamp.html#pandas.Timestamp "(pandasref에서)")로 감싼 요소를 노출합니다
- [`TimedeltaIndex`](https://pandas.pydata.org/docs/reference/api/pandas.TimedeltaIndex.html#pandas.TimedeltaIndex "(pandasref에서)"): `TimedeltaArray`로 뒷받침되는 [`Index`](https://pandas.pydata.org/docs/reference/api/pandas.Index.html#pandas.Index "(pandasref에서)") 객체로, [`Timedelta`](https://pandas.pydata.org/docs/reference/api/pandas.Timedelta.html#pandas.Timedelta "(pandasref에서)")로 감싼 요소를 노출합니다
- [`PeriodIndex`](https://pandas.pydata.org/docs/reference/api/pandas.PeriodIndex.html#pandas.PeriodIndex "(pandasref에서)"): `PeriodArray`로 뒷받침되는 [`Index`](https://pandas.pydata.org/docs/reference/api/pandas.Index.html#pandas.Index "(pandasref에서)") 객체로, [`Period`](https://pandas.pydata.org/docs/reference/api/pandas.Period.html#pandas.Period "(pandasref에서)")로 감싼 요소를 노출합니다

규칙적인 인덱스를 쉽게 만드는 함수가 있습니다.

- [`date_range()`](https://pandas.pydata.org/docs/reference/api/pandas.date_range.html#pandas.date_range "(pandasref에서)"): 시간 규칙이나 DateOffset에서 생성한 고정 빈도 날짜 범위입니다. [`DatetimeIndex`](https://pandas.pydata.org/docs/reference/api/pandas.DatetimeIndex.html#pandas.DatetimeIndex "(pandasref에서)")를 반환합니다.
- [`period_range()`](https://pandas.pydata.org/docs/reference/api/pandas.period_range.html#pandas.period_range "(pandasref에서)"): 시간 규칙이나 DateOffset에서 생성한 고정 빈도 날짜 범위입니다. 시간 범위를 나타내는 [`Period`](https://pandas.pydata.org/docs/reference/api/pandas.Period.html#pandas.Period "(pandasref에서)") 객체의 [`PeriodIndex`](https://pandas.pydata.org/docs/reference/api/pandas.PeriodIndex.html#pandas.PeriodIndex "(pandasref에서)")를 반환합니다.

경고

사용자 정의 [`Index`](https://pandas.pydata.org/docs/reference/api/pandas.Index.html#pandas.Index "(pandasref에서)") 서브클래스는 지원하지 않으며, 사용자 정의 동작은 대신 `ExtensionArray` 인터페이스로 구현해야 합니다.

### MultiIndex

내부적으로 [`MultiIndex`](https://pandas.pydata.org/docs/reference/api/pandas.MultiIndex.html#pandas.MultiIndex "(pandasref에서)")는 **레벨(levels)**, 정수 **코드(codes)**, 레벨 **이름(names)**이라는 몇 가지로 이루어집니다.

```ipython
In [1]: index = pd.MultiIndex.from_product(
   ...:     [range(3), ["one", "two"]], names=["first", "second"]
   ...: )
   ...: 

In [2]: index
Out[2]: 
MultiIndex([(0, 'one'),
            (0, 'two'),
            (1, 'one'),
            (1, 'two'),
            (2, 'one'),
            (2, 'two')],
           names=['first', 'second'])

In [3]: index.levels
Out[3]: FrozenList([[0, 1, 2], ['one', 'two']])

In [4]: index.codes
Out[4]: FrozenList([[0, 0, 1, 1, 2, 2], [0, 1, 0, 1, 0, 1]])

In [5]: index.names
Out[5]: FrozenList(['first', 'second'])
```

코드가 인덱스의 각 계층에서 해당 위치가 어떤 고유 요소로 식별되는지를 결정한다는 것은 아마 짐작할 수 있을 것입니다. 정렬 여부는 **오직** 정수 코드로만 결정되며 레벨 자체가 정렬되어 있는지는 확인하지(신경 쓰지) 않는다는 점이 중요합니다. 다행히 생성자 [`from_tuples()`](https://pandas.pydata.org/docs/reference/api/pandas.MultiIndex.from_tuples.html#pandas.MultiIndex.from_tuples "(pandasref에서)")와 [`from_arrays()`](https://pandas.pydata.org/docs/reference/api/pandas.MultiIndex.from_arrays.html#pandas.MultiIndex.from_arrays "(pandasref에서)")는 이것이 참임을 보장하지만, 레벨과 코드를 직접 계산한다면 주의하세요.

### 값

pandas는 [`Categorical`](https://pandas.pydata.org/docs/reference/api/pandas.Categorical.html#pandas.Categorical "(pandasref에서)")이나 시간대가 있는 datetime 같은 사용자 정의 타입으로 NumPy의 타입 시스템을 확장하므로 “값”의 개념이 여러 가지입니다. 1차원 컨테이너(`Index` 클래스와 `Series`)에는 다음 규칙이 있습니다.

- `cls._values`는 “가능한 최선의” 배열입니다. `ndarray`나 `ExtensionArray`일 수 있습니다.

따라서 예를 들어 `Series[category]._values`는 `Categorical`입니다.

## pandas 데이터 구조의 서브클래스 만들기

이 절은 [pandas 데이터 구조의 서브클래스 만들기](extending.md#extending-subclassing-pandas)로 옮겨졌습니다.
