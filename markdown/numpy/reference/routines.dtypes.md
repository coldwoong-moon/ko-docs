<!-- 원문: https://numpy.org/doc/stable/reference/routines.dtypes.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 데이터 타입 클래스([`numpy.dtypes`](#module-numpy.dtypes "numpy.dtypes"))

이 모듈에는 특정 dtype과 관련된 기능과 그 클래스가 있습니다. dtype에 대한 더 일반적인 정보는 [`numpy.dtype`](https://numpy.org/doc/2.5/reference/generated/numpy.dtype.html#numpy.dtype "(numpyref에서)")과 [데이터 타입 객체(dtype)](arrays.dtypes.md#arrays-dtypes)도 참고하세요.

내장 `types` 모듈과 비슷하게, 이 하위 모듈은 직접 널리 사용되지는 않는 타입(클래스)을 정의합니다.

버전 NumPy에 추가: 1.25

dtypes 모듈은 NumPy 1.25에 새로 추가되었습니다. 이전에는 DType 클래스에 간접적으로만 접근할 수 있었습니다.

## DType 클래스

다음은 대응하는 NumPy dtype 인스턴스와 NumPy 스칼라 타입의 클래스입니다. 이 클래스들은 `isinstance` 검사에 사용할 수 있으며, 인스턴스화하거나 직접 사용할 수도 있습니다. 대응하는 스칼라(예: `np.float64`)나 `"float64"` 같은 문자열을 사용할 수 있으므로 이 클래스들을 직접 사용하는 일은 흔하지 않습니다.

## 불리언

**numpy.dtypes.BoolDType[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/dtypes.py)**

## 비트 크기 정수

**numpy.dtypes.Int8DType[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/dtypes.py)**

**numpy.dtypes.UInt8DType**

**numpy.dtypes.Int16DType**

**numpy.dtypes.UInt16DType**

**numpy.dtypes.Int32DType**

**numpy.dtypes.UInt32DType**

**numpy.dtypes.Int64DType**

**numpy.dtypes.UInt64DType**

## C 이름을 쓰는 정수(별칭일 수 있음)

**numpy.dtypes.ByteDType[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/dtypes.py)**

**numpy.dtypes.UByteDType**

**numpy.dtypes.ShortDType**

**numpy.dtypes.UShortDType**

**numpy.dtypes.IntDType**

**numpy.dtypes.UIntDType**

**numpy.dtypes.LongDType**

**numpy.dtypes.ULongDType**

**numpy.dtypes.LongLongDType**

**numpy.dtypes.ULongLongDType**

## 부동소수점

**numpy.dtypes.Float16DType[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/dtypes.py)**

**numpy.dtypes.Float32DType**

**numpy.dtypes.Float64DType**

**numpy.dtypes.LongDoubleDType**

## 복소수

**numpy.dtypes.Complex64DType[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/dtypes.py)**

**numpy.dtypes.Complex128DType**

**numpy.dtypes.CLongDoubleDType**

## 문자열과 바이트 문자열

**numpy.dtypes.StrDType[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/dtypes.py)**

**numpy.dtypes.BytesDType**

**numpy.dtypes.StringDType**

## 시간

**numpy.dtypes.DateTime64DType[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/dtypes.py)**

**numpy.dtypes.TimeDelta64DType**

## 기타

**numpy.dtypes.ObjectDType[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/dtypes.py)**

**numpy.dtypes.VoidDType**

## DType 작성자를 위한 루틴

|  |  |
| --- | --- |
| [`register_dlpack_dtype`](https://numpy.org/doc/2.5/reference/generated/numpy.dtypes.register_dlpack_dtype.html#numpy.dtypes.register_dlpack_dtype "(numpyref에서)")(dlpack_key, dtype, /) | [`numpy.from_dlpack`](https://numpy.org/doc/2.5/reference/generated/numpy.from_dlpack.html#numpy.from_dlpack "(numpyref에서)")이 가져올 수 있고 `ndarray.__dlpack__`이 내보낼 수 있도록 DLPack `(code, bits)` 쌍에 대해 NumPy dtype을 등록합니다. |
