<!-- 원문: https://numpy.org/doc/stable/user/basics.io.genfromtxt.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# [`genfromtxt`](https://numpy.org/doc/2.5/reference/generated/numpy.genfromtxt.html#numpy.genfromtxt "(numpyref에서)")로 데이터 가져오기

NumPy는 표 형식 데이터에서 배열을 만드는 여러 함수를 제공합니다. 여기서는 [`genfromtxt`](https://numpy.org/doc/2.5/reference/generated/numpy.genfromtxt.html#numpy.genfromtxt "(numpyref에서)") 함수에 초점을 맞춥니다.

간단히 말해 [`genfromtxt`](https://numpy.org/doc/2.5/reference/generated/numpy.genfromtxt.html#numpy.genfromtxt "(numpyref에서)")는 두 개의 주요 루프를 실행합니다. 첫 번째 루프는 파일의 각 줄을 문자열 시퀀스로 변환합니다. 두 번째 루프는 각 문자열을 적절한 데이터 타입으로 변환합니다. 이 메커니즘은 단일 루프보다 느리지만 더 유연합니다. 특히 [`genfromtxt`](https://numpy.org/doc/2.5/reference/generated/numpy.genfromtxt.html#numpy.genfromtxt "(numpyref에서)")는 결측 데이터를 고려할 수 있지만, [`loadtxt`](https://numpy.org/doc/2.5/reference/generated/numpy.loadtxt.html#numpy.loadtxt "(numpyref에서)") 같은 더 빠르고 단순한 다른 함수는 그럴 수 없습니다.

참고

예제를 제시할 때는 다음 관례를 사용합니다:

```python
>>> import numpy as np
>>> from io import StringIO
```

## 입력 정의하기

[`genfromtxt`](https://numpy.org/doc/2.5/reference/generated/numpy.genfromtxt.html#numpy.genfromtxt "(numpyref에서)")의 유일한 필수 인수는 데이터의 소스입니다. 소스는 문자열, 문자열 리스트, 제너레이터, 또는 파일이나 [`io.StringIO`](../../python/library/io.md#io.StringIO "(in Python v3.15)") 객체처럼 `read` 메서드가 있는 열린 파일류 객체일 수 있습니다. 문자열 하나를 제공하면 로컬 또는 원격 파일의 이름으로 간주합니다. 문자열 리스트나 문자열을 반환하는 제너레이터를 제공하면 각 문자열을 파일의 한 줄로 취급합니다. 원격 파일의 URL을 전달하면 파일이 현재 디렉터리에 자동으로 다운로드되어 열립니다.

인식되는 파일 유형은 텍스트 파일과 압축 파일입니다. 현재 이 함수는 `gzip`과 `bz2`(`bzip2`) 압축 파일을 인식합니다. 압축 파일의 유형은 파일 확장자로 결정됩니다. 파일 이름이 `'.gz'`로 끝나면 `gzip` 압축 파일로 예상하고, `'bz2'`로 끝나면 `bzip2` 압축 파일로 간주합니다.

## 줄을 열로 나누기

### `delimiter` 인수

파일이 정의되어 읽기용으로 열리면 [`genfromtxt`](https://numpy.org/doc/2.5/reference/generated/numpy.genfromtxt.html#numpy.genfromtxt "(numpyref에서)")는 비어 있지 않은 각 줄을 문자열 시퀀스로 나눕니다. 비어 있거나 주석 처리된 줄은 그냥 건너뜁니다. `delimiter` 키워드는 나누는 방식을 정의하는 데 사용합니다.

단일 문자로 열 사이의 구분을 표시하는 경우가 꽤 많습니다. 예를 들어 쉼표로 구분된 파일(CSV)은 쉼표(`,`)나 세미콜론(`;`)을 구분자로 사용합니다:

```python
>>> data = "1, 2, 3\n4, 5, 6"
>>> np.genfromtxt(StringIO(data), delimiter=",")
array([[1.,  2.,  3.],
       [4.,  5.,  6.]])
```

또 다른 흔한 구분자는 탭 문자인 `"\t"`입니다. 그러나 단일 문자로 제한되지 않으며 어떤 문자열이든 사용할 수 있습니다. 기본적으로 [`genfromtxt`](https://numpy.org/doc/2.5/reference/generated/numpy.genfromtxt.html#numpy.genfromtxt "(numpyref에서)")는 `delimiter=None`으로 가정합니다. 이는 줄을 (탭을 포함한) 공백을 따라 나누고, 연속된 공백을 하나의 공백으로 간주한다는 뜻입니다.

또는 열이 주어진 문자 수로 정의되는 고정 폭 파일을 다룰 수도 있습니다. 이 경우 `delimiter`를 (모든 열의 크기가 같으면) 단일 정수로, 또는 (열마다 크기가 다를 수 있으면) 정수 시퀀스로 설정해야 합니다:

```python
>>> data = "  1  2  3\n  4  5 67\n890123  4"
>>> np.genfromtxt(StringIO(data), delimiter=3)
array([[  1.,    2.,    3.],
       [  4.,    5.,   67.],
       [890.,  123.,    4.]])
>>> data = "123456789\n   4  7 9\n   4567 9"
>>> np.genfromtxt(StringIO(data), delimiter=(4, 3, 2))
array([[1234.,   567.,    89.],
       [   4.,     7.,     9.],
       [   4.,   567.,     9.]])
```

### `autostrip` 인수

기본적으로 줄을 일련의 문자열로 분해할 때 개별 항목의 앞뒤 공백은 제거되지 않습니다. 이 동작은 선택적 인수 `autostrip`을 `True` 값으로 설정하여 바꿀 수 있습니다:

```python
>>> data = "1, abc , 2\n 3, xxx, 4"
>>> # Without autostrip
>>> np.genfromtxt(StringIO(data), delimiter=",", dtype="|U5")
array([['1', ' abc ', ' 2'],
       ['3', ' xxx', ' 4']], dtype='<U5')
>>> # With autostrip
>>> np.genfromtxt(StringIO(data), delimiter=",", dtype="|U5", autostrip=True)
array([['1', 'abc', '2'],
       ['3', 'xxx', '4']], dtype='<U5')
```

### `comments` 인수

선택적 인수 `comments`는 주석의 시작을 표시하는 문자열을 정의하는 데 사용합니다. 기본적으로 [`genfromtxt`](https://numpy.org/doc/2.5/reference/generated/numpy.genfromtxt.html#numpy.genfromtxt "(numpyref에서)")는 `comments='#'`으로 가정합니다. 주석 표시는 줄의 어느 위치에나 나타날 수 있습니다. 주석 표시 뒤에 있는 모든 문자는 그냥 무시됩니다:

```python
>>> data = """#
... # Skip me !
... # Skip me too !
... 1, 2
... 3, 4
... 5, 6 #This is the third line of the data
... 7, 8
... # And here comes the last line
... 9, 0
... """
>>> np.genfromtxt(StringIO(data), comments="#", delimiter=",")
array([[1., 2.],
       [3., 4.],
       [5., 6.],
       [7., 8.],
       [9., 0.]])
```

참고

이 동작에는 주목할 만한 예외가 하나 있습니다. 선택적 인수가 `names=True`이면 주석 처리된 첫 번째 줄에서 이름을 찾습니다.

## 줄 건너뛰기와 열 선택하기

### `skip_header`와 `skip_footer` 인수

파일에 헤더가 있으면 데이터 처리에 방해가 될 수 있습니다. 이 경우 선택적 인수 `skip_header`를 사용해야 합니다. 이 인수의 값은 다른 동작을 수행하기 전에 파일의 시작 부분에서 건너뛸 줄 수에 해당하는 정수여야 합니다. 마찬가지로 `skip_footer` 어트리뷰트에 `n` 값을 주면 파일의 마지막 `n`줄을 건너뛸 수 있습니다:

```python
>>> data = "\n".join(str(i) for i in range(10))
>>> np.genfromtxt(StringIO(data),)
array([0.,  1.,  2.,  3.,  4.,  5.,  6.,  7.,  8.,  9.])
>>> np.genfromtxt(StringIO(data),
...               skip_header=3, skip_footer=5)
array([3.,  4.])
```

기본값은 `skip_header=0`과 `skip_footer=0`이며, 이는 어떤 줄도 건너뛰지 않는다는 뜻입니다.

### `usecols` 인수

데이터의 모든 열이 아니라 그중 일부에만 관심이 있는 경우도 있습니다. `usecols` 인수로 가져올 열을 선택할 수 있습니다. 이 인수는 가져올 열의 인덱스에 해당하는 단일 정수나 정수 시퀀스를 받습니다. 관례상 첫 번째 열의 인덱스는 0이라는 점을 기억하세요. 음의 정수는 일반적인 Python 음수 인덱스와 똑같이 동작합니다.

예를 들어 첫 번째 열과 마지막 열만 가져오려면 `usecols=(0, -1)`을 사용할 수 있습니다:

```python
>>> data = "1 2 3\n4 5 6"
>>> np.genfromtxt(StringIO(data), usecols=(0, -1))
array([[1.,  3.],
       [4.,  6.]])
```

열에 이름이 있으면 `usecols` 인수에 문자열 시퀀스나 쉼표로 구분된 문자열로 이름을 주어 가져올 열을 선택할 수도 있습니다:

```python
>>> data = "1 2 3\n4 5 6"
>>> np.genfromtxt(StringIO(data),
...               names="a, b, c", usecols=("a", "c"))
array([(1., 3.), (4., 6.)], dtype=[('a', '<f8'), ('c', '<f8')])
>>> np.genfromtxt(StringIO(data),
...               names="a, b, c", usecols=("a, c"))
    array([(1., 3.), (4., 6.)], dtype=[('a', '<f8'), ('c', '<f8')])
```

## 데이터 타입 선택하기

파일에서 읽은 문자열 시퀀스가 다른 타입으로 변환되는 방식을 제어하는 주된 방법은 `dtype` 인수를 설정하는 것입니다. 이 인수에 허용되는 값은 다음과 같습니다.

- `dtype=np.float64`와 같은 단일 타입. `names` 인수를 사용해 각 열에 이름을 연결하지 않는 한(아래 참고) 출력은 주어진 dtype의 2차원 배열입니다. `dtype=np.float64`가 [`genfromtxt`](https://numpy.org/doc/2.5/reference/generated/numpy.genfromtxt.html#numpy.genfromtxt "(numpyref에서)")의 기본값이라는 점에 유의하세요.
- `dtype=(np.int_, np.float64, np.float64)`와 같은 타입 시퀀스.
- `dtype="i4,f8,|U3"`와 같은 쉼표로 구분된 문자열.
- `'names'`와 `'formats'` 두 개의 키가 있는 딕셔너리.
- `dtype=[('A', np.int_), ('B', np.float64)]`와 같은 `(name, type)` 튜플의 시퀀스.
- 기존 [`numpy.dtype`](https://numpy.org/doc/2.5/reference/generated/numpy.dtype.html#numpy.dtype "(numpyref에서)") 객체.
- 특수 값 `None`. 이 경우 열의 타입은 데이터 자체에서 결정됩니다(아래 참고).

첫 번째 경우를 제외한 모든 경우에 출력은 구조화된 dtype의 1차원 배열입니다. 이 dtype에는 시퀀스의 항목 수만큼 필드가 있습니다. 필드 이름은 `names` 키워드로 정의합니다.

`dtype=None`이면 각 열의 타입은 데이터에서 반복적으로 결정됩니다. 먼저 문자열을 불리언으로 변환할 수 있는지(즉 문자열이 소문자로 `true` 또는 `false`와 일치하는지) 확인하고, 그다음 정수로, 이어서 부동소수점으로, 그다음 복소수로 변환할 수 있는지 확인하며, 마지막에는 문자열로 처리합니다.

`dtype=None` 옵션은 편의를 위해 제공됩니다. 그러나 dtype을 명시적으로 설정하는 것보다 훨씬 느립니다.

## 이름 설정하기

### `names` 인수

표 형식 데이터를 다룰 때의 자연스러운 접근 방식은 각 열에 이름을 할당하는 것입니다. 첫 번째 방법은 앞에서 언급한 것처럼 명시적인 구조화된 dtype을 사용하는 것입니다:

```python
>>> data = StringIO("1 2 3\n 4 5 6")
>>> np.genfromtxt(data, dtype=[(_, np.int_) for _ in "abc"])
array([(1, 2, 3), (4, 5, 6)],
      dtype=[('a', '<i8'), ('b', '<i8'), ('c', '<i8')])
```

더 간단한 또 다른 방법은 `names` 키워드에 문자열 시퀀스나 쉼표로 구분된 문자열을 사용하는 것입니다:

```python
>>> data = StringIO("1 2 3\n 4 5 6")
>>> np.genfromtxt(data, names="A, B, C")
array([(1., 2., 3.), (4., 5., 6.)],
      dtype=[('A', '<f8'), ('B', '<f8'), ('C', '<f8')])
```

위의 예제에서는 기본적으로 `dtype=np.float64`라는 사실을 이용했습니다. 이름 시퀀스를 주면 출력이 구조화된 dtype이 되도록 강제하게 됩니다.

때로는 데이터 자체에서 열 이름을 정의해야 할 수도 있습니다. 이 경우 `names` 키워드에 `True` 값을 사용해야 합니다. 그러면 첫 번째 줄이 주석 처리되어 있더라도 (`skip_header`로 건너뛴 줄 다음의) 첫 번째 줄에서 이름을 읽습니다:

```python
>>> data = StringIO("So it goes\n#a b c\n1 2 3\n 4 5 6")
>>> np.genfromtxt(data, skip_header=1, names=True)
array([(1., 2., 3.), (4., 5., 6.)],
      dtype=[('a', '<f8'), ('b', '<f8'), ('c', '<f8')])
```

`names`의 기본값은 `None`입니다. 이 키워드에 다른 값을 주면 새 이름이 dtype으로 정의했을 수 있는 필드 이름을 덮어씁니다:

```python
>>> data = StringIO("1 2 3\n 4 5 6")
>>> ndtype=[('a', np.int_), ('b', np.float64), ('c', np.int_)]
>>> names = ["A", "B", "C"]
>>> np.genfromtxt(data, names=names, dtype=ndtype)
array([(1, 2., 3), (4, 5., 6)],
      dtype=[('A', '<i8'), ('B', '<f8'), ('C', '<i8')])
```

### `defaultfmt` 인수

`names=None`이지만 구조화된 dtype이 예상되는 경우, 이름은 NumPy의 표준 기본값인 `"f%i"`로 정의되어 `f0`, `f1` 등의 이름이 만들어집니다:

```python
>>> data = StringIO("1 2 3\n 4 5 6")
>>> np.genfromtxt(data, dtype=(np.int_, np.float64, np.int_))
array([(1, 2., 3), (4, 5., 6)],
      dtype=[('f0', '<i8'), ('f1', '<f8'), ('f2', '<i8')])
```

마찬가지로 dtype의 길이에 맞을 만큼 충분한 이름을 주지 않으면, 빠진 이름은 이 기본 템플릿으로 정의됩니다:

```python
>>> data = StringIO("1 2 3\n 4 5 6")
>>> np.genfromtxt(data, dtype=(np.int_, np.float64, np.int_), names="a")
array([(1, 2., 3), (4, 5., 6)],
      dtype=[('a', '<i8'), ('f0', '<f8'), ('f1', '<i8')])
```

임의의 형식 문자열을 받는 `defaultfmt` 인수로 이 기본값을 덮어쓸 수 있습니다:

```python
>>> data = StringIO("1 2 3\n 4 5 6")
>>> np.genfromtxt(data, dtype=(np.int_, np.float64, np.int_), defaultfmt="var_%02i")
array([(1, 2., 3), (4, 5., 6)],
      dtype=[('var_00', '<i8'), ('var_01', '<f8'), ('var_02', '<i8')])
```

참고

`defaultfmt`는 예상되는 이름 중 일부가 정의되지 않은 경우에만 사용된다는 점을 기억해야 합니다.

### 이름 검증하기

구조화된 dtype을 가진 NumPy 배열은 필드를 마치 어트리뷰트인 것처럼 접근할 수 있는 [`recarray`](https://numpy.org/doc/2.5/reference/generated/numpy.recarray.html#numpy.recarray "(numpyref에서)")로 볼 수도 있습니다. 이 때문에 필드 이름에 공백이나 유효하지 않은 문자가 들어 있지 않은지, 또는 인터프리터를 혼란스럽게 할 수 있는 표준 어트리뷰트의 이름(`size`나 `shape` 등)과 일치하지 않는지 확인해야 할 수 있습니다. [`genfromtxt`](https://numpy.org/doc/2.5/reference/generated/numpy.genfromtxt.html#numpy.genfromtxt "(numpyref에서)")는 이름을 더 세밀하게 제어할 수 있는 세 가지 선택적 인수를 받습니다.

**`deletechars`**
  이름에서 삭제해야 하는 모든 문자를 결합한 문자열을 지정합니다. 기본적으로 유효하지 않은 문자는 `~!@#$%^&*()-=+~\|]}[{';: /?.>,<`입니다.

**`excludelist`**
  `return`, `file`, `print` 등 제외할 이름의 리스트를 지정합니다. 입력 이름 중 하나가 이 리스트에 있으면 밑줄 문자(`'_'`)가 뒤에 붙습니다.

**`case_sensitive`**
  이름의 대소문자를 구분할지(`case_sensitive=True`), 대문자로 변환할지(`case_sensitive=False` 또는 `case_sensitive='upper'`), 소문자로 변환할지(`case_sensitive='lower'`) 지정합니다.

## 변환 조정하기

### `converters` 인수

보통은 dtype을 정의하는 것만으로 문자열 시퀀스를 어떻게 변환할지 충분히 정의할 수 있습니다. 그러나 때로는 추가적인 제어가 필요할 수 있습니다. 예를 들어 `YYYY/MM/DD` 형식의 날짜가 [`datetime`](../../python/library/datetime.md#datetime.datetime "(in Python v3.15)") 객체로 변환되도록 하거나, `xx%` 같은 문자열이 0과 1 사이의 부동소수점으로 올바르게 변환되도록 하고 싶을 수 있습니다. 이런 경우에는 `converters` 인수로 변환 함수를 정의해야 합니다.

이 인수의 값은 일반적으로 열 인덱스나 열 이름을 키로, 변환 함수를 값으로 가지는 딕셔너리입니다. 이러한 변환 함수는 실제 함수이거나 람다 함수일 수 있습니다. 어떤 경우든 문자열 하나만 입력으로 받고 원하는 타입의 단일 요소만 출력해야 합니다.

다음 예제에서 두 번째 열은 백분율을 나타내는 문자열에서 0과 1 사이의 부동소수점으로 변환됩니다:

```python
>>> convertfunc = lambda x: float(x.strip("%"))/100.
>>> data = "1, 2.3%, 45.\n6, 78.9%, 0"
>>> names = ("i", "p", "n")
>>> # General case .....
>>> np.genfromtxt(StringIO(data), delimiter=",", names=names)
array([(1., nan, 45.), (6., nan, 0.)],
      dtype=[('i', '<f8'), ('p', '<f8'), ('n', '<f8')])
```

기본적으로 `dtype=np.float64`라는 점을 기억해야 합니다. 따라서 두 번째 열에는 부동소수점이 예상됩니다. 그러나 문자열 `' 2.3%'`와 `' 78.9%'`는 부동소수점으로 변환할 수 없으므로 대신 `np.nan`이 됩니다. 이제 변환기를 사용해 보겠습니다:

```python
>>> # Converted case ...
>>> np.genfromtxt(StringIO(data), delimiter=",", names=names,
...               converters={1: convertfunc})
array([(1., 0.023, 45.), (6., 0.789, 0.)],
      dtype=[('i', '<f8'), ('p', '<f8'), ('n', '<f8')])
```

키로 두 번째 열의 인덱스(1) 대신 이름(`"p"`)을 사용해도 같은 결과를 얻을 수 있습니다:

```python
>>> # Using a name for the converter ...
>>> np.genfromtxt(StringIO(data), delimiter=",", names=names,
...               converters={"p": convertfunc})
array([(1., 0.023, 45.), (6., 0.789, 0.)],
      dtype=[('i', '<f8'), ('p', '<f8'), ('n', '<f8')])
```

변환기는 결측 항목의 기본값을 제공하는 데에도 사용할 수 있습니다. 다음 예제에서 변환기 `convert`는 공백을 제거한 문자열을 해당하는 부동소수점으로 변환하거나, 문자열이 비어 있으면 -999로 변환합니다. 공백 제거는 기본적으로 수행되지 않으므로 문자열에서 명시적으로 공백을 제거해야 합니다:

```python
>>> data = "1, , 3\n 4, 5, 6"
>>> convert = lambda x: float(x.strip() or -999)
>>> np.genfromtxt(StringIO(data), delimiter=",",
...               converters={1: convert})
array([[   1., -999.,    3.],
       [   4.,    5.,    6.]])
```

### 결측값과 채우기 값 사용하기

가져오려는 데이터세트에 일부 항목이 빠져 있을 수 있습니다. 앞의 예제에서는 변환기를 사용해 빈 문자열을 부동소수점으로 변환했습니다. 그러나 사용자 정의 변환기는 금세 관리하기 번거로워질 수 있습니다.

[`genfromtxt`](https://numpy.org/doc/2.5/reference/generated/numpy.genfromtxt.html#numpy.genfromtxt "(numpyref에서)") 함수는 서로 보완하는 다른 두 가지 메커니즘을 제공합니다. `missing_values` 인수는 결측 데이터를 인식하는 데 사용하고, 두 번째 인수인 `filling_values`는 이러한 결측 데이터를 처리하는 데 사용합니다.

### `missing_values`

기본적으로 모든 빈 문자열은 결측으로 표시됩니다. `"N/A"`나 `"???"`처럼 더 복잡한 문자열이 결측 데이터나 유효하지 않은 데이터를 나타내도록 할 수도 있습니다. `missing_values` 인수는 세 가지 종류의 값을 받습니다.

**문자열 또는 쉼표로 구분된 문자열**
  이 문자열이 모든 열에서 결측 데이터를 나타내는 표시로 사용됩니다.

**문자열 시퀀스**
  이 경우 각 항목이 순서대로 열에 연결됩니다.

**딕셔너리**
  딕셔너리의 값은 문자열 또는 문자열 시퀀스입니다. 해당 키는 열 인덱스(정수)나 열 이름(문자열)일 수 있습니다. 또한 특수 키 `None`을 사용하여 모든 열에 적용할 수 있는 기본값을 정의할 수 있습니다.

### `filling_values`

결측 데이터를 인식하는 방법은 알았지만, 이러한 결측 항목에 사용할 값도 제공해야 합니다. 기본적으로 이 값은 다음 표에 따라 예상 dtype에서 결정됩니다.

| 예상 타입 | 기본값 |
| --- | --- |
| `bool` | `False` |
| `int` | `-1` |
| `float` | `np.nan` |
| `complex` | `np.nan+0j` |
| `string` | `'???'` |

선택적 인수 `filling_values`로 결측값의 변환을 더 세밀하게 제어할 수 있습니다. `missing_values`와 마찬가지로 이 인수는 여러 종류의 값을 받습니다.

**단일 값**
  이 값이 모든 열의 기본값이 됩니다.

**값의 시퀀스**
  각 항목이 해당하는 열의 기본값이 됩니다.

**딕셔너리**
  각 키는 열 인덱스나 열 이름일 수 있으며, 해당 값은 단일 객체여야 합니다. 특수 키 `None`을 사용하여 모든 열의 기본값을 정의할 수 있습니다.

다음 예제에서는 결측값이 첫 번째 열에서는 `"N/A"`로, 세 번째 열에서는 `"???"`로 표시된다고 가정합니다. 이러한 결측값이 첫 번째와 두 번째 열에 나타나면 0으로, 마지막 열에 나타나면 -999로 변환하려고 합니다:

```python
>>> data = "N/A, 2, 3\n4, ,???"
>>> kwargs = dict(delimiter=",",
...               dtype=np.int_,
...               names="a,b,c",
...               missing_values={0:"N/A", 'b':" ", 2:"???"},
...               filling_values={0:0, 'b':0, 2:-999})
>>> np.genfromtxt(StringIO(data), **kwargs)
array([(0, 2, 3), (4, 0, -999)],
      dtype=[('a', '<i8'), ('b', '<i8'), ('c', '<i8')])
```

### `usemask`

데이터가 결측인 곳은 `True`, 그렇지 않은 곳은 `False` 항목으로 된 불리언 마스크를 만들어 결측 데이터의 발생 위치를 추적하고 싶을 수도 있습니다. 그렇게 하려면 선택적 인수 `usemask`를 `True`로 설정하기만 하면 됩니다(기본값은 `False`). 그러면 출력 배열은 [`MaskedArray`](https://numpy.org/doc/2.5/reference/maskedarray.baseclass.html#numpy.ma.MaskedArray "(numpyref에서)")가 됩니다.
