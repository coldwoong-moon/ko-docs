<!-- 원문: https://scikit-learn.org/stable/computing/parallelism.html | scikit-learn 1.10.0 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 10.3. 병렬 처리와 리소스 관리

## 10.3.1. 병렬 처리

일부 scikit-learn 추정기와 유틸리티는 여러 CPU 코어를 사용해 비용이 큰 연산을 병렬화합니다.

추정기의 유형과 때로는 생성자 매개변수의 값에 따라 다음 중 하나로 수행됩니다.

- [joblib](https://joblib.readthedocs.io/en/latest/)을 통한 상위 수준 병렬 처리.
- C 코드나 Cython 코드에서 사용하는 OpenMP를 통한 하위 수준 병렬 처리.
- NumPy와 SciPy가 배열에 대한 일반 연산에 사용하는 BLAS를 통한 하위 수준 병렬 처리.

추정기의 `n_jobs` 매개변수는 항상 joblib이 관리하는 병렬 처리의 양을 제어합니다(joblib 백엔드에 따라 프로세스 또는 스레드). scikit-learn 자체의 Cython 코드에서 OpenMP가 관리하거나, scikit-learn에서 사용하는 NumPy와 SciPy 연산이 사용하는 BLAS & LAPACK 라이브러리가 관리하는 스레드 수준 병렬 처리는 아래에서 설명하는 대로 항상 환경 변수나 `threadpoolctl`로 제어합니다. 일부 추정기는 훈련 메서드와 예측 메서드의 서로 다른 지점에서 세 종류의 병렬 처리를 모두 활용할 수 있다는 점에 유의하세요.

다음 소절에서 이 3가지 유형의 병렬 처리를 더 자세히 설명합니다.

### 10.3.1.1. joblib을 사용한 상위 수준 병렬 처리

내부 구현이 joblib을 사용하면 병렬로 생성되는 워커(스레드 또는 프로세스)의 수를 `n_jobs` 매개변수로 제어할 수 있습니다.

참고

**시작 오버헤드**

`n_jobs > 1`(또는 `n_jobs=-1`)을 사용하면 병렬 함수를 처음 호출할 때 지연이 생길 수 있습니다. 이는 Python 워커 프로세스를 시작하는 오버헤드로 인한 예상된 동작입니다. 이후의 호출은 기존 워커 풀을 재사용하므로 더 빠릅니다.

참고

`n_jobs`를 지정해 joblib을 사용하는 추정기에서 병렬화가 어디서 (그리고 어떻게) 일어나는지는 현재 문서화가 부족합니다. 문서를 개선하고 [issue 14228](https://github.com/scikit-learn/scikit-learn/issues/14228)을 해결해 도와주세요!

Joblib은 멀티프로세싱과 멀티스레딩을 모두 지원할 수 있습니다. joblib이 스레드를 생성할지 프로세스를 생성할지는 사용하는 **백엔드**에 따라 달라집니다.

scikit-learn은 일반적으로 joblib의 기본 백엔드인 `loky` 백엔드에 의존합니다. Loky는 멀티프로세싱 백엔드입니다. 멀티프로세싱을 할 때 각 프로세스에 메모리를 복제하는 것(큰 데이터셋에서는 합리적이지 않음)을 피하기 위해, 데이터가 1MB보다 크면 joblib은 모든 프로세스가 공유할 수 있는 [memmap](https://docs.scipy.org/doc/numpy/reference/generated/numpy.memmap.html)을 만듭니다.

일부 특정한 경우(병렬로 실행되는 코드가 GIL을 해제할 때) scikit-learn은 `joblib`에 멀티스레딩 백엔드가 바람직하다고 알립니다.

사용자는 (scikit-learn이 권장하는 것과 관계없이) 컨텍스트 관리자를 사용해 joblib이 사용할 백엔드를 제어할 수 있습니다:

```python
from joblib import parallel_backend

with parallel_backend('threading', n_jobs=2):
    # Your scikit-learn code here
```

자세한 내용은 [joblib 문서](https://joblib.readthedocs.io/en/latest/user_guide/parallel.html#thread-based-parallelism-vs-process-based-parallelism)를 참고하세요.

실제로 병렬 처리가 실행 시간을 개선하는 데 도움이 되는지는 많은 요인에 따라 달라집니다. 워커의 수를 늘리는 것이 항상 좋다고 가정하기보다 실험해 보는 것이 보통 좋습니다. 경우에 따라서는 일부 추정기나 함수의 여러 사본을 병렬로 실행하면 성능에 매우 해로울 수 있습니다(아래의 [과다 구독](#oversubscription) 참고).

### 10.3.1.2. OpenMP를 사용한 하위 수준 병렬 처리

OpenMP는 Cython이나 C로 작성된 코드를 병렬화하는 데 사용되며, 멀티스레딩에만 의존합니다. 기본적으로 OpenMP를 사용하는 구현은 가능한 한 많은 스레드, 즉 논리 코어 수만큼의 스레드를 사용합니다.

사용되는 스레드의 정확한 수는 다음 중 하나로 제어할 수 있습니다.

- `OMP_NUM_THREADS` 환경 변수를 통해. 예를 들어 Python 스크립트를 실행할 때는 다음과 같습니다.

  ```console
  $ OMP_NUM_THREADS=4 python my_script.py
  ```
- 또는 [이 문서](https://github.com/joblib/threadpoolctl/#setting-the-maximum-size-of-thread-pools)에서 설명하는 대로 `threadpoolctl`을 통해.

[SKLEARN_PAIRWISE_DIST_CHUNK_SIZE](https://scikit-learn.org/stable/developers/global_configuration.html#envvar-sklearn-pairwise-dist-chunk-size "(sklref에서)")는 Cython의 OpenMP 병렬 쌍별 거리 커널(예: 최근접 이웃)의 청크 크기를 튜닝합니다. 이는 고급 설정입니다.

### 10.3.1.3. 수치 라이브러리의 병렬 NumPy 및 SciPy 루틴

scikit-learn은 NumPy와 SciPy에 크게 의존하며, 이들은 내부적으로 MKL, OpenBLAS, BLIS 같은 라이브러리에 구현된 멀티스레드 선형대수 루틴(BLAS & LAPACK)을 호출합니다.

각 라이브러리에서 BLAS가 사용하는 스레드의 정확한 수는 환경 변수로 제어할 수 있습니다. 구체적으로는 다음과 같습니다.

- `MKL_NUM_THREADS`는 MKL이 사용하는 스레드의 수를 설정합니다.
- `OPENBLAS_NUM_THREADS`는 OpenBLAS가 사용하는 스레드의 수를 설정합니다
- `BLIS_NUM_THREADS`는 BLIS가 사용하는 스레드의 수를 설정합니다

BLAS & LAPACK 구현은 `OMP_NUM_THREADS`의 영향도 받을 수 있다는 점에 유의하세요. 자신의 환경이 이에 해당하는지 확인하려면, 서로 다른 `OMP_NUM_THREADS` 값에 대해 bash 또는 zsh 터미널에서 다음 명령을 실행할 때 이 라이브러리들이 실제로 사용하는 스레드의 수가 어떻게 영향을 받는지 살펴보면 됩니다.

```console
$ OMP_NUM_THREADS=2 python -m threadpoolctl -i numpy scipy
```

참고

작성 시점(2022년) 기준으로 pypi.org에서 배포되는(즉 `pip install`로 설치하는) NumPy와 SciPy 패키지와 conda-forge 채널에서 배포되는(즉 `conda install --channel conda-forge`로 설치하는) 패키지는 OpenBLAS와 링크되어 있습니다. 반면 Anaconda.org의 `defaults` conda 채널에서 제공되는(즉 `conda install`로 설치하는) NumPy와 SciPy 패키지는 기본적으로 MKL과 링크되어 있습니다.

### 10.3.1.4. 과다 구독: 너무 많은 스레드 생성하기

일반적으로 머신의 CPU 수보다 훨씬 많은 프로세스나 스레드를 사용하는 것은 피하는 것이 좋습니다. 과다 구독은 프로그램이 너무 많은 스레드를 동시에 실행할 때 발생합니다.

CPU가 8개인 머신이 있다고 가정합시다. (OpenMP로 병렬화된) [`HistGradientBoostingClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.HistGradientBoostingClassifier.html#sklearn.ensemble.HistGradientBoostingClassifier "(sklref에서)")에 대해 `n_jobs=8`로 (joblib으로 병렬화된) [`GridSearchCV`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.GridSearchCV.html#sklearn.model_selection.GridSearchCV "(sklref에서)")를 실행하는 경우를 생각해 보세요. [`HistGradientBoostingClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.HistGradientBoostingClassifier.html#sklearn.ensemble.HistGradientBoostingClassifier "(sklref에서)")의 각 인스턴스는 (CPU가 8개이므로) 스레드 8개를 생성합니다. 총 `8 * 8 = 64`개의 스레드가 되며, 이는 물리 CPU 리소스에 대한 스레드의 과다 구독, 따라서 스케줄링 오버헤드로 이어집니다.

과다 구독은 joblib 호출 안에 중첩된 MKL, OpenBLAS, BLIS의 병렬화된 루틴에서도 똑같은 방식으로 발생할 수 있습니다.

`joblib >= 0.14`부터는 (기본값인) `loky` 백엔드를 사용할 때 joblib이 과다 구독을 피하도록 자식 **프로세스**에 사용할 수 있는 스레드의 수를 제한하라고 알립니다. 실제로 joblib이 사용하는 휴리스틱은 해당하는 환경 변수를 통해 프로세스에 `max_threads = n_cpus // n_jobs`를 사용하라고 알리는 것입니다. 위의 예로 돌아가면, [`GridSearchCV`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.GridSearchCV.html#sklearn.model_selection.GridSearchCV "(sklref에서)")의 joblib 백엔드는 `loky`이므로 각 프로세스는 스레드를 8개가 아니라 1개만 사용할 수 있으며, 따라서 과다 구독 문제가 완화됩니다.

다음에 유의하세요.

- 환경 변수(`OMP_NUM_THREADS`, `MKL_NUM_THREADS`, `OPENBLAS_NUM_THREADS`, `BLIS_NUM_THREADS`) 중 하나를 수동으로 설정하면 joblib이 하려는 것보다 우선합니다. 스레드의 총수는 `n_jobs * <LIB>_NUM_THREADS`가 됩니다. 이 제한을 설정하면 메인 프로세스의 계산에도 영향을 주어, 메인 프로세스가 `<LIB>_NUM_THREADS`만 사용한다는 점에 유의하세요. Joblib은 워커의 스레드 수를 더 세밀하게 제어하기 위한 컨텍스트 관리자를 제공합니다(아래에 링크된 joblib 문서 참고).
- joblib이 `threading` 백엔드를 사용하도록 설정되어 있으면, joblib이 관리하는 스레드에서 병렬 네이티브 라이브러리를 호출할 때 과다 구독을 피하는 메커니즘이 없습니다.
- Cython 코드에서 명시적으로 OpenMP에 의존하는 모든 scikit-learn 추정기는 과다 구독을 피하도록, 항상 내부적으로 `threadpoolctl`을 사용해 OpenMP와 잠재적으로 중첩된 BLAS 호출이 사용하는 스레드의 수를 자동으로 조정합니다.

joblib의 과다 구독 완화에 관한 추가 세부 정보는 [joblib 문서](https://joblib.readthedocs.io/en/latest/user_guide/parallel.html#avoiding-over-subscription-of-cpu-resources)에서 찾을 수 있습니다.

수치 Python 라이브러리의 병렬 처리에 관한 추가 세부 정보는 [Thomas J. Fan의 이 문서](https://thomasjpfan.github.io/parallelism-python-libraries-design/)에서 찾을 수 있습니다.
