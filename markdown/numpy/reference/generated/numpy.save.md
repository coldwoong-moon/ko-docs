<!-- 원문: https://numpy.org/doc/stable/reference/generated/numpy.save.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.save

**numpy.save(*file*, *arr*, *allow_pickle=True*)[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/lib/_npyio_impl.py#L504-L572)**
  배열을 NumPy `.npy` 형식의 바이너리 파일로 저장합니다.

  **매개변수:**
    **file : file, str, or pathlib.Path**
      데이터를 저장할 파일 또는 파일 이름입니다. file이 파일 객체이면 파일 이름은 바뀌지 않습니다. file이 문자열이나 Path이고 파일 이름에 `.npy` 확장자가 없으면 확장자를 덧붙입니다.

    **arr : array_like**
      저장할 배열 데이터입니다.

    **allow_pickle : bool, 선택 사항**
      Python 피클을 사용한 객체 배열 저장을 허용합니다. 피클을 허용하지 않는 이유로는 보안(피클된 데이터를 불러오면 임의의 코드가 실행될 수 있음)과 이식성(예를 들어 저장된 객체에 필요한 라이브러리가 없으면 다른 Python 설치 환경에서 피클된 객체를 불러오지 못할 수 있으며, 모든 피클 데이터가 Python 버전 사이에서 호환되는 것은 아님)이 있습니다. 기본값: True

  더 보기

  **[`savez`](numpy.savez.md#numpy.savez "numpy.savez")**
    여러 배열을 `.npz` 아카이브에 저장합니다.

  **[`savetxt`](numpy.savetxt.md#numpy.savetxt "numpy.savetxt"), [`load`](numpy.load.md#numpy.load "numpy.load")**

  참고 사항

  `.npy` 형식에 대한 설명은 [`numpy.lib.format`](https://numpy.org/doc/2.5/reference/generated/numpy.lib.format.html#numpy.lib.format "(numpyref에서)")을 참고하세요.

  파일에 저장하는 모든 데이터는 파일 끝에 덧붙습니다.

  예제

  ```python
  >>> import numpy as np
  ```

  ```python
  >>> from tempfile import TemporaryFile
  >>> outfile = TemporaryFile()
  ```

  ```python
  >>> x = np.arange(10)
  >>> np.save(outfile, x)
  ```

  ```python
  >>> _ = outfile.seek(0) # Only needed to simulate closing & reopening file
  >>> np.load(outfile)
  array([0, 1, 2, 3, 4, 5, 6, 7, 8, 9])
  ```

  ```python
  >>> with open('test.npy', 'wb') as f:
  ...     np.save(f, np.array([1, 2]))
  ...     np.save(f, np.array([1, 3]))
  >>> with open('test.npy', 'rb') as f:
  ...     a = np.load(f)
  ...     b = np.load(f)
  >>> print(a, b)
  # [1 2] [1 3]
  ```
