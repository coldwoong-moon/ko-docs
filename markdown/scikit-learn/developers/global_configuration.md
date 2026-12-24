<!-- 원문: https://scikit-learn.org/stable/developers/global_configuration.html | scikit-learn 1.10.0 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 전역 설정과 환경 변수

[`sklearn.set_config`](https://scikit-learn.org/stable/modules/generated/sklearn.set_config.html#sklearn.set_config "(sklref에서)")와 [`sklearn.config_context`](https://scikit-learn.org/stable/modules/generated/sklearn.config_context.html#sklearn.config_context "(sklref에서)")를 사용하면 런타임에 scikit-learn의 전역 설정을 변경할 수 있습니다.

아래에 설명하는 환경 변수는 scikit-learn을 임포트하기 전에 설정해야 합니다.

## 성능과 메모리

### `SKLEARN_ASSUME_FINITE`

[`sklearn.set_config`](https://scikit-learn.org/stable/modules/generated/sklearn.set_config.html#sklearn.set_config "(sklref에서)")의 `assume_finite` 인수의 기본값을 설정합니다.

### `SKLEARN_WORKING_MEMORY`

[`sklearn.set_config`](https://scikit-learn.org/stable/modules/generated/sklearn.set_config.html#sklearn.set_config "(sklref에서)")의 `working_memory` 인수의 기본값을 설정합니다. 전역 기본값은 1024 MiB입니다. 자세한 내용은 [작업 메모리 제한하기](../computing/computational_performance.md#working-memory)를 참고하세요.

### `SKLEARN_PAIRWISE_DIST_CHUNK_SIZE`

내부의 `PairwiseDistancesReductions` 구현이 사용할 청크의 크기를 설정합니다. 기본값은 `256`이며, 대부분의 컴퓨터에서 적절한 것으로 나타났습니다.

최고의 성능을 원하는 사용자는 하드웨어, 특히 캐시 크기에 맞는 최적의 [병렬 처리](../computing/parallelism.md#parallelism) 동작을 얻기 위해 이 변수를 2의 거듭제곱 값으로 조정해 볼 수 있습니다.

### `SKLEARN_OMP_WAIT_POLICY`(실험적)

버전 1.10에 추가.

이 변수는 **실험적** 입니다. 사용 중단 주기 없이 변경되거나 제거될 수 있습니다.

유휴 상태의 OpenMP 스레드가 두 병렬 루프 사이에서 스핀하는지(`"active"`) 또는 잠자는지(`"passive"`)를 scikit-learn에 알려 줍니다. 잠자는 스레드를 깨우는 것은 느리므로, [`HistGradientBoostingClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.HistGradientBoostingClassifier.html#sklearn.ensemble.HistGradientBoostingClassifier "(sklref에서)") 같은 일부 추정기는 스레드가 잠자는 경우 더 적은 스레드를 사용합니다.

설정하지 않으면 scikit-learn은 OpenMP 런타임이 자신의 설정을 출력하는 짧은 하위 프로세스를 시작하고 거기서 대기 정책을 읽습니다. 실패하면 `"active"`로 가정합니다(하위 프로세스 자체가 실패하거나 타임아웃되면 경고를 표시합니다). 그런 다음 scikit-learn은 자신의 환경에 이 변수를 설정해, joblib 워커처럼 나중에 시작하는 프로세스가 감지를 건너뛰게 합니다.

이 변수는 OpenMP 런타임의 동작을 변경하지 않습니다. 동작을 변경하려면 `OMP_WAIT_POLICY`를 설정하거나, `GOMP_SPINCOUNT`(GNU libgomp) 또는 `KMP_BLOCKTIME`(LLVM 및 Intel OpenMP) 같은 런타임별 변수를 설정하세요. 감지를 건너뛰고 싶다면 그에 맞게 `SKLEARN_OMP_WAIT_POLICY`도 설정하세요.

## 테스트와 CI

### `SKLEARN_SEED`

테스트를 실행할 때 재현성을 위해 전역 난수 생성기의 시드를 설정합니다.

테스트 결과가 테스트 실행 순서와 무관하도록, scikit-learn 테스트는 numpy나 Python 표준 라이브러리의 난수 생성기 싱글턴에 의존하지 않고 자체적인 독립 난수 생성기 인스턴스에 명시적으로 시드를 지정해 결정론적으로 실행되어야 합니다. 하지만 일부 테스트는 명시적인 시드 지정을 빠뜨릴 수 있으며, 이 변수는 앞서 말한 싱글턴의 초기 상태를 제어하는 방법입니다.

### `SKLEARN_TESTS_GLOBAL_RANDOM_SEED`

`global_random_seed` 픽스처에 의존하는 테스트에서 사용하는 난수 생성기의 시드 지정을 제어합니다.

이 픽스처를 사용하는 모든 테스트는 0부터 99까지(양 끝 포함)의 모든 시드 값에 대해 결정론적으로 통과해야 한다는 계약을 받아들입니다.

야간 CI 빌드에서는 `SKLEARN_TESTS_GLOBAL_RANDOM_SEED` 환경 변수를 위 범위에서 무작위로 뽑고, 픽스처를 사용하는 모든 테스트를 그 시드로 실행합니다. 전체 테스트 모음을 한 번 실행하는 시간을 제한하면서도, 시간이 지남에 따라 CI가 모든 테스트를 서로 다른 시드로 실행하게 하는 것이 목표입니다. 이렇게 하면 이 픽스처를 사용하도록 작성된 테스트의 단언이 특정 시드 값에 의존하지 않는지 확인할 수 있습니다.

허용되는 시드 값의 범위는 [0, 99]로 제한됩니다. 가능한 모든 시드에서 동작하는 테스트를 작성하는 것이 불가능한 경우가 많고, CI에서 무작위로 실패하는 테스트를 피하고 싶기 때문입니다.

`SKLEARN_TESTS_GLOBAL_RANDOM_SEED`에 유효한 값은 다음과 같습니다.

- `SKLEARN_TESTS_GLOBAL_RANDOM_SEED="42"`: 고정된 시드 42로 테스트를 실행합니다.
- `SKLEARN_TESTS_GLOBAL_RANDOM_SEED="40-42"`: 40부터 42까지(양 끝 포함)의 모든 시드로 테스트를 실행합니다.
- `SKLEARN_TESTS_GLOBAL_RANDOM_SEED="all"`: 0부터 99까지(양 끝 포함)의 모든 시드로 테스트를 실행합니다. 시간이 오래 걸릴 수 있으므로 전체 테스트 모음이 아닌 개별 테스트에만 사용하세요!

변수를 설정하지 않으면 42를 전역 시드로 결정론적으로 사용합니다. 이를 통해 scikit-learn 테스트 모음은 기본적으로 최대한 결정론적으로 동작하며, 친절한 서드파티 패키지 메인테이너에게 지장을 주지 않습니다. 마찬가지로 풀 리퀘스트의 CI 설정에서도 이 변수를 설정하면 안 됩니다. 친절한 기여자가 자신의 PR 변경 사항과 무관한 테스트에서 시드 민감성 회귀를 처음으로 마주치는 사람이 되지 않게 하기 위해서입니다. 이 때문에 번거로워야 하는 사람은 야간 빌드 결과를 지켜보는 scikit-learn 메인테이너뿐입니다.

이 픽스처를 사용하는 새 테스트 함수를 작성할 때는 다음 명령을 사용해 로컬 컴퓨터에서 허용되는 모든 시드에 대해 결정론적으로 통과하는지 확인하세요.

```console
$ SKLEARN_TESTS_GLOBAL_RANDOM_SEED="all" pytest -v -k test_your_test_name
```

### `SKLEARN_TESTS_USE_THREADING_BACKEND_WITH_HIGH_PARALLELISM`

배경을 설명하면, scikit-learn은 병렬 처리에 joblib을 사용합니다. joblib은 여러 백엔드를 지원하며, scikit-learn은 많은 경우 병렬 처리를 비활성화한 채 프로세스 풀 기반 백엔드를 기본으로 사용합니다.

이 환경 변수를 `1`로 설정하면 joblib이 전역적으로 `"threading"` 백엔드로 설정되고, joblib의 `n_jobs`가 코어 수에 비해 많은 스레드 수로 설정됩니다. 이렇게 하면 기본적으로 병렬 처리를 사용하지 않는 경우에도 병렬 처리 버그를 잡아낼 수 있고, 일부 스레드 안전성 버그도 잡아낼 가능성이 있습니다.

스레딩에 초점을 두고 있으므로, 이 테스트는 자유 스레드 Python 빌드에서 실행하는 것을 권장합니다.

### `SKLEARN_SKIP_NETWORK_TESTS`

이 환경 변수를 `0`으로 설정하면 네트워크 접근이 필요한 테스트가 활성화됩니다. 설정하지 않거나 0이 아닌 값으로 설정하면 네트워크 테스트를 건너뜁니다.

### `SKLEARN_RUN_FLOAT32_TESTS`

이 환경 변수를 ‘1’로 설정하면 `global_dtype` 픽스처를 사용하는 테스트가 float32 데이터로도 실행됩니다. 이 환경 변수를 설정하지 않으면 테스트는 float64 데이터로만 실행됩니다.

### `SKLEARN_WARNINGS_AS_ERRORS`

이 환경 변수는 테스트와 문서 빌드에서 Python 경고를 오류로 바꾸는 데 사용됩니다.

일부 CI(지속적 통합) 빌드는 `SKLEARN_WARNINGS_AS_ERRORS=1`을 설정합니다. 예를 들어 의존성의 사용 중단 경고를 놓치지 않고 그에 맞게 코드를 조정하기 위해서입니다.

이런 CI 빌드와 같은 “경고를 오류로” 설정으로 로컬에서 실행하려면 `SKLEARN_WARNINGS_AS_ERRORS=1`을 설정하면 됩니다.

기본적으로 경고는 오류로 바뀌지 않습니다. `SKLEARN_WARNINGS_AS_ERRORS`를 설정하지 않았거나 `SKLEARN_WARNINGS_AS_ERRORS=0`인 경우가 이에 해당합니다.

경고가 서드파티 라이브러리에서 발생해 우리가 할 수 있는 일이 별로 없는 경우도 있으므로, 이 환경 변수는 특정 경고 필터를 사용해 일부 경고를 무시합니다. 경고 필터는 `sklearn/utils/_testing.py`의 `_get_warnings_filters_info_list` 함수에서 볼 수 있습니다.

정의되지 않은 참조나 toctree에 빠진 문서 같은 Sphinx 경고는 별도로 처리되며 이 환경 변수로 제어되지 않습니다. Sphinx 경고나 오류가 PR에서 변경된 파일을 언급하면 풀 리퀘스트가 실패합니다. `main`과 유지 관리 브랜치에 푸시하면 CircleCI `doc` 작업의 모든 Sphinx 경고가 오류로 바뀝니다.

## 빌드와 디버깅

### `SKLEARN_ENABLE_DEBUG_CYTHON_DIRECTIVES`

이 환경 변수를 0이 아닌 값으로 설정하면 `Cython` 지시어 `boundscheck`가 `True`로 설정됩니다. 세그먼테이션 오류를 찾는 데 유용합니다.

### `SKLEARN_SKIP_OPENMP_TEST`

아무 값으로든 설정하면 scikit-learn이 OpenMP 기반 병렬 처리를 활성화해 빌드되었는지 확인하는 테스트를 건너뜁니다.

### `SKLEARN_TEST_NO_OPENMP`

`true`로 설정하면, CI에서 OpenMP 지원 없이 macOS에서 scikit-learn을 빌드하고 테스트하는 데 사용됩니다.
