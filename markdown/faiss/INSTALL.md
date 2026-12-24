<!-- 원문: https://github.com/facebookresearch/faiss/blob/v1.16.1/INSTALL.md | FAISS 1.16.1 | 라이선스: MIT | 번역 상태: 완료 -->

# conda로 Faiss 설치하기

Faiss를 설치하는 지원되는 방법은 [conda](https://docs.conda.io)를 사용하는 것입니다.
안정 릴리스와 사전 릴리스 나이틀리 빌드를 pytorch conda 채널에 정기적으로 올립니다.

- CPU 전용 faiss-cpu conda 패키지는 현재 Linux(x86-64와 aarch64), OSX(arm64만), Windows(x86-64)에서 사용할 수 있습니다
- CPU 인덱스와 GPU 인덱스를 모두 포함하는 faiss-gpu는 CUDA 11.4와 12.1용으로 Linux(x86-64만)에서 사용할 수 있습니다
- [NVIDIA cuVS](https://github.com/rapidsai/cuvs/) 26.06 버전이 제공하는 GPU 인덱스를 포함하는 faiss-gpu-cuvs 패키지는 CUDA 13.2용으로 Linux(x86-64만)에서 사용할 수 있습니다.

최신 안정 릴리스를 설치하려면 다음과 같이 하세요.

```shell
# CPU-only version
$ conda install -c pytorch -c conda-forge faiss-cpu=1.16.1

# GPU(+CPU) version
$ conda install -c pytorch -c nvidia -c conda-forge faiss-gpu=1.16.1

# GPU(+CPU) version with NVIDIA cuVS
$ conda install -c pytorch -c nvidia -c rapidsai -c conda-forge libnvjitlink faiss-gpu-cuvs=1.16.1

# GPU(+CPU) version using AMD ROCm not yet available
```

conda-forge 채널은 최신 의존성(x86-64의 MKL, ARM의 OpenBLAS)에 필요합니다. 이 의존성은 기본 Anaconda 채널에서 정기적으로 업데이트되지 않습니다.

faiss-gpu에는 CUDA를 위해 nvidia 채널이 추가로 필요합니다. CUDA는 메인 anaconda 채널에 게시되지 않습니다.

faiss-gpu-cuvs에는 rapidsai, conda-forge, nvidia 채널이 필요합니다.

[Pixi](https://pixi.sh/latest/)를 선호한다면 Conda와 호환되는 워크플로로 같은 채널과 패키지 이름을 사용할 수 있습니다.

```shell
# CPU-only version
$ pixi init -c pytorch -c conda-forge
$ pixi add faiss-cpu=1.16.1

# GPU(+CPU) version
$ pixi init -c pytorch -c nvidia -c conda-forge
$ pixi add faiss-gpu=1.16.1

# GPU(+CPU) version with NVIDIA cuVS
$ pixi init -c pytorch -c nvidia -c rapidsai -c conda-forge
$ pixi add libnvjitlink faiss-gpu-cuvs=1.16.1
```

Pixi는 나열된 Conda 채널에서 패키지를 해석하므로, 위에서 설명한 채널 요구 사항이 그대로 적용됩니다.

나이틀리 사전 릴리스 패키지는 다음과 같이 설치할 수 있습니다.

```shell
# CPU-only version
$ conda install -c pytorch/label/nightly -c conda-forge faiss-cpu

# GPU(+CPU) version
$ conda install -c pytorch/label/nightly -c nvidia -c conda-forge faiss-gpu=1.16.1

# GPU(+CPU) version with NVIDIA cuVS (package built with CUDA 13.2)
conda install -c pytorch -c rapidsai -c conda-forge -c nvidia pytorch/label/nightly::faiss-gpu-cuvs 'cuda-version=13.2'

# GPU(+CPU) version using AMD ROCm not yet available
```
위 명령에서 특정 CUDA 버전이 필요하면 pytorch-cuda=11이나 pytorch-cuda=12로 선택할 수 있습니다.

CUDA와 Pytorch를 함께 사용하는 GPU Faiss를 설치하는 버전 조합은 다음과 같습니다(2024-05-15 기준).

```
conda create --name faiss_1.8.0
conda activate faiss_1.8.0
conda install -c pytorch -c nvidia faiss-gpu=1.8.0 pytorch=*=*cuda* pytorch-cuda=11 numpy
```

# 소스에서 빌드하기

Faiss는 CMake를 사용해 소스에서 빌드할 수 있습니다.

Faiss는 Linux, OSX, Windows의 x86-64 컴퓨터에서 지원됩니다. 다른 플랫폼에서도
동작하는 것으로 확인되었습니다.
[다른 플랫폼](https://github.com/facebookresearch/faiss/wiki/Related-projects#bindings-to-other-languages-and-porting-to-other-platforms)을 참고하세요.

기본 요구 사항은 다음과 같습니다.

- C++20 컴파일러(OpenMP 버전 2 이상 지원 포함),
- BLAS 구현(Intel 컴퓨터에서는 최상의 성능을 위해 Intel MKL을 사용할 것을
    강력히 권장합니다).

선택적 요구 사항은 다음과 같습니다.

- GPU 인덱스:
    - nvcc,
    - CUDA 툴킷,
- AMD GPU:
    - AMD ROCm,
- NVIDIA cuVS 구현 사용:
    - libcuvs=26.10
- Python 바인딩:
    - python 3,
    - numpy,
    - swig.

특정 구성에 관한 안내는 [위키의 문제 해결
절](https://github.com/facebookresearch/faiss/wiki/Troubleshooting)에 있습니다.

### NVIDIA cuVS를 포함해 빌드하기

[cuVS](https://docs.rapids.ai/api/cuvs/stable/)에는 GPU에서 근사 최근접 이웃과 클러스터링을 실행하기 위한 여러 알고리즘의 최신 구현이 들어 있습니다. 고성능 머신러닝 프리미티브 라이브러리인 [RAPIDS RAFT](https://github.com/rapidsai/raft) 위에 만들어졌습니다. cuVS를 활성화해 Faiss를 빌드하면, 특정 알고리즘에 대해 Faiss의 일반 GPU 구현과 cuVS 구현 중에서 선택할 수 있습니다.

libcuvs 의존성은 conda로 설치해야 합니다.

```
conda install -c rapidsai -c conda-forge -c nvidia libcuvs=26.10 'cuda-version=13.2'
```
cuVS 26.10을 설치하는 다른 방법은 [RAPIDS 설치 안내](https://docs.rapids.ai/install)를 참고하세요.

### Intel(R) SVS를 포함해 빌드하기

[Intel(R) Scalable Vector Search(SVS)](https://github.com/intel/ScalableVectorSearch)는 고성능 벡터 검색을 위한 라이브러리입니다. SVS를 활성화해 Faiss를 빌드하면 그래프 기반 인덱스(예: Vamana)의 SVS 구현을 사용할 수 있습니다.

`FAISS_ENABLE_SVS`가 `ON`으로 설정되어 있으면 CMake가 SVS 라이브러리를 자동으로 가져와 빌드합니다.

## 1단계: CMake 호출하기

```shell
$ cmake -B build .
```

이 명령은 `build/` 하위 디렉터리에 시스템에 의존하는 구성/빌드 파일을
생성합니다.

CMake에는 여러 옵션을 전달할 수 있으며, 그중에는 다음이 있습니다.

- 일반 옵션:
    - `-DFAISS_ENABLE_GPU=OFF`: GPU 인덱스 빌드를 비활성화합니다(가능한
        값은 `ON`과 `OFF`),
    - `-DFAISS_ENABLE_PYTHON=OFF`: Python 바인딩 빌드를 비활성화합니다
        (가능한 값은 `ON`과 `OFF`),
    - `-DFAISS_ENABLE_CUVS=ON`: IVF-Flat, IVF-PQ, [CAGRA](https://arxiv.org/pdf/2308.15136) GPU 가속 인덱스의 NVIDIA cuVS 구현을
        사용합니다(기본값은 `OFF`, 가능한 값은 `ON`과 `OFF`).
        참고: 이 옵션을 활성화할 때는 `-DFAISS_ENABLE_GPU`를 `ON`으로 설정해야 합니다.
    - `-DBUILD_TESTING=OFF`: C++ 테스트 빌드를 비활성화합니다,
    - `-DBUILD_SHARED_LIBS=ON`: 공유 라이브러리를 빌드합니다(가능한 값은
        `ON`과 `OFF`),
    - `-DFAISS_ENABLE_C_API=ON`: [C API](c_api/INSTALL.md) 빌드를 활성화합니다(가능한 값은
        `ON`과 `OFF`),
    - `-DFAISS_ENABLE_SVS=ON`: Intel(R) Scalable Vector Search(SVS) 통합을 활성화합니다(기본값은 `OFF`, 가능한 값은 `ON`과 `OFF`).
        참고: SVS 런타임 라이브러리(`libsvs_runtime.so`)를 내려받아 빌드합니다. Python 패키지를 설치할 때 이 라이브러리가 패키지 디렉터리로 복사됩니다. C++에서 사용할 때는 이 라이브러리가 라이브러리 경로에 있도록 하세요.
    - `-DFAISS_ENABLE_DISK_IVF=ON`: RaBitQ 코드가 메모리와 SSD에 나뉘어 저장되는 IVF 인덱스인 `IndexIVFRaBitQSSD`를 빌드합니다(기본값은 `OFF`, 가능한 값은 `ON`과 `OFF`).
        참고: Linux 전용입니다. libaio(Debian/Ubuntu의 `libaio-dev` 또는 conda-forge의 `libaio`)가 필요합니다.
- 최적화 관련 옵션:
    - `-DCMAKE_BUILD_TYPE=Release`: 일반적인 컴파일러 최적화 옵션을
        활성화합니다(예를 들어 gcc에서는 `-O3`를 활성화합니다),
    - `-DFAISS_OPT_LEVEL=avx2`: 최적화된 SIMD/벡터 명령어를 사용하는 코드를
        생성하는 데 필요한 컴파일러 플래그를 활성화합니다. 가능한 값은 아래와 같습니다.

        - x86-64에서는 최적화 수준이 높아지는 순서로 `generic`, `avx2`, `avx512`, `avx512_spr`(Intel(R) Sapphire Rapids부터 사용할 수 있는 avx512 기능용),
        - aarch64에서는 최적화 수준이 높아지는 순서로 `generic`과 `sve`,
    - `-DFAISS_USE_LTO=ON`: [링크 타임 최적화](https://en.wikipedia.org/wiki/Link-time_optimization)를 활성화합니다(기본값은 `OFF`, 가능한 값은 `ON`과 `OFF`).
- BLAS 관련 옵션:
    - `-DBLA_VENDOR=Intel10_64_dyn -DMKL_LIBRARIES=/path/to/mkl/libs`: OpenBLAS보다
        훨씬 빠른 Intel MKL BLAS 구현을 사용합니다
        (`BLA_VENDOR` 옵션의 값에 관한 자세한 정보는
        [CMake 문서](https://cmake.org/cmake/help/latest/module/FindBLAS.html)에서 찾을 수 있습니다),
- GPU 관련 옵션:
    - `-DCUDAToolkit_ROOT=/path/to/cuda-10.1`: CUDA 툴킷의 경로를
        알려 줍니다(자세한 정보는
        [CMake 문서](https://cmake.org/cmake/help/latest/module/FindCUDAToolkit.html) 참고),
    - `-DCMAKE_CUDA_ARCHITECTURES="75;72"`: 빌드 대상 GPU 아키텍처를
        지정합니다(어떤 아키텍처를 골라야 하는지는
        [CUDA 문서](https://developer.nvidia.com/cuda-gpus) 참고),
    - `-DFAISS_ENABLE_ROCM=ON`: AMD GPU용 GPU 인덱스 빌드를 활성화합니다.
        이 옵션을 사용할 때는 `-DFAISS_ENABLE_GPU`가 `ON`이어야 합니다. (가능한 값은 `ON`과 `OFF`),
    - `-DCMAKE_HIP_ARCHITECTURES="gfx90a;gfx942"`: `-DFAISS_ENABLE_ROCM=ON`일 때
        빌드 대상 AMD GPU 아키텍처를 지정합니다(어떤 아키텍처를 골라야 하는지는
        [LLVM AMDGPU 문서](https://llvm.org/docs/AMDGPUUsage.html#processors)
        참고). 기본 대상 목록이 함께 제공되지 않는 ROCm 설치에는
        이 옵션이 필요합니다,
- Python 관련 옵션:
    - `-DPython_EXECUTABLE=/path/to/python3.7`: 기본 Python이 아닌 다른
        Python용 Python 인터페이스를 빌드합니다(
        [CMake 문서](https://cmake.org/cmake/help/latest/module/FindPython.html) 참고).

## 2단계: Make 호출하기

```shell
$ make -C build -j faiss
```

이 명령은 C++ 라이브러리를 빌드합니다(기본값은 `libfaiss.a`이며, CMake에
`-DBUILD_SHARED_LIBS=ON`을 전달했다면 `libfaiss.so`입니다).

`-j` 옵션은 여러 단위의 병렬 컴파일을 활성화하여 빌드를 더 빠르게 하지만,
메모리가 부족해질 가능성도 높입니다. 그런 경우에는 `-j` 옵션을 (`-j4`처럼)
고정된 값으로 설정할 것을 권장합니다.

최적화 옵션을 사용한다면 swigfaiss보다 먼저 올바른 타깃을 빌드하세요.

AVX2의 경우:

```shell
$ make -C build -j faiss_avx2
```

AVX512의 경우:

```shell
$ make -C build -j faiss_avx512
```

Intel(R) Sapphire Rapids부터 사용할 수 있는 AVX512 기능의 경우입니다.

```shell
$ make -C build -j faiss_avx512_spr
```

이렇게 하면 Python 패키지를 빌드하고 설치할 때 필요한 파일이 만들어집니다.

## 3단계: Python 바인딩 빌드하기(선택 사항)

```shell
$ make -C build -j swigfaiss
$ (cd build/faiss/python && python setup.py install)
```

첫 번째 명령은 Faiss의 Python 바인딩을 빌드하고, 두 번째 명령은
Python 패키지를 생성해 설치합니다.


## 4단계: C++ 라이브러리와 헤더 설치하기(선택 사항)

```shell
$ make -C build install
```

이 명령은 컴파일된 라이브러리(Linux에서는 `libfaiss.a` 또는 `libfaiss.so`)와
C++ 헤더를 시스템 전체에서 사용할 수 있게 합니다. Python 패키지만 설치하는
데에는 이 단계가 필요하지 않습니다.


## 5단계: 테스트하기(선택 사항)

### C++ 테스트 스위트 실행하기

전체 테스트 스위트를 실행하려면 `cmake`를 `-DBUILD_TESTING=ON`으로 호출했는지
확인하고 다음을 실행하세요.

```shell
$ make -C build test
```

### Python 테스트 스위트 실행하기

```shell
$ (cd build/faiss/python && python setup.py build)
$ PYTHONPATH="$(ls -d ./build/faiss/python/build/lib*/)" pytest tests/test_*.py
```

### 기본 예제

기본 사용 예제는
[`demos/demo_ivfpq_indexing.cpp`](https://github.com/facebookresearch/faiss/blob/main/demos/demo_ivfpq_indexing.cpp)에 있습니다.

작은 인덱스를 만들어 저장하고 몇 가지 검색을 수행합니다. 일반적인 실행 시간은
약 20초입니다. 빠른 컴퓨터와 Intel MKL의 BLAS를 사용하면 2.5초에 실행됩니다.

다음 명령으로 빌드할 수 있습니다.

```shell
$ make -C build demo_ivfpq_indexing
```
그런 다음 다음 명령으로 실행합니다.

```shell
$ ./build/demos/demo_ivfpq_indexing
```

### 기본 GPU 예제

```shell
$ make -C build demo_ivfpq_indexing_gpu
$ ./build/demos/demo_ivfpq_indexing_gpu
```

이 명령은 CPU `demo_ivfpq_indexing`에 해당하는 GPU 코드를 만듭니다. 인덱스를
GPU로, 또는 GPU에서 옮기는 방법도 보여 줍니다.

### CAGRA 데이터세트와 HNSW 상호 운용

`FAISS_ENABLE_CUVS=ON`이면 CAGRA 빌드에는 호출자가 소유한
`faiss::gpu::Dataset`이 필요합니다. 인덱스는 자신의 그래프를 소유하고 벡터 저장소는 빌려 씁니다.
`viewHost`, `viewDevice`, `viewDevicePadded`는 기존 할당을 빌리고,
`makeDevicePadded`는 할당과 패딩을 cuVS에 위임합니다. cuVS와 마찬가지로, 행 스트라이드가
필요한 패딩과 이미 일치하는 device/managed 입력은 거부합니다.
그런 저장소에는 뷰를 사용하세요. 준비 작업은 리소스의 스트림에서 비동기로 실행되므로,
복사가 끝날 때까지 원본 할당을 살려 두고 변경하지 마세요.
반환된 Dataset이 새 할당의 수명을 제어합니다.
`dataset.view()`를 호출하면 수명을 연장하지 않으면서 같은 저장소를 가리키는
또 하나의 비소유 디스크립터가 만들어집니다.
공개 시그니처는 포인터, 크기, 스트라이드, Faiss 타입을 받으며,
RAFT 타입이나 cuVS 타입을 요구하지 않습니다.

행이 `n`개이고 차원이 `d`인 빈틈없이 채워진 호스트 Float32 배열 `xb`에 대해, 다음과 같이
그래프를 만들고 독립적인 CPU HNSW 저장소를 내보냅니다.

```cpp
#include <faiss/IndexHNSW.h>
#include <faiss/gpu/Dataset.h>
#include <faiss/gpu/GpuIndexCagra.h>
#include <faiss/gpu/StandardGpuResources.h>

faiss::gpu::StandardGpuResources resources;
auto source = faiss::gpu::Dataset::viewHost(
        xb, n, d, faiss::NumericType::Float32, d);
faiss::gpu::GpuIndexCagra graphOnly(&resources, d);
graphOnly.train(source); // Host data builds a graph; isSearchReady() is false.

faiss::IndexHNSWCagra cpu(d, 32);
cpu.base_level_only = true;
graphOnly.copyTo(&cpu); // CPU index now owns its graph and packed vectors.

faiss::gpu::GpuIndexCagra imported(&resources, d);
imported.copyFrom(&cpu); // Imports graph and metadata; isSearchReady() is false.
```

CPU 인덱스는 `copyTo` 이후 원래 Dataset과 독립적으로 유지됩니다.
`copyFrom(cpuIndex, Dataset* dataset = nullptr)`는 선택적 Dataset을 생략하면 그래프와
메타데이터만 가져옵니다. CPU 벡터 저장소는 전혀 보관하지 않으며, 호출이 끝나면
CPU 인덱스를 소멸시켜도 됩니다. 그래프 조회는 계속
사용할 수 있지만, 검색과 `copyTo`를 사용한 전체 CPU HNSW 내보내기에는 연결된 벡터가 필요합니다.

검색할 수 있는 인덱스를 가져오려면, 미리 할당한 쓰기 가능한 디바이스 버퍼를 일반
Dataset API로 감싸고 그 주소를 전달하세요. 이 Float32 예제에서
`deviceBuffer`는 디바이스 0에 있는 `n * stride`개 이상의 float를 가리켜야 하며,
기준 주소가 16바이트로 정렬되어 있어야 합니다.

```cpp
const faiss::idx_t stride = ((static_cast<faiss::idx_t>(d) + 3) / 4) * 4;
auto destination = faiss::gpu::Dataset::viewDevicePadded(
        deviceBuffer, n, d, faiss::NumericType::Float32, stride, 0);
faiss::gpu::GpuIndexCagra searchable(&resources, d);
searchable.copyFrom(&cpu, &destination); // Fills the buffer; isSearchReady() is true.
```

제공한 Dataset은 CPU 인덱스와 행 수, 차원, dtype이 같아야 하며,
GPU 인덱스의 디바이스에서 CAGRA와 호환되어야 합니다. 호환되는 표준 레이아웃
디바이스 뷰도 받아들입니다. `copyFrom`은 CPU 벡터를 그 할당으로 복사하고
패딩을 0으로 채우며, 이전 내용은 초기화되어 있을 필요가 없습니다.
업로드는 반환되기 전에 완료되므로 그 뒤에는 CPU 인덱스를 소멸시켜도 됩니다.
소유권은 호출자에게 남아 있고, GPU 인덱스는 검색을 위해 할당을 빌려
씁니다. `isSearchReady()`는 그래프와 연결된 Dataset에서 준비 상태를 도출하며,
별도의 준비 상태 설정은 없습니다. 인덱스를 사용하고 대기 중인 GPU 작업이
끝날 때까지 할당을 살려 두고 변경하지 마세요.
`GpuIndexBinaryCagra::copyFrom`은 `UInt8`과 바이트 단위로 센 차원을 사용해
같은 선택적 출력 규약을 따릅니다.

표준 디바이스 뷰는 기준 주소가 16바이트로 정렬되어 있고 행 스트라이드가
16바이트 행 너비로 올림한 차원과 같으면 벡터를 복사하지 않고
검색할 수 있습니다. 예를 들어 차원이 12인 빈틈없는 Float32 벡터에는 추가
패딩이 필요 없습니다. 패딩 요소는 모두 이미 0이어야 합니다. 그렇지 않으면
표준 Dataset에서 그래프를 만들고 준비된 저장소를 명시적으로 연결하세요.

```cpp
auto padded = faiss::gpu::Dataset::makeDevicePadded(&resources, source, 0);
graphOnly.updateDataset(padded);
```

`updateDataset`은 그래프를 보존하고 이미 채워진 저장소를 빌리며,
할당을 채우지는 않습니다. 새 저장소에는 같은 벡터가 같은 순서, 형상, dtype으로
들어 있어야 합니다. 메타데이터는 확인하지만 벡터의 동일성은 검증할 수
없습니다. 그래프만 가져온 `copyFrom` 뒤에 벡터를 연결할 수도 있습니다.
인덱스를 사용하고 대기 중인 GPU 작업이 끝날 때까지 빌린 할당을 모두 살려 두고
변경하지 마세요. 사용하기 전에 인덱스 리소스의 스트림에서 데이터가 준비되도록
하세요. 호출자가 제공한 CUDA 스트림도, 기본 스트림으로 되돌린 뒤라도, cuVS 할당을
캐시하는 GPU 리소스보다 오래 살아 있어야 합니다. `reset()`은
빌린 바인딩을 지우고 다시 만들 수 있게 합니다. 이미 학습된 CAGRA에서
`train`이나 `add`를 반복해 호출하면 그래프와 Dataset은 바뀌지 않습니다. 이동된 소유 Dataset은
할당과 기존 바인딩을 유지합니다. 차원과 행
스트라이드는 요소 단위입니다. 이진 CAGRA는 `UInt8`을 사용하며, Dataset 차원은
인덱스의 비트 차원을 8로 나눈 값과 같습니다.

미리 인코딩된 BBQ 벡터의 경우, `faiss::gpu::BBQQuantizer`를 코드, 중심점, 보정 배열을
가리키는 디바이스 포인터로 채운 다음
`Dataset::viewDeviceBBQ(quantizer, n, d, numericType, device)`를 호출하세요. 선택적인
마지막 quantizer는 비대칭 거리를 위한 두 번째 레이아웃을 제공합니다. 이 API에는 공개
BBQ 인코더가 없습니다. Python을 포함해 모든 버퍼의 소유자를 명시적으로 살려
두세요. 이 원시 포인터는 할당을 유지하지 않습니다.
NN-descent와 32로 나누어떨어지는 차원으로 `GpuIndexCagra`를 사용하세요. 학습은
그래프를 만들고 `isSearchReady()`를 false로 남겨 둡니다. 검색하거나 CPU HNSW로 내보내기
전에 해당하는 밀집 디바이스 패딩 벡터로 `updateDataset`을 호출하세요.
`makeDevicePadded`와 `copyToHost`는 BBQ 저장소를 디코딩하지 않습니다.

`train`이나 `add`로 그래프를 만들려면 명시적인 Dataset이 필요합니다. 상속받은
포인터 오버로드는 호출을 거부하므로, `GpuIndexCagra`나 `GpuIndexBinaryCagra`의
Dataset 오버로드를 사용하세요. Dataset 소유권이
`store_dataset`을 대체합니다. 다른 인덱스 계열의 포인터 API는 바뀌지 않았습니다. Dataset
생성, 빌드, 연결, 가져오기는 C++와 Python에서 사용할 수 있으며,
C Dataset 바인딩은 없습니다. 기존 CPU HNSW 검색과 직렬화는 계속
사용할 수 있습니다. 일반적인 CPU에서 GPU로의 CAGRA 복제는
`copyFrom(cpu)`처럼 그래프만 가져오므로, 검색하기 전에 채워진 디바이스 저장소로 `updateDataset`을 호출하세요.

Python에서 `Dataset.viewHost(array)`는 2차원 NumPy 배열을 빌리고 그 형상, dtype,
행 스트라이드를 추론합니다. 열이 연속된 `float32`, `float16`, `int8`,
`uint8`을 받으며, 배열을 복사하거나 변환하지 않습니다.
예를 들어 이진 CAGRA는 바이트 단위 차원을 가진 `uint8` 배열을 사용합니다.

```python
import faiss
import numpy as np

xb = np.random.RandomState(7).randint(0, 256, (512, 19)).astype("uint8")
resources = faiss.StandardGpuResources()
source = faiss.Dataset.viewHost(xb)
storage = faiss.Dataset.makeDevicePadded(resources, source, 0)
resources.syncDefaultStreamCurrentDevice()  # xb must survive the async copy.

config = faiss.GpuIndexCagraConfig()
config.build_algo = faiss.graph_build_algo_NN_DESCENT
config.graph_degree = 16
config.intermediate_graph_degree = 32
index = faiss.GpuIndexBinaryCagra(resources, xb.shape[1] * 8, config)
index.train(storage)  # add(storage) also builds the entire graph.
assert index.isSearchReady()
distances, labels = index.search(xb[:8], 1)
packed_copy = storage.copyToHost()  # An independent, ready NumPy array.

cpu = faiss.IndexBinaryHNSWCagra()
cpu.base_level_only = True
index.copyTo(cpu)
imported = faiss.GpuIndexBinaryCagra(resources, index.d, config)
imported.copyFrom(cpu)  # Graph and metadata only; not search ready.
imported.updateDataset(storage)  # Borrows these already-populated vectors.
```

사용자 정의 ID를 사용하려면 빈 CAGRA를 `IndexIDMap`(또는 `IndexBinaryIDMap`)으로 감싼
다음 `mapped.train(storage)`와 `mapped.add_with_ids(storage, ids)`를 호출하세요.
ID는 그래프의 모든 벡터를 포함해야 합니다. `IndexIDMap2` 변형도
지원합니다. 래퍼는 Dataset 소유권을 감싸인 CAGRA에 두므로,
IDMap을 삭제해도 호출자가 여전히 유지하고 있는 CAGRA는 무효화되지 않습니다.

Python은 빌린 저장소를 살려 두기 위해 참조를 유지합니다. `viewHost(array)`는
NumPy 배열을 유지하고, `view()`는 원본 Dataset을 유지하며, CAGRA는
`train`, `add`, `updateDataset`, `copyFrom`에 전달된 Dataset을 유지합니다.
따라서 사용자의 Dataset 변수를 삭제해도 검색 준비가 된 인덱스는
무효화되지 않습니다. 교체에 성공하거나, 그래프만 가져오거나, `reset()`을 호출하면 인덱스의
이전 Dataset 참조가 해제되며, 인덱스를 소멸시켜도 해제됩니다. 소유
Dataset은 다른 인덱스나 뷰의 참조를 포함해 마지막 참조가 해제될 때 자신의
할당을 해제합니다. C++의 소유권 규칙과 스트림 규칙은 그대로입니다. 준비
작업은 비동기이므로 복사가 끝날 때까지 원본을
유지하세요. 원시 포인터 뷰는 할당의 소유자를 유지할 수 없으므로, 그 소유자를
명시적으로 유지하세요. `copyToHost()`는 디바이스 작업을 기다린 다음 원래 dtype의
독립적이고 빈틈없는 NumPy 배열을 반환합니다. Float16 인덱스나 Int8 인덱스에는
일치하는 검색 타입을 전달하세요.
`index.search(xq, k, numeric_type=storage.getNumericType())`.

그래프만 가져오려면 `copyFrom(cpu)`나 `copyFrom(cpu, None)`을 사용하고, 위의 규약에 따라
기존 디바이스 저장소를 채우고 연결하려면
`copyFrom(cpu, destination)`을 사용하세요. 원시 `Dataset.viewDevice`와 `Dataset.viewDevicePadded`의
인수 순서는 `(data, numRows, dim, numericType, rowStride, device)`입니다.
`data`를 전달할 때는 정수 디바이스 주소를
`faiss.cast_integer_to_void_ptr(address)`로 변환하세요.
원시 호스트 포인터 연산과 출력 연산은 `viewHost_c`와 `copyToHost_c`로
계속 사용할 수 있습니다.

### 실제 벤치마크

더 긴 예제는 SIFT1M 데이터세트에서 Faiss를 실행하고 평가합니다. 실행하려면
http://corpus-texmex.irisa.fr/ 에서 ANN_SIFT1M 데이터세트를 내려받아
이 저장소의 소스 디렉터리 루트에 있는 하위 디렉터리 `sift1M`에
압축을 푸세요.

그런 다음 (faiss를 설치했는지 확인한 뒤) 다음을 컴파일하고 실행하세요.

```shell
$ make -C build demo_sift1M
$ ./build/demos/demo_sift1M
```

이는 고수준 자동 조정 API의 시연입니다. index_key를 다르게 설정해 보면서
최상의 성능을 내는 인덱싱 구조를 찾아볼 수
있습니다.

### 실제 테스트

다음 스크립트는 demo_sift1M 테스트를 여러 유형의 인덱스로
확장합니다. 이 저장소의 소스 디렉터리 루트에서
실행해야 합니다.

```shell
$ mkdir tmp  # graphs of the output will be written here
$ python demos/demo_auto_tune.py
```

몇 가지 유형의 인덱스를 차례로 돌면서 최적의 동작점을
찾습니다. 인덱스 유형을 바꿔 가며 시험해 볼 수 있습니다.

### GPU에서의 실제 테스트

위의 예제는 GPU에서도 실행됩니다. `demos/demo_auto_tune.py`의 100번째 줄을
다음 값으로 편집하고

```python
keys_to_test = keys_gpu
use_gpu = True
```

다음을 실행하면

```shell
$ python demos/demo_auto_tune.py
```
GPU 코드를 테스트할 수 있습니다.
