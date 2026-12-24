<!-- 원문: https://numpy.org/doc/stable/reference/routines.array-creation.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 배열 생성 루틴

더 보기

[배열 생성](../user/basics.creation.md#arrays-creation)

## 형상이나 값에서 생성

|  |  |
| --- | --- |
| [`empty`](https://numpy.org/doc/2.5/reference/generated/numpy.empty.html#numpy.empty "(numpyref에서)")(shape[, dtype, order, device, like]) | 주어진 형상과 타입의 새 배열을 항목을 초기화하지 않고 반환합니다. |
| [`empty_like`](https://numpy.org/doc/2.5/reference/generated/numpy.empty_like.html#numpy.empty_like "(numpyref에서)")(prototype, /[, dtype, order, ...]) | 주어진 배열과 형상 및 타입이 같은 새 배열을 반환합니다. |
| [`eye`](https://numpy.org/doc/2.5/reference/generated/numpy.eye.html#numpy.eye "(numpyref에서)")(N[, M, k, dtype, order, device, like]) | 대각선에는 1이, 나머지에는 0이 있는 2차원 배열을 반환합니다. |
| [`identity`](https://numpy.org/doc/2.5/reference/generated/numpy.identity.html#numpy.identity "(numpyref에서)")(n[, dtype, like]) | 항등 배열을 반환합니다. |
| [`ones`](https://numpy.org/doc/2.5/reference/generated/numpy.ones.html#numpy.ones "(numpyref에서)")(shape[, dtype, order, device, like]) | 주어진 형상과 타입의 새 배열을 1로 채워 반환합니다. |
| [`ones_like`](https://numpy.org/doc/2.5/reference/generated/numpy.ones_like.html#numpy.ones_like "(numpyref에서)")(a[, dtype, order, subok, shape, ...]) | 주어진 배열과 형상 및 타입이 같고 1로 채워진 배열을 반환합니다. |
| [`zeros`](https://numpy.org/doc/2.5/reference/generated/numpy.zeros.html#numpy.zeros "(numpyref에서)")(shape[, dtype, order, device, like]) | 주어진 형상과 타입의 새 배열을 0으로 채워 반환합니다. |
| [`zeros_like`](https://numpy.org/doc/2.5/reference/generated/numpy.zeros_like.html#numpy.zeros_like "(numpyref에서)")(a[, dtype, order, subok, shape, ...]) | 주어진 배열과 형상 및 타입이 같고 0으로 채워진 배열을 반환합니다. |
| [`full`](https://numpy.org/doc/2.5/reference/generated/numpy.full.html#numpy.full "(numpyref에서)")(shape, fill_value[, dtype, order, ...]) | 주어진 형상과 타입의 새 배열을 *fill_value*로 채워 반환합니다. |
| [`full_like`](https://numpy.org/doc/2.5/reference/generated/numpy.full_like.html#numpy.full_like "(numpyref에서)")(a, fill_value[, dtype, order, ...]) | 주어진 배열과 형상 및 타입이 같고 값이 채워진 배열을 반환합니다. |

## 기존 데이터에서 생성

|  |  |
| --- | --- |
| [`array`](https://numpy.org/doc/2.5/reference/generated/numpy.array.html#numpy.array "(numpyref에서)")(object[, dtype, copy, order, subok, ...]) | 배열을 생성합니다. |
| [`asarray`](https://numpy.org/doc/2.5/reference/generated/numpy.asarray.html#numpy.asarray "(numpyref에서)")(a[, dtype, order, device, copy, like]) | 입력을 배열로 변환합니다. |
| [`asanyarray`](https://numpy.org/doc/2.5/reference/generated/numpy.asanyarray.html#numpy.asanyarray "(numpyref에서)")(a[, dtype, order, device, copy, like]) | 입력을 ndarray로 변환하되, ndarray 서브클래스는 그대로 통과시킵니다. |
| [`ascontiguousarray`](https://numpy.org/doc/2.5/reference/generated/numpy.ascontiguousarray.html#numpy.ascontiguousarray "(numpyref에서)")(a[, dtype, like]) | 메모리에서 연속된 배열(ndim >= 1)을 반환합니다(C 순서). |
| [`asmatrix`](https://numpy.org/doc/2.5/reference/generated/numpy.asmatrix.html#numpy.asmatrix "(numpyref에서)")(data[, dtype]) | 입력을 행렬로 해석합니다. |
| [`astype`](https://numpy.org/doc/2.5/reference/generated/numpy.astype.html#numpy.astype "(numpyref에서)")(x, dtype, /, *[, copy, device]) | 배열을 지정한 데이터 타입으로 복사합니다. |
| [`copy`](https://numpy.org/doc/2.5/reference/generated/numpy.copy.html#numpy.copy "(numpyref에서)")(a[, order, subok]) | 주어진 객체의 배열 사본을 반환합니다. |
| [`frombuffer`](https://numpy.org/doc/2.5/reference/generated/numpy.frombuffer.html#numpy.frombuffer "(numpyref에서)")(buffer[, dtype, count, offset, like]) | 버퍼를 1차원 배열로 해석합니다. |
| [`from_dlpack`](https://numpy.org/doc/2.5/reference/generated/numpy.from_dlpack.html#numpy.from_dlpack "(numpyref에서)")(x, /, *[, device, copy]) | `__dlpack__` 프로토콜을 구현하는 객체에서 NumPy 배열을 생성합니다. |
| [`fromfile`](https://numpy.org/doc/2.5/reference/generated/numpy.fromfile.html#numpy.fromfile "(numpyref에서)")(file[, dtype, count, sep, offset, like]) | 텍스트 또는 바이너리 파일의 데이터에서 배열을 구성합니다. |
| [`fromfunction`](https://numpy.org/doc/2.5/reference/generated/numpy.fromfunction.html#numpy.fromfunction "(numpyref에서)")(function, shape, *[, dtype, like]) | 각 좌표에 대해 함수를 실행하여 배열을 구성합니다. |
| [`fromiter`](https://numpy.org/doc/2.5/reference/generated/numpy.fromiter.html#numpy.fromiter "(numpyref에서)")(iter, dtype[, count, like]) | 이터러블 객체에서 새 1차원 배열을 생성합니다. |
| [`fromstring`](https://numpy.org/doc/2.5/reference/generated/numpy.fromstring.html#numpy.fromstring "(numpyref에서)")(string[, dtype, count, like]) | 문자열 안의 텍스트 데이터로 초기화한 새 1차원 배열입니다. |
| [`loadtxt`](https://numpy.org/doc/2.5/reference/generated/numpy.loadtxt.html#numpy.loadtxt "(numpyref에서)")(fname[, dtype, comments, delimiter, ...]) | 텍스트 파일에서 데이터를 불러옵니다. |

## 레코드 배열 생성

참고

레코드 배열에 대해서는 [레코드 배열](arrays.classes.md#arrays-classes-rec)를 참고하세요.

|  |  |
| --- | --- |
| [`rec.array`](https://numpy.org/doc/2.5/reference/generated/numpy.rec.array.html#numpy.rec.array "(numpyref에서)")(obj[, dtype, shape, offset, ...]) | 매우 다양한 객체에서 레코드 배열을 구성합니다. |
| [`rec.fromarrays`](https://numpy.org/doc/2.5/reference/generated/numpy.rec.fromarrays.html#numpy.rec.fromarrays "(numpyref에서)")(arrayList[, dtype, shape, ...]) | 배열의 (평탄한) 리스트에서 레코드 배열을 생성합니다 |
| [`rec.fromrecords`](https://numpy.org/doc/2.5/reference/generated/numpy.rec.fromrecords.html#numpy.rec.fromrecords "(numpyref에서)")(recList[, dtype, shape, ...]) | 텍스트 형식의 레코드 리스트에서 recarray를 생성합니다. |
| [`rec.fromstring`](https://numpy.org/doc/2.5/reference/generated/numpy.rec.fromstring.html#numpy.rec.fromstring "(numpyref에서)")(datastring[, dtype, shape, ...]) | 바이너리 데이터에서 레코드 배열을 생성합니다 |
| [`rec.fromfile`](https://numpy.org/doc/2.5/reference/generated/numpy.rec.fromfile.html#numpy.rec.fromfile "(numpyref에서)")(fd[, dtype, shape, offset, ...]) | 바이너리 파일 데이터에서 배열을 생성합니다 |

## 문자 배열 생성([`numpy.char`](routines.char.md#module-numpy.char "numpy.char"))

참고

[`numpy.char`](routines.char.md#module-numpy.char "numpy.char")는 문자 배열을 생성하는 데 사용됩니다.

|  |  |
| --- | --- |
| [`char.array`](https://numpy.org/doc/2.5/reference/generated/numpy.char.array.html#numpy.char.array "(numpyref에서)")(obj[, itemsize, copy, unicode, order]) | [`chararray`](https://numpy.org/doc/2.5/reference/generated/numpy.char.chararray.html#numpy.char.chararray "(numpyref에서)")를 생성합니다. |
| [`char.asarray`](https://numpy.org/doc/2.5/reference/generated/numpy.char.asarray.html#numpy.char.asarray "(numpyref에서)")(obj[, itemsize, unicode, order]) | 입력을 [`chararray`](https://numpy.org/doc/2.5/reference/generated/numpy.char.chararray.html#numpy.char.chararray "(numpyref에서)")로 변환하며, 필요한 경우에만 데이터를 복사합니다. |

## 수치 범위

|  |  |
| --- | --- |
| [`arange`](https://numpy.org/doc/2.5/reference/generated/numpy.arange.html#numpy.arange "(numpyref에서)")([start,] stop[, step,][, dtype, ...]) | 주어진 구간 안에서 간격이 균등한 값을 반환합니다. |
| [`linspace`](https://numpy.org/doc/2.5/reference/generated/numpy.linspace.html#numpy.linspace "(numpyref에서)")(start, stop[, num, endpoint, ...]) | 지정한 구간에서 간격이 균등한 숫자를 반환합니다. |
| [`logspace`](https://numpy.org/doc/2.5/reference/generated/numpy.logspace.html#numpy.logspace "(numpyref에서)")(start, stop[, num, endpoint, base, ...]) | 로그 스케일에서 간격이 균등한 숫자를 반환합니다. |
| [`geomspace`](https://numpy.org/doc/2.5/reference/generated/numpy.geomspace.html#numpy.geomspace "(numpyref에서)")(start, stop[, num, endpoint, ...]) | 로그 스케일에서 간격이 균등한 숫자(등비수열)를 반환합니다. |
| [`meshgrid`](https://numpy.org/doc/2.5/reference/generated/numpy.meshgrid.html#numpy.meshgrid "(numpyref에서)")(*xi[, copy, sparse, indexing]) | 좌표 벡터에서 좌표 행렬의 튜플을 반환합니다. |
| [`mgrid`](https://numpy.org/doc/2.5/reference/generated/numpy.mgrid.html#numpy.mgrid "(numpyref에서)") | 밀집된(dense) 다차원 "meshgrid"를 반환하는 인스턴스입니다. |
| [`ogrid`](https://numpy.org/doc/2.5/reference/generated/numpy.ogrid.html#numpy.ogrid "(numpyref에서)") | 열린(open) 다차원 "meshgrid"를 반환하는 인스턴스입니다. |

## 행렬 만들기

|  |  |
| --- | --- |
| [`diag`](https://numpy.org/doc/2.5/reference/generated/numpy.diag.html#numpy.diag "(numpyref에서)")(v[, k]) | 대각선을 추출하거나 대각 배열을 구성합니다. |
| [`diagflat`](https://numpy.org/doc/2.5/reference/generated/numpy.diagflat.html#numpy.diagflat "(numpyref에서)")(v[, k]) | 평탄화한 입력을 대각선으로 하는 2차원 배열을 생성합니다. |
| [`tri`](https://numpy.org/doc/2.5/reference/generated/numpy.tri.html#numpy.tri "(numpyref에서)")(N[, M, k, dtype, like]) | 주어진 대각선과 그 아래에는 1이, 나머지에는 0이 있는 배열입니다. |
| [`tril`](https://numpy.org/doc/2.5/reference/generated/numpy.tril.html#numpy.tril "(numpyref에서)")(m[, k]) | 배열의 하삼각 부분입니다. |
| [`triu`](https://numpy.org/doc/2.5/reference/generated/numpy.triu.html#numpy.triu "(numpyref에서)")(m[, k]) | 배열의 상삼각 부분입니다. |
| [`vander`](https://numpy.org/doc/2.5/reference/generated/numpy.vander.html#numpy.vander "(numpyref에서)")(x[, N, increasing]) | 방데르몽드(Vandermonde) 행렬을 생성합니다. |

## 행렬 클래스

|  |  |
| --- | --- |
| [`bmat`](https://numpy.org/doc/2.5/reference/generated/numpy.bmat.html#numpy.bmat "(numpyref에서)")(obj[, ldict, gdict]) | 문자열, 중첩 시퀀스 또는 배열에서 행렬 객체를 만듭니다. |
