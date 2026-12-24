<!-- 원문: https://pandas.pydata.org/docs/development/extending.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas 확장하기

pandas는 풍부한 메서드, 컨테이너, 데이터 타입을 제공하지만 필요를 완전히 충족하지 못할 수도 있습니다. pandas는 pandas를 확장하는 몇 가지 방법을 제공합니다.

## 사용자 정의 접근자 등록하기

라이브러리는 [`pandas.api.extensions.register_dataframe_accessor()`](https://pandas.pydata.org/docs/reference/api/pandas.api.extensions.register_dataframe_accessor.html#pandas.api.extensions.register_dataframe_accessor "(pandasref에서)"), [`pandas.api.extensions.register_series_accessor()`](https://pandas.pydata.org/docs/reference/api/pandas.api.extensions.register_series_accessor.html#pandas.api.extensions.register_series_accessor "(pandasref에서)"), [`pandas.api.extensions.register_index_accessor()`](https://pandas.pydata.org/docs/reference/api/pandas.api.extensions.register_index_accessor.html#pandas.api.extensions.register_index_accessor "(pandasref에서)") 데코레이터를 사용해 pandas 객체에 “네임스페이스”를 추가할 수 있습니다. 모두 비슷한 규칙을 따릅니다. 클래스를 데코레이트하면서 추가할 어트리뷰트의 이름을 제공합니다. 클래스의 `__init__` 메서드는 데코레이트되는 객체를 받습니다. 예를 들면 다음과 같습니다.

```python
@pd.api.extensions.register_dataframe_accessor("geo")
class GeoAccessor:
    def __init__(self, pandas_obj):
        self._validate(pandas_obj)
        self._obj = pandas_obj

    @staticmethod
    def _validate(obj):
        # verify there is a column latitude and a column longitude
        if "latitude" not in obj.columns or "longitude" not in obj.columns:
            raise AttributeError("Must have 'latitude' and 'longitude'.")

    @property
    def center(self):
        # return the geographic center point of this DataFrame
        lat = self._obj.latitude
        lon = self._obj.longitude
        return (float(lon.mean()), float(lat.mean()))

    def plot(self):
        # plot this array's data on a map, e.g., using Cartopy
        pass
```

이제 사용자는 `geo` 네임스페이스로 메서드에 접근할 수 있습니다.

```python
>>> ds = pd.DataFrame(
...     {"longitude": np.linspace(0, 10), "latitude": np.linspace(0, 20)}
... )
>>> ds.geo.center
(5.0, 10.0)
>>> ds.geo.plot()
# plots data on a map
```

이는 서브클래스를 만들지 않고 pandas 객체를 확장하는 편리한 방법이 될 수 있습니다. 사용자 정의 접근자를 작성했다면 [생태계](https://pandas.pydata.org/community/ecosystem.html) 페이지에 추가하는 풀 리퀘스트를 만들어 주세요.

접근자의 `__init__`에서 데이터를 검증하기를 강력히 권장합니다. 위의 `GeoAccessor`에서는 데이터에 필요한 열이 있는지 검증하고, 검증에 실패하면 `AttributeError`를 발생시킵니다. `Series` 접근자가 특정 dtype에만 적용된다면 `dtype`을 검증해야 합니다.

## 확장 타입

참고

[`pandas.api.extensions.ExtensionDtype`](https://pandas.pydata.org/docs/reference/api/pandas.api.extensions.ExtensionDtype.html#pandas.api.extensions.ExtensionDtype "(pandasref에서)")과 [`pandas.api.extensions.ExtensionArray`](https://pandas.pydata.org/docs/reference/api/pandas.api.extensions.ExtensionArray.html#pandas.api.extensions.ExtensionArray "(pandasref에서)") API는 pandas 1.5 이전에는 실험적이었습니다. 1.5 버전부터 앞으로의 변경은 [pandas 사용 중단 정책](policies.md#policies-version)을 따릅니다.

pandas는 NumPy의 타입 시스템을 *확장하는* 데이터 타입과 배열을 구현하기 위한 인터페이스를 정의합니다. pandas 자체도 NumPy에 내장되지 않은 일부 타입(범주형, 기간, 구간, 시간대가 있는 datetime)에 이 확장 시스템을 사용합니다.

라이브러리는 사용자 정의 배열과 데이터 타입을 정의할 수 있습니다. pandas는 이런 객체를 만나면 올바르게 처리합니다(즉, 객체의 ndarray로 변환하지 않습니다). [`pandas.isna()`](https://pandas.pydata.org/docs/reference/api/pandas.isna.html#pandas.isna "(pandasref에서)") 같은 많은 메서드가 확장 타입의 구현으로 디스패치합니다.

이 인터페이스를 구현하는 라이브러리를 만들고 있다면 [생태계 페이지](https://pandas.pydata.org/community/ecosystem.html)에 알려 주세요.

인터페이스는 두 클래스로 이루어집니다.

### [`ExtensionDtype`](https://pandas.pydata.org/docs/reference/api/pandas.api.extensions.ExtensionDtype.html#pandas.api.extensions.ExtensionDtype "(pandasref에서)")

[`pandas.api.extensions.ExtensionDtype`](https://pandas.pydata.org/docs/reference/api/pandas.api.extensions.ExtensionDtype.html#pandas.api.extensions.ExtensionDtype "(pandasref에서)")은 `numpy.dtype` 객체와 비슷합니다. 데이터 타입을 설명합니다. 구현자는 이름 같은 몇 가지 고유 항목을 책임집니다.

특히 중요한 항목 하나는 `type` 프로퍼티입니다. 이는 데이터의 스칼라 타입인 클래스여야 합니다. 예를 들어 IP 주소 데이터를 위한 확장 배열을 작성한다면 `ipaddress.IPv4Address`가 될 수 있습니다.

인터페이스 정의는 [extension dtype source](https://github.com/pandas-dev/pandas/blob/main/pandas/core/dtypes/base.py)를 참고하세요.

[`pandas.api.extensions.ExtensionDtype`](https://pandas.pydata.org/docs/reference/api/pandas.api.extensions.ExtensionDtype.html#pandas.api.extensions.ExtensionDtype "(pandasref에서)")을 pandas에 등록하면 문자열 dtype 이름으로 만들 수 있습니다. 그러면 등록된 문자열 이름으로 `Series`를 생성하고 `.astype()`을 사용할 수 있습니다. 예를 들어 `'category'`는 `CategoricalDtype`에 등록된 문자열 접근자입니다.

dtype을 등록하는 방법에 관한 자세한 내용은 [extension dtype dtypes](https://github.com/pandas-dev/pandas/blob/main/pandas/core/dtypes/dtypes.py)를 참고하세요.

### [`ExtensionArray`](https://pandas.pydata.org/docs/reference/api/pandas.api.extensions.ExtensionArray.html#pandas.api.extensions.ExtensionArray "(pandasref에서)")

이 클래스는 배열과 같은 기능을 모두 제공합니다. ExtensionArray는 1차원으로 제한됩니다. ExtensionArray는 `dtype` 어트리뷰트로 ExtensionDtype에 연결됩니다.

pandas는 `__new__`나 `__init__`으로 확장 배열을 만드는 방식에 아무런 제약을 두지 않으며, 데이터를 저장하는 방식에도 제약을 두지 않습니다. 다만 (`Categorical`에서처럼) 비교적 비용이 크더라도 배열을 NumPy 배열로 변환할 수 있어야 합니다.

확장 배열은 NumPy 배열로 뒷받침되지 않거나, 하나 또는 여러 개로 뒷받침될 수 있습니다. 예를 들어 [`pandas.Categorical`](https://pandas.pydata.org/docs/reference/api/pandas.Categorical.html#pandas.Categorical "(pandasref에서)")은 코드용 하나와 범주용 하나, 두 배열로 뒷받침되는 확장 배열입니다. IPv6 주소 배열은 하위 64비트용과 상위 64비트용의 두 필드를 가진 NumPy 구조화 배열로 뒷받침될 수 있습니다. 또는 Python 리스트 같은 다른 저장 타입으로 뒷받침될 수도 있습니다.

인터페이스 정의는 [extension array source](https://github.com/pandas-dev/pandas/blob/main/pandas/core/arrays/base.py)를 참고하세요. docstring과 주석에는 인터페이스를 올바르게 구현하기 위한 지침이 있습니다.

### [`ExtensionArray`](https://pandas.pydata.org/docs/reference/api/pandas.api.extensions.ExtensionArray.html#pandas.api.extensions.ExtensionArray "(pandasref에서)") 연산자 지원

기본적으로 [`ExtensionArray`](https://pandas.pydata.org/docs/reference/api/pandas.api.extensions.ExtensionArray.html#pandas.api.extensions.ExtensionArray "(pandasref에서)") 클래스에는 정의된 연산자가 없습니다. ExtensionArray에 연산자 지원을 제공하는 방법은 두 가지입니다.

1. `ExtensionArray` 서브클래스에 각 연산자를 정의합니다.
2. ExtensionArray의 기반 요소(스칼라)에 이미 정의된 연산자에 의존하는 pandas의 연산자 구현을 사용합니다.

참고

어느 방법을 쓰든, NumPy 배열과의 이항 연산에 관여할 때 자신의 구현이 호출되기를 원한다면 `__array_priority__`를 설정하는 것이 좋을 수 있습니다.

첫 번째 방법에서는 `__add__`, `__le__` 등 `ExtensionArray` 서브클래스가 지원하기를 원하는 연산자를 골라 정의합니다.

두 번째 방법은 `ExtensionArray`의 기반 요소(즉, 스칼라 타입)에 개별 연산자가 이미 정의되어 있다고 가정합니다. 다시 말해 `MyExtensionArray`라는 `ExtensionArray`가 각 요소를 `MyExtensionElement` 클래스의 인스턴스로 구현하고, `MyExtensionElement`에 연산자가 정의되어 있으면, 두 번째 방법은 `MyExtensionArray`의 연산자를 자동으로 정의합니다.

믹스인 클래스 `ExtensionScalarOpsMixin`이 이 두 번째 방법을 지원합니다. `MyExtensionArray` 같은 `ExtensionArray` 서브클래스를 개발한다면, 다음과 같이 `ExtensionScalarOpsMixin`을 `MyExtensionArray`의 부모 클래스로 포함하고 `_add_arithmetic_ops()`나 `_add_comparison_ops()` 메서드(또는 둘 다)를 호출해 `MyExtensionArray` 클래스에 연산자를 연결하면 됩니다.

```python
from pandas.api.extensions import ExtensionArray, ExtensionScalarOpsMixin

class MyExtensionArray(ExtensionArray, ExtensionScalarOpsMixin):
    pass

MyExtensionArray._add_arithmetic_ops()
MyExtensionArray._add_comparison_ops()
```

참고

`pandas`가 각 요소에 대해 하나씩 자동으로 기반 연산자를 호출하므로, 관련 연산자의 자체 버전을 `ExtensionArray`에 직접 구현하는 것만큼 성능이 좋지 않을 수 있습니다.

산술 연산의 경우 이 구현은 요소별 연산의 결과로 새 `ExtensionArray`를 재구성하려고 합니다. 이것이 성공하는지는 연산이 `ExtensionArray`에 유효한 결과를 반환하는지에 달려 있습니다. `ExtensionArray`를 재구성할 수 없으면 반환된 스칼라를 담은 ndarray를 대신 반환합니다.

구현을 쉽게 하고 pandas와 NumPy ndarray 사이의 연산과 일관되도록, 이항 연산에서 Series와 Index를 처리하지 *않기를* 권장합니다. 대신 이런 경우를 감지해 `NotImplemented`를 반환해야 합니다. pandas가 `op(Series, ExtensionArray)` 같은 연산을 만나면 다음과 같이 합니다.

1. `Series`에서 배열을 꺼냅니다(`Series.array`)
2. `result = op(values, ExtensionArray)`를 호출합니다
3. 결과를 다시 `Series`에 담습니다

### NumPy 유니버설 함수

[`Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html#pandas.Series "(pandasref에서)")는 `__array_ufunc__`를 구현합니다. 그 구현의 일부로 pandas는 [`Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html#pandas.Series "(pandasref에서)")에서 `ExtensionArray`를 꺼내 ufunc를 적용하고 필요하면 다시 담습니다.

해당한다면 ndarray로의 강제 변환을 피하기 위해 확장 배열에 `__array_ufunc__`를 구현하기를 강력히 권장합니다. 예는 [NumPy 문서](https://numpy.org/doc/stable/reference/generated/numpy.lib.mixins.NDArrayOperatorsMixin.html)를 참고하세요.

구현의 일부로, `inputs`에서 pandas 컨테이너([`Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html#pandas.Series "(pandasref에서)"), [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)"), [`Index`](https://pandas.pydata.org/docs/reference/api/pandas.Index.html#pandas.Index "(pandasref에서)"))가 감지되면 pandas에 처리를 넘겨야 합니다. 이 중 하나라도 있으면 `NotImplemented`를 반환해야 합니다. pandas가 컨테이너에서 배열을 꺼내고, 꺼낸 입력으로 ufunc를 다시 호출하는 일을 처리합니다.

### 확장 배열 테스트하기

확장 배열이 예상되는 동작을 만족하는지 확인하는 테스트 모음을 제공합니다. 이 테스트 모음을 사용하려면 여러 pytest 픽스처를 제공하고 기본 테스트 클래스를 상속해야 합니다. 필요한 픽스처는 <https://github.com/pandas-dev/pandas/blob/main/pandas/tests/extension/conftest.py> 에서 찾을 수 있습니다.

테스트를 사용하려면 서브클래스를 만드세요.

```python
from pandas.tests.extension import base

class TestConstructors(base.BaseConstructorsTests):
    pass
```

사용할 수 있는 모든 테스트의 목록은 <https://github.com/pandas-dev/pandas/blob/main/pandas/tests/extension/base/__init__.py> 를 참고하세요.

### Apache Arrow와의 호환성

`ExtensionArray`는 `ExtensionArray.__arrow_array__`와 `ExtensionDtype.__from_arrow__`라는 두 메서드를 구현해 `pyarrow` 배열과의 상호 변환을 지원할 수 있습니다(따라서 예를 들어 Parquet 파일 형식으로의 직렬화도 지원합니다).

`ExtensionArray.__arrow_array__`는 `pyarrow`가 (pandas DataFrame의 열로 포함된 경우에도) 특정 확장 배열을 `pyarrow.Array`로 변환하는 방법을 알게 합니다.

```python
class MyExtensionArray(ExtensionArray):
    ...

    def __arrow_array__(self, type=None):
        # convert the underlying array values to a pyarrow Array
        import pyarrow

        return pyarrow.array(..., type=type)
```

그런 다음 `ExtensionDtype.__from_arrow__` 메서드가 pyarrow에서 pandas ExtensionArray로 되돌리는 변환을 제어합니다. 이 메서드는 pyarrow `Array`나 `ChunkedArray`를 유일한 인수로 받으며, 이 dtype과 전달된 값에 알맞은 pandas `ExtensionArray`를 반환해야 합니다.

```text
class ExtensionDtype:
    ...

    def __from_arrow__(self, array: pyarrow.Array/ChunkedArray) -> ExtensionArray:
        ...
```

자세한 내용은 [Arrow 문서](https://arrow.apache.org/docs/python/extending_types.html)를 참고하세요.

이 메서드들은 pandas에 포함된 널 허용 정수와 문자열 확장 dtype에 구현되어 있으며, pyarrow 및 Parquet 파일 형식과의 왕복 변환을 보장합니다.

## pandas 데이터 구조의 서브클래스 만들기

경고

`pandas` 데이터 구조의 서브클래스를 고려하기 전에 더 쉬운 대안이 있습니다.

1. [pipe](../user_guide/basics.md#basics-pipe)를 사용한 확장 가능한 메서드 체인
2. *컴포지션*을 사용합니다. [여기](https://en.wikipedia.org/wiki/Composition_over_inheritance)를 참고하세요.
3. [접근자 등록](#extending-register-accessors)으로 확장
4. [확장 타입](#extending-extension-types)으로 확장

이 절에서는 더 구체적인 필요를 충족하기 위해 `pandas` 데이터 구조의 서브클래스를 만드는 방법을 설명합니다. 주의할 점은 두 가지입니다.

1. 생성자 프로퍼티를 재정의합니다.
2. 독자적인 프로퍼티를 정의합니다

참고

[geopandas](https://github.com/geopandas/geopandas) 프로젝트에서 좋은 예를 볼 수 있습니다.

### 생성자 프로퍼티 재정의하기

각 데이터 구조에는 연산 결과로 새 데이터 구조를 반환하기 위한 여러 *생성자 프로퍼티*가 있습니다. 이 프로퍼티를 재정의하면 `pandas` 데이터 조작을 거쳐도 서브클래스를 유지할 수 있습니다.

서브클래스에 정의할 수 있는 생성자 프로퍼티는 3가지입니다.

- `DataFrame/Series._constructor`: 조작 결과가 원본과 같은 차원일 때 사용합니다.
- `DataFrame._constructor_sliced`: `DataFrame` (서브)클래스의 조작 결과가 `Series` (서브)클래스여야 할 때 사용합니다.
- `Series._constructor_expanddim`: `Series` (서브)클래스의 조작 결과가 `DataFrame` (서브)클래스여야 할 때 사용합니다. 예: `Series.to_frame()`.

아래 예는 생성자 프로퍼티를 재정의해 `SubclassedSeries`와 `SubclassedDataFrame`을 정의하는 방법을 보여 줍니다.

```python
class SubclassedSeries(pd.Series):
    @property
    def _constructor(self):
        return SubclassedSeries

    @property
    def _constructor_expanddim(self):
        return SubclassedDataFrame

class SubclassedDataFrame(pd.DataFrame):
    @property
    def _constructor(self):
        return SubclassedDataFrame

    @property
    def _constructor_sliced(self):
        return SubclassedSeries
```

```python
>>> s = SubclassedSeries([1, 2, 3])
>>> type(s)
<class '__main__.SubclassedSeries'>

>>> to_framed = s.to_frame()
>>> type(to_framed)
<class '__main__.SubclassedDataFrame'>

>>> df = SubclassedDataFrame({"A": [1, 2, 3], "B": [4, 5, 6], "C": [7, 8, 9]})
>>> df
   A  B  C
0  1  4  7
1  2  5  8
2  3  6  9

>>> type(df)
<class '__main__.SubclassedDataFrame'>

>>> sliced1 = df[["A", "B"]]
>>> sliced1
   A  B
0  1  4
1  2  5
2  3  6

>>> type(sliced1)
<class '__main__.SubclassedDataFrame'>

>>> sliced2 = df["A"]
>>> sliced2
0    1
1    2
2    3
Name: A, dtype: int64

>>> type(sliced2)
<class '__main__.SubclassedSeries'>
```

### 독자적인 프로퍼티를 정의합니다

원래 데이터 구조에 추가 프로퍼티를 두려면 어떤 프로퍼티가 추가되는지 `pandas`에 알려야 합니다. `pandas`는 `__getattribute__`를 재정의해 알 수 없는 프로퍼티를 데이터 이름에 대응시킵니다. 독자적인 프로퍼티는 다음 2가지 방법 중 하나로 정의할 수 있습니다.

1. 조작 결과에 전달되지 않는 임시 프로퍼티에는 `_internal_names`와 `_internal_names_set`을 정의합니다.
2. 조작 결과에 전달되는 일반 프로퍼티에는 `_metadata`를 정의합니다.

아래는 임시 프로퍼티 “internal_cache”와 일반 프로퍼티 “added_property”라는 두 가지 독자적인 프로퍼티를 정의하는 예입니다

```python
class SubclassedDataFrame2(pd.DataFrame):

    # temporary properties
    _internal_names = pd.DataFrame._internal_names + ["internal_cache"]
    _internal_names_set = set(_internal_names)

    # normal properties
    _metadata = ["added_property"]

    @property
    def _constructor(self):
        return SubclassedDataFrame2
```

```python
>>> df = SubclassedDataFrame2({"A": [1, 2, 3], "B": [4, 5, 6], "C": [7, 8, 9]})
>>> df
   A  B  C
0  1  4  7
1  2  5  8
2  3  6  9

>>> df.internal_cache = "cached"
>>> df.added_property = "property"

>>> df.internal_cache
cached
>>> df.added_property
property

# properties defined in _internal_names is reset after manipulation
>>> df[["A", "B"]].internal_cache
AttributeError: 'SubclassedDataFrame2' object has no attribute 'internal_cache'

# properties defined in _metadata are retained
>>> df[["A", "B"]].added_property
property
```

## 플롯 백엔드

서드파티 플로팅 백엔드로 pandas를 확장할 수 있습니다. 핵심은 Matplotlib에 기반해 제공되는 백엔드가 아닌 다른 플로팅 백엔드를 사용자가 선택할 수 있게 하는 것입니다. 예를 들면 다음과 같습니다.

```python
>>> pd.set_option("plotting.backend", "backend.module")
>>> pd.Series([1, 2, 3]).plot()
```

이는 다음과 거의 같습니다.

```python
>>> import backend.module
>>> backend.module.plot(pd.Series([1, 2, 3]))
```

그러면 백엔드 모듈은 다른 시각화 도구(Bokeh, Altair 등)를 사용해 그림을 생성할 수 있습니다.

플로팅 백엔드를 구현하는 라이브러리는 [엔트리 포인트](https://setuptools.pypa.io/en/latest/userguide/entry_point.html)를 사용해 pandas가 백엔드를 찾을 수 있게 해야 합니다. 키는 `"pandas_plotting_backends"`입니다. 예를 들어 pandas는 기본 “matplotlib” 백엔드를 `pyproject.toml`에 등록합니다.

```toml
[project.entry-points."pandas_plotting_backends"]
matplotlib = "pandas:plotting._matplotlib"
```

서드파티 플로팅 백엔드를 구현하는 방법에 관한 자세한 정보는 <https://github.com/pandas-dev/pandas/blob/main/pandas/plotting/__init__.py#L1> 에서 볼 수 있습니다.

## 서드파티 타입과의 산술 연산

사용자 정의 타입과 pandas 타입 사이에서 산술 연산이 작동하는 방식을 제어하려면 `__pandas_priority__`를 구현하세요. numpy의 `__array_priority__` 의미 체계와 비슷하게, [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)"), [`Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html#pandas.Series "(pandasref에서)"), [`Index`](https://pandas.pydata.org/docs/reference/api/pandas.Index.html#pandas.Index "(pandasref에서)") 객체의 산술 메서드는 `other`에 더 높은 값의 `__pandas_priority__` 어트리뷰트가 있으면 그쪽에 위임합니다.

기본적으로 pandas 객체는 pandas가 아는 타입이 아니더라도 다른 객체와 연산하려고 합니다.

```python
>>> pd.Series([1, 2]) + [10, 20]
0    11
1    22
dtype: int64
```

위 예에서 `[10, 20]`이 리스트로 이해할 수 있는 사용자 정의 타입이었더라도 pandas 객체는 여전히 같은 방식으로 연산합니다.

어떤 경우에는 연산을 다른 타입에 위임하는 것이 유용합니다. 예를 들어 사용자 정의 리스트 객체를 구현했고, 이 리스트를 pandas [`Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html#pandas.Series "(pandasref에서)")와 더한 결과가 앞의 예에서 본 [`Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html#pandas.Series "(pandasref에서)")가 아니라 내 리스트의 인스턴스이기를 원한다고 합시다. 이제 사용자 정의 리스트에 `__pandas_priority__` 어트리뷰트를 정의하고, 연산하려는 pandas 객체의 우선순위보다 높은 값으로 설정하면 이것이 가능합니다.

[`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)"), [`Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html#pandas.Series "(pandasref에서)"), [`Index`](https://pandas.pydata.org/docs/reference/api/pandas.Index.html#pandas.Index "(pandasref에서)")의 `__pandas_priority__`는 각각 `4000`, `3000`, `2000`입니다. 기본 `ExtensionArray.__pandas_priority__`는 `1000`입니다.

```python
class CustomList(list):
    __pandas_priority__ = 5000

    def __radd__(self, other):
        # return `self` and not the addition for simplicity
        return self

custom = CustomList()
series = pd.Series([1, 2, 3])

# Series refuses to add custom, since it's an unknown type with higher priority
assert series.__add__(custom) is NotImplemented

# This will cause the custom class `__radd__` being used instead
assert series + custom is custom
```
