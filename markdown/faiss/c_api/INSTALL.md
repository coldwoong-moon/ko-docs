<!-- 원문: https://github.com/facebookresearch/faiss/blob/v1.16.1/c_api/INSTALL.md | FAISS 1.16.1 | 라이선스: MIT | 번역 상태: 완료 -->

# Faiss C API

Faiss는 순수 C 인터페이스를 제공합니다. 이 인터페이스는 순수 C 프로그램에서 사용하거나, 외부 함수 인터페이스(FFI)를 지원하는 프로그래밍 언어의 바인딩을 만드는 데 사용할 수 있습니다. Python 인터페이스에는 필요하지 않지만, 다른 일부 프로그래밍 언어(예: Rust와 Julia)는 SWIG를 지원하지 않습니다.

## 컴파일 지침

C API는 CMake를 사용하는 메인 Faiss 빌드의 일부로 빌드됩니다. Faiss 저장소의 루트에서 다음을 실행하세요.

```shell
# Configure with C API enabled
$ cmake -B build -DFAISS_ENABLE_C_API=ON .

# Build
$ make -C build -j faiss_c
```

이 명령은 Faiss의 전체 구현과 C 인터페이스에 필요한 래퍼를 담은 동적 라이브러리 `libfaiss_c.so`(macOS에서는 `.dylib`)를 빌드합니다.

예제 프로그램을 빌드하려면 다음과 같이 하세요.

```shell
$ make -C build -j example_c
```

예제 프로그램은 `build/c_api/example_c`에 만들어집니다.

## API 사용하기

C API는 다음으로 구성됩니다.

- C에서 사용할 수 있도록 변환된, 주요 Faiss 인터페이스를 이루는 C 헤더 파일 모음. 각 파일은 `«name»_c.h` 형식을 따르며, 여기서 `«name»`은 C++ API의 해당 이름입니다. 예를 들어 [Index_c.h](https://github.com/facebookresearch/faiss/blob/v1.16.1/c_api/Index_c.h) 파일은 기본 `Index` API에 해당합니다. 함수는 `faiss_` 접두사로 선언되고(예: `faiss_IndexFlat_new`), 새로운 타입에는 `Faiss` 접두사가 붙습니다(예: `FaissIndex`, `FaissMetricType`, ...).
- 같은 폴더의 소스에서 컴파일되어 라이브러리 구현과 래퍼 함수를 담고 있는 동적 라이브러리.

인덱스 팩토리는 `AutoTune_c.h`의 `faiss_index_factory` 함수로 사용할 수 있습니다.

```c
FaissIndex* index = NULL;
int c = faiss_index_factory(&index, 64, "Flat", METRIC_L2);
if (c) {
    // operation failed
}
```

멤버 함수로 찾을 수 있는 연산은 대부분 `faiss_«classname»_«member»` 형식으로 사용할 수 있습니다.

```c
idx_t ntotal = faiss_Index_ntotal(index);
```

이것은 C이므로 마지막에 인덱스를 직접 해제해야 합니다.

```c
faiss_Index_free(index);
```

오류 처리는 복구할 수 있는 오류가 있는 연산이 반환하는 오류 코드를 검사하여 수행합니다.
코드는 구현에서 발생한 예외의 유형을 식별합니다. 해당하는
오류 메시지는 `error_c.h`의 `faiss_get_last_error()` 함수를 호출하여 가져올 수
있습니다. 게터 함수와 `free` 함수는 오류 코드를 반환하지 않습니다.

```c
int c = faiss_Index_add(index, nb, xb);
if (c) {
    printf("%s", faiss_get_last_error());
    exit(-1);
}
```

예제가 포함되어 있으며, 위의 컴파일 지침에 나온 대로 빌드할 수 있습니다.

## GPU를 지원하도록 빌드하기

GPU를 지원하려면 GPU와 C API를 모두 활성화하여 CMake를 구성하세요.

```shell
$ cmake -B build -DFAISS_ENABLE_GPU=ON -DFAISS_ENABLE_C_API=ON .
$ make -C build -j gpufaiss_c
```

`libgpufaiss_c.so` 동적 라이브러리에는 Faiss의 GPU 구현과 CPU 구현이 모두 들어 있으므로 `libfaiss_c.so` 대신 사용할 수 있습니다. 이 라이브러리는 CUDA 런타임 및 cuBLAS와 동적으로 링크됩니다.

## C API로 GPU 사용하기

표준 GPU 리소스 객체는 `FaissStandardGpuResources`라는 이름으로 얻을 수 있습니다.

```c
FaissStandardGpuResources* gpu_res = NULL;
int c = faiss_StandardGpuResources_new(&gpu_res);
if (c) {
    printf("%s", faiss_get_last_error());
    exit(-1);
}
```

C++ API와 비슷하게, CPU 인덱스를 GPU 인덱스로 변환할 수 있습니다.

```c
FaissIndex* cpu_index = NULL;
int c = faiss_index_factory(&cpu_index, d, "Flat", METRIC_L2);
if (c) { /* ... */ }
FaissGpuIndex* gpu_index = NULL;
c = faiss_index_cpu_to_gpu(gpu_res, 0, cpu_index, &gpu_index);
if (c) { /* ... */ }
```

GPU 예제를 빌드하려면 다음과 같이 하세요.

```shell
$ make -C build -j example_gpu_c
```

예제 프로그램은 `build/c_api/gpu/example_gpu_c`에 만들어집니다.
