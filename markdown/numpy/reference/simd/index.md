<!-- 원문: https://numpy.org/doc/stable/reference/simd/index.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# CPU/SIMD 최적화

NumPy에는 널리 쓰이는 모든 플랫폼에서 더 빠르고 안정적인 성능을 제공하기 위해 CPU가 가진 SIMD 기능을 활용할 수 있게 해 주는 유연한 작동 메커니즘이 있습니다. 현재 NumPy는 X86, IBM/Power, ARM7, ARM8 아키텍처를 지원합니다.

NumPy의 최적화 과정은 세 계층으로 수행됩니다.

- 코드는 유니버설 intrinsic을 사용해 *작성*됩니다. 유니버설 intrinsic은 지원되는 각 명령어 집합에 매핑되는 타입, 매크로, 함수의 집합이며, 컴파일러가 인식하는 경우에만 사용할 수 있게 하는 가드를 사용합니다. 이를 통해 같은 기능에 대해 여러 커널을 생성할 수 있으며, 생성된 각 커널은 하나 이상의 특정 CPU 기능과 관련된 명령어 집합을 나타냅니다. 첫 번째 커널은 최소(기준) CPU 기능을 나타내고, 나머지 커널은 추가(디스패치되는) CPU 기능을 나타냅니다.
- *컴파일* 시점에는 CPU 빌드 옵션을 사용해, 사용자의 선택과 컴파일러의 지원에 따라 지원할 최소 기능과 추가 기능을 정의합니다. 적절한 intrinsic이 플랫폼/아키텍처 intrinsic과 겹쳐지고, 여러 커널이 컴파일됩니다.
- *런타임 임포트* 시점에는 CPU가 지원하는 CPU 기능 집합을 탐지합니다. 가장 적절한 커널에 대한 포인터를 가져오는 메커니즘이 사용되며, 이 커널이 해당 함수에 대해 호출됩니다.

참고

NumPy 커뮤니티는 이 작업을 구현하기 전에 깊이 있는 논의를 했습니다. 더 명확한 내용은 를 확인하세요.

- [CPU 빌드 옵션](build-options.md)
  - [개요](build-options.md#overview)
  - [주요 구성 옵션](build-options.md#key-configuration-options)
  - [일반적인 사용 시나리오](build-options.md#common-usage-scenarios)
    - [로컬 전용으로 빌드하기](build-options.md#building-for-local-use-only)
    - [특정 기능 제외하기](build-options.md#excluding-specific-features)
    - [오래된 CPU를 대상으로 하기](build-options.md#targeting-older-cpus)
    - [최신 CPU를 대상으로 하기](build-options.md#targeting-newer-cpus)
  - [아키텍처별로 지원되는 CPU 기능](build-options.md#supported-cpu-features-by-architecture)
    - [X86](build-options.md#x86)
    - [IBM/POWER 빅 엔디언](build-options.md#on-ibm-power-big-endian)
    - [IBM/POWER 리틀 엔디언](build-options.md#on-ibm-power-little-endian)
    - [ARMv7/A32](build-options.md#on-armv7-a32)
    - [ARMv8/A64](build-options.md#on-armv8-a64)
    - [On IBM/ZSYSTEM(S390X)](build-options.md#on-ibm-zsystem-s390x)
    - [On RISCV64](build-options.md#on-riscv64)
  - [특수 옵션](build-options.md#special-options)
    - [`NONE`](build-options.md#none)
    - [`NATIVE`](build-options.md#native)
    - [`DETECT`](build-options.md#detect)
    - [`MIN`](build-options.md#min)
    - [`MAX`](build-options.md#max)
    - [연산자(`-`/`+`)](build-options.md#operator-operators)
  - [사용법과 동작](build-options.md#usage-and-behaviors)
    - [대소문자를 구분하지 않음](build-options.md#case-insensitivity)
    - [여러 아키텍처의 기능 섞어 쓰기](build-options.md#mixing-features-across-architectures)
    - [순서와 무관함](build-options.md#order-independence)
    - [구분자](build-options.md#separators)
    - [기능 결합](build-options.md#feature-combination)
    - [기준과의 중복](build-options.md#baseline-overlapping)
    - [컴파일 시점 감지](build-options.md#compile-time-detection)
  - [플랫폼별 차이](build-options.md#platform-differences)
  - [빌드 보고서](build-options.md#build-report)
  - [런타임 디스패치](build-options.md#runtime-dispatch)
  - [디스패치된 함수 추적하기](build-options.md#tracking-dispatched-functions)
- [CPU 디스패처는 어떻게 동작하나요?](how-it-works.md)
  - [1- 구성](how-it-works.md#configuration)
  - [2- 환경 탐색](how-it-works.md#discovering-the-environment)
  - [3- 요청된 최적화 검증](how-it-works.md#validating-the-requested-optimizations)
  - [4- 기본 구성 헤더 생성](how-it-works.md#generating-the-main-configuration-header)
  - [5- 디스패치 가능한 소스와 구성 문](how-it-works.md#dispatch-able-sources-and-configuration-statements)
