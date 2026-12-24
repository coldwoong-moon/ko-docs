<!-- 원문: https://numpy.org/doc/stable/reference/global_state.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 전역 구성 옵션

NumPy에는 전역 동작을 바꾸는 임포트 시점, 컴파일 시점, 런타임 구성 옵션이 몇 가지 있습니다. 이들 대부분은 성능과 관련되거나 디버깅용이며, 절대다수의 사용자에게는 관심 대상이 아닐 것입니다.

## 성능 관련 옵션

### 선형 대수에 사용되는 스레드 수

NumPy 자체는 보통 함수 호출 중에 의도적으로 단일 스레드로 제한되지만, 여러 Python 스레드가 동시에 실행되는 것은 지원합니다. 고성능 선형 대수를 위해 NumPy는 OpenBLAS나 MKL 같은 BLAS 백엔드를 사용하며, 이 백엔드는 여러 스레드를 사용할 수 있습니다. 이 스레드는 무엇을 사용하는지에 따라 `OMP_NUM_THREADS` 같은 환경 변수로 제어할 수 있습니다. 스레드 수를 제어하는 한 가지 방법은 [threadpoolctl](https://pypi.org/project/threadpoolctl/) 패키지입니다

### Linux의 madvise hugepage

최신 Linux 커널에서 매우 큰 배열을 다룰 때는 [transparent hugepage](https://www.kernel.org/doc/html/latest/admin-guide/mm/transhuge.html)를 사용하면 속도가 크게 향상될 수 있습니다. transparent hugepage에 대한 현재 시스템 정책은 다음과 같이 확인할 수 있습니다:

```python
cat /sys/kernel/mm/transparent_hugepage/enabled
```

`madvise`로 설정되어 있으면 NumPy는 보통 성능 향상을 위해 hugepage를 사용합니다. 이 동작은 다음 환경 변수를 설정해 바꿀 수 있습니다:

```python
NUMPY_MADVISE_HUGEPAGE=0
```

또는 `1`로 설정하면 항상 활성화됩니다. 설정하지 않으면 기본적으로 커널 4.6 이상에서 madvise를 사용합니다. 이러한 커널에서는 hugepage 지원으로 속도가 크게 향상될 것으로 추정됩니다. 이 플래그는 임포트 시점에 확인됩니다.

### SIMD 기능 선택

`NPY_DISABLE_CPU_FEATURES`를 설정하면 런타임에 simd 기능을 제외합니다. [런타임 디스패치](simd/build-options.md#runtime-simd-dispatch)를 참고하세요.

## 디버깅 관련 옵션

### 데이터를 해제할 때 메모리 할당 정책이 없으면 경고하기

일부 사용자는 `OWNDATA` 플래그를 설정해 데이터 포인터의 소유권을 `ndarray`에 넘길 수 있습니다. 이때 메모리 할당 정책을 (수동으로) 설정하지 않으면 기본적으로 `free`를 호출합니다. `NUMPY_WARN_IF_NO_MEM_POLICY`가 `"1"`로 설정되어 있으면 `RuntimeWarning`이 발생합니다. 더 나은 대안은 해제자(deallocator)가 있는 `PyCapsule`을 사용하고 `ndarray.base`를 설정하는 것입니다.

버전 1.25.2에서 변경: 이 변수는 처음 임포트할 때만 확인됩니다.
