<!-- 원문: https://numpy.org/doc/stable/reference/c-api/config.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 시스템 구성

NumPy를 빌드할 때 시스템 구성에 관한 정보가 기록되며, 이 정보는 NumPy의 C API를 사용하는 확장 모듈에서 사용할 수 있습니다. 대부분은 `numpyconfig.h`(`ndarrayobject.h`에 포함됨)에 정의되어 있습니다. 공개 심볼에는 `NPY_*` 접두사가 붙습니다. NumPy는 사용 중인 플랫폼에 관한 정보를 조회하는 함수도 몇 가지 제공합니다.

NumPy는 비공개 용도로 NumPy include 디렉터리에 `config.h`도 생성합니다. 네임스페이스 오염을 피하기 위해 이 파일은 NumPy가 내보내지 않습니다(즉, numpy C API를 사용하는 Python 확장에서는 이 심볼들이 보이지 않습니다).

## 데이터 타입 크기

`NPY_SIZEOF_{CTYPE}` 상수는 전처리기에서 sizeof 정보를 사용할 수 있도록 정의됩니다.

**NPY_SIZEOF_SHORT**
  sizeof(short)

**NPY_SIZEOF_INT**
  sizeof(int)

**NPY_SIZEOF_LONG**
  sizeof(long)

**NPY_SIZEOF_LONGLONG**
  sizeof(longlong)입니다. 여기서 longlong은 플랫폼에 맞게 적절히 정의됩니다.

**NPY_SIZEOF_PY_LONG_LONG**

**NPY_SIZEOF_FLOAT**
  sizeof(float)

**NPY_SIZEOF_DOUBLE**
  sizeof(double)

**NPY_SIZEOF_LONG_DOUBLE**

**NPY_SIZEOF_LONGDOUBLE**
  sizeof(longdouble)

**NPY_SIZEOF_PY_INTPTR_T**
  포인터 `void *` 및 `intptr_t`/`Py_intptr_t`의 크기입니다.

**NPY_SIZEOF_INTP**
  이 플랫폼에서 `size_t`의 크기입니다(`sizeof(size_t)`).

## 플랫폼 정보

**NPY_CPU_X86**

**NPY_CPU_AMD64**

**NPY_CPU_IA64**

**NPY_CPU_PPC**

**NPY_CPU_PPC64**

**NPY_CPU_SPARC**

**NPY_CPU_SPARC64**

**NPY_CPU_S390**

**NPY_CPU_PARISC**
  플랫폼의 CPU 아키텍처입니다. 위의 항목 중 하나만 정의됩니다.

  `numpy/npy_cpu.h`에 정의되어 있습니다.

**NPY_LITTLE_ENDIAN**

**NPY_BIG_ENDIAN**

**NPY_BYTE_ORDER**
  GNU Libc의 `endian.h` 매크로를 대신하는 이식 가능한 매크로입니다. 빅 엔디안이면 [`NPY_BYTE_ORDER`](#c.NPY_BYTE_ORDER "NPY_BYTE_ORDER") == [`NPY_BIG_ENDIAN`](#c.NPY_BIG_ENDIAN "NPY_BIG_ENDIAN")이며, 리틀 엔디안 아키텍처에서도 마찬가지입니다.

  `numpy/npy_endian.h`에 정의되어 있습니다.

**int PyArray_GetEndianness()**
  현재 플랫폼의 엔디안을 반환합니다. [`NPY_CPU_BIG`](#c.PyArray_GetEndianness.NPY_CPU_BIG "NPY_CPU_BIG"), [`NPY_CPU_LITTLE`](#c.PyArray_GetEndianness.NPY_CPU_LITTLE "NPY_CPU_LITTLE"), [`NPY_CPU_UNKNOWN_ENDIAN`](#c.PyArray_GetEndianness.NPY_CPU_UNKNOWN_ENDIAN "NPY_CPU_UNKNOWN_ENDIAN") 중 하나입니다.

  **NPY_CPU_BIG**

  **NPY_CPU_LITTLE**

  **NPY_CPU_UNKNOWN_ENDIAN**

## 컴파일러 지시문

**NPY_LIKELY**

**NPY_UNLIKELY**

**NPY_UNUSED**
