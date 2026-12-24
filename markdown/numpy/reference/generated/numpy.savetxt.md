<!-- 원문: https://numpy.org/doc/stable/reference/generated/numpy.savetxt.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.savetxt

**numpy.savetxt(*fname*, *X*, *fmt='%.18e'*, *delimiter=' '*, *newline='\n'*, *header=''*, *footer=''*, *comments='# '*, *encoding=None*)[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/lib/_npyio_impl.py#L1398-L1628)**
  배열을 텍스트 파일로 저장합니다.

  **매개변수:**
    **fname : 파일 이름, 파일 핸들 또는 pathlib.Path**
      파일 이름이 `.gz`로 끝나면 파일은 자동으로 압축된 gzip 형식으로 저장됩니다. [`loadtxt`](numpy.loadtxt.md#numpy.loadtxt "numpy.loadtxt")는 gzip으로 압축된 파일을 투명하게 처리합니다.

    **X : 1D or 2D array_like**
      텍스트 파일에 저장할 데이터입니다.

    **fmt : str or sequence of strs, optional**
      단일 형식(%10.5f), 형식의 시퀀스 또는 다중 형식 문자열(예: ‘Iteration %d – %10.5f’)입니다. 다중 형식 문자열인 경우 *delimiter*는 무시됩니다. 복소수 *X*의 경우 *fmt*에 사용할 수 있는 옵션은 다음과 같습니다.

      - 단일 지정자 `fmt='%.4e'`. 숫자가 `' (%s+%sj)' % (fmt, fmt)`와 같은 형식이 됩니다.
      - 모든 실수부와 허수부를 지정하는 전체 문자열. 예를 들어 열이 3개이면 `' %.4e %+.4ej %.4e %+.4ej %.4e %+.4ej'`.
      - 열마다 하나씩 있는 지정자의 리스트. 이 경우 실수부와 허수부에 별도의 지정자가 있어야 합니다. 예를 들어 열이 2개이면 `['%.3e + %.3ej', '(%.15e%+.15ej)']`.

    **delimiter : str, optional**
      열을 구분하는 문자열 또는 문자입니다.

    **newline : str, optional**
      줄을 구분하는 문자열 또는 문자입니다.

    **header : str, optional**
      파일의 시작 부분에 쓸 문자열입니다.

    **footer : str, optional**
      파일의 끝부분에 쓸 문자열입니다.

    **comments : str, optional**
      `header`와 `footer` 문자열을 주석으로 표시하기 위해 그 앞에 붙일 문자열입니다. 기본값은 `numpy.loadtxt` 등에서 기대하는 ‘# ‘입니다.

    **encoding : {None, str}, optional**
      출력 파일을 인코딩하는 데 사용할 인코딩입니다. 출력 스트림에는 적용되지 않습니다. 인코딩이 ‘bytes’나 ‘latin1’이 아니면 NumPy 버전 < 1.14에서 파일을 불러올 수 없습니다. 기본값은 ‘latin1’입니다.

  더 보기

  **[`save`](numpy.save.md#numpy.save "numpy.save")**
    배열을 NumPy `.npy` 형식의 바이너리 파일에 저장합니다.

  **[`savez`](numpy.savez.md#numpy.savez "numpy.savez")**
    여러 배열을 압축되지 않은 `.npz` 아카이브에 저장합니다.

  **[`savez_compressed`](numpy.savez_compressed.md#numpy.savez_compressed "numpy.savez_compressed")**
    여러 배열을 압축된 `.npz` 아카이브에 저장합니다.

  참고 사항

  *fmt* 매개변수(`%[flag]width[.precision]specifier`)에 대한 추가 설명:

  **플래그:**
    `-` : 왼쪽 정렬

    `+` : 결과 앞에 + 또는 -를 강제로 붙입니다.

    `0` : 공백 대신 0으로 숫자의 왼쪽을 채웁니다(너비 참고).

  **너비:**
    출력할 최소 문자 수입니다. 값의 문자 수가 더 많아도 잘리지 않습니다.

  **정밀도:**
    - 정수 지정자(예: `d,i,o,x`)의 경우 최소 자릿수입니다.
    - `e, E`와 `f` 지정자의 경우 소수점 뒤에 출력할 자릿수입니다.
    - `g`와 `G`의 경우 최대 유효 자릿수입니다.
    - `s`의 경우 최대 문자 수입니다.

  **지정자:**
    `c` : 문자

    `d` 또는 `i` : 부호 있는 십진 정수

    `e` 또는 `E` : `e` 또는 `E`를 사용하는 과학적 표기법.

    `f` : 십진 부동소수점

    `g,G` : `e,E`와 `f` 중 더 짧은 것을 사용

    `o` : 부호 있는 8진수

    `s` : 문자열

    `u` : 부호 없는 십진 정수

    `x,X` : 부호 없는 16진 정수

  `fmt`에 대한 이 설명은 완전하지 않습니다. 전체 명세는 [[1]](#r672d4d5b6143-1) 을 참고하세요.

  참고 문헌

  [[1](#id1)]

  [Format Specification Mini-Language](https://docs.python.org/library/string.html#format-specification-mini-language),
  Python Documentation.

  예제

  ```python
  >>> import numpy as np
  >>> x = y = z = np.arange(0.0,5.0,1.0)
  >>> np.savetxt('test.out', x, delimiter=',')   # X is an array
  >>> np.savetxt('test.out', (x,y,z))   # x,y,z equal sized 1D arrays
  >>> np.savetxt('test.out', x, fmt='%1.4e')   # use exponential notation
  ```
