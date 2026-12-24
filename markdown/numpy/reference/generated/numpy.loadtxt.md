<!-- 원문: https://numpy.org/doc/stable/reference/generated/numpy.loadtxt.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.loadtxt

**numpy.loadtxt(*fname*, *dtype=<class 'float'>*, *comments='#'*, *delimiter=None*, *converters=None*, *skiprows=0*, *usecols=None*, *unpack=False*, *ndmin=0*, *encoding=None*, *max_rows=None*, *, *quotechar=None*, *like=None*)[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/lib/_npyio_impl.py#L1118-L1386)**
  텍스트 파일에서 데이터를 불러옵니다.

  **매개변수:**
    **fname : file, str, pathlib.Path, list of str, generator**
      읽을 파일, 파일 이름, 리스트 또는 제너레이터입니다. 파일 이름 확장자가 `.gz` 또는 `.bz2`이면 먼저 파일의 압축을 풉니다. 제너레이터는 바이트나 문자열을 반환해야 한다는 점에 유의하세요. 리스트에 있거나 제너레이터가 생성한 문자열은 각각 한 줄로 취급합니다.

    **dtype : data-type, optional**
      결과 배열의 데이터 타입입니다. 기본값: float. 구조화된 데이터 타입이면 결과 배열은 1차원이 되고, 각 행은 배열의 요소 하나로 해석됩니다. 이 경우 사용하는 열의 수가 데이터 타입의 필드 수와 일치해야 합니다.

    **comments : str or sequence of str or None, optional**
      주석의 시작을 나타내는 데 사용하는 문자들 또는 문자의 리스트입니다. None은 주석이 없음을 뜻합니다. 하위 호환성을 위해 바이트 문자열은 ‘latin1’로 디코딩합니다. 기본값은 ‘#’입니다.

    **delimiter : str, optional**
      값을 구분하는 데 사용하는 문자입니다. 하위 호환성을 위해 바이트 문자열은 ‘latin1’로 디코딩합니다. 기본값은 공백입니다.

      버전 1.23.0에서 변경: 단일 문자 구분자만 지원합니다. 줄바꿈 문자는 구분자로 사용할 수 없습니다.

    **converters : dict or callable, optional**
      값의 파싱을 사용자 정의하는 변환 함수입니다. *converters*가 콜러블이면 함수를 모든 열에 적용하고, 그렇지 않으면 열 번호를 파서 함수에 매핑하는 딕셔너리여야 합니다. 자세한 내용은 예제를 참고하세요. 기본값: None.

      버전 1.23.0에서 변경: 모든 열에 적용할 단일 콜러블을 전달하는 기능이 추가되었습니다.

    **skiprows : int, optional**
      주석을 포함해 처음 *skiprows*개 줄을 건너뜁니다. 기본값: 0.

    **usecols : int or sequence, optional**
      읽을 열이며, 0이 첫 번째 열입니다. 예를 들어 `usecols = (1,4,5)`는 2번째, 5번째, 6번째 열을 추출합니다. 기본값 None이면 모든 열을 읽습니다.

    **unpack : bool, 선택 사항**
      True이면 반환되는 배열이 전치되므로 `x, y, z = loadtxt(...)`를 사용해 인수를 언패킹할 수 있습니다. 구조화된 데이터 타입과 함께 사용하면 필드마다 배열을 반환합니다. 기본값은 False입니다.

    **ndmin : int, optional**
      반환되는 배열은 최소 *ndmin*개의 차원을 갖습니다. 그렇지 않으면 1차원 축이 압축(squeeze)됩니다. 사용할 수 있는 값: 0(기본값), 1 또는 2.

    **encoding : str, optional**
      입력 파일을 디코딩하는 데 사용하는 인코딩입니다. 입력 스트림에는 적용되지 않습니다. 특수한 값 ‘bytes’는 가능하면 결과로 바이트 배열을 받도록 보장하고 ‘latin1’로 인코딩된 문자열을 변환 함수에 전달하는 하위 호환성 우회 방법을 활성화합니다. 유니코드 배열을 받고 변환 함수에 문자열을 입력으로 전달하려면 이 값을 재정의하세요. None으로 설정하면 시스템 기본값을 사용합니다. 기본값은 None입니다.

      버전 2.0에서 변경: NumPy 2 이전에는 Python 2 호환성을 위해 기본값이 `'bytes'`였습니다. 이제 기본값은 `None`입니다.

    **max_rows : int, optional**
      *skiprows*개 줄 이후의 내용을 *max_rows*개 행만큼 읽습니다. 기본값은 모든 행을 읽는 것입니다. 빈 줄이나 주석 줄처럼 데이터가 없는 빈 행은 *max_rows*에 포함해 세지 않지만, *skiprows*에서는 그러한 줄도 센다는 점에 유의하세요.

      버전 1.23.0에서 변경: 주석 줄(예: ‘#’으로 시작하거나 *comments*로 지정한 줄)을 포함해 데이터가 없는 줄은 *max_rows*에 포함해 세지 않습니다.

    **quotechar : 유니코드 문자 또는 None, optional**
      따옴표로 묶인 항목의 시작과 끝을 나타내는 데 사용하는 문자입니다. 따옴표로 묶인 항목 안에 나오는 구분자나 주석 문자는 무시됩니다. 기본값은 `quotechar=None`이며, 이는 따옴표 지원이 비활성화됨을 뜻합니다.

      따옴표로 묶인 필드 안에 *quotechar*가 연속으로 두 번 나오면 첫 번째를 이스케이프 문자로 취급합니다. 예제를 참고하세요.

      버전 1.23.0에 추가.

    **like : array_like, optional**
      > NumPy 배열이 아닌 배열을 만들 수 있게 하는 참조 객체입니다. `like`로 전달한 array-like가 `__array_function__` 프로토콜을 지원하면 결과는 그 프로토콜에 따라 정의됩니다. 이 경우 이 인수로 전달한 객체와 호환되는 배열 객체가 만들어집니다.

      버전 1.20.0에 추가.

  **반환값:**
    **out : ndarray**
      텍스트 파일에서 읽은 데이터입니다.

  더 보기

  **[`load`](numpy.load.md#numpy.load "numpy.load"), [`fromstring`](https://numpy.org/doc/2.5/reference/generated/numpy.fromstring.html#numpy.fromstring "(numpyref에서)"), [`fromregex`](https://numpy.org/doc/2.5/reference/generated/numpy.fromregex.html#numpy.fromregex "(numpyref에서)")**

  **[`genfromtxt`](numpy.genfromtxt.md#numpy.genfromtxt "numpy.genfromtxt")**
    결측값을 지정한 대로 처리하면서 데이터를 불러옵니다.

  **[`scipy.io.loadmat`](https://docs.scipy.org/doc/scipy/reference/generated/scipy.io.loadmat.html)**
    MATLAB 데이터 파일을 읽습니다

  참고 사항

  이 함수는 단순한 형식의 파일을 빠르게 읽는 것을 목표로 합니다. [`genfromtxt`](numpy.genfromtxt.md#numpy.genfromtxt "numpy.genfromtxt") 함수는 결측값이 있는 줄 등을 더 정교하게 처리합니다.

  모든 값을 읽을 수 있으려면 입력 텍스트 파일의 각 행에 같은 수의 값이 있어야 합니다. 모든 행의 값 개수가 같지 않으면 *usecols*로 열을 지정하여 최대 n개 열(n은 모든 행에 있는 값 개수 중 최솟값)의 부분 집합을 읽을 수 있습니다.

  Python의 float.hex 메서드가 생성한 문자열을 실수의 입력으로 사용할 수 있습니다.

  예제

  ```python
  >>> import numpy as np
  >>> from io import StringIO   # StringIO behaves like a file object
  >>> c = StringIO("0 1\n2 3")
  >>> np.loadtxt(c)
  array([[0., 1.],
         [2., 3.]])
  ```

  ```python
  >>> d = StringIO("M 21 72\nF 35 58")
  >>> np.loadtxt(d, dtype={'names': ('gender', 'age', 'weight'),
  ...                      'formats': ('S1', 'i4', 'f4')})
  array([(b'M', 21, 72.), (b'F', 35, 58.)],
        dtype=[('gender', 'S1'), ('age', '<i4'), ('weight', '<f4')])
  ```

  ```python
  >>> c = StringIO("1,0,2\n3,0,4")
  >>> x, y = np.loadtxt(c, delimiter=',', usecols=(0, 2), unpack=True)
  >>> x
  array([1., 3.])
  >>> y
  array([2., 4.])
  ```

  *converters* 인수는 파싱하기 전에 텍스트를 전처리하는 함수를 지정하는 데 사용합니다. *converters*는 전처리 함수를 각 열에 매핑하는 딕셔너리일 수 있습니다:

  ```python
  >>> s = StringIO("1.618, 2.296\n3.141, 4.669\n")
  >>> conv = {
  ...     0: lambda x: np.floor(float(x)),  # conversion fn for column 0
  ...     1: lambda x: np.ceil(float(x)),  # conversion fn for column 1
  ... }
  >>> np.loadtxt(s, delimiter=",", converters=conv)
  array([[1., 3.],
         [3., 5.]])
  ```

  *converters*는 딕셔너리 대신 콜러블일 수도 있으며, 이 경우 모든 열에 적용됩니다:

  ```python
  >>> s = StringIO("0xDE 0xAD\n0xC0 0xDE")
  >>> import functools
  >>> conv = functools.partial(int, base=16)
  >>> np.loadtxt(s, converters=conv)
  array([[222., 173.],
         [192., 222.]])
  ```

  이 예는 *converters*를 사용해 끝에 마이너스 기호가 붙은 필드를 음수로 변환하는 방법을 보여 줍니다.

  ```python
  >>> s = StringIO("10.01 31.25-\n19.22 64.31\n17.57- 63.94")
  >>> def conv(fld):
  ...     return -float(fld[:-1]) if fld.endswith("-") else float(fld)
  ...
  >>> np.loadtxt(s, converters=conv)
  array([[ 10.01, -31.25],
         [ 19.22,  64.31],
         [-17.57,  63.94]])
  ```

  콜러블을 변환 함수로 사용하면 밑줄이 들어 있는 실수처럼 형식이 다른 값을 처리할 때 특히 유용합니다:

  ```python
  >>> s = StringIO("1 2.7 100_000")
  >>> np.loadtxt(s, converters=float)
  array([1.e+00, 2.7e+00, 1.e+05])
  ```

  이 아이디어를 확장하여 16진수 값처럼 여러 형식으로 지정된 값을 자동으로 처리할 수 있습니다:

  ```python
  >>> def conv(val):
  ...     try:
  ...         return float(val)
  ...     except ValueError:
  ...         return float.fromhex(val)
  >>> s = StringIO("1, 2.5, 3_000, 0b4, 0x1.4000000000000p+2")
  >>> np.loadtxt(s, delimiter=",", converters=conv)
  array([1.0e+00, 2.5e+00, 3.0e+03, 1.8e+02, 5.0e+00])
  ```

  또는 `-` 기호가 숫자 뒤에 오는 형식을 처리할 수도 있습니다:

  ```python
  >>> s = StringIO("10.01 31.25-\n19.22 64.31\n17.57- 63.94")
  >>> conv = lambda x: -float(x[:-1]) if x.endswith("-") else float(x)
  >>> np.loadtxt(s, converters=conv)
  array([[ 10.01, -31.25],
         [ 19.22,  64.31],
         [-17.57,  63.94]])
  ```

  따옴표로 묶인 필드에 대한 지원은 *quotechar* 매개변수로 활성화합니다. 주석 문자와 구분자 문자가 *quotechar*로 구분된 따옴표 항목 안에 나오면 무시됩니다:

  ```python
  >>> s = StringIO('"alpha, #42", 10.0\n"beta, #64", 2.0\n')
  >>> dtype = np.dtype([("label", "U12"), ("value", float)])
  >>> np.loadtxt(s, dtype=dtype, delimiter=",", quotechar='"')
  array([('alpha, #42', 10.), ('beta, #64',  2.)],
        dtype=[('label', '<U12'), ('value', '<f8')])
  ```

  따옴표로 묶인 필드는 여러 개의 공백 문자로 구분할 수 있습니다:

  ```python
  >>> s = StringIO('"alpha, #42"       10.0\n"beta, #64" 2.0\n')
  >>> dtype = np.dtype([("label", "U12"), ("value", float)])
  >>> np.loadtxt(s, dtype=dtype, delimiter=None, quotechar='"')
  array([('alpha, #42', 10.), ('beta, #64',  2.)],
        dtype=[('label', '<U12'), ('value', '<f8')])
  ```

  따옴표로 묶인 필드 안의 연속된 따옴표 문자 두 개는 이스케이프된 문자 하나로 취급합니다:

  ```python
  >>> s = StringIO('"Hello, my name is ""Monty""!"')
  >>> np.loadtxt(s, dtype=np.str_, delimiter=",", quotechar='"')
  array('Hello, my name is "Monty"!', dtype='<U26')
  ```

  모든 행의 값 개수가 같지 않을 때 열의 부분 집합을 읽습니다:

  ```python
  >>> d = StringIO("1 2\n2 4\n3 9 12\n4 16 20")
  >>> np.loadtxt(d, usecols=(0, 1))
  array([[ 1.,  2.],
         [ 2.,  4.],
         [ 3.,  9.],
         [ 4., 16.]])
  ```
