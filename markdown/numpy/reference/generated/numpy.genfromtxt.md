<!-- 원문: https://numpy.org/doc/stable/reference/generated/numpy.genfromtxt.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.genfromtxt

**numpy.genfromtxt(*fname*, *dtype=<class 'float'>*, *comments='#'*, *delimiter=None*, *skip_header=0*, *skip_footer=0*, *converters=None*, *missing_values=None*, *filling_values=None*, *usecols=None*, *names=None*, *excludelist=None*, *deletechars=" !#$%&'()*+*, *-./: ;< = >?@[\\]^{|}~"*, *replace_space='_'*, *autostrip=False*, *case_sensitive=True*, *defaultfmt='f%i'*, *unpack=None*, *usemask=False*, *loose=True*, *invalid_raise=True*, *max_rows=None*, *encoding=None*, *, *ndmin=0*, *like=None*)[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/lib/_npyio_impl.py#L1733-L2488)**
  누락된 값을 지정한 대로 처리하면서 텍스트 파일에서 데이터를 불러옵니다.

  처음 *skip_header*개 줄 이후의 각 줄은 *delimiter* 문자에서 분할되며, *comments* 문자 뒤의 문자는 버려집니다.

  **매개변수:**
    **fname : file, str, pathlib.Path, list of str, generator**
      읽을 파일, 파일 이름, 리스트 또는 제너레이터입니다. 파일 이름 확장자가 `.gz` 또는 `.bz2`이면 먼저 파일의 압축을 풉니다. 제너레이터는 바이트나 문자열을 반환해야 한다는 점에 유의하세요. 리스트에 있거나 제너레이터가 생성한 문자열은 각각 한 줄로 취급합니다.

    **dtype : dtype, 선택 사항**
      결과 배열의 데이터 타입입니다. 구조화된 dtype이면 출력 배열은 1차원 구조화 배열이 되며 각 필드가 하나의 열에 대응합니다. None이면 각 열의 dtype을 자동으로 추론하며, dtype이 모두 같지는 않거나 *names*가 None이 아닌 경우에만 출력 배열이 구조화됩니다.

    **comments : str, optional**
      주석의 시작을 나타내는 데 사용하는 문자입니다. 한 줄에서 주석 뒤에 나오는 모든 문자는 버려집니다.

    **delimiter : str, int, or sequence, optional**
      값을 구분하는 데 사용하는 문자열입니다. 기본적으로 연속된 공백은 모두 구분자로 작용합니다. 정수나 정수의 시퀀스를 각 필드의 너비로 제공할 수도 있습니다.

    **skiprows : int, optional**
      *skiprows*는 numpy 1.10에서 제거되었습니다. 대신 *skip_header*를 사용하십시오.

    **skip_header : int, optional**
      파일의 시작 부분에서 건너뛸 줄 수입니다.

    **skip_footer : int, optional**
      파일의 끝 부분에서 건너뛸 줄 수입니다.

    **converters : 변수, optional**
      열의 데이터를 값으로 변환하는 함수의 집합입니다. 변환기는 누락된 데이터의 기본값을 제공하는 데도 사용할 수 있습니다: `converters = {3: lambda s: float(s or 0)}`.

    **missing : 변수, optional**
      *missing*은 numpy 1.10에서 제거되었습니다. 대신 *missing_values*를 사용하십시오.

    **missing_values : 변수, optional**
      누락된 데이터에 해당하는 문자열의 집합입니다.

    **filling_values : 변수, optional**
      데이터가 누락되었을 때 기본값으로 사용할 값의 집합입니다.

    **usecols : sequence, optional**
      읽을 열을 지정하며, 0이 첫 번째 열입니다. 예를 들어 `usecols = (1, 4, 5)`는 2번째, 5번째, 6번째 열을 추출합니다.

    **names : {None, True, str, sequence}, optional**
      *names*가 True이면 출력은 구조화 배열이 되며, 필드 이름은 처음 *skip_header*개 줄 다음의 첫 번째 줄에서 읽습니다. 이 줄 앞에는 선택적으로 주석 구분자가 올 수 있습니다. 주석 구분자 앞의 내용은 모두 버려집니다. *names*가 시퀀스이거나 쉼표로 구분된 이름들로 이루어진 단일 문자열이면 출력은 *names*에서 필드 이름을 가져온 구조화 배열입니다. *names*가 None이면 [`dtype`](numpy.dtype.md#numpy.dtype "numpy.dtype")이 구조화된 경우에만 출력이 구조화되며, 이때 필드 이름은 [`dtype`](numpy.dtype.md#numpy.dtype "numpy.dtype")에서 가져옵니다.

    **excludelist : sequence, optional**
      제외할 이름의 리스트입니다. 이 리스트는 기본 리스트 [‘return’,’file’,’print’]에 덧붙여집니다. 제외된 이름에는 밑줄이 덧붙습니다. 예를 들어 *file*은 *file_*이 됩니다.

    **deletechars : str, optional**
      이름에서 삭제해야 하는 유효하지 않은 문자들을 결합한 문자열입니다.

    **defaultfmt : str, optional**
      “f%i” 또는 “f_%02i”처럼 기본 필드 이름을 정의하는 데 사용하는 형식입니다.

    **autostrip : bool, 선택 사항**
      변수에서 공백을 자동으로 제거할지 여부입니다.

    **replace_space : char, optional**
      변수 이름의 공백을 대체하는 데 사용하는 문자(들)입니다. 기본적으로 ‘_’를 사용합니다.

    **case_sensitive : {True, False, ‘upper’, ‘lower’}, optional**
      True이면 필드 이름의 대소문자를 구분합니다. False 또는 ‘upper’이면 필드 이름을 대문자로 변환합니다. ‘lower’이면 필드 이름을 소문자로 변환합니다.

    **unpack : bool, 선택 사항**
      True이면 반환되는 배열을 전치하므로 `x, y, z = genfromtxt(...)`로 인수를 언패킹할 수 있습니다. 구조화된 데이터 타입과 함께 사용하면 필드마다 배열이 반환됩니다. 기본값은 False입니다.

    **usemask : bool, 선택 사항**
      True이면 마스크 배열을 반환합니다. False이면 일반 배열을 반환합니다.

    **loose : bool, 선택 사항**
      True이면 유효하지 않은 값에 대해 오류를 발생시키지 않습니다.

    **invalid_raise : bool, 선택 사항**
      True이면 열 수에서 불일치가 감지될 때 예외가 발생합니다. False이면 경고를 내보내고 문제가 되는 줄을 건너뜁니다.

    **max_rows : int, optional**
      읽을 최대 행 수입니다. skip_footer와 동시에 사용해서는 안 됩니다. 주어진 경우 값은 1 이상이어야 합니다. 기본값은 파일 전체를 읽는 것입니다.

    **encoding : str, optional**
      입력 파일을 디코딩하는 데 사용하는 인코딩입니다. *fname*이 파일 객체이면 적용되지 않습니다. 특수한 값인 ‘bytes’는 이전 버전과의 호환성을 위한 우회 방법을 활성화하여, 가능한 경우 바이트 배열을 받도록 보장하고 latin1로 인코딩된 문자열을 변환기에 전달합니다. 유니코드 배열을 받고 변환기에 문자열을 입력으로 전달하려면 이 값을 재정의하십시오. None으로 설정하면 시스템 기본값을 사용합니다. 기본값은 ‘bytes’입니다.

      버전 2.0에서 변경: NumPy 2 이전에는 Python 2 호환성을 위해 기본값이 `'bytes'`였습니다. 이제 기본값은 `None`입니다.

    **ndmin : int, optional**
      [`loadtxt`](numpy.loadtxt.md#numpy.loadtxt "numpy.loadtxt")와 같은 매개변수입니다

      버전 1.23.0에 추가.

    **like : array_like, optional**
      > NumPy 배열이 아닌 배열을 만들 수 있게 하는 참조 객체입니다. `like`로 전달한 array-like가 `__array_function__` 프로토콜을 지원하면 결과는 그 프로토콜에 따라 정의됩니다. 이 경우 이 인수로 전달한 객체와 호환되는 배열 객체가 만들어집니다.

      버전 1.20.0에 추가.

  **반환값:**
    **out : ndarray**
      텍스트 파일에서 읽은 데이터입니다. *usemask*가 True이면 마스크 배열입니다.

  더 보기

  **[`numpy.loadtxt`](numpy.loadtxt.md#numpy.loadtxt "numpy.loadtxt")**
    누락된 데이터가 없을 때 사용하는 동등한 함수입니다.

  참고 사항

  - 공백을 구분자로 사용하거나 입력에 구분자가 주어지지 않은 경우에는 두 필드 사이에 누락된 데이터가 없어야 합니다.
  - 변수에 이름이 지정된 경우(유연한 dtype이나 *names* 시퀀스를 통해) 파일에 헤더가 없어야 합니다(그렇지 않으면 ValueError 예외가 발생합니다).
  - 기본적으로 개별 값에서 공백을 제거하지 않습니다. 사용자 정의 변환기를 사용할 때는 함수가 공백을 제거하는지 확인하십시오.
  - dtype 탐색 때문에 사용자 정의 변환기가 예상하지 못한 값을 받을 수 있습니다.

  참고 문헌

  [1]

  NumPy 사용자 가이드의 [NumPy를 사용한 입출력](https://docs.scipy.org/doc/numpy/user/basics.io.genfromtxt.html) 절.

  예제

  ```python
  >>> from io import StringIO
  >>> import numpy as np
  ```

  dtype이 섞여 있는 쉼표 구분 파일

  ```python
  >>> s = StringIO("1,1.3,abcde")
  >>> data = np.genfromtxt(s, dtype=[('myint','i8'),('myfloat','f8'),
  ... ('mystring','S5')], delimiter=",")
  >>> data
  array((1, 1.3, b'abcde'),
        dtype=[('myint', '<i8'), ('myfloat', '<f8'), ('mystring', 'S5')])
  ```

  dtype = None 사용

  ```python
  >>> _ = s.seek(0) # needed for StringIO example only
  >>> data = np.genfromtxt(s, dtype=None,
  ... names = ['myint','myfloat','mystring'], delimiter=",")
  >>> data
  array((1, 1.3, 'abcde'),
        dtype=[('myint', '<i8'), ('myfloat', '<f8'), ('mystring', '<U5')])
  ```

  dtype과 names 지정

  ```python
  >>> _ = s.seek(0)
  >>> data = np.genfromtxt(s, dtype="i8,f8,S5",
  ... names=['myint','myfloat','mystring'], delimiter=",")
  >>> data
  array((1, 1.3, b'abcde'),
        dtype=[('myint', '<i8'), ('myfloat', '<f8'), ('mystring', 'S5')])
  ```

  고정 너비 열을 사용하는 예제

  ```python
  >>> s = StringIO("11.3abcde")
  >>> data = np.genfromtxt(s, dtype=None, names=['intvar','fltvar','strvar'],
  ...     delimiter=[1,3,5])
  >>> data
  array((1, 1.3, 'abcde'),
        dtype=[('intvar', '<i8'), ('fltvar', '<f8'), ('strvar', '<U5')])
  ```

  주석을 보여 주는 예제

  ```python
  >>> f = StringIO('''
  ... text,# of chars
  ... hello world,11
  ... numpy,5''')
  >>> np.genfromtxt(f, dtype='S12,S12', delimiter=',')
  array([(b'text', b''), (b'hello world', b'11'), (b'numpy', b'5')],
    dtype=[('f0', 'S12'), ('f1', 'S12')])
  ```
