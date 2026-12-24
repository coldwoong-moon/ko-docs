<!-- 원문: https://numpy.org/doc/stable/user/how-to-io.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 파일 읽기와 쓰기

이 페이지에서는 흔한 용도를 다룹니다. 전체 입출력 루틴 모음은 [Input and output](https://numpy.org/doc/2.5/reference/routines.io.html#routines-io "(numpyref에서)")를 참고하세요.

## 텍스트와 [CSV](#csv) 파일 읽기

### 결측값이 없는 경우

[`numpy.loadtxt`](https://numpy.org/doc/2.5/reference/generated/numpy.loadtxt.html#numpy.loadtxt "(numpyref에서)")를 사용하세요.

### 결측값이 있는 경우

[`numpy.genfromtxt`](https://numpy.org/doc/2.5/reference/generated/numpy.genfromtxt.html#numpy.genfromtxt "(numpyref에서)")를 사용하세요.

[`numpy.genfromtxt`](https://numpy.org/doc/2.5/reference/generated/numpy.genfromtxt.html#numpy.genfromtxt "(numpyref에서)")는 다음 중 하나를 수행합니다.

- **결측값을 마스킹한** [마스크드 배열](https://numpy.org/doc/2.5/reference/maskedarray.generic.html#maskedarray-generic "(numpyref에서)")을 반환합니다(`usemask=True`인 경우).
- `filling_values`에 지정한 값(기본값은 float의 경우 `np.nan`, int의 경우 -1)으로 **결측값을 채웁니다**.

#### 공백이 아닌 구분자를 사용하는 경우

```python
>>> with open("csv.txt", "r") as f:
...     print(f.read())
1, 2, 3
4,, 6
7, 8, 9
```

##### 마스크드 배열 출력

```python
>>> np.genfromtxt("csv.txt", delimiter=",", usemask=True)
masked_array(
  data=[[1.0, 2.0, 3.0],
        [4.0, --, 6.0],
        [7.0, 8.0, 9.0]],
  mask=[[False, False, False],
        [False,  True, False],
        [False, False, False]],
  fill_value=1e+20)
```

##### 배열 출력

```python
>>> np.genfromtxt("csv.txt", delimiter=",")
array([[ 1.,  2.,  3.],
       [ 4., nan,  6.],
       [ 7.,  8.,  9.]])
```

##### 배열 출력, 채우기 값 지정

```python
>>> np.genfromtxt("csv.txt", delimiter=",", dtype=np.int8, filling_values=99)
array([[ 1,  2,  3],
       [ 4, 99,  6],
       [ 7,  8,  9]], dtype=int8)
```

#### 공백으로 구분된 경우

[`numpy.genfromtxt`](https://numpy.org/doc/2.5/reference/generated/numpy.genfromtxt.html#numpy.genfromtxt "(numpyref에서)")는 다음과 같은 경우 결측값이 있는 공백 구분 데이터 파일도 파싱할 수 있습니다.

- **각 필드의 폭이 고정된 경우**: 폭을 *delimiter* 인수로 사용합니다.:

  ```python
  # File with width=4. The data does not have to be justified (for example,
  # the 2 in row 1), the last column can be less than width (for example, the 6
  # in row 2), and no delimiting character is required (for instance 8888 and 9
  # in row 3)

  >>> with open("fixedwidth.txt", "r") as f:
  ...    data = (f.read())
  >>> print(data)
  1   2      3
  44      6
  7   88889

  # Showing spaces as ^
  >>> print(data.replace(" ","^"))
  1^^^2^^^^^^3
  44^^^^^^6
  7^^^88889

  >>> np.genfromtxt("fixedwidth.txt", delimiter=4)
  array([[1.000e+00, 2.000e+00, 3.000e+00],
         [4.400e+01,       nan, 6.000e+00],
         [7.000e+00, 8.888e+03, 9.000e+00]])
  ```
- **특수한 값(예: “x”)이 빠진 필드를 나타내는 경우**: 그 값을 *missing_values* 인수로 사용합니다.

  ```python
  >>> with open("nan.txt", "r") as f:
  ...     print(f.read())
  1 2 3
  44 x 6
  7  8888 9
  ```

  ```python
  >>> np.genfromtxt("nan.txt", missing_values="x")
  array([[1.000e+00, 2.000e+00, 3.000e+00],
         [4.400e+01,       nan, 6.000e+00],
         [7.000e+00, 8.888e+03, 9.000e+00]])
  ```
- **결측값이 있는 행을 건너뛰려는 경우**: *invalid_raise=False*로 설정합니다.

  ```python
  >>> with open("skip.txt", "r") as f:
  ...     print(f.read())
  1 2   3
  44    6
  7 888 9
  ```

  ```python
  >>> np.genfromtxt("skip.txt", invalid_raise=False)
  __main__:1: ConversionWarning: Some errors were detected !
      Line #2 (got 2 columns instead of 3)
  array([[  1.,   2.,   3.],
         [  7., 888.,   9.]])
  ```
- **구분자로 쓰인 공백 문자가 결측 데이터를 나타내는 공백과 다른 경우**. 예를 들어 열이 `\t`로 구분되어 있으면, 하나 이상의 스페이스로 이루어진 결측 데이터가 인식됩니다.:

  ```python
  >>> with open("tabs.txt", "r") as f:
  ...    data = (f.read())
  >>> print(data)
  1       2       3
  44              6
  7       888     9

  # Tabs vs. spaces
  >>> print(data.replace("\t","^"))
  1^2^3
  44^ ^6
  7^888^9

  >>> np.genfromtxt("tabs.txt", delimiter="\t", missing_values=" +")
  array([[  1.,   2.,   3.],
         [ 44.,  nan,   6.],
         [  7., 888.,   9.]])
  ```

## .npy 또는 .npz 형식의 파일 읽기

선택지는 다음과 같습니다.

- [`numpy.load`](https://numpy.org/doc/2.5/reference/generated/numpy.load.html#numpy.load "(numpyref에서)")를 사용합니다. 이 함수는 [`numpy.save`](https://numpy.org/doc/2.5/reference/generated/numpy.save.html#numpy.save "(numpyref에서)"), [`numpy.savez`](https://numpy.org/doc/2.5/reference/generated/numpy.savez.html#numpy.savez "(numpyref에서)"), [`numpy.savez_compressed`](https://numpy.org/doc/2.5/reference/generated/numpy.savez_compressed.html#numpy.savez_compressed "(numpyref에서)") 중 어느 것으로 생성한 파일이든 읽을 수 있습니다.
- 메모리 매핑을 사용합니다. [`numpy.lib.format.open_memmap`](https://numpy.org/doc/2.5/reference/generated/numpy.lib.format.open_memmap.html#numpy.lib.format.open_memmap "(numpyref에서)")을 참고하세요.

## NumPy로 다시 읽을 파일에 쓰기

### 바이너리

[`numpy.save`](https://numpy.org/doc/2.5/reference/generated/numpy.save.html#numpy.save "(numpyref에서)")를 사용하고, 여러 배열을 저장하려면 [`numpy.savez`](https://numpy.org/doc/2.5/reference/generated/numpy.savez.html#numpy.savez "(numpyref에서)")나 [`numpy.savez_compressed`](https://numpy.org/doc/2.5/reference/generated/numpy.savez_compressed.html#numpy.savez_compressed "(numpyref에서)")를 사용하세요.

[보안과 이식성](#how-to-io-pickle-file)을 위해, 피클링이 필요한 Python 객체가 dtype에 들어 있지 않다면 `allow_pickle=False`로 설정하세요.

마스크드 배열은 `현재 저장할 수 없으며`, 다른 임의의 배열 서브클래스도 마찬가지입니다.

### 사람이 읽을 수 있는 형식

[`numpy.save`](https://numpy.org/doc/2.5/reference/generated/numpy.save.html#numpy.save "(numpyref에서)")와 [`numpy.savez`](https://numpy.org/doc/2.5/reference/generated/numpy.savez.html#numpy.savez "(numpyref에서)")는 바이너리 파일을 만듭니다. **사람이 읽을 수 있는 파일을 쓰려면** [`numpy.savetxt`](https://numpy.org/doc/2.5/reference/generated/numpy.savetxt.html#numpy.savetxt "(numpyref에서)")를 사용하세요. 배열은 1차원 또는 2차원만 가능하며, 여러 파일을 위한 `savetxtz`는 없습니다.

### 큰 배열

[큰 배열 쓰기와 읽기](#how-to-io-large-arrays)를 참고하세요.

## 임의 형식의 바이너리 파일(“바이너리 블롭”) 읽기

[구조화된 배열](basics.rec.md)을 사용하세요.

**예제:**

`.wav` 파일 헤더는 실제 사운드 데이터 `data_size`바이트 앞에 오는 44바이트 블록입니다:

```python
chunk_id         "RIFF"
chunk_size       4-byte unsigned little-endian integer
format           "WAVE"
fmt_id           "fmt "
fmt_size         4-byte unsigned little-endian integer
audio_fmt        2-byte unsigned little-endian integer
num_channels     2-byte unsigned little-endian integer
sample_rate      4-byte unsigned little-endian integer
byte_rate        4-byte unsigned little-endian integer
block_align      2-byte unsigned little-endian integer
bits_per_sample  2-byte unsigned little-endian integer
data_id          "data"
data_size        4-byte unsigned little-endian integer
```

NumPy 구조화된 dtype으로 나타낸 `.wav` 파일 헤더는 다음과 같습니다:

```python
wav_header_dtype = np.dtype([
    ("chunk_id", (bytes, 4)), # flexible-sized scalar type, item size 4
    ("chunk_size", "<u4"),    # little-endian unsigned 32-bit integer
    ("format", "S4"),         # 4-byte string, alternate spelling of (bytes, 4)
    ("fmt_id", "S4"),
    ("fmt_size", "<u4"),
    ("audio_fmt", "<u2"),     #
    ("num_channels", "<u2"),  # .. more of the same ...
    ("sample_rate", "<u4"),   #
    ("byte_rate", "<u4"),
    ("block_align", "<u2"),
    ("bits_per_sample", "<u2"),
    ("data_id", "S4"),
    ("data_size", "<u4"),
    #
    # the sound data itself cannot be represented here:
    # it does not have a fixed size
])

header = np.fromfile(f, dtype=wave_header_dtype, count=1)[0]
```

이 `.wav` 예제는 설명을 위한 것입니다. 실제로 `.wav` 파일을 읽으려면 Python의 내장 모듈 [`wave`](../../python/library/wave.md#module-wave "(in Python v3.15)")를 사용하세요.

(Pauli Virtanen의 advanced_numpy에서 각색, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) 라이선스.)

## 큰 배열 쓰기와 읽기

**메모리에 담기에 너무 큰 배열**은 메모리 매핑을 사용해 일반적인 메모리 내 배열처럼 다룰 수 있습니다.

- `numpy.ndarray.tofile`이나 `numpy.ndarray.tobytes`로 쓴 원시 배열 데이터는 `numpy.memmap`으로 읽을 수 있습니다:

  ```python
  array = numpy.memmap("mydata/myarray.arr", mode="r", dtype=np.int16, shape=(1024, 1024))
  ```
- [`numpy.save`](https://numpy.org/doc/2.5/reference/generated/numpy.save.html#numpy.save "(numpyref에서)")로 출력한(즉 numpy 형식을 사용한) 파일은 `mmap_mode` 키워드 인수와 함께 [`numpy.load`](https://numpy.org/doc/2.5/reference/generated/numpy.load.html#numpy.load "(numpyref에서)")를 사용해 읽을 수 있습니다:

  ```python
  large_array[some_slice] = np.load("path/to/small_array", mmap_mode="r")
  ```

메모리 매핑에는 데이터 청킹이나 압축 같은 기능이 없습니다. NumPy와 함께 사용할 수 있는 더 완전한 기능의 형식과 라이브러리는 다음과 같습니다.

- **HDF5**: [h5py](https://www.h5py.org/) 또는 [PyTables](https://www.pytables.org/).
- **Zarr**: [여기](https://zarr.readthedocs.io/en/stable/tutorial.html#reading-and-writing-data).
- **NetCDF**: `scipy.io.netcdf_file`.

memmap, Zarr, HDF5 사이의 장단점은 [pythonspeed.com](https://pythonspeed.com/articles/mmap-vs-zarr-hdf5/)을 참고하세요.

## 다른 (NumPy가 아닌) 도구에서 읽을 파일 쓰기

다른 도구와 **데이터를 교환하기** 위한 형식에는 HDF5, Zarr, NetCDF가 있습니다([큰 배열 쓰기와 읽기](#how-to-io-large-arrays) 참고).

## JSON 파일 쓰기와 읽기

NumPy 배열과 대부분의 NumPy 스칼라는 직접 [JSON으로 직렬화할 수](https://github.com/numpy/numpy/issues/12481) **없습니다**. 대신 NumPy 타입을 위한 사용자 정의 [`json.JSONEncoder`](../../python/library/json.md#json.JSONEncoder "(in Python v3.15)")를 사용하세요. 이는 즐겨 쓰는 검색 엔진으로 찾을 수 있습니다.

## 피클 파일을 사용해 저장/복원하기

가능하면 피하세요. [피클](../../python/library/pickle.md "(in Python v3.15)")은 오류가 있거나 악의적으로 구성된 데이터에 대해 안전하지 않습니다.

[`numpy.save`](https://numpy.org/doc/2.5/reference/generated/numpy.save.html#numpy.save "(numpyref에서)")와 [`numpy.load`](https://numpy.org/doc/2.5/reference/generated/numpy.load.html#numpy.load "(numpyref에서)")를 사용하세요. 배열 dtype에 Python 객체가 들어 있어 피클링이 필요한 경우가 아니라면 `allow_pickle=False`로 설정하세요.

[`numpy.load`](https://numpy.org/doc/2.5/reference/generated/numpy.load.html#numpy.load "(numpyref에서)")와 [`pickle`](../../python/library/pickle.md#module-pickle "(in Python v3.15)") 서브모듈은 NumPy 1.26으로 만든 파일의 언피클링도 지원합니다.

## pandas DataFrame을 NumPy 배열로 변환하기

`pandas.Series.to_numpy`를 참고하세요.

## [`tofile`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.tofile.html#numpy.ndarray.tofile "(numpyref에서)")과 [`fromfile`](https://numpy.org/doc/2.5/reference/generated/numpy.fromfile.html#numpy.fromfile "(numpyref에서)")을 사용해 저장/복원하기

일반적으로 [`numpy.save`](https://numpy.org/doc/2.5/reference/generated/numpy.save.html#numpy.save "(numpyref에서)")와 [`numpy.load`](https://numpy.org/doc/2.5/reference/generated/numpy.load.html#numpy.load "(numpyref에서)")를 사용하는 편이 좋습니다.

`numpy.ndarray.tofile`과 [`numpy.fromfile`](https://numpy.org/doc/2.5/reference/generated/numpy.fromfile.html#numpy.fromfile "(numpyref에서)")은 엔디언과 정밀도에 대한 정보를 잃으므로 임시 저장 외의 용도로는 적합하지 않습니다.
