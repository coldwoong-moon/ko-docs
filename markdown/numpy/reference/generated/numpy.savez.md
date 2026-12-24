<!-- 원문: https://numpy.org/doc/stable/reference/generated/numpy.savez.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.savez

**numpy.savez(*file*, args*, *allow_pickle=True*, *kwds*)[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/lib/_npyio_impl.py#L580-L673)**
  여러 배열을 압축되지 않은 `.npz` 형식의 단일 파일로 저장합니다.

  배열을 키워드 인수로 제공하면 출력 파일에 해당 이름으로 저장됩니다. `savez(fn, x=x, y=y)`.

  배열을 위치 인수로 지정하면, 즉 `savez(fn, x, y)`처럼 호출하면 이름은 *arr_0*, *arr_1* 등이 됩니다.

  **매개변수:**
    **file : file, str, or pathlib.Path**
      데이터를 저장할 파일 이름(문자열) 또는 열린 파일(파일류 객체)입니다. file이 문자열이나 Path이고 파일 이름에 `.npz` 확장자가 없으면 확장자를 덧붙입니다.

    **args : 인수, optional**
      파일에 저장할 배열입니다. 배열에 이름을 지정하려면 키워드 인수(아래의 *kwds* 참고)를 사용하세요. args로 지정한 배열의 이름은 “arr_0”, “arr_1” 등이 됩니다.

    **allow_pickle : bool, 선택 사항**
      Python 피클을 사용한 객체 배열 저장을 허용합니다. 피클을 허용하지 않는 이유로는 보안(피클된 데이터를 불러오면 임의의 코드가 실행될 수 있음)과 이식성(예를 들어 저장된 객체에 필요한 라이브러리가 없으면 다른 Python 설치 환경에서 피클된 객체를 불러오지 못할 수 있으며, 모든 피클 데이터가 Python 버전 사이에서 호환되는 것은 아님)이 있습니다. 기본값: True

    **kwds : 키워드 인수, optional**
      파일에 저장할 배열입니다. 각 배열은 해당 키워드 이름으로 출력 파일에 저장됩니다.

  **반환값:**
    **None**

  더 보기

  **[`save`](numpy.save.md#numpy.save "numpy.save")**
    단일 배열을 NumPy 형식의 바이너리 파일에 저장합니다.

  **[`savetxt`](numpy.savetxt.md#numpy.savetxt "numpy.savetxt")**
    배열을 일반 텍스트 파일로 저장합니다.

  **[`savez_compressed`](numpy.savez_compressed.md#numpy.savez_compressed "numpy.savez_compressed")**
    여러 배열을 압축된 `.npz` 아카이브에 저장합니다.

  참고 사항

  `.npz` 파일 형식은 포함된 변수의 이름을 딴 파일들의 zip 아카이브입니다. 아카이브는 압축되지 않으며, 아카이브의 각 파일에는 `.npy` 형식의 변수가 하나씩 들어 있습니다. `.npy` 형식에 대한 설명은 [`numpy.lib.format`](https://numpy.org/doc/2.5/reference/generated/numpy.lib.format.html#numpy.lib.format "(numpyref에서)")을 참고하세요.

  저장된 `.npz` 파일을 [`load`](numpy.load.md#numpy.load "numpy.load")로 열면 [`NpzFile`](https://numpy.org/doc/2.5/reference/generated/numpy.lib.npyio.NpzFile.html#numpy.lib.npyio.NpzFile "(numpyref에서)") 객체를 반환합니다. 이는 딕셔너리와 비슷한 객체로, (`.files` 어트리뷰트로) 배열의 목록과 배열 자체를 조회할 수 있습니다.

  *kwds*로 전달한 키는 ZIP 아카이브 안에서 파일 이름으로 사용됩니다. 따라서 키는 유효한 파일 이름이어야 합니다. 예를 들어 `/`로 시작하거나 `.`을 포함하는 키는 피하세요.

  키워드 인수로 변수의 이름을 지정할 때 변수 이름을 `file`로 지정할 수는 없습니다. 그렇게 하면 `savez` 호출에서 `file` 인수가 두 번 정의되기 때문입니다.

  예제

  ```python
  >>> import numpy as np
  >>> from tempfile import TemporaryFile
  >>> outfile = TemporaryFile()
  >>> x = np.arange(10)
  >>> y = np.sin(x)
  ```

  [`savez`](#numpy.savez "numpy.savez")를 *args와 함께 사용하면 배열이 기본 이름으로 저장됩니다.

  ```python
  >>> np.savez(outfile, x, y)
  >>> _ = outfile.seek(0) # Only needed to simulate closing & reopening file
  >>> npzfile = np.load(outfile)
  >>> npzfile.files
  ['arr_0', 'arr_1']
  >>> npzfile['arr_0']
  array([0, 1, 2, 3, 4, 5, 6, 7, 8, 9])
  ```

  [`savez`](#numpy.savez "numpy.savez")를 **kwds와 함께 사용하면 배열이 키워드 이름으로 저장됩니다.

  ```python
  >>> outfile = TemporaryFile()
  >>> np.savez(outfile, x=x, y=y)
  >>> _ = outfile.seek(0)
  >>> npzfile = np.load(outfile)
  >>> sorted(npzfile.files)
  ['x', 'y']
  >>> npzfile['x']
  array([0, 1, 2, 3, 4, 5, 6, 7, 8, 9])
  ```
