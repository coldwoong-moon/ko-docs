<!-- 원문: https://pandas.pydata.org/docs/development/contributing_docstring.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas docstring 가이드

## docstring과 표준에 관하여

Python docstring은 Python 모듈, 클래스, 함수, 메서드를 문서화하는 데 사용하는 문자열로, 프로그래머가 구현 세부를 읽지 않고도 그것이 무엇을 하는지 이해할 수 있게 합니다.

또한 docstring에서 온라인(html) 문서를 자동으로 생성하는 것이 일반적인 관행입니다. [Sphinx](https://www.sphinx-doc.org)가 이 목적에 쓰입니다.

다음 예는 docstring이 어떤 모습인지 보여 줍니다.

```python
def add(num1, num2):
    """
    Add up two integer numbers.

    This function simply wraps the ``+`` operator, and does not
    do anything interesting, except for illustrating what
    the docstring of a very simple function looks like.

    Parameters
    ----------
    num1 : int
        First number to add.
    num2 : int
        Second number to add.

    Returns
    -------
    int
        The sum of ``num1`` and ``num2``.

    See Also
    --------
    subtract : Subtract one integer from another.

    Examples
    --------
    >>> add(2, 2)
    4
    >>> add(25, 0)
    25
    >>> add(10, -10)
    0
    """
    return num1 + num2
```

docstring에 관한 몇 가지 표준이 있어 읽기 쉽게 하고 html이나 pdf 같은 다른 형식으로 쉽게 내보낼 수 있게 합니다.

모든 Python docstring이 따라야 할 첫 번째 규칙은 [PEP-257](https://www.python.org/dev/peps/pep-0257/)에 정의되어 있습니다.

PEP-257은 상당히 폭넓으므로 더 구체적인 다른 표준도 있습니다. pandas에서는 NumPy docstring 규칙을 따릅니다. 이 규칙은 다음 문서에 설명되어 있습니다.

- [numpydoc docstring 가이드](https://numpydoc.readthedocs.io/en/latest/format.html)

numpydoc은 NumPy docstring 규칙을 지원하는 Sphinx 확장입니다.

이 표준은 reStructuredText(reST)를 사용합니다. reStructuredText는 일반 텍스트 파일에 스타일을 담을 수 있는 마크업 언어입니다. reStructuredText에 관한 문서는 다음에서 볼 수 있습니다.

- [Sphinx reStructuredText 입문서](https://www.sphinx-doc.org/en/stable/rest.html)
- [빠른 reStructuredText 참고서](https://docutils.sourceforge.io/docs/user/rst/quickref.html)
- [전체 reStructuredText 명세](https://docutils.sourceforge.io/docs/ref/rst/restructuredtext.html)

이 문서의 나머지 부분에서는 위의 모든 지침을 요약하고 pandas 프로젝트에 특화된 추가 규칙을 제공합니다.

## docstring 작성하기

### 일반 규칙

docstring은 큰따옴표 세 개로 정의해야 합니다. docstring 앞뒤에 빈 줄을 두지 않아야 합니다. 텍스트는 여는 따옴표 다음 줄에서 시작합니다. 닫는 따옴표는 자기 줄을 따로 가집니다(즉, 마지막 문장 끝에 있지 않습니다).

드물게 굵은 글씨나 기울임 같은 reST 스타일을 docstring에 사용하기도 하지만, 백틱 사이에 표시하는 인라인 코드가 흔합니다. 다음은 인라인 코드로 봅니다.

- 매개변수 이름
- Python 코드, 모듈, 함수, 내장 객체, 타입, 리터럴 등(예: `os`, `list`, `numpy.abs`, `datetime.date`, `True`)
- pandas 클래스(`` :class:`pandas.Series` `` 형식)
- pandas 메서드(`` :meth:`pandas.Series.sum` `` 형식)
- pandas 함수(`` :func:`pandas.to_datetime` `` 형식)

참고

링크한 클래스, 메서드, 함수의 마지막 구성 요소만 표시하려면 앞에 `~`를 붙이세요. 예를 들어 `` :class:`~pandas.Series` ``는 `pandas.Series`로 링크되지만 링크 텍스트로는 마지막 부분인 `Series`만 표시합니다. 자세한 내용은 [Sphinx 상호 참조 구문](https://www.sphinx-doc.org/en/stable/domains.html#cross-referencing-syntax)을 참고하세요.

**좋은 예:**

```python
def add_values(arr):
    """
    Add the values in ``arr``.

    This is equivalent to Python ``sum`` of :meth:`pandas.Series.sum`.

    Some sections are omitted here for simplicity.
    """
    return sum(arr)
```

**나쁜 예:**

```python
def func():

    """Some function.

    With several mistakes in the docstring.

    It has a blank line after the signature ``def func():``.

    The text 'Some function' should go in the line after the
    opening quotes of the docstring, not in the same line.

    There is a blank line between the docstring and the first line
    of code ``foo = 1``.

    The closing quotes should be in the next line, not in this one."""

    foo = 1
    bar = 2
    return foo + bar
```

### 1절: 짧은 요약

짧은 요약은 함수가 하는 일을 간결하게 표현하는 한 문장입니다.

짧은 요약은 대문자로 시작하고 마침표로 끝나며 한 줄에 들어가야 합니다. 세부 사항은 적지 않고 객체가 하는 일을 표현해야 합니다. 함수와 메서드의 경우 짧은 요약은 동사 원형으로 시작해야 합니다.

**좋은 예:**

```python
def astype(dtype):
    """
    Cast Series type.

    This section will provide further details.
    """
    pass
```

**나쁜 예:**

```python
def astype(dtype):
    """
    Casts Series type.

    Verb in third-person of the present simple, should be infinitive.
    """
    pass
```

```python
def astype(dtype):
    """
    Method to cast Series type.

    Does not start with verb.
    """
    pass
```

```python
def astype(dtype):
    """
    Cast Series type

    Missing dot at the end.
    """
    pass
```

```python
def astype(dtype):
    """
    Cast Series type from its current type to the new type defined in
    the parameter dtype.

    Summary is too verbose and doesn't fit in a single line.
    """
    pass
```

### 2절: 확장 요약

확장 요약은 함수가 하는 일에 관한 세부 사항을 제공합니다. 매개변수의 세부 사항을 다루거나 다른 절에 들어갈 구현 참고 사항을 논하지 않아야 합니다.

짧은 요약과 확장 요약 사이에는 빈 줄을 하나 둡니다. 확장 요약의 모든 문단은 마침표로 끝납니다.

너무 일반적이지 않다면 확장 요약에서 함수가 왜 유용한지와 사용 사례를 자세히 설명해야 합니다.

```python
def unstack():
    """
    Pivot a row index to columns.

    When using a MultiIndex, a level can be pivoted so each value in
    the index becomes a column. This is especially useful when a subindex
    is repeated for the main index, and data is easier to visualize as a
    pivot table.

    The index level will be automatically removed from the index when added
    as columns.
    """
    pass
```

### 3절: 매개변수

이 절에는 매개변수의 세부 사항을 추가합니다. 이 절의 제목은 “Parameters”이며, 그다음 줄에 “Parameters”라는 단어의 글자마다 아래에 하이픈을 하나씩 둡니다. 절 제목 앞에는 빈 줄을 두지만 뒤에는 두지 않으며, “Parameters”라는 단어가 있는 줄과 하이픈이 있는 줄 사이에도 두지 않습니다.

제목 다음에는 `*args`와 `**kwargs`를 포함해 시그니처의 각 매개변수를 문서화해야 하지만, `self`는 제외합니다.

매개변수는 이름, 공백, 쌍점, 또 하나의 공백, 타입(하나 또는 여럿) 순서로 정의합니다. 이름과 쌍점 사이의 공백이 중요하다는 점에 유의하세요. `*args`와 `**kwargs`에는 타입을 정의하지 않지만 다른 모든 매개변수에는 정의해야 합니다. 매개변수 정의 다음에는 매개변수 설명이 담긴 줄이 있어야 하며, 이 줄은 들여쓰고 여러 줄로 쓸 수 있습니다. 설명은 대문자로 시작하고 마침표로 끝나야 합니다.

기본값이 있는 키워드 인수는 타입 끝의 쉼표 뒤에 기본값을 적습니다. 이 경우 타입의 정확한 형식은 “int, default 0”입니다. 경우에 따라 기본 인수의 의미를 설명하는 것이 유용할 수 있으며, “int, default -1, meaning all cpus”처럼 쉼표 뒤에 추가할 수 있습니다.

기본값이 `None`이고 그것이 값을 사용하지 않는다는 뜻인 경우에는 `"str, default None"` 대신 `"str, optional"`로 쓰는 것을 선호합니다. `None`이 실제로 사용되는 값이면 “str, default None” 형식을 유지합니다. 예를 들어 `df.to_csv(compression=None)`에서 `None`은 사용되는 값이 아니라 압축이 선택 사항이며 제공하지 않으면 압축을 사용하지 않는다는 뜻입니다. 이 경우에는 `"str, optional"`을 사용합니다. `func(value=None)`처럼 `None`이 `0`이나 `foo`와 같은 방식으로 사용되는 경우에만 “str, int or None, default None”으로 지정합니다.

**좋은 예:**

```python
class Series:
    def plot(self, kind, color='blue', **kwargs):
        """
        Generate a plot.

        Render the data in the Series as a matplotlib plot of the
        specified kind.

        Parameters
        ----------
        kind : str
            Kind of matplotlib plot.
        color : str, default 'blue'
            Color name or rgb code.
        **kwargs
            These parameters will be passed to the matplotlib plotting
            function.
        """
        pass
```

**나쁜 예:**

```python
class Series:
    def plot(self, kind, **kwargs):
        """
        Generate a plot.

        Render the data in the Series as a matplotlib plot of the
        specified kind.

        Note the blank line between the parameters title and the first
        parameter. Also, note that after the name of the parameter ``kind``
        and before the colon, a space is missing.

        Also, note that the parameter descriptions do not start with a
        capital letter, and do not finish with a dot.

        Finally, the ``**kwargs`` parameter is missing.

        Parameters
        ----------

        kind: str
            kind of matplotlib plot
        """
        pass
```

#### 매개변수 타입

매개변수 타입을 지정할 때는 Python 내장 데이터 타입을 직접 사용할 수 있습니다(더 장황한 string, integer, boolean 등보다 Python 타입을 선호합니다).

- int
- float
- str
- bool

복합 타입에는 하위 타입을 정의하세요. `dict`와 `tuple`에는 타입이 둘 이상 있으므로 타입을 읽기 쉽도록 괄호를 사용합니다(`dict`에는 중괄호, `tuple`에는 일반 괄호).

- list of int
- dict of {str : int}
- tuple of (str, int, int)
- tuple of (str,)
- set of str

허용되는 값이 정해져 있는 경우 중괄호 안에 쉼표(뒤에 공백)로 구분해 나열하세요. 값에 순서가 있으면 그 순서로 나열하세요. 그렇지 않고 기본값이 있으면 기본값을 먼저 적으세요.

- {0, 10, 25}
- {‘simple’, ‘advanced’}
- {‘low’, ‘medium’, ‘high’}
- {‘cat’, ‘dog’, ‘bird’}

타입이 Python 모듈에 정의되어 있으면 모듈을 지정해야 합니다.

- datetime.date
- datetime.datetime
- decimal.Decimal

타입이 패키지에 있으면 모듈도 지정해야 합니다.

- numpy.ndarray
- scipy.sparse.coo_matrix

타입이 pandas 타입이면 Series와 DataFrame을 제외하고 pandas도 지정하세요.

- Series
- DataFrame
- pandas.Index
- pandas.Categorical
- pandas.arrays.SparseArray

정확한 타입은 중요하지 않지만 NumPy 배열과 호환되어야 한다면 array-like로 지정할 수 있습니다. 반복할 수 있는 모든 타입을 받는다면 iterable을 사용할 수 있습니다.

- array-like
- iterable

둘 이상의 타입을 받으면 쉼표로 구분하되, 마지막 두 타입은 ‘or’라는 단어로 구분해야 합니다.

- int or float
- float, decimal.Decimal or None
- str or list of str

받는 값 중 하나가 `None`이면 항상 목록의 마지막에 있어야 합니다.

axis에는 다음과 같이 쓰는 것이 관례입니다.

- axis : {0 or ‘index’, 1 or ‘columns’, None}, default None

### 4절: 반환 또는 산출

메서드가 값을 반환하면 이 절에 문서화합니다. 메서드가 출력을 yield할 때도 마찬가지입니다.

절의 제목은 “Parameters”와 같은 방식으로 정의합니다. “Returns” 또는 “Yields”라는 이름 다음 줄에 앞 단어의 글자 수만큼 하이픈을 둡니다.

반환값의 문서화도 매개변수와 비슷합니다. 하지만 이 경우 메서드가 둘 이상의 값(값의 튜플)을 반환하거나 산출하지 않는 한 이름은 제공하지 않습니다.

“Returns”와 “Yields”의 타입은 “Parameters”의 타입과 같습니다. 또한 설명은 마침표로 끝나야 합니다.

예를 들어 값이 하나인 경우는 다음과 같습니다.

```python
def sample():
    """
    Generate and return a random number.

    The value is sampled from a continuous uniform distribution between
    0 and 1.

    Returns
    -------
    float
        Random number generated.
    """
    return np.random.random()
```

값이 둘 이상인 경우는 다음과 같습니다.

```python
import string

def random_letters():
    """
    Generate and return a sequence of random letters.

    The length of the returned string is also random, and is also
    returned.

    Returns
    -------
    length : int
        Length of the returned string.
    letters : str
        String of random letters.
    """
    length = np.random.randint(1, 10)
    letters = ''.join(np.random.choice(string.ascii_lowercase)
                      for i in range(length))
    return length, letters
```

메서드가 값을 yield하는 경우는 다음과 같습니다.

```python
def sample_values():
    """
    Generate an infinite sequence of random numbers.

    The values are sampled from a continuous uniform distribution between
    0 and 1.

    Yields
    ------
    float
        Random number generated.
    """
    while True:
        yield np.random.random()
```

### 5절: 함께 보기

이 절은 문서화하는 대상과 관련된 pandas 기능을 사용자에게 알리는 데 사용합니다. 드물게 관련된 메서드나 함수를 전혀 찾을 수 없으면 이 절을 건너뛸 수 있습니다.

명백한 예는 `head()`와 `tail()` 메서드입니다. `tail()`은 `head()`와 같은 일을 하지만 `Series`나 `DataFrame`의 시작이 아니라 끝에서 하므로 이를 사용자에게 알리는 것이 좋습니다.

무엇을 관련 있다고 볼 수 있는지 감을 잡을 수 있도록 몇 가지 예를 들면 다음과 같습니다.

- `loc`와 `iloc`. 같은 일을 하지만 한쪽은 인덱스를, 다른 쪽은 위치를 제공합니다
- `max`와 `min`. 서로 반대되는 일을 합니다
- `iterrows`, `itertuples`, `items`. 열을 순회하는 메서드를 찾는 사용자가 행을 순회하는 메서드에 도달하기 쉽고, 그 반대도 마찬가지입니다
- `fillna`와 `dropna`. 두 메서드 모두 결측값을 처리하는 데 사용합니다
- `read_csv`와 `to_csv`. 서로 보완합니다
- `merge`와 `join`. 한쪽이 다른 쪽의 일반화입니다
- `astype`과 `pandas.to_datetime`. 사용자가 날짜로 변환하는 방법을 알려고 `astype` 문서를 읽고 있을 수 있는데, 그 방법은 `pandas.to_datetime`입니다
- `where`는 `numpy.where`와 관련 있습니다. 기능이 그것에 기반하기 때문입니다

무엇이 관련 있는지 정할 때는 주로 상식을 활용하고, 문서를 읽는 사용자, 특히 경험이 적은 사용자에게 무엇이 유용할지 생각하세요.

다른 라이브러리(주로 `numpy`)와 관련지을 때는 모듈 이름을 먼저 쓰세요(`np` 같은 별칭은 쓰지 않습니다). 함수가 `scipy.sparse`처럼 주 모듈이 아닌 모듈에 있으면 전체 모듈을 적으세요(예: `scipy.sparse.coo_matrix`).

이 절에는 “See Also”라는 머리글(S와 A가 대문자임에 유의하세요)이 있고, 그다음에 하이픈 줄이 오며, 앞에는 빈 줄이 있습니다.

머리글 다음에는 관련 메서드나 함수마다 한 줄을 추가하고, 공백, 쌍점, 또 하나의 공백, 그리고 이 메서드나 함수가 무엇을 하는지, 이 맥락에서 왜 관련 있는지, 문서화하는 함수와 참조하는 함수의 주요 차이가 무엇인지 보여 주는 짧은 설명을 적습니다. 설명은 역시 마침표로 끝나야 합니다.

“Returns”와 “Yields”에서는 설명이 타입 다음 줄에 있다는 점에 유의하세요. 하지만 이 절에서는 쌍점을 사이에 두고 같은 줄에 있습니다. 설명이 같은 줄에 들어가지 않으면 더 들여쓴 다른 줄로 이어질 수 있습니다.

예를 들면 다음과 같습니다.

```python
class Series:
    def head(self):
        """
        Return the first 5 elements of the Series.

        This function is mainly useful to preview the values of the
        Series without displaying the whole of it.

        Returns
        -------
        Series
            Subset of the original series with the 5 first values.

        See Also
        --------
        Series.tail : Return the last 5 elements of the Series.
        Series.iloc : Return a slice of the elements in the Series,
            which can also be used to return the first or last n.
        """
        return self.iloc[:5]
```

### 6절: 참고 사항

알고리즘 구현에 관한 참고 사항이나 함수 동작의 기술적 측면을 문서화하는 데 사용하는 선택적 절입니다.

알고리즘 구현에 익숙하거나 함수의 예를 작성하다가 직관에 어긋나는 동작을 발견한 것이 아니라면 건너뛰어도 좋습니다.

이 절은 확장 요약 절과 같은 형식을 따릅니다.

### 7절: 예

사람은 정확한 설명보다 예로 개념을 더 잘 이해하는 일이 많으므로, 마지막 위치에 있기는 하지만 이 절은 docstring에서 가장 중요한 절 중 하나입니다.

docstring의 예는 함수나 메서드의 사용법을 보여 주는 것 외에도, 주어진 출력을 결정론적으로 반환하고 사용자가 복사해 실행할 수 있는 유효한 Python 코드여야 합니다.

예는 Python 터미널의 세션으로 제시합니다. `>>>`는 코드를 나타내는 데 사용합니다. `...`는 앞줄에서 이어지는 코드에 사용합니다. 출력은 그것을 만든 마지막 코드 줄 바로 다음에 제시합니다(사이에 빈 줄 없음). 예를 설명하는 주석은 앞뒤에 빈 줄을 두고 추가할 수 있습니다.

예를 제시하는 방법은 다음과 같습니다.

1. 필요한 라이브러리를 임포트합니다(`numpy`와 `pandas` 제외)
2. 예에 필요한 데이터를 만듭니다
3. 가장 일반적인 사용 사례를 알 수 있는 아주 기본적인 예를 보여 줍니다
4. 확장 기능을 위해 매개변수를 어떻게 사용할 수 있는지 보여 주는 예를 설명과 함께 추가합니다

간단한 예는 다음과 같을 수 있습니다.

```python
class Series:

    def head(self, n=5):
        """
        Return the first elements of the Series.

        This function is mainly useful to preview the values of the
        Series without displaying all of it.

        Parameters
        ----------
        n : int
            Number of values to return.

        Return
        ------
        pandas.Series
            Subset of the original series with the n first values.

        See Also
        --------
        tail : Return the last n elements of the Series.

        Examples
        --------
        >>> ser = pd.Series(['Ant', 'Bear', 'Cow', 'Dog', 'Falcon',
        ...                'Lion', 'Monkey', 'Rabbit', 'Zebra'])
        >>> ser.head()
        0   Ant
        1   Bear
        2   Cow
        3   Dog
        4   Falcon
        dtype: object

        With the ``n`` parameter, we can change the number of returned rows:

        >>> ser.head(n=3)
        0   Ant
        1   Bear
        2   Cow
        dtype: object
        """
        return self.iloc[:n]
```

예는 가능한 한 간결해야 합니다. 함수가 복잡해서 긴 예가 필요한 경우에는 굵은 머리글이 있는 블록을 사용하기를 권장합니다. `**this example**`처럼 별표 두 개 `**`를 사용해 텍스트를 굵게 만드세요.

#### 예의 규칙

예의 코드는 항상 다음 두 줄로 시작한다고 가정하며, 이 두 줄은 표시하지 않습니다.

```python
import numpy as np
import pandas as pd
```

예에서 사용하는 그 밖의 모듈은 모두 ([**PEP 8#imports**](https://peps.python.org/pep-0008/#imports)에서 권장하는 대로) 한 줄에 하나씩, 별칭을 피해 명시적으로 임포트해야 합니다. 지나친 임포트는 피하되, 필요하면 표준 라이브러리 임포트를 먼저 쓰고 (matplotlib 같은) 서드파티 라이브러리를 그다음에 씁니다.

`Series` 하나로 예를 들 때는 `ser`라는 이름을, `DataFrame` 하나로 예를 들 때는 `df`라는 이름을 사용하세요. 인덱스에는 `idx`가 선호하는 이름입니다. 동질적인 `Series`나 `DataFrame`의 모음을 사용하면 `ser1`, `ser2`, `ser3`… 또는 `df1`, `df2`, `df3`…로 이름을 붙이세요. 데이터가 동질적이지 않고 구조가 둘 이상 필요하면 `df_main`과 `df_to_join`처럼 의미 있는 이름을 붙이세요.

예에 사용하는 데이터는 가능한 한 작아야 합니다. 행 수는 4개 정도를 권장하지만 해당 예에 맞는 수로 하세요. 예를 들어 `head` 메서드에서는 기본값을 사용한 예를 보여 주려면 5보다 커야 합니다. `mean`을 한다면 `[1, 2, 3]` 같은 것을 사용해 반환값이 평균임을 쉽게 알 수 있게 할 수 있습니다.

더 복잡한 예(예: 그룹화)에서는 열이 A, B, C, D…인 난수 행렬처럼 해석할 수 없는 데이터를 피하고, 대신 개념을 이해하기 쉬운 의미 있는 예를 사용하세요. 예에서 달리 필요하지 않다면 일관성을 위해 동물의 이름과 그 수치 특성을 사용하세요.

메서드를 호출할 때는 위치 인수 `head(3)`보다 키워드 인수 `head(n=3)`을 선호합니다.

**좋은 예:**

```python
class Series:

    def mean(self):
        """
        Compute the mean of the input.

        Examples
        --------
        >>> ser = pd.Series([1, 2, 3])
        >>> ser.mean()
        2
        """
        pass

    def fillna(self, value):
        """
        Replace missing values by ``value``.

        Examples
        --------
        >>> ser = pd.Series([1, np.nan, 3])
        >>> ser.fillna(0)
        [1, 0, 3]
        """
        pass

    def groupby_mean(self):
        """
        Group by index and return mean.

        Examples
        --------
        >>> ser = pd.Series([380., 370., 24., 26],
        ...               name='max_speed',
        ...               index=['falcon', 'falcon', 'parrot', 'parrot'])
        >>> ser.groupby_mean()
        index
        falcon    375.0
        parrot     25.0
        Name: max_speed, dtype: float64
        """
        pass

    def contains(self, pattern, case_sensitive=True, na=numpy.nan):
        """
        Return whether each value contains ``pattern``.

        In this case, we are illustrating how to use sections, even
        if the example is simple enough and does not require them.

        Examples
        --------
        >>> ser = pd.Series('Antelope', 'Lion', 'Zebra', np.nan)
        >>> ser.contains(pattern='a')
        0    False
        1    False
        2     True
        3      NaN
        dtype: bool

        **Case sensitivity**

        With ``case_sensitive`` set to ``False`` we can match ``a`` with both
        ``a`` and ``A``:

        >>> s.contains(pattern='a', case_sensitive=False)
        0     True
        1    False
        2     True
        3      NaN
        dtype: bool

        **Missing values**

        We can fill missing values in the output using the ``na`` parameter:

        >>> ser.contains(pattern='a', na=False)
        0    False
        1    False
        2     True
        3    False
        dtype: bool
        """
        pass
```

**나쁜 예:**

```python
def method(foo=None, bar=None):
    """
    A sample DataFrame method.

    Do not import NumPy and pandas.

    Try to use meaningful data, when it makes the example easier
    to understand.

    Try to avoid positional arguments like in ``df.method(1)``. They
    can be all right if previously defined with a meaningful name,
    like in ``present_value(interest_rate)``, but avoid them otherwise.

    When presenting the behavior with different parameters, do not place
    all the calls one next to the other. Instead, add a short sentence
    explaining what the example shows.

    Examples
    --------
    >>> import numpy as np
    >>> import pandas as pd
    >>> df = pd.DataFrame(np.random.randn(3, 3),
    ...                   columns=('a', 'b', 'c'))
    >>> df.method(1)
    21
    >>> df.method(bar=14)
    123
    """
    pass
```

#### 예가 doctest를 통과하게 하는 팁

검증 스크립트에서 예가 doctest를 통과하게 하는 일은 때로 까다로울 수 있습니다. 주의할 점은 다음과 같습니다.

- 필요한 모든 라이브러리를 임포트하고(pandas와 NumPy는 이미 `import pandas as pd`와 `import numpy as np`로 임포트되어 있으므로 제외) 예에서 사용하는 모든 변수를 정의하세요.
- 난수 데이터는 되도록 사용하지 마세요. 하지만 문서화하는 함수가 확률 분포를 다루거나, 함수 결과를 의미 있게 만드는 데 필요한 데이터의 양이 너무 많아 직접 만들기가 매우 번거로운 경우처럼 난수 데이터가 괜찮을 때도 있습니다. 그런 경우에는 생성되는 예를 예측할 수 있도록 항상 고정된 난수 시드를 사용하세요. 예:

  ```python
  >>> np.random.seed(42)
  >>> df = pd.DataFrame({'normal': np.random.normal(100, 5, 20)})
  ```
- 여러 줄에 걸친 코드 조각이 있으면 이어지는 줄에 ‘…’를 사용해야 합니다.

  ```python
  >>> df = pd.DataFrame([[1, 2, 3], [4, 5, 6]], index=['a', 'b', 'c'],
  ...                   columns=['A', 'B'])
  ```
- 예외가 발생하는 경우를 보여 주려면 다음과 같이 할 수 있습니다:

  ```python
  >>> pd.to_datetime(["712-01-01"])
  Traceback (most recent call last):
  OutOfBoundsDatetime: Out of bounds nanosecond timestamp: 712-01-01 00:00:00
  ```

  “Traceback (most recent call last):”는 반드시 포함해야 하지만, 실제 오류에는 오류 이름만 있으면 충분합니다.
- 결과 중 달라질 수 있는 작은 부분(예: 객체 표현의 해시)이 있으면 `...`로 그 부분을 나타낼 수 있습니다.

  `s.plot()`이 matplotlib AxesSubplot 객체를 반환한다는 것을 보여 주고 싶을 때, 다음은 doctest에 실패합니다.

  ```python
  >>> s.plot()
  <matplotlib.axes._subplots.AxesSubplot at 0x7efd0c0b0690>
  ```

  하지만 다음과 같이 할 수 있습니다(추가해야 하는 주석에 유의하세요).

  ```python
  >>> s.plot()
  <matplotlib.axes._subplots.AxesSubplot at ...>
  ```

#### 예의 그림

pandas에는 그림을 반환하는 메서드가 있습니다. 문서의 예에서 생성한 그림을 렌더링하기 위해 `.. plot::` 지시문이 있습니다.

이를 사용하려면 아래와 같이 “Examples” 머리글 다음에 다음 코드를 두세요. 문서를 빌드할 때 그림이 자동으로 생성됩니다.

```python
class Series:
    def plot(self):
        """
        Generate a plot with the ``Series`` data.

        Examples
        --------

        .. plot::
            :context: close-figs

            >>> ser = pd.Series([1, 2, 3])
            >>> ser.plot()
        """
        pass
```
