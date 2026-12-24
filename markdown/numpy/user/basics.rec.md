<!-- 원문: https://numpy.org/doc/stable/user/basics.rec.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 구조화된 배열

## 소개

구조화된 배열은 더 단순한 데이터 타입들을 이름이 있는 [필드](../glossary.md#term-field)의 시퀀스로 구성한 데이터 타입을 가지는 ndarray입니다. 예를 들면 다음과 같습니다.

```python
>>> x = np.array([('Rex', 9, 81.0), ('Fido', 3, 27.0)],
...              dtype=[('name', 'U10'), ('age', 'i4'), ('weight', 'f4')])
>>> x
array([('Rex', 9, 81.), ('Fido', 3, 27.)],
      dtype=[('name', '<U10'), ('age', '<i4'), ('weight', '<f4')])
```

여기서 `x`는 길이가 2인 1차원 배열이며, 그 데이터 타입은 필드가 세 개인 구조체입니다. 1. ‘name’이라는 이름의 길이 10 이하 문자열, 2. ‘age’라는 이름의 32비트 정수, 3. ‘weight’라는 이름의 32비트 부동소수점입니다.

`x`를 위치 1에서 인덱싱하면 구조체를 얻습니다:

```python
>>> x[1]
np.void(('Fido', 3, 27.0), dtype=[('name', '<U10'), ('age', '<i4'), ('weight', '<f4')])
```

필드 이름으로 인덱싱하여 구조화된 배열의 개별 필드에 접근하고 수정할 수 있습니다:

```python
>>> x['age']
array([9, 3], dtype=int32)
>>> x['age'] = 5
>>> x
array([('Rex', 5, 81.), ('Fido', 5, 27.)],
      dtype=[('name', '<U10'), ('age', '<i4'), ('weight', '<f4')])
```

구조화된 데이터 타입은 C 언어의 ‘구조체(struct)’를 흉내 낼 수 있도록 설계되었으며 비슷한 메모리 레이아웃을 공유합니다. C 코드와 인터페이스하거나, 바이너리 블롭을 해석하는 것과 같이 구조화된 버퍼를 저수준에서 조작하기 위한 것입니다. 이러한 목적을 위해 부분 배열, 중첩 데이터 타입, 공용체(union) 같은 특수 기능을 지원하며, 구조체의 메모리 레이아웃을 제어할 수 있게 해 줍니다.

csv 파일에 저장된 것과 같은 표 형식 데이터를 조작하려는 사용자에게는 xarray, pandas, DataArray 같은 다른 pydata 프로젝트가 더 적합할 수 있습니다. 이들은 표 형식 데이터 분석을 위한 고수준 인터페이스를 제공하며 그 용도에 더 잘 최적화되어 있습니다. 예를 들어 numpy의 구조화된 배열이 가지는 C 구조체와 비슷한 메모리 레이아웃은 상대적으로 캐시 동작이 나빠지는 결과를 낳을 수 있습니다.

## 구조화된 데이터 타입

구조화된 데이터 타입은 필드의 모음으로 해석되는 일정한 길이(구조체의 [itemsize](../glossary.md#term-itemsize))의 바이트 시퀀스로 생각할 수 있습니다. 각 필드에는 이름, 데이터 타입, 구조체 내의 바이트 오프셋이 있습니다. 필드의 데이터 타입은 다른 구조화된 데이터 타입을 포함한 모든 numpy 데이터 타입일 수 있으며, 지정된 형상의 ndarray처럼 동작하는 [부분 배열 데이터 타입](../glossary.md#term-subarray-data-type)일 수도 있습니다. 필드의 오프셋은 임의로 정할 수 있으며, 필드가 서로 겹칠 수도 있습니다. 이러한 오프셋은 보통 numpy가 자동으로 결정하지만 직접 지정할 수도 있습니다.

### 구조화된 데이터 타입 생성

구조화된 데이터 타입은 [`numpy.dtype`](../reference/generated/numpy.dtype.md#numpy.dtype "numpy.dtype") 함수를 사용해 만들 수 있습니다. 유연성과 간결함이 서로 다른 4가지 지정 형식이 있습니다. 이들은 [데이터 타입 객체](../reference/arrays.dtypes.md#arrays-dtypes-constructing) 레퍼런스 페이지에 더 자세히 문서화되어 있으며, 요약하면 다음과 같습니다.

1. 튜플의 리스트, 필드마다 튜플 하나

   각 튜플은 `(fieldname, datatype, shape)` 형식이며 shape는 선택 사항입니다. `fieldname`은 문자열(또는 제목을 사용하는 경우 튜플, 아래의 [필드 제목](#titles) 참고)이고, `datatype`은 데이터 타입으로 변환할 수 있는 모든 객체일 수 있으며, `shape`는 부분 배열의 형상을 지정하는 정수 튜플입니다.

   ```python
   >>> np.dtype([('x', 'f4'), ('y', np.float32), ('z', 'f4', (2, 2))])
   dtype([('x', '<f4'), ('y', '<f4'), ('z', '<f4', (2, 2))])
   ```

   `fieldname`이 빈 문자열 `''`이면 필드에 `f#` 형식의 기본 이름이 주어집니다. 여기서 `#`은 왼쪽에서 0부터 센 필드의 정수 인덱스입니다:

   ```python
   >>> np.dtype([('x', 'f4'), ('', 'i4'), ('z', 'i8')])
   dtype([('x', '<f4'), ('f1', '<i4'), ('z', '<i8')])
   ```

   구조체 내 필드의 바이트 오프셋과 구조체 전체의 itemsize는 자동으로 결정됩니다.
2. 쉼표로 구분된 dtype 지정의 문자열

   이 축약 표기에서는 [문자열 dtype 지정](../reference/arrays.dtypes.md#arrays-dtypes-constructing) 중 무엇이든 쉼표로 구분하여 문자열에 사용할 수 있습니다. itemsize와 필드의 바이트 오프셋은 자동으로 결정되며, 필드 이름에는 기본 이름 `f0`, `f1` 등이 주어집니다.

   ```python
   >>> np.dtype('i8, f4, S3')
   dtype([('f0', '<i8'), ('f1', '<f4'), ('f2', 'S3')])
   >>> np.dtype('3int8, float32, (2, 3)float64')
   dtype([('f0', 'i1', (3,)), ('f1', '<f4'), ('f2', '<f8', (2, 3))])
   ```
3. 필드 매개변수 배열의 딕셔너리

   필드의 바이트 오프셋과 구조체의 itemsize를 제어할 수 있으므로 가장 유연한 지정 형식입니다.

   딕셔너리에는 필수 키 ‘names’와 ‘formats’ 두 개와 선택적 키 ‘offsets’, ‘itemsize’, ‘aligned’, ‘titles’ 네 개가 있습니다. ‘names’와 ‘formats’의 값은 각각 길이가 같은 필드 이름의 리스트와 dtype 지정의 리스트여야 합니다. 선택적인 ‘offsets’ 값은 구조체 내의 각 필드마다 하나씩 있는 정수 바이트 오프셋의 리스트여야 합니다. ‘offsets’를 주지 않으면 오프셋은 자동으로 결정됩니다. 선택적인 ‘itemsize’ 값은 dtype의 전체 크기를 바이트로 나타내는 정수여야 하며, 모든 필드를 담을 만큼 커야 합니다.

   ```python
   >>> np.dtype({'names': ['col1', 'col2'], 'formats': ['i4', 'f4']})
   dtype([('col1', '<i4'), ('col2', '<f4')])
   >>> np.dtype({'names': ['col1', 'col2'],
   ...           'formats': ['i4', 'f4'],
   ...           'offsets': [0, 4],
   ...           'itemsize': 12})
   dtype({'names': ['col1', 'col2'], 'formats': ['<i4', '<f4'], 'offsets': [0, 4], 'itemsize': 12})
   ```

   필드가 겹치도록 오프셋을 선택할 수도 있지만, 그러면 한 필드에 대입할 때 겹치는 다른 필드의 데이터가 훼손될 수 있습니다. 예외로 [`numpy.object_`](../reference/arrays.scalars.md#numpy.object_ "numpy.object_") 타입의 필드는 다른 필드와 겹칠 수 없습니다. 내부 객체 포인터를 훼손한 다음 그것을 역참조할 위험이 있기 때문입니다.

   선택적인 ‘aligned’ 값을 `True`로 설정하면, [`numpy.dtype`](../reference/generated/numpy.dtype.md#numpy.dtype "numpy.dtype")의 ‘align’ 키워드 인수를 True로 설정한 것처럼 자동 오프셋 계산에서 정렬된 오프셋을 사용합니다([자동 바이트 오프셋과 정렬](#offsets-and-alignment) 참고).

   선택적인 ‘titles’ 값은 ‘names’와 길이가 같은 제목의 리스트여야 합니다. 아래의 [필드 제목](#titles)을 참고하세요.
4. 필드 이름의 딕셔너리

   딕셔너리의 키는 필드 이름이고 값은 타입과 오프셋을 지정하는 튜플입니다:

   ```python
   >>> np.dtype({'col1': ('i1', 0), 'col2': ('f4', 1)})
   dtype([('col1', 'i1'), ('col2', '<f4')])
   ```

   Python 3.6 이전의 Python 버전에서는 Python 딕셔너리가 순서를 보존하지 않았기 때문에 이 형식은 권장되지 않았습니다. [필드 제목](#titles)은 3-튜플을 사용해 지정할 수 있습니다. 아래를 참고하세요.

### 구조화된 데이터 타입 조작과 표시

구조화된 데이터 타입의 필드 이름 리스트는 dtype 객체의 `names` 어트리뷰트에서 확인할 수 있습니다:

```python
>>> d = np.dtype([('x', 'i8'), ('y', 'f4')])
>>> d.names
('x', 'y')
```

각 개별 필드의 dtype은 이름으로 찾을 수 있습니다:

```python
>>> d['x']
dtype('int64')
```

길이가 같은 문자열 시퀀스를 `names` 어트리뷰트에 대입하여 필드 이름을 수정할 수 있습니다.

dtype 객체에는 딕셔너리와 비슷한 어트리뷰트인 `fields`도 있습니다. 키는 필드 이름(과 [필드 제목](#titles), 아래 참고)이고, 값은 각 필드의 dtype과 바이트 오프셋을 담은 튜플입니다.

```python
>>> d.fields
mappingproxy({'x': (dtype('int64'), 0), 'y': (dtype('float32'), 8)})
```

구조화되지 않은 배열에서는 `names`와 `fields` 어트리뷰트가 모두 `None`입니다. dtype이 구조화되어 있는지 검사할 때는 필드가 0개인 dtype도 고려할 수 있도록 *if dt.names* 대신 *if dt.names is not None*을 사용하는 것이 권장됩니다.

구조화된 데이터 타입의 문자열 표현은 가능하면 “튜플의 리스트” 형식으로 표시되며, 그렇지 않으면 numpy는 더 일반적인 딕셔너리 형식을 대신 사용합니다.

### 자동 바이트 오프셋과 정렬

numpy는 [`numpy.dtype`](../reference/generated/numpy.dtype.md#numpy.dtype "numpy.dtype")의 키워드 인수로 `align=True`를 지정했는지에 따라 두 가지 방법 중 하나를 사용해 구조화된 데이터 타입의 필드 바이트 오프셋과 전체 itemsize를 자동으로 결정합니다.

기본적으로(`align=False`) numpy는 각 필드가 이전 필드가 끝난 바이트 오프셋에서 시작하고 필드들이 메모리에서 연속되도록 필드를 빈틈없이 채웁니다(pack).

```python
>>> def print_offsets(d):
...     print("offsets:", [d.fields[name][1] for name in d.names])
...     print("itemsize:", d.itemsize)
>>> print_offsets(np.dtype('u1, u1, i4, u1, i8, u2'))
offsets: [0, 1, 2, 6, 7, 15]
itemsize: 17
```

`align=True`를 설정하면 numpy는 많은 C 컴파일러가 C 구조체에 패딩을 넣는 것과 같은 방식으로 구조체에 패딩을 넣습니다. 정렬된 구조체는 데이터 타입 크기가 커지는 대신 경우에 따라 성능을 향상시킬 수 있습니다. 각 필드의 바이트 오프셋이 그 필드의 정렬 값의 배수가 되도록 필드 사이에 패딩 바이트를 삽입합니다. 정렬 값은 단순한 데이터 타입의 경우 보통 필드의 바이트 크기와 같습니다. [`PyArray_Descr.alignment`](../reference/c-api/types-and-structures.md#c.PyArray_Descr.alignment "PyArray_Descr.alignment")를 참고하세요. 또한 itemsize가 가장 큰 필드의 정렬 값의 배수가 되도록 구조체 끝에도 패딩이 추가됩니다.

```python
>>> print_offsets(np.dtype('u1, u1, i4, u1, i8, u2', align=True))
offsets: [0, 1, 4, 8, 16, 24]
itemsize: 32
```

거의 모든 최신 C 컴파일러가 기본적으로 이런 방식으로 패딩을 넣지만, C 구조체의 패딩은 C 구현에 따라 다르므로 이 메모리 레이아웃이 C 프로그램의 해당 구조체와 정확히 일치한다고 보장되지는 않는다는 점에 유의하세요. 정확히 대응시키려면 numpy 쪽이나 C 쪽에서 약간의 작업이 필요할 수 있습니다.

딕셔너리 기반 dtype 지정에서 선택적인 `offsets` 키를 사용해 오프셋을 지정한 경우, `align=True`를 설정하면 각 필드의 오프셋이 그 크기의 배수인지, itemsize가 가장 큰 필드 크기의 배수인지 확인하고, 그렇지 않으면 예외를 발생시킵니다.

구조화된 배열의 필드 오프셋과 itemsize가 정렬 조건을 만족하면 배열의 `ALIGNED` [`플래그`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.flags.html#numpy.ndarray.flags "(numpyref에서)")가 설정됩니다.

편의 함수 [`numpy.lib.recfunctions.repack_fields`](#numpy.lib.recfunctions.repack_fields "numpy.lib.recfunctions.repack_fields")는 정렬된 dtype이나 배열을 빈틈없이 채운 것으로, 또는 그 반대로 변환합니다. 이 함수는 dtype이나 구조화된 ndarray를 인수로 받아, 패딩 바이트를 넣거나 뺀 상태로 필드를 다시 채운 사본을 반환합니다.

### 필드 제목

필드에는 필드 이름 외에 연결된 [제목](../glossary.md#term-title)도 있을 수 있습니다. 제목은 필드에 대한 추가 설명이나 별칭으로 사용되기도 하는 대체 이름입니다. 제목은 필드 이름과 똑같이 배열을 인덱싱하는 데 사용할 수 있습니다.

dtype 지정에서 튜플의 리스트 형식을 사용할 때 제목을 추가하려면, 필드 이름을 단일 문자열 대신 두 문자열의 튜플로 지정합니다. 두 문자열은 각각 필드의 제목과 필드 이름이 됩니다. 예를 들면 다음과 같습니다:

```python
>>> np.dtype([(('my title', 'name'), 'f4')])
dtype([(('my title', 'name'), '<f4')])
```

딕셔너리 기반 지정의 첫 번째 형식을 사용할 때는 위에서 설명한 대로 추가 `'titles'` 키로 제목을 제공할 수 있습니다. 딕셔너리 기반 지정의 (권장되지 않는) 두 번째 형식을 사용할 때는 일반적인 2요소 튜플 대신 3요소 튜플 `(datatype, offset, title)`을 제공하여 제목을 지정할 수 있습니다:

```python
>>> np.dtype({'name': ('i4', 0, 'my title')})
dtype([(('my title', 'name'), '<i4')])
```

제목을 사용하면 `dtype.fields` 딕셔너리에 제목이 키로 들어갑니다. 이는 사실상 제목이 있는 필드가 fields 딕셔너리에 두 번 나타난다는 뜻입니다. 이러한 필드의 튜플 값에는 세 번째 요소인 필드 제목도 있습니다. 이 때문에, 그리고 `names` 어트리뷰트는 필드 순서를 보존하지만 `fields` 어트리뷰트는 그렇지 않을 수 있기 때문에, dtype의 필드를 순회할 때는 다음과 같이 제목을 나열하지 않는 dtype의 `names` 어트리뷰트를 사용하는 것이 권장됩니다:

```python
>>> for name in d.names:
...     print(d.fields[name][:2])
(dtype('int64'), 0)
(dtype('float32'), 8)
```

### 공용체 타입

구조화된 데이터 타입은 numpy에서 기본적으로 기반 타입이 [`numpy.void`](../reference/arrays.scalars.md#numpy.void "numpy.void")가 되도록 구현되어 있지만, [데이터 타입 객체](../reference/arrays.dtypes.md#arrays-dtypes-constructing)에 설명된 dtype 지정의 `(base_dtype, dtype)` 형식을 사용하여 다른 numpy 타입을 구조화된 타입으로 해석할 수 있습니다. 여기서 `base_dtype`은 원하는 기반 dtype이며, 필드와 플래그는 `dtype`에서 복사됩니다. 이 dtype은 C의 ‘공용체(union)’와 비슷합니다.

## 구조화된 배열의 인덱싱과 대입

### 구조화된 배열에 데이터 대입하기

구조화된 배열에 값을 대입하는 방법은 여러 가지입니다. Python 튜플을 사용하거나, 스칼라 값을 사용하거나, 다른 구조화된 배열을 사용할 수 있습니다.

#### Python 네이티브 타입(튜플)에서 대입하기

구조화된 배열에 값을 대입하는 가장 간단한 방법은 Python 튜플을 사용하는 것입니다. 대입하는 각 값은 배열의 필드 수와 길이가 같은 튜플이어야 하며, 리스트나 배열은 numpy의 브로드캐스팅 규칙을 작동시키므로 안 됩니다. 튜플의 요소는 왼쪽에서 오른쪽으로 배열의 연속된 필드에 대입됩니다:

```python
>>> x = np.array([(1, 2, 3), (4, 5, 6)], dtype='i8, f4, f8')
>>> x[1] = (7, 8, 9)
>>> x
array([(1, 2., 3.), (7, 8., 9.)],
     dtype=[('f0', '<i8'), ('f1', '<f4'), ('f2', '<f8')])
```

#### 스칼라에서 대입하기

구조화된 요소에 대입된 스칼라는 모든 필드에 대입됩니다. 이는 스칼라를 구조화된 배열에 대입하거나 구조화되지 않은 배열을 구조화된 배열에 대입할 때 일어납니다:

```python
>>> x = np.zeros(2, dtype='i8, f4, ?, S1')
>>> x[:] = 3
>>> x
array([(3, 3., True, b'3'), (3, 3., True, b'3')],
      dtype=[('f0', '<i8'), ('f1', '<f4'), ('f2', '?'), ('f3', 'S1')])
>>> x[:] = np.arange(2)
>>> x
array([(0, 0., False, b'0'), (1, 1., True, b'1')],
      dtype=[('f0', '<i8'), ('f1', '<f4'), ('f2', '?'), ('f3', 'S1')])
```

구조화된 배열을 구조화되지 않은 배열에 대입할 수도 있지만, 구조화된 데이터 타입에 필드가 하나만 있는 경우에만 가능합니다:

```python
>>> twofield = np.zeros(2, dtype=[('A', 'i4'), ('B', 'i4')])
>>> onefield = np.zeros(2, dtype=[('A', 'i4')])
>>> nostruct = np.zeros(2, dtype='i4')
>>> nostruct[:] = twofield
Traceback (most recent call last):
...
TypeError: Cannot cast array data from dtype([('A', '<i4'), ('B', '<i4')]) to dtype('int32') according to the rule 'unsafe'
```

#### 다른 구조화된 배열에서 대입하기

두 구조화된 배열 사이의 대입은 마치 원본 요소를 튜플로 변환한 다음 대상 요소에 대입한 것처럼 이루어집니다. 즉 필드 이름에 관계없이 원본 배열의 첫 번째 필드는 대상 배열의 첫 번째 필드에 대입되고, 두 번째 필드도 마찬가지이며, 이후도 같은 방식입니다. 필드 수가 다른 구조화된 배열은 서로 대입할 수 없습니다. 대상 구조체에서 어떤 필드에도 포함되지 않은 바이트는 영향을 받지 않습니다.

```python
>>> a = np.zeros(3, dtype=[('a', 'i8'), ('b', 'f4'), ('c', 'S3')])
>>> b = np.ones(3, dtype=[('x', 'f4'), ('y', 'S3'), ('z', 'O')])
>>> b[:] = a
>>> b
array([(0., b'0.0', b''), (0., b'0.0', b''), (0., b'0.0', b'')],
      dtype=[('x', '<f4'), ('y', 'S3'), ('z', 'O')])
```

#### 부분 배열이 관련된 대입

부분 배열인 필드에 대입할 때는 대입하는 값이 먼저 부분 배열의 형상으로 브로드캐스팅됩니다.

### 구조화된 배열 인덱싱

#### 개별 필드에 접근하기

필드 이름으로 배열을 인덱싱하여 구조화된 배열의 개별 필드에 접근하고 수정할 수 있습니다.

```python
>>> x = np.array([(1, 2), (3, 4)], dtype=[('foo', 'i8'), ('bar', 'f4')])
>>> x['foo']
array([1, 3])
>>> x['foo'] = 10
>>> x
array([(10, 2.), (10, 4.)],
      dtype=[('foo', '<i8'), ('bar', '<f4')])
```

결과 배열은 원래 배열에 대한 뷰입니다. 같은 메모리 위치를 공유하므로 뷰에 쓰면 원래 배열이 수정됩니다.

```python
>>> y = x['bar']
>>> y[:] = 11
>>> x
array([(10, 11.), (10, 11.)],
      dtype=[('foo', '<i8'), ('bar', '<f4')])
```

이 뷰의 dtype과 itemsize는 인덱싱한 필드와 같으므로, 중첩 구조체의 경우를 제외하면 일반적으로 구조화되지 않은 배열입니다.

```python
>>> y.dtype, y.shape, y.strides
(dtype('float32'), (2,), (12,))
```

접근한 필드가 부분 배열이면 부분 배열의 차원이 결과의 형상에 덧붙습니다:

```python
>>> x = np.zeros((2, 2), dtype=[('a', np.int32), ('b', np.float64, (3, 3))])
>>> x['a'].shape
(2, 2)
>>> x['b'].shape
(2, 2, 3, 3)
```

#### 여러 필드에 접근하기

필드 이름의 리스트를 인덱스로 하는 다중 필드 인덱스로 구조화된 배열을 인덱싱하고 대입할 수 있습니다.

경고

다중 필드 인덱스의 동작은 Numpy 1.15에서 Numpy 1.16으로 넘어가면서 바뀌었습니다.

다중 필드 인덱스로 인덱싱한 결과는 다음과 같이 원래 배열에 대한 뷰입니다:

```python
>>> a = np.zeros(3, dtype=[('a', 'i4'), ('b', 'i4'), ('c', 'f4')])
>>> a[['a', 'c']]
array([(0, 0.), (0, 0.), (0, 0.)],
     dtype={'names': ['a', 'c'], 'formats': ['<i4', '<f4'], 'offsets': [0, 8], 'itemsize': 12})
```

뷰에 대입하면 원래 배열이 수정됩니다. 뷰의 필드는 인덱싱한 순서대로 놓입니다. 단일 필드 인덱싱과 달리 뷰의 dtype은 원래 배열과 같은 itemsize를 가지고, 필드도 원래 배열과 같은 오프셋에 있으며, 인덱싱하지 않은 필드만 빠져 있다는 점에 유의하세요.

경고

Numpy 1.15에서는 다중 필드 인덱스로 배열을 인덱싱하면 위 결과의 사본이 반환되었지만, [`numpy.lib.recfunctions.repack_fields`](#numpy.lib.recfunctions.repack_fields "numpy.lib.recfunctions.repack_fields")를 거친 것처럼 필드가 메모리에 빈틈없이 채워져 있었습니다.

Numpy 1.16부터의 새 동작에서는 1.15와 비교해 인덱싱하지 않은 필드의 위치에 “패딩” 바이트가 추가로 생깁니다. 데이터가 “빈틈없이 채워진(packed)” 레이아웃이라는 점에 의존하는 코드는 모두 갱신해야 합니다. 예를 들어 다음과 같은 코드는:

```python
>>> a[['a', 'c']].view('i8')  # Fails in Numpy 1.16
Traceback (most recent call last):
   File "<stdin>", line 1, in <module>
ValueError: When changing to a smaller dtype, its size must be a divisor of the size of original dtype
```

변경해야 합니다. 이 코드는 Numpy 1.12부터 `FutureWarning`을 발생시켰고, 비슷한 코드는 1.7부터 `FutureWarning`을 발생시켰습니다.

1.16에서는 사용자가 이 변경에 대응할 수 있도록 [`numpy.lib.recfunctions`](#module-numpy.lib.recfunctions "numpy.lib.recfunctions") 모듈에 여러 함수가 도입되었습니다. [`numpy.lib.recfunctions.repack_fields`](#numpy.lib.recfunctions.repack_fields "numpy.lib.recfunctions.repack_fields"), [`numpy.lib.recfunctions.structured_to_unstructured`](#numpy.lib.recfunctions.structured_to_unstructured "numpy.lib.recfunctions.structured_to_unstructured"), [`numpy.lib.recfunctions.unstructured_to_structured`](#numpy.lib.recfunctions.unstructured_to_structured "numpy.lib.recfunctions.unstructured_to_structured"), [`numpy.lib.recfunctions.apply_along_fields`](#numpy.lib.recfunctions.apply_along_fields "numpy.lib.recfunctions.apply_along_fields"), [`numpy.lib.recfunctions.assign_fields_by_name`](#numpy.lib.recfunctions.assign_fields_by_name "numpy.lib.recfunctions.assign_fields_by_name"), [`numpy.lib.recfunctions.require_fields`](#numpy.lib.recfunctions.require_fields "numpy.lib.recfunctions.require_fields")가 그것입니다.

[`numpy.lib.recfunctions.repack_fields`](#numpy.lib.recfunctions.repack_fields "numpy.lib.recfunctions.repack_fields") 함수는 구조화된 배열을 빈틈없이 채운 사본을 반환하므로 언제든지 예전 동작을 재현하는 데 사용할 수 있습니다. 예를 들어 위의 코드는 다음으로 바꿀 수 있습니다.

```python
>>> from numpy.lib.recfunctions import repack_fields
>>> repack_fields(a[['a', 'c']]).view('i8')  # supported in 1.16
array([0, 0, 0])
```

또한 이제 numpy는 새 함수 [`numpy.lib.recfunctions.structured_to_unstructured`](#numpy.lib.recfunctions.structured_to_unstructured "numpy.lib.recfunctions.structured_to_unstructured")를 제공합니다. 위의 뷰는 흔히 구조화된 배열을 구조화되지 않은 배열로 변환하려는 의도로 쓰이는데, 이 함수는 그런 사용자에게 더 안전하고 효율적인 대안입니다. 이 함수는 패딩을 고려하여 구조화되지 않은 타입으로 안전하게 변환할 수 있게 하고, 많은 경우 복사를 피하며, 뷰와 달리 필요에 따라 데이터 타입도 캐스팅합니다. 다음과 같은 코드는

```python
>>> b = np.zeros(3, dtype=[('x', 'f4'), ('y', 'f4'), ('z', 'f4')])
>>> b[['x', 'z']].view('f4')
array([0., 0., 0., 0., 0., 0., 0., 0., 0.], dtype=float32)
```

다음으로 바꾸어 더 안전하게 만들 수 있습니다.

```python
>>> from numpy.lib.recfunctions import structured_to_unstructured
>>> structured_to_unstructured(b[['x', 'z']])
array([[0., 0.],
       [0., 0.],
       [0., 0.]], dtype=float32)
```

다중 필드 인덱스로 배열에 대입하면 원래 배열이 수정됩니다:

```python
>>> a[['a', 'c']] = (2, 3)
>>> a
array([(2, 0, 3.), (2, 0, 3.), (2, 0, 3.)],
      dtype=[('a', '<i4'), ('b', '<i4'), ('c', '<f4')])
```

이는 위에서 설명한 구조화된 배열의 대입 규칙을 따릅니다. 예를 들어 적절한 다중 필드 인덱스를 사용해 두 필드의 값을 맞바꿀 수 있다는 뜻입니다:

```python
>>> a[['a', 'c']] = a[['c', 'a']]
```

#### 정수로 인덱싱하여 구조화된 스칼라 얻기

구조화된 배열의 단일 요소를 (정수 인덱스로) 인덱싱하면 구조화된 스칼라가 반환됩니다:

```python
>>> x = np.array([(1, 2., 3.)], dtype='i, f, f')
>>> scalar = x[0]
>>> scalar
np.void((1, 2.0, 3.0), dtype=[('f0', '<i4'), ('f1', '<f4'), ('f2', '<f4')])
>>> type(scalar)
<class 'numpy.void'>
```

다른 numpy 스칼라와 달리 구조화된 스칼라는 가변이며 원래 배열에 대한 뷰처럼 동작하므로, 스칼라를 수정하면 원래 배열이 수정됩니다. 구조화된 스칼라는 필드 이름으로 접근하고 대입하는 것도 지원합니다:

```python
>>> x = np.array([(1, 2), (3, 4)], dtype=[('foo', 'i8'), ('bar', 'f4')])
>>> s = x[0]
>>> s['bar'] = 100
>>> x
array([(1, 100.), (3, 4.)],
      dtype=[('foo', '<i8'), ('bar', '<f4')])
```

튜플과 비슷하게 구조화된 스칼라도 정수로 인덱싱할 수 있습니다:

```python
>>> scalar = np.array([(1, 2., 3.)], dtype='i, f, f')[0]
>>> scalar[0]
np.int32(1)
>>> scalar[1] = 4
```

따라서 네이티브 Python 정수가 numpy 정수 타입에 대응하는 것과 마찬가지로, 튜플은 numpy의 구조화된 타입에 대응하는 네이티브 Python 타입으로 생각할 수 있습니다. 구조화된 스칼라는 [`numpy.ndarray.item`](../reference/generated/numpy.ndarray.item.md#numpy.ndarray.item "numpy.ndarray.item")을 호출하여 튜플로 변환할 수 있습니다:

```python
>>> scalar.item(), type(scalar.item())
((1, 4.0, 3.0), <class 'tuple'>)
```

### 객체가 들어 있는 구조화된 배열의 뷰 보기

[`object`](../../python/builtins/functions.md#object "(in Python v3.15)") 타입 필드의 객체 포인터가 훼손되는 것을 막기 위해, numpy는 현재 객체가 들어 있는 구조화된 배열의 뷰를 허용하지 않습니다.

### 구조체 비교와 승격

두 void 구조화된 배열의 dtype이 같으면, 배열의 동등성을 검사한 결과는 원래 배열과 차원이 같은 불리언 배열이 되며, 해당 구조체의 모든 필드가 같은 곳의 요소가 `True`로 설정됩니다:

```python
>>> a = np.array([(1, 1), (2, 2)], dtype=[('a', 'i4'), ('b', 'i4')])
>>> b = np.array([(1, 1), (2, 3)], dtype=[('a', 'i4'), ('b', 'i4')])
>>> a == b
array([True, False])
```

NumPy는 비교를 수행하기 위해 개별 필드의 데이터 타입을 승격합니다. 따라서 다음도 유효합니다(`'a'` 필드의 dtype이 `'f4'`라는 점에 유의하세요).

```python
>>> b = np.array([(1.0, 1), (2.5, 2)], dtype=[("a", "f4"), ("b", "i4")])
>>> a == b
array([True, False])
```

두 구조화된 배열을 비교하려면 [`numpy.result_type`](../reference/generated/numpy.result_type.md#numpy.result_type "numpy.result_type")과 [`numpy.promote_types`](https://numpy.org/doc/2.5/reference/generated/numpy.promote_types.html#numpy.promote_types "(numpyref에서)")가 반환하는 것과 같은 공통 dtype으로 승격할 수 있어야 합니다. 이 때문에 필드 수, 필드 이름, 필드 제목이 정확히 일치해야 합니다. 예를 들어 필드 이름이 일치하지 않아 승격이 불가능하면 NumPy는 오류를 발생시킵니다. 두 구조화된 dtype 사이의 승격은 모든 필드에 네이티브 바이트 순서를 보장하는 정규 dtype을 만듭니다:

```python
>>> np.result_type(np.dtype("i,>i"))
dtype([('f0', '<i4'), ('f1', '<i4')])
>>> np.result_type(np.dtype("i,>i"), np.dtype("i,i"))
dtype([('f0', '<i4'), ('f1', '<i4')])
```

승격 결과로 나온 dtype은 빈틈없이 채워진 것도 보장됩니다. 즉 모든 필드가 연속적으로 배치되고 불필요한 패딩이 제거됩니다:

```python
>>> dt = np.dtype("i1,V3,i4,V1")[["f0", "f2"]]
>>> dt
dtype({'names': ['f0', 'f2'], 'formats': ['i1', '<i4'], 'offsets': [0, 4], 'itemsize': 9})
>>> np.result_type(dt)
dtype([('f0', 'i1'), ('f2', '<i4')])
```

결과가 `offsets`나 `itemsize` 없이 출력되어 추가 패딩이 없음을 나타낸다는 점에 유의하세요. 구조화된 dtype을 `align=True`로 만들어 `dtype.isalignedstruct`가 참이 되도록 하면 이 프로퍼티가 보존됩니다:

```python
>>> dt = np.dtype("i1,V3,i4,V1", align=True)[["f0", "f2"]]
>>> dt
dtype({'names': ['f0', 'f2'], 'formats': ['i1', '<i4'], 'offsets': [0, 4], 'itemsize': 12}, align=True)

>>> np.result_type(dt)
dtype([('f0', 'i1'), ('f2', '<i4')], align=True)
>>> np.result_type(dt).isalignedstruct
True
```

여러 dtype을 승격할 때 입력 중 하나라도 정렬되어 있으면 결과도 정렬됩니다:

```python
>>> np.result_type(np.dtype("i,i"), np.dtype("i,i", align=True))
dtype([('f0', '<i4'), ('f1', '<i4')], align=True)
```

`<`와 `>` 연산자는 void 구조화된 배열을 비교할 때 항상 `False`를 반환하며, 산술 연산과 비트 연산은 지원되지 않습니다.

버전 1.23에서 변경: NumPy 1.23 이전에는 공통 dtype으로의 승격이 실패하면 경고가 표시되고 `False`가 반환되었습니다. 또한 승격이 훨씬 더 제한적이어서, 위의 부동소수점/정수 혼합 비교 예제는 거부되었을 것입니다.

## 레코드 배열

선택적인 편의 기능으로 numpy는 구조화된 배열의 필드에 인덱스뿐 아니라 어트리뷰트로도 접근할 수 있게 해 주는 ndarray 서브클래스 [`numpy.recarray`](https://numpy.org/doc/2.5/reference/generated/numpy.recarray.html#numpy.recarray "(numpyref에서)")를 제공합니다. 레코드 배열은 배열에서 얻은 구조화된 스칼라의 필드에 어트리뷰트로 접근할 수 있게 해 주는 특수 데이터 타입 [`numpy.record`](https://numpy.org/doc/2.5/reference/generated/numpy.record.html#numpy.record "(numpyref에서)")를 사용합니다. `numpy.rec` 모듈은 다양한 객체에서 recarray를 만드는 함수를 제공합니다. 구조화된 배열을 만들고 조작하는 추가 헬퍼 함수는 [`numpy.lib.recfunctions`](#module-numpy.lib.recfunctions "numpy.lib.recfunctions")에 있습니다.

레코드 배열을 만드는 가장 간단한 방법은 [`numpy.rec.array`](https://numpy.org/doc/2.5/reference/generated/numpy.rec.array.html#numpy.rec.array "(numpyref에서)")를 사용하는 것입니다:

```python
>>> recordarr = np.rec.array([(1, 2., 'Hello'), (2, 3., "World")],
...                    dtype=[('foo', 'i4'),('bar', 'f4'), ('baz', 'S10')])
>>> recordarr.bar
array([2., 3.], dtype=float32)
>>> recordarr[1:2]
rec.array([(2, 3., b'World')],
      dtype=[('foo', '<i4'), ('bar', '<f4'), ('baz', 'S10')])
>>> recordarr[1:2].foo
array([2], dtype=int32)
>>> recordarr.foo[1:2]
array([2], dtype=int32)
>>> recordarr[1].baz
b'World'
```

[`numpy.rec.array`](https://numpy.org/doc/2.5/reference/generated/numpy.rec.array.html#numpy.rec.array "(numpyref에서)")는 구조화된 배열을 포함한 매우 다양한 인수를 레코드 배열로 변환할 수 있습니다:

```python
>>> arr = np.array([(1, 2., 'Hello'), (2, 3., "World")],
...             dtype=[('foo', 'i4'), ('bar', 'f4'), ('baz', 'S10')])
>>> recordarr = np.rec.array(arr)
```

`numpy.rec` 모듈은 레코드 배열을 만드는 다른 여러 편의 함수를 제공합니다. [레코드 배열 생성 루틴](../reference/routines.array-creation.md#routines-array-creation-rec)을 참고하세요.

적절한 [`뷰`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.view.html#numpy.ndarray.view "(numpyref에서)")를 사용하여 구조화된 배열의 레코드 배열 표현을 얻을 수 있습니다:

```python
>>> arr = np.array([(1, 2., 'Hello'), (2, 3., "World")],
...                dtype=[('foo', 'i4'),('bar', 'f4'), ('baz', 'S10')])
>>> recordarr = arr.view(dtype=np.dtype((np.record, arr.dtype)),
...                      type=np.recarray)
```

편의를 위해 ndarray를 [`numpy.recarray`](https://numpy.org/doc/2.5/reference/generated/numpy.recarray.html#numpy.recarray "(numpyref에서)") 타입으로 보면 자동으로 [`numpy.record`](https://numpy.org/doc/2.5/reference/generated/numpy.record.html#numpy.record "(numpyref에서)") 데이터 타입으로 변환되므로, view에서 dtype을 생략할 수 있습니다:

```python
>>> recordarr = arr.view(np.recarray)
>>> recordarr.dtype
dtype((numpy.record, [('foo', '<i4'), ('bar', '<f4'), ('baz', 'S10')]))
```

일반 ndarray로 되돌리려면 dtype과 타입을 모두 재설정해야 합니다. 다음 뷰는 recordarr이 구조화된 타입이 아니었던 드문 경우까지 고려하여 그렇게 합니다:

```python
>>> arr2 = recordarr.view(recordarr.dtype.fields or recordarr.dtype, np.ndarray)
```

인덱스나 어트리뷰트로 접근한 레코드 배열 필드는, 필드가 구조화된 타입이면 레코드 배열로 반환되고 그렇지 않으면 일반 ndarray로 반환됩니다.

```python
>>> recordarr = np.rec.array([('Hello', (1, 2)), ("World", (3, 4))],
...                 dtype=[('foo', 'S6'),('bar', [('A', int), ('B', int)])])
>>> type(recordarr.foo)
<class 'numpy.ndarray'>
>>> type(recordarr.bar)
<class 'numpy.rec.recarray'>
```

필드의 이름이 ndarray 어트리뷰트와 같으면 ndarray 어트리뷰트가 우선한다는 점에 유의하세요. 이러한 필드는 어트리뷰트로 접근할 수 없지만 인덱스로는 여전히 접근할 수 있습니다.

### recarray 헬퍼 함수

구조화된 배열을 조작하는 유틸리티 모음입니다.

이 함수들의 대부분은 처음에 John Hunter가 matplotlib을 위해 구현했습니다. 이후 편의를 위해 다시 작성되고 확장되었습니다.

**numpy.lib.recfunctions.append_fields(*base*, *names*, *data*, *dtypes=None*, *fill_value=-1*, *usemask=True*, *asrecarray=False*)[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/lib/recfunctions.py#L654-L722)**
  기존 배열에 새 필드를 추가합니다.

  필드의 이름은 *names* 인수로, 해당 값은 *data* 인수로 지정합니다. 단일 필드를 추가하는 경우 *names*, *data*, *dtypes*는 리스트일 필요 없이 값이면 됩니다.

  **매개변수:**
    **base : 배열**
      확장할 입력 배열.

    **names : 문자열, 시퀀스**
      새 필드의 이름에 해당하는 문자열 또는 문자열 시퀀스.

    **data : 배열 또는 배열의 시퀀스**
      기반 배열에 추가할 필드를 저장하는 배열 또는 배열의 시퀀스.

    **dtypes : 데이터 타입의 시퀀스, 선택 사항**
      데이터 타입 또는 데이터 타입의 시퀀스. None이면 *data*에서 데이터 타입을 추정합니다.

    **fill_value : {float}, 선택 사항**
      더 짧은 배열에서 빠진 데이터를 채우는 데 사용하는 채우기 값.

    **usemask : {False, True}, 선택 사항**
      마스크드 배열을 반환할지 여부.

    **asrecarray : {False, True}, 선택 사항**
      recarray(MaskedRecords)를 반환할지 여부.

**numpy.lib.recfunctions.apply_along_fields(*func*, *arr*)[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/lib/recfunctions.py#L1185-L1227)**
  구조화된 배열의 필드 전체에 걸쳐 함수 ‘func’를 축소로 적용합니다.

  이는 [`numpy.apply_along_axis`](../reference/generated/numpy.apply_along_axis.md#numpy.apply_along_axis "numpy.apply_along_axis")와 비슷하지만 구조화된 배열의 필드를 추가 축으로 취급합니다. 먼저 필드의 dtype에 적용한 [`numpy.result_type`](../reference/generated/numpy.result_type.md#numpy.result_type "numpy.result_type")의 타입 승격 규칙에 따라 모든 필드를 공통 타입으로 캐스팅합니다.

  **매개변수:**
    **func : 함수**
      “필드” 차원에 적용할 함수. 이 함수는 [`numpy.mean`](../reference/generated/numpy.mean.md#numpy.mean "numpy.mean"), [`numpy.sum`](../reference/generated/numpy.sum.md#numpy.sum "numpy.sum") 등과 같이 *axis* 인수를 지원해야 합니다.

    **arr : ndarray**
      func를 적용할 구조화된 배열.

  **반환값:**
    **out : ndarray**
      축소 연산의 결과

  예제

  ```python
  >>> import numpy as np
  ```

  ```python
  >>> from numpy.lib import recfunctions as rfn
  >>> b = np.array([(1, 2, 5), (4, 5, 7), (7, 8 ,11), (10, 11, 12)],
  ...              dtype=[('x', 'i4'), ('y', 'f4'), ('z', 'f8')])
  >>> rfn.apply_along_fields(np.mean, b)
  array([ 2.66666667,  5.33333333,  8.66666667, 11.        ])
  >>> rfn.apply_along_fields(np.mean, b[['x', 'z']])
  array([ 3. ,  5.5,  9. , 11. ])
  ```

**numpy.lib.recfunctions.assign_fields_by_name(*dst*, *src*, *zero_unassigned=True*)[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/lib/recfunctions.py#L1232-L1268)**
  필드 이름을 기준으로 한 구조화된 배열의 값을 다른 구조화된 배열에 대입합니다.

  numpy >= 1.14에서는 보통 한 구조화된 배열을 다른 구조화된 배열에 대입할 때 필드를 “위치에 따라” 복사합니다. 즉 필드 이름에 관계없이 src의 첫 번째 필드가 dst의 첫 번째 필드로 복사되고, 이후도 같은 방식입니다.

  이 함수는 그 대신 “필드 이름에 따라” 복사하므로, dst의 필드에는 src에서 이름이 같은 필드의 값이 대입됩니다. 이는 중첩 구조체에 재귀적으로 적용됩니다. numpy >= 1.6부터 <= 1.13까지는 구조체 대입이 이런 방식으로 동작했습니다.

  **매개변수:**
    **dst : ndarray**

    **src : ndarray**
      대입 시의 원본 배열과 대상 배열.

    **zero_unassigned : bool, 선택 사항**
      True이면 dst의 필드 중 src에 일치하는 필드가 없는 것은 값 0(영)으로 채웁니다. 이는 numpy <= 1.13의 동작이었습니다. False이면 그러한 필드를 수정하지 않습니다.

**numpy.lib.recfunctions.drop_fields(*base*, *drop_names*, *usemask=True*, *asrecarray=False*)[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/lib/recfunctions.py#L504-L563)**
  *drop_names*의 필드를 제거한 새 배열을 반환합니다.

  중첩 필드가 지원됩니다.

  **매개변수:**
    **base : 배열**
      입력 배열

    **drop_names : 문자열 또는 시퀀스**
      제거할 필드의 이름에 해당하는 문자열 또는 문자열 시퀀스.

    **usemask : {False, True}, 선택 사항**
      마스크드 배열을 반환할지 여부.

    **asrecarray : 문자열 또는 시퀀스, 선택 사항**
      recarray 또는 mrecarray를 반환할지(*asrecarray=True*), 아니면 유연한 dtype의 일반 ndarray 또는 마스크드 배열을 반환할지 여부. 기본값은 False입니다.

  예제

  ```python
  >>> import numpy as np
  >>> from numpy.lib import recfunctions as rfn
  >>> a = np.array([(1, (2, 3.0)), (4, (5, 6.0))],
  ...   dtype=[('a', np.int64), ('b', [('ba', np.double), ('bb', np.int64)])])
  >>> rfn.drop_fields(a, 'a')
  array([((2., 3),), ((5., 6),)],
        dtype=[('b', [('ba', '<f8'), ('bb', '<i8')])])
  >>> rfn.drop_fields(a, 'ba')
  array([(1, (3,)), (4, (6,))], dtype=[('a', '<i8'), ('b', [('bb', '<i8')])])
  >>> rfn.drop_fields(a, ['ba', 'bb'])
  array([(1,), (4,)], dtype=[('a', '<i8')])
  ```

**numpy.lib.recfunctions.find_duplicates(*a*, *key=None*, *ignoremask=True*, *return_index=False*)[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/lib/recfunctions.py#L1416-L1472)**
  주어진 키를 따라 구조화된 배열에서 중복을 찾습니다.

  **매개변수:**
    **a : 배열 유사 객체**
      입력 배열

    **key : {문자열, None}, 선택 사항**
      중복을 확인할 필드의 이름. None이면 레코드 단위로 검색합니다.

    **ignoremask : {True, False}, 선택 사항**
      마스크된 데이터를 버릴지, 아니면 중복으로 간주할지 여부.

    **return_index : {False, True}, 선택 사항**
      중복된 값의 인덱스를 반환할지 여부.

  예제

  ```python
  >>> import numpy as np
  >>> from numpy.lib import recfunctions as rfn
  >>> ndtype = [('a', int)]
  >>> a = np.ma.array([1, 1, 1, 2, 2, 3, 3],
  ...         mask=[0, 0, 1, 0, 0, 0, 1]).view(ndtype)
  >>> rfn.find_duplicates(a, ignoremask=True, return_index=True)
  (masked_array(data=[(1,), (1,), (2,), (2,)],
               mask=[(False,), (False,), (False,), (False,)],
         fill_value=(999999,),
              dtype=[('a', '<i8')]), array([0, 1, 3, 4]))
  ```

**numpy.lib.recfunctions.flatten_descr(*ndtype*)[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/lib/recfunctions.py#L169-L193)**
  구조화된 데이터 타입 기술(description)을 평탄화합니다.

  예제

  ```python
  >>> import numpy as np
  >>> from numpy.lib import recfunctions as rfn
  >>> ndtype = np.dtype([('a', '<i4'), ('b', [('ba', '<f8'), ('bb', '<i4')])])
  >>> rfn.flatten_descr(ndtype)
  (('a', dtype('int32')), ('ba', dtype('float64')), ('bb', dtype('int32')))
  ```

**numpy.lib.recfunctions.get_fieldstructure(*adtype*, *lastname=None*, *parents=None*)[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/lib/recfunctions.py#L226-L271)**
  필드를 키로 하여 그 부모 필드의 리스트를 찾을 수 있는 딕셔너리를 반환합니다.

  이 함수는 다른 필드 안에 중첩된 필드에 쉽게 접근하는 데 사용합니다.

  **매개변수:**
    **adtype : np.dtype**
      입력 데이터 타입

    **lastname : 선택 사항**
      마지막으로 처리한 필드 이름(재귀 중에 내부적으로 사용됨).

    **parents : 딕셔너리**
      부모 필드의 딕셔너리(재귀 중에 내부적으로 사용됨).

  예제

  ```python
  >>> import numpy as np
  >>> from numpy.lib import recfunctions as rfn
  >>> ndtype =  np.dtype([('A', int),
  ...                     ('B', [('BA', int),
  ...                            ('BB', [('BBA', int), ('BBB', int)])])])
  >>> rfn.get_fieldstructure(ndtype)
  ... # XXX: possible regression, order of BBA and BBB is swapped
  {'A': [], 'B': [], 'BA': ['B'], 'BB': ['B'], 'BBA': ['B', 'BB'], 'BBB': ['B', 'BB']}
  ```

**numpy.lib.recfunctions.get_names(*adtype*)[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/lib/recfunctions.py#L103-L133)**
  입력 데이터 타입의 필드 이름을 튜플로 반환합니다. 입력 데이터 타입에 필드가 있어야 하며, 그렇지 않으면 오류가 발생합니다.

  **매개변수:**
    **adtype : dtype**
      입력 데이터 타입

  예제

  ```python
  >>> import numpy as np
  >>> from numpy.lib import recfunctions as rfn
  >>> rfn.get_names(np.empty((1,), dtype=[('A', int)]).dtype)
  ('A',)
  >>> rfn.get_names(np.empty((1,), dtype=[('A',int), ('B', float)]).dtype)
  ('A', 'B')
  >>> adtype = np.dtype([('a', int), ('b', [('ba', int), ('bb', int)])])
  >>> rfn.get_names(adtype)
  ('a', ('b', ('ba', 'bb')))
  ```

**numpy.lib.recfunctions.get_names_flat(*adtype*)[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/lib/recfunctions.py#L136-L166)**
  입력 데이터 타입의 필드 이름을 튜플로 반환합니다. 입력 데이터 타입에 필드가 있어야 하며, 그렇지 않으면 오류가 발생합니다. 중첩 구조체는 미리 평탄화됩니다.

  **매개변수:**
    **adtype : dtype**
      입력 데이터 타입

  예제

  ```python
  >>> import numpy as np
  >>> from numpy.lib import recfunctions as rfn
  >>> rfn.get_names_flat(np.empty((1,), dtype=[('A', int)]).dtype) is None
  False
  >>> rfn.get_names_flat(np.empty((1,), dtype=[('A',int), ('B', str)]).dtype)
  ('A', 'B')
  >>> adtype = np.dtype([('a', int), ('b', [('ba', int), ('bb', int)])])
  >>> rfn.get_names_flat(adtype)
  ('a', 'b', 'ba', 'bb')
  ```

**numpy.lib.recfunctions.join_by(*key*, *r1*, *r2*, *jointype='inner'*, *r1postfix='1'*, *r2postfix='2'*, *defaults=None*, *usemask=True*, *asrecarray=False*)[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/lib/recfunctions.py#L1481-L1656)**
  키 *key*를 기준으로 배열 *r1*과 *r2*를 조인합니다.

  키는 배열을 조인하는 데 사용하는 필드에 해당하는 문자열 또는 문자열 시퀀스여야 합니다. 두 입력 배열에서 *key* 필드를 찾을 수 없으면 예외가 발생합니다. *r1*과 *r2* 모두 *key*를 따라 중복이 없어야 합니다. 중복이 있으면 출력을 거의 신뢰할 수 없게 됩니다. 알고리즘은 중복을 찾지 않는다는 점에 유의하세요.

  **매개변수:**
    **key : {문자열, 시퀀스}**
      비교에 사용하는 필드에 해당하는 문자열 또는 문자열 시퀀스.

    **r1, r2 : 배열들**
      구조화된 배열들.

    **jointype : {‘inner’, ‘outer’, ‘leftouter’}, 선택 사항**
      ‘inner’이면 r1과 r2에 공통된 요소를 반환합니다. ‘outer’이면 공통 요소와 함께 r2에 없는 r1의 요소와 r1에 없는 r2의 요소를 반환합니다. ‘leftouter’이면 공통 요소와 r2에 없는 r1의 요소를 반환합니다.

    **r1postfix : 문자열, 선택 사항**
      r2에는 있지만 키에는 없는 r1의 필드 이름 뒤에 붙이는 문자열.

    **r2postfix : 문자열, 선택 사항**
      r1에는 있지만 키에는 없는 r2의 필드 이름 뒤에 붙이는 문자열.

    **defaults : {딕셔너리}, 선택 사항**
      필드 이름을 해당 기본값에 매핑하는 딕셔너리.

    **usemask : {True, False}, 선택 사항**
      MaskedArray(*asrecarray==True*이면 MaskedRecords)를 반환할지, 아니면 ndarray를 반환할지 여부.

    **asrecarray : {False, True}, 선택 사항**
      recarray(*usemask==True*이면 MaskedRecords)를 반환할지, 아니면 그냥 유연한 타입의 ndarray를 반환할지 여부.

  참고 사항

  - 출력은 키를 따라 정렬됩니다.
  - 두 배열에서 키에 없는 필드를 제거하고 그 결과를 이어 붙여 임시 배열을 만듭니다. 그런 다음 이 배열을 정렬하고 공통 항목을 선택합니다. 선택한 항목으로 필드를 채워 출력을 구성합니다. 중복이 있으면 일치 관계가 보존되지 않습니다…

**numpy.lib.recfunctions.merge_arrays(*seqarrays*, *fill_value=-1*, *flatten=False*, *usemask=False*, *asrecarray=False*)[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/lib/recfunctions.py#L363-L497)**
  배열을 필드별로 병합합니다.

  **매개변수:**
    **seqarrays : ndarray의 시퀀스**
      배열의 시퀀스

    **fill_value : {float}, 선택 사항**
      더 짧은 배열에서 빠진 데이터를 채우는 데 사용하는 채우기 값.

    **flatten : {False, True}, 선택 사항**
      중첩 필드를 하나로 합칠지 여부.

    **usemask : {False, True}, 선택 사항**
      마스크드 배열을 반환할지 여부.

    **asrecarray : {False, True}, 선택 사항**
      recarray(MaskedRecords)를 반환할지 여부.

  참고 사항

  - 마스크가 없으면 결측값은 해당 타입에 따라 다음 값으로 채워집니다.

    - 정수의 경우 `-1`
    - 부동소수점 수의 경우 `-1.0`
    - 문자의 경우 `'-'`
    - 문자열의 경우 `'-1'`
    - 불리언 값의 경우 `True`
  - XXX: 이 값들은 경험적으로 얻은 것일 뿐입니다

  예제

  ```python
  >>> import numpy as np
  >>> from numpy.lib import recfunctions as rfn
  >>> rfn.merge_arrays((np.array([1, 2]), np.array([10., 20., 30.])))
  array([( 1, 10.), ( 2, 20.), (-1, 30.)],
        dtype=[('f0', '<i8'), ('f1', '<f8')])
  ```

  ```python
  >>> rfn.merge_arrays((np.array([1, 2], dtype=np.int64),
  ...         np.array([10., 20., 30.])), usemask=False)
   array([(1, 10.0), (2, 20.0), (-1, 30.0)],
           dtype=[('f0', '<i8'), ('f1', '<f8')])
  >>> rfn.merge_arrays((np.array([1, 2]).view([('a', np.int64)]),
  ...               np.array([10., 20., 30.])),
  ...              usemask=False, asrecarray=True)
  rec.array([( 1, 10.), ( 2, 20.), (-1, 30.)],
            dtype=[('a', '<i8'), ('f1', '<f8')])
  ```

**numpy.lib.recfunctions.rec_append_fields(*base*, *names*, *data*, *dtypes=None*)[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/lib/recfunctions.py#L730-L762)**
  기존 배열에 새 필드를 추가합니다.

  필드의 이름은 *names* 인수로, 해당 값은 *data* 인수로 지정합니다. 단일 필드를 추가하는 경우 *names*, *data*, *dtypes*는 리스트일 필요 없이 값이면 됩니다.

  **매개변수:**
    **base : 배열**
      확장할 입력 배열.

    **names : 문자열, 시퀀스**
      새 필드의 이름에 해당하는 문자열 또는 문자열 시퀀스.

    **data : 배열 또는 배열의 시퀀스**
      기반 배열에 추가할 필드를 저장하는 배열 또는 배열의 시퀀스.

    **dtypes : 데이터 타입의 시퀀스, 선택 사항**
      데이터 타입 또는 데이터 타입의 시퀀스. None이면 *data*에서 데이터 타입을 추정합니다.

  **반환값:**
    **appended_array : np.recarray**

  더 보기

  **[`append_fields`](#numpy.lib.recfunctions.append_fields "numpy.lib.recfunctions.append_fields")**

**numpy.lib.recfunctions.rec_drop_fields(*base*, *drop_names*)[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/lib/recfunctions.py#L595-L600)**
  *drop_names*의 필드를 제거한 새 numpy.recarray를 반환합니다.

**numpy.lib.recfunctions.rec_join(*key*, *r1*, *r2*, *jointype='inner'*, *r1postfix='1'*, *r2postfix='2'*, *defaults=None*)[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/lib/recfunctions.py#L1665-L1678)**
  키를 기준으로 배열 *r1*과 *r2*를 조인합니다. 항상 np.recarray를 반환하는 join_by의 대안입니다.

  더 보기

  **[`join_by`](#numpy.lib.recfunctions.join_by "numpy.lib.recfunctions.join_by")**
    동등한 함수

**numpy.lib.recfunctions.recursive_fill_fields(*input*, *output*)[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/lib/recfunctions.py#L31-L68)**
  중첩 구조체를 지원하면서 input의 필드로 output의 필드를 채웁니다.

  **매개변수:**
    **input : ndarray**
      입력 배열.

    **output : ndarray**
      출력 배열.

  참고 사항

  - *output*은 크기가 적어도 *input*과 같아야 합니다.

  예제

  ```python
  >>> import numpy as np
  >>> from numpy.lib import recfunctions as rfn
  >>> a = np.array([(1, 10.), (2, 20.)], dtype=[('A', np.int64), ('B', np.float64)])
  >>> b = np.zeros((3,), dtype=a.dtype)
  >>> rfn.recursive_fill_fields(a, b)
  array([(1, 10.), (2, 20.), (0,  0.)], dtype=[('A', '<i8'), ('B', '<f8')])
  ```

**numpy.lib.recfunctions.rename_fields(*base*, *namemapper*)[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/lib/recfunctions.py#L607-L645)**
  유연한 데이터 타입의 ndarray 또는 recarray의 필드 이름을 바꿉니다.

  중첩 필드가 지원됩니다.

  **매개변수:**
    **base : ndarray**
      필드를 수정해야 하는 입력 배열.

    **namemapper : 딕셔너리**
      이전 필드 이름을 새 이름에 매핑하는 딕셔너리.

  예제

  ```python
  >>> import numpy as np
  >>> from numpy.lib import recfunctions as rfn
  >>> a = np.array([(1, (2, [3.0, 30.])), (4, (5, [6.0, 60.]))],
  ...   dtype=[('a', int),('b', [('ba', float), ('bb', (float, 2))])])
  >>> rfn.rename_fields(a, {'a':'A', 'bb':'BB'})
  array([(1, (2., [ 3., 30.])), (4, (5., [ 6., 60.]))],
        dtype=[('A', '<i8'), ('b', [('ba', '<f8'), ('BB', '<f8', (2,))])])
  ```

**numpy.lib.recfunctions.repack_fields(*a*, *align=False*, *recurse=False*)[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/lib/recfunctions.py#L769-L851)**
  구조화된 배열이나 dtype의 필드를 메모리에서 다시 채웁니다.

  구조화된 데이터 타입의 메모리 레이아웃은 필드가 임의의 바이트 오프셋에 놓이는 것을 허용합니다. 이는 필드가 패딩 바이트로 분리될 수 있고, 오프셋이 단조 증가하지 않을 수 있으며, 서로 겹칠 수 있다는 뜻입니다.

  이 메서드는 겹침을 모두 제거하고 바이트 오프셋이 증가하도록 메모리에서 필드의 순서를 바꾸며, [`numpy.dtype`](../reference/generated/numpy.dtype.md#numpy.dtype "numpy.dtype")의 *align* 옵션처럼 동작하는 *align* 옵션에 따라 패딩 바이트를 추가하거나 제거합니다.

  *align=False*이면 이 메서드는 각 필드가 이전 필드가 끝난 바이트에서 시작하고 모든 패딩 바이트가 제거된 “빈틈없이 채워진(packed)” 메모리 레이아웃을 만듭니다.

  *align=True*이면 이 메서드는 필요에 따라 패딩 바이트를 추가하여, 각 필드의 오프셋이 그 정렬 값의 배수이고 전체 itemsize가 가장 큰 정렬 값의 배수인 “정렬된(aligned)” 메모리 레이아웃을 만듭니다.

  **매개변수:**
    **a : ndarray 또는 dtype**
      필드를 다시 채울 배열 또는 dtype.

    **align : 불리언**
      참이면 “정렬된” 메모리 레이아웃을 사용하고, 그렇지 않으면 “빈틈없이 채워진” 레이아웃을 사용합니다.

    **recurse : 불리언**
      True이면 중첩 구조체도 다시 채웁니다.

  **반환값:**
    **repacked : ndarray 또는 dtype**
      필드를 다시 채운 *a*의 사본, 또는 다시 채울 필요가 없었다면 *a* 자체.

  예제

  ```python
  >>> import numpy as np
  ```

  ```python
  >>> from numpy.lib import recfunctions as rfn
  >>> def print_offsets(d):
  ...     print("offsets:", [d.fields[name][1] for name in d.names])
  ...     print("itemsize:", d.itemsize)
  ...
  >>> dt = np.dtype('u1, <i8, <f8', align=True)
  >>> dt
  dtype({'names': ['f0', 'f1', 'f2'], 'formats': ['u1', '<i8', '<f8'], 'offsets': [0, 8, 16], 'itemsize': 24}, align=True)
  >>> print_offsets(dt)
  offsets: [0, 8, 16]
  itemsize: 24
  >>> packed_dt = rfn.repack_fields(dt)
  >>> packed_dt
  dtype([('f0', 'u1'), ('f1', '<i8'), ('f2', '<f8')])
  >>> print_offsets(packed_dt)
  offsets: [0, 1, 9]
  itemsize: 17
  ```

**numpy.lib.recfunctions.require_fields(*array*, *required_dtype*)[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/lib/recfunctions.py#L1273-L1315)**
  필드 이름에 따른 대입을 사용하여 구조화된 배열을 새 dtype으로 캐스팅합니다.

  이 함수는 이전 배열에서 새 배열로 이름에 따라 대입하므로, 출력 배열의 필드 값은 원본 배열에서 이름이 같은 필드의 값입니다. 이는 required_dtype이 “요구하는” 필드만 들어 있는 새 ndarray를 만드는 효과가 있습니다.

  required_dtype의 필드 이름이 입력 배열에 없으면, 출력 배열에 그 필드를 만들고 0으로 설정합니다.

  **매개변수:**
    **a : ndarray**
      캐스팅할 배열

    **required_dtype : dtype**
      출력 배열의 데이터 타입

  **반환값:**
    **out : ndarray**
      입력 배열에서 이름이 같은 필드의 값을 복사한, 새 dtype의 배열

  예제

  ```python
  >>> import numpy as np
  ```

  ```python
  >>> from numpy.lib import recfunctions as rfn
  >>> a = np.ones(4, dtype=[('a', 'i4'), ('b', 'f8'), ('c', 'u1')])
  >>> rfn.require_fields(a, [('b', 'f4'), ('c', 'u1')])
  array([(1., 1), (1., 1), (1., 1), (1., 1)],
    dtype=[('b', '<f4'), ('c', 'u1')])
  >>> rfn.require_fields(a, [('b', 'f4'), ('newf', 'u1')])
  array([(1., 0), (1., 0), (1., 0), (1., 0)],
    dtype=[('b', '<f4'), ('newf', 'u1')])
  ```

**numpy.lib.recfunctions.stack_arrays(*arrays*, *defaults=None*, *usemask=True*, *asrecarray=False*, *autoconvert=False*)[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/lib/recfunctions.py#L1323-L1408)**
  배열을 필드별로 겹쳐 쌓습니다

  **매개변수:**
    **arrays : 배열 또는 시퀀스**
      입력 배열의 시퀀스.

    **defaults : 딕셔너리, 선택 사항**
      필드 이름을 해당 기본값에 매핑하는 딕셔너리.

    **usemask : {True, False}, 선택 사항**
      MaskedArray(*asrecarray==True*이면 MaskedRecords)를 반환할지, 아니면 ndarray를 반환할지 여부.

    **asrecarray : {False, True}, 선택 사항**
      recarray(*usemask==True*이면 MaskedRecords)를 반환할지, 아니면 그냥 유연한 타입의 ndarray를 반환할지 여부.

    **autoconvert : {False, True}, 선택 사항**
      필드의 타입을 최대 타입으로 자동 캐스팅할지 여부.

  예제

  ```python
  >>> import numpy as np
  >>> from numpy.lib import recfunctions as rfn
  >>> x = np.array([1, 2,])
  >>> rfn.stack_arrays(x) is x
  True
  >>> z = np.array([('A', 1), ('B', 2)], dtype=[('A', '|S3'), ('B', float)])
  >>> zz = np.array([('a', 10., 100.), ('b', 20., 200.), ('c', 30., 300.)],
  ...   dtype=[('A', '|S3'), ('B', np.double), ('C', np.double)])
  >>> test = rfn.stack_arrays((z,zz))
  >>> test
  masked_array(data=[(b'A', 1.0, --), (b'B', 2.0, --), (b'a', 10.0, 100.0),
                     (b'b', 20.0, 200.0), (b'c', 30.0, 300.0)],
               mask=[(False, False,  True), (False, False,  True),
                     (False, False, False), (False, False, False),
                     (False, False, False)],
         fill_value=(b'N/A', 1e+20, 1e+20),
              dtype=[('A', 'S3'), ('B', '<f8'), ('C', '<f8')])
  ```

**numpy.lib.recfunctions.structured_to_unstructured(*arr*, *dtype=None*, *copy=False*, *casting='unsafe'*)[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/lib/recfunctions.py#L939-L1067)**
  n차원 구조화된 배열을 (n+1)차원 구조화되지 않은 배열로 변환합니다.

  새 배열에는 크기가 입력 배열의 필드 요소 수와 같은 새 마지막 차원이 생깁니다. 출력 데이터 타입을 제공하지 않으면 모든 필드 데이터 타입에 적용한 numpy 타입 승격 규칙으로 결정됩니다.

  중첩 필드와 모든 부분 배열 필드의 각 요소는 모두 하나의 필드 요소로 셉니다.

  **매개변수:**
    **arr : ndarray**
      변환할 구조화된 배열 또는 dtype. object 데이터 타입을 포함할 수 없습니다.

    **dtype : dtype, 선택 사항**
      출력되는 구조화되지 않은 배열의 dtype.

    **copy : bool, 선택 사항**
      참이면 항상 사본을 반환합니다. 거짓이면, 필드의 *dtype*과 스트라이드가 적합하고 배열 하위 타입이 [`numpy.ndarray`](../reference/generated/numpy.ndarray.md#numpy.ndarray "numpy.ndarray"), [`numpy.recarray`](https://numpy.org/doc/2.5/reference/generated/numpy.recarray.html#numpy.recarray "(numpyref에서)"), [`numpy.memmap`](https://numpy.org/doc/2.5/reference/generated/numpy.memmap.html#numpy.memmap "(numpyref에서)") 중 하나인 경우와 같이 가능할 때 뷰를 반환합니다.

      버전 1.25.0에서 변경: 이제 필드가 균일한 스트라이드로 떨어져 있으면 뷰를 반환할 수 있습니다.

    **casting : {‘no’, ‘equiv’, ‘safe’, ‘same_kind’, ‘unsafe’}, 선택 사항**
      [`numpy.ndarray.astype`](../reference/generated/numpy.ndarray.astype.md#numpy.ndarray.astype "numpy.ndarray.astype")의 casting 인수를 참고하세요. 어떤 종류의 데이터 캐스팅이 일어날 수 있는지 제어합니다.

  **반환값:**
    **unstructured : ndarray**
      차원이 하나 더 많은 구조화되지 않은 배열.

  예제

  ```python
  >>> import numpy as np
  ```

  ```python
  >>> from numpy.lib import recfunctions as rfn
  >>> a = np.zeros(4, dtype=[('a', 'i4'), ('b', 'f4,u2'), ('c', 'f4', 2)])
  >>> a
  array([(0, (0., 0), [0., 0.]), (0, (0., 0), [0., 0.]),
         (0, (0., 0), [0., 0.]), (0, (0., 0), [0., 0.])],
        dtype=[('a', '<i4'), ('b', [('f0', '<f4'), ('f1', '<u2')]), ('c', '<f4', (2,))])
  >>> rfn.structured_to_unstructured(a)
  array([[0., 0., 0., 0., 0.],
         [0., 0., 0., 0., 0.],
         [0., 0., 0., 0., 0.],
         [0., 0., 0., 0., 0.]])
  ```

  ```python
  >>> b = np.array([(1, 2, 5), (4, 5, 7), (7, 8 ,11), (10, 11, 12)],
  ...              dtype=[('x', 'i4'), ('y', 'f4'), ('z', 'f8')])
  >>> np.mean(rfn.structured_to_unstructured(b[['x', 'z']]), axis=-1)
  array([ 3. ,  5.5,  9. , 11. ])
  ```

**numpy.lib.recfunctions.unstructured_to_structured(*arr*, *dtype=None*, *names=None*, *align=False*, *copy=False*, *casting='unsafe'*)[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/lib/recfunctions.py#L1074-L1180)**
  n차원 구조화되지 않은 배열을 (n-1)차원 구조화된 배열로 변환합니다.

  입력 배열의 마지막 차원은 필드 요소 수가 입력 배열의 마지막 차원 크기와 같은 구조체로 변환됩니다. 기본적으로 모든 출력 필드는 입력 배열의 dtype을 가지지만, 그 대신 필드 요소 수가 같은 출력 구조화된 dtype을 제공할 수 있습니다.

  중첩 필드와 모든 부분 배열 필드의 각 요소는 모두 필드 요소 수에 포함됩니다.

  **매개변수:**
    **arr : ndarray**
      변환할 구조화되지 않은 배열 또는 dtype.

    **dtype : dtype, 선택 사항**
      출력 배열의 구조화된 dtype

    **names : 문자열 리스트, 선택 사항**
      dtype을 제공하지 않으면 출력 dtype의 필드 이름을 순서대로 지정합니다. 필드의 dtype은 입력 배열과 같습니다.

    **align : 불리언, 선택 사항**
      정렬된 메모리 레이아웃을 만들지 여부.

    **copy : bool, 선택 사항**
      [`numpy.ndarray.astype`](../reference/generated/numpy.ndarray.astype.md#numpy.ndarray.astype "numpy.ndarray.astype")의 copy 인수를 참고하세요. 참이면 항상 사본을 반환합니다. 거짓이고 *dtype* 요구 사항이 충족되면 뷰를 반환합니다.

    **casting : {‘no’, ‘equiv’, ‘safe’, ‘same_kind’, ‘unsafe’}, 선택 사항**
      [`numpy.ndarray.astype`](../reference/generated/numpy.ndarray.astype.md#numpy.ndarray.astype "numpy.ndarray.astype")의 casting 인수를 참고하세요. 어떤 종류의 데이터 캐스팅이 일어날 수 있는지 제어합니다.

  **반환값:**
    **structured : ndarray**
      차원이 더 적은 구조화된 배열.

  예제

  ```python
  >>> import numpy as np
  ```

  ```python
  >>> from numpy.lib import recfunctions as rfn
  >>> dt = np.dtype([('a', 'i4'), ('b', 'f4,u2'), ('c', 'f4', 2)])
  >>> a = np.arange(20).reshape((4,5))
  >>> a
  array([[ 0,  1,  2,  3,  4],
         [ 5,  6,  7,  8,  9],
         [10, 11, 12, 13, 14],
         [15, 16, 17, 18, 19]])
  >>> rfn.unstructured_to_structured(a, dt)
  array([( 0, ( 1.,  2), [ 3.,  4.]), ( 5, ( 6.,  7), [ 8.,  9.]),
         (10, (11., 12), [13., 14.]), (15, (16., 17), [18., 19.])],
        dtype=[('a', '<i4'), ('b', [('f0', '<f4'), ('f1', '<u2')]), ('c', '<f4', (2,))])
  ```
