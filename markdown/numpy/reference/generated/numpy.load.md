<!-- 원문: https://numpy.org/doc/stable/reference/generated/numpy.load.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.load

**numpy.load(*file*, *mmap_mode=None*, *allow_pickle=False*, *fix_imports=True*, *encoding='ASCII'*, *, *max_header_size=10000*)[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/lib/_npyio_impl.py#L311-L497)**
  `.npy`, `.npz` 또는 피클된 파일에서 배열이나 피클된 객체를 불러옵니다.

  경고

  객체 배열이 들어 있는 파일을 불러올 때는 `pickle` 모듈을 사용하는데, 이 모듈은 잘못되었거나 악의적으로 만들어진 데이터에 대해 안전하지 않습니다. 신뢰할 수 없는 출처를 더 안전하게 처리하려면, 객체 배열이 없다고 알려진 데이터를 불러올 때 `allow_pickle=False`를 전달하는 것을 고려하세요.

  **매개변수:**
    **file : file-like object, string, or pathlib.Path**
      읽을 파일입니다. 파일류 객체는 `seek()`와 `read()` 메서드를 지원해야 하며 항상 바이너리 모드로 열려 있어야 합니다. 피클된 파일의 경우 파일류 객체가 `readline()` 메서드도 지원해야 합니다.

    **mmap_mode : {None, ‘r+’, ‘r’, ‘w+’, ‘c’}, optional**
      None이 아니면 주어진 모드를 사용해 파일을 메모리 매핑합니다(모드에 대한 자세한 설명은 [`numpy.memmap`](https://numpy.org/doc/2.5/reference/generated/numpy.memmap.html#numpy.memmap "(numpyref에서)")을 참고하세요). 메모리 매핑된 배열은 디스크에 유지됩니다. 하지만 다른 ndarray처럼 접근하고 슬라이싱할 수 있습니다. 메모리 매핑은 파일 전체를 메모리로 읽어 들이지 않고 큰 파일의 작은 조각에 접근할 때 특히 유용합니다.

    **allow_pickle : bool, 선택 사항**
      npy 파일에 저장된 피클된 객체 배열을 불러오도록 허용합니다. 피클을 허용하지 않는 이유 중 하나는 보안입니다. 피클된 데이터를 불러오면 임의의 코드가 실행될 수 있기 때문입니다. 피클을 허용하지 않으면 객체 배열을 불러오는 데 실패합니다. 기본값: False

    **fix_imports : bool, 선택 사항**
      Python 2에서 생성한 피클 파일을 불러올 때만 유용하며, 여기에는 객체 배열이 들어 있는 npy/npz 파일도 포함됩니다. *fix_imports*가 True이면 pickle은 옛 Python 2 이름을 Python 3에서 사용하는 새 이름으로 매핑하려고 시도합니다.

    **encoding : str, optional**
      Python 2 문자열을 읽을 때 사용할 인코딩입니다. Python 2에서 생성한 피클 파일을 불러올 때만 유용하며, 여기에는 객체 배열이 들어 있는 npy/npz 파일도 포함됩니다. ‘latin1’, ‘ASCII’, ‘bytes’ 이외의 값은 수치 데이터를 손상시킬 수 있으므로 허용되지 않습니다. 기본값: ‘ASCII’

    **max_header_size : int, optional**
      허용되는 헤더의 최대 크기입니다. 큰 헤더는 안전하게 불러올 수 없을 수 있으므로 더 큰 값을 명시적으로 전달해야 합니다. 자세한 내용은 [`ast.literal_eval`](../../../python/library/ast.md#ast.literal_eval "(in Python v3.15)")을 참고하세요. *allow_pickle*을 전달하면 이 옵션은 무시됩니다. 이 경우 파일은 정의상 신뢰할 수 있으므로 제한이 필요하지 않습니다.

  **반환값:**
    **result : 배열, 튜플, 딕셔너리 등**
      파일에 저장된 데이터입니다. `.npz` 파일의 경우 파일 디스크립터 누수를 막으려면 반환된 NpzFile 클래스의 인스턴스를 닫아야 합니다.

  **발생하는 예외:**
    **OSError**
      입력 파일이 존재하지 않거나 읽을 수 없는 경우.

    **UnpicklingError**
      `allow_pickle=True`이지만 파일을 피클로 불러올 수 없는 경우.

    **ValueError**
      파일에 객체 배열이 들어 있지만 `allow_pickle=False`가 주어진 경우.

    **EOFError**
      같은 파일 핸들에 대해 `np.load`를 여러 번 호출할 때 모든 데이터를 이미 읽은 경우

  더 보기

  **[`save`](numpy.save.md#numpy.save "numpy.save"), [`savez`](numpy.savez.md#numpy.savez "numpy.savez"), [`savez_compressed`](numpy.savez_compressed.md#numpy.savez_compressed "numpy.savez_compressed"), [`loadtxt`](numpy.loadtxt.md#numpy.loadtxt "numpy.loadtxt")**

  **[`memmap`](https://numpy.org/doc/2.5/reference/generated/numpy.memmap.html#numpy.memmap "(numpyref에서)")**
    디스크의 파일에 저장된 배열에 대한 메모리 맵을 만듭니다.

  **[`lib.format.open_memmap`](https://numpy.org/doc/2.5/reference/generated/numpy.lib.format.open_memmap.html#numpy.lib.format.open_memmap "(numpyref에서)")**
    메모리 매핑된 `.npy` 파일을 만들거나 불러옵니다.

  참고 사항

  - 파일에 피클 데이터가 들어 있으면 피클에 저장된 객체를 그대로 반환합니다.
  - 파일이 `.npy` 파일이면 배열 하나를 반환합니다.
  - 파일이 `.npz` 파일이면 아카이브의 각 파일마다 하나씩 `{filename: array}` 키-값 쌍을 담은 딕셔너리류 객체를 반환합니다.
  - 파일이 `.npz` 파일이면 반환값은 open 함수와 비슷한 방식으로 컨텍스트 관리자 프로토콜을 지원합니다:

    ```python
    with load('foo.npz') as data:
        a = data['a']
    ```

    ‘with’ 블록을 빠져나올 때 내부의 파일 디스크립터가 닫힙니다.

  예제

  ```python
  >>> import numpy as np
  ```

  데이터를 디스크에 저장하고 다시 불러옵니다:

  ```python
  >>> np.save('/tmp/123', np.array([[1, 2, 3], [4, 5, 6]]))
  >>> np.load('/tmp/123.npy')
  array([[1, 2, 3],
         [4, 5, 6]])
  ```

  압축된 데이터를 디스크에 저장하고 다시 불러옵니다:

  ```python
  >>> a=np.array([[1, 2, 3], [4, 5, 6]])
  >>> b=np.array([1, 2])
  >>> np.savez('/tmp/123.npz', a=a, b=b)
  >>> data = np.load('/tmp/123.npz')
  >>> data['a']
  array([[1, 2, 3],
         [4, 5, 6]])
  >>> data['b']
  array([1, 2])
  >>> data.close()
  ```

  저장된 배열을 메모리 매핑한 다음 디스크에서 직접 두 번째 행에 접근합니다:

  ```python
  >>> X = np.load('/tmp/123.npy', mmap_mode='r')
  >>> X[1, :]
  memmap([4, 5, 6])
  ```
