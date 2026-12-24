<!-- 원문: https://numpy.org/doc/stable/reference/routines.io.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 입력과 출력

## NumPy 바이너리 파일(npy, npz)

|  |  |
| --- | --- |
| [`load`](https://numpy.org/doc/2.5/reference/generated/numpy.load.html#numpy.load "(numpyref에서)")(file[, mmap_mode, allow_pickle, ...]) | `.npy`, `.npz` 또는 피클된 파일에서 배열이나 피클된 객체를 불러옵니다. |
| [`save`](https://numpy.org/doc/2.5/reference/generated/numpy.save.html#numpy.save "(numpyref에서)")(file, arr[, allow_pickle]) | 배열을 NumPy `.npy` 형식의 바이너리 파일로 저장합니다. |
| [`savez`](https://numpy.org/doc/2.5/reference/generated/numpy.savez.html#numpy.savez "(numpyref에서)")(file, *args[, allow_pickle]) | 여러 배열을 압축되지 않은 `.npz` 형식의 단일 파일로 저장합니다. |
| [`savez_compressed`](https://numpy.org/doc/2.5/reference/generated/numpy.savez_compressed.html#numpy.savez_compressed "(numpyref에서)")(file, *args[, allow_pickle]) | 여러 배열을 압축된 `.npz` 형식의 단일 파일로 저장합니다. |
| [`lib.npyio.NpzFile`](https://numpy.org/doc/2.5/reference/generated/numpy.lib.npyio.NpzFile.html#numpy.lib.npyio.NpzFile "(numpyref에서)")(fid) | 생성할 때 제공한 zip 아카이브 안의 파일을 지연 로딩하는 딕셔너리류 객체입니다. |

이러한 바이너리 파일 종류의 형식은 [`numpy.lib.format`](https://numpy.org/doc/2.5/reference/generated/numpy.lib.format.html#numpy.lib.format "(numpyref에서)")에 문서화되어 있습니다

## 텍스트 파일

|  |  |
| --- | --- |
| [`loadtxt`](https://numpy.org/doc/2.5/reference/generated/numpy.loadtxt.html#numpy.loadtxt "(numpyref에서)")(fname[, dtype, comments, delimiter, ...]) | 텍스트 파일에서 데이터를 불러옵니다. |
| [`savetxt`](https://numpy.org/doc/2.5/reference/generated/numpy.savetxt.html#numpy.savetxt "(numpyref에서)")(fname, X[, fmt, delimiter, newline, ...]) | 배열을 텍스트 파일로 저장합니다. |
| [`genfromtxt`](https://numpy.org/doc/2.5/reference/generated/numpy.genfromtxt.html#numpy.genfromtxt "(numpyref에서)")(fname[, dtype, comments, ...]) | 누락된 값을 지정한 대로 처리하면서 텍스트 파일에서 데이터를 불러옵니다. |
| [`fromregex`](https://numpy.org/doc/2.5/reference/generated/numpy.fromregex.html#numpy.fromregex "(numpyref에서)")(file, regexp, dtype[, encoding]) | 정규 표현식 파싱을 사용하여 텍스트 파일에서 배열을 구성합니다. |
| [`fromstring`](https://numpy.org/doc/2.5/reference/generated/numpy.fromstring.html#numpy.fromstring "(numpyref에서)")(string[, dtype, count, like]) | 문자열 안의 텍스트 데이터로 초기화한 새 1차원 배열입니다. |
| [`ndarray.tofile`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.tofile.html#numpy.ndarray.tofile "(numpyref에서)")(fid, /[, sep, format]) | 배열을 텍스트 또는 바이너리(기본값)로 파일에 씁니다. |
| [`ndarray.tolist`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.tolist.html#numpy.ndarray.tolist "(numpyref에서)")() | 배열을 Python 스칼라의 `a.ndim`단계 깊이 중첩 리스트로 반환합니다. |

## 원시 바이너리 파일

|  |  |
| --- | --- |
| [`fromfile`](https://numpy.org/doc/2.5/reference/generated/numpy.fromfile.html#numpy.fromfile "(numpyref에서)")(file[, dtype, count, sep, offset, like]) | 텍스트 또는 바이너리 파일의 데이터에서 배열을 구성합니다. |
| [`ndarray.tofile`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.tofile.html#numpy.ndarray.tofile "(numpyref에서)")(fid, /[, sep, format]) | 배열을 텍스트 또는 바이너리(기본값)로 파일에 씁니다. |

## 문자열 형식 지정

|  |  |
| --- | --- |
| [`array2string`](https://numpy.org/doc/2.5/reference/generated/numpy.array2string.html#numpy.array2string "(numpyref에서)")(a[, max_line_width, precision, ...]) | 배열의 문자열 표현을 반환합니다. |
| [`array_repr`](https://numpy.org/doc/2.5/reference/generated/numpy.array_repr.html#numpy.array_repr "(numpyref에서)")(arr[, max_line_width, precision, ...]) | 배열의 문자열 표현을 반환합니다. |
| [`array_str`](https://numpy.org/doc/2.5/reference/generated/numpy.array_str.html#numpy.array_str "(numpyref에서)")(a[, max_line_width, precision, ...]) | 배열에 있는 데이터의 문자열 표현을 반환합니다. |
| [`format_float_positional`](https://numpy.org/doc/2.5/reference/generated/numpy.format_float_positional.html#numpy.format_float_positional "(numpyref에서)")(x[, precision, ...]) | 부동소수점 스칼라를 위치 표기법의 십진 문자열로 형식화합니다. |
| [`format_float_scientific`](https://numpy.org/doc/2.5/reference/generated/numpy.format_float_scientific.html#numpy.format_float_scientific "(numpyref에서)")(x[, precision, ...]) | 부동소수점 스칼라를 과학적 표기법의 십진 문자열로 형식화합니다. |

## 메모리 매핑 파일

|  |  |
| --- | --- |
| [`memmap`](https://numpy.org/doc/2.5/reference/generated/numpy.memmap.html#numpy.memmap "(numpyref에서)")(filename[, dtype, mode, offset, ...]) | 디스크의 *바이너리* 파일에 저장된 배열에 대한 메모리 맵을 생성합니다. |
| [`lib.format.open_memmap`](https://numpy.org/doc/2.5/reference/generated/numpy.lib.format.open_memmap.html#numpy.lib.format.open_memmap "(numpyref에서)")(filename[, mode, ...]) | .npy 파일을 메모리 매핑된 배열로 엽니다. |

## 텍스트 형식 지정 옵션

텍스트 형식 지정 설정은 [`컨텍스트 변수`](../../python/library/contextvars.md#module-contextvars "(in Python v3.15)")로 유지되므로 서로 다른 스레드나 비동기 태스크가 독립적인 구성을 가질 수 있습니다. 자세한 내용은 [스레드 안전성](thread_safety.md#thread-safety)를 참고하세요.

|  |  |
| --- | --- |
| [`set_printoptions`](https://numpy.org/doc/2.5/reference/generated/numpy.set_printoptions.html#numpy.set_printoptions "(numpyref에서)")([precision, threshold, ...]) | 출력 옵션을 설정합니다. |
| [`get_printoptions`](https://numpy.org/doc/2.5/reference/generated/numpy.get_printoptions.html#numpy.get_printoptions "(numpyref에서)")() | 현재 출력 옵션을 반환합니다. |
| [`printoptions`](https://numpy.org/doc/2.5/reference/generated/numpy.printoptions.html#numpy.printoptions "(numpyref에서)")(*args, **kwargs) | 출력 옵션을 설정하기 위한 컨텍스트 관리자입니다. |

## n진법 표현

|  |  |
| --- | --- |
| [`binary_repr`](https://numpy.org/doc/2.5/reference/generated/numpy.binary_repr.html#numpy.binary_repr "(numpyref에서)")(num[, width]) | 입력 숫자의 이진 표현을 문자열로 반환합니다. |
| [`base_repr`](https://numpy.org/doc/2.5/reference/generated/numpy.base_repr.html#numpy.base_repr "(numpyref에서)")(number[, base, padding]) | 주어진 진법 체계로 숫자의 문자열 표현을 반환합니다. |

## 데이터 소스

|  |  |
| --- | --- |
| [`lib.npyio.DataSource`](https://numpy.org/doc/2.5/reference/generated/numpy.lib.npyio.DataSource.html#numpy.lib.npyio.DataSource "(numpyref에서)")([destpath]) | 일반적인 데이터 소스 파일입니다(file, http, ftp, ...). |

## 바이너리 형식 설명

|  |  |
| --- | --- |
| [`lib.format`](https://numpy.org/doc/2.5/reference/generated/numpy.lib.format.html#numpy.lib.format "(numpyref에서)") | 바이너리 직렬화 |
