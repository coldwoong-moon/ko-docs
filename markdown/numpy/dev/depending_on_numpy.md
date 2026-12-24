<!-- 원문: https://numpy.org/doc/stable/dev/depending_on_numpy.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 다운스트림 패키지 작성자를 위한 안내

이 문서는 NumPy에 의존하는 패키지를 작성할 때의 몇 가지 모범 사례를 설명하는 것을 목표로 합니다.

## NumPy의 버전 관리와 API/ABI 안정성 이해하기

NumPy는 [**PEP 440**](https://peps.python.org/pep-0440/)을 준수하는 표준 버전 체계인 `major.minor.bugfix`를 사용합니다. *메이저* 릴리스는 매우 드물며, 있다면 대개 ABI가 깨진다는 것을 나타냅니다. NumPy 1.xx 릴리스는 2006년부터 2023년까지 있었고, 2024년 초의 NumPy 2.0은 ABI를 변경한 첫 번째 릴리스입니다(마이너 릴리스에서 특수한 경우에 대한 사소한 ABI 깨짐이 몇 번 있었을 수 있습니다). *마이너* 버전은 보통 6개월마다 정기적으로 릴리스됩니다. 마이너 버전에는 새 기능, 사용 중단, 그리고 이전에 사용 중단된 코드의 제거가 포함됩니다. *버그 수정* 릴리스는 더 자주 만들어지며, 새 기능이나 사용 중단을 포함하지 않습니다.

Python 자체와 잘 알려진 다른 대부분의 과학 Python 프로젝트처럼 NumPy는 시맨틱 버저닝을 사용하지 **않는다**는 점을 아는 것이 중요합니다. 대신 하위 호환되지 않는 API 변경에는 최소 두 번의 릴리스 동안 사용 중단 경고가 필요합니다. 자세한 내용은 NEP23을 참고하세요.

NumPy는 Python API와 C-API를 모두 제공합니다. C-API는 직접 접근하거나 Cython, f2py 같은 도구를 통해 접근할 수 있습니다. 패키지가 C-API를 사용한다면 NumPy의 애플리케이션 바이너리 인터페이스(ABI) 호환성을 이해하는 것이 중요합니다. NumPy의 ABI는 상위 호환되지만 하위 호환되지는 않습니다. 즉 이전 버전의 NumPy로 컴파일한 바이너리는 새 버전에서도 동작하지만, 새 버전의 NumPy로 컴파일한 바이너리가 이전 버전에서 반드시 동작하는 것은 아닙니다.

모듈은 [CPython의 abi3 모드](https://docs.python.org/3.15/c-api/stable.html#stable-abi "(in Python v3.15)")에서 NumPy 2.0 이상으로도 안전하게 빌드할 수 있습니다. 이 모드에서는 Python의 단일(최소 지원) 버전으로 빌드하면서도 같은 계열(예: `3.x`)의 더 높은 버전과 상위 호환되게 할 수 있습니다. 이렇게 하면 빌드하고 배포해야 하는 휠의 수를 크게 줄일 수 있습니다. 자세한 정보와 예제는 [cibuildwheel 문서](https://cibuildwheel.pypa.io/en/stable/faq/#abi3)를 참고하세요.

## NumPy main 브랜치 또는 사전 릴리스로 테스트하기

NumPy에 의존하며 활발히 유지 관리되는 큰 패키지라면 CI에서 NumPy 개발 버전으로 테스트하는 것을 권장합니다. 이를 쉽게 할 수 있도록 나이틀리 빌드가 <https://anaconda.org/scientific-python-nightly-wheels/> 에서 휠로 제공됩니다. 설치 명령 예시는 다음과 같습니다:

```python
pip install -U --pre --only-binary :all: -i https://pypi.anaconda.org/scientific-python-nightly-wheels/simple numpy
```

이렇게 하면 다음 NumPy 릴리스 전에 고쳐야 할 NumPy의 회귀를 찾아내는 데 도움이 됩니다. 또한 이 작업의 CI에서는 경고를 오류로 발생시키는 것을 권장합니다. 모든 경고를 대상으로 하거나, 그렇지 않으면 적어도 `DeprecationWarning`과 `FutureWarning`을 대상으로 하세요. 그러면 코드를 맞춰야 하는 NumPy의 변경을 일찍 알 수 있습니다.

최신 NumPy 나이틀리 빌드로 자체 휠 빌드를 테스트하고 싶고 `cibuildwheel`을 사용한다면, CI 설정 파일에 다음과 같은 내용이 필요할 수 있습니다.

```python
CIBW_ENVIRONMENT: "PIP_PRE=1 PIP_EXTRA_INDEX_URL=https://pypi.anaconda.org/scientific-python-nightly-wheels/simple"
```

## NumPy에 대한 의존성 추가하기

### 빌드 시 의존성

참고

NumPy 1.25 이전에는 NumPy C-API가 기본적으로 하위 호환되는 방식으로 노출되지 *않았습니다*. 즉 1.25보다 이전 버전의 NumPy로 컴파일할 때는 지원하려는 가장 오래된 버전으로 컴파일해야 합니다. 이는 [oldest-supported-numpy](https://github.com/scipy/oldest-supported-numpy/)를 사용해 할 수 있습니다. [NumPy 1.24 문서](https://numpy.org/doc/1.24/dev/depending_on_numpy.html)를 참고하세요.

패키지가 NumPy C-API를 직접 사용하거나, Cython이나 Pythran처럼 NumPy C-API에 의존하는 다른 도구를 사용한다면 NumPy는 그 패키지의 *빌드 시* 의존성입니다.

기본적으로 NumPy는 현재 NumPy가 지원하는 가장 오래된 Python 버전을 지원하는 가장 이른 NumPy 버전과 하위 호환되는 API를 노출합니다. 예를 들어 NumPy 1.25.0은 Python 3.9 이상을 지원하고, Python 3.9를 지원하는 가장 이른 NumPy 버전은 1.19였습니다. 따라서 기본값을 사용할 때 NumPy 1.25는 NumPy 1.19와 호환되는 C-API를 노출한다고 보장합니다(정확한 버전은 NumPy 내부 헤더 파일에서 설정됩니다).

NumPy는 모든 마이너 릴리스에 대해 상위 호환되기도 하지만, 메이저 릴리스에서는 다시 컴파일해야 합니다(아래쪽의 NumPy 2.0 관련 조언을 참고하세요).

기본 동작은 예를 들어 다음을 추가해 사용자 정의할 수 있습니다:

```python
#define NPY_TARGET_VERSION NPY_1_22_API_VERSION
```

이 내용(또는 동등한 `-D` 컴파일러 플래그)은 NumPy C-API가 필요한 모든 확장 모듈에서 NumPy 헤더를 포함하기 전에 넣습니다. 이는 주로 이전 버전과 호환되지 않는 것을 감수하고 새로 추가된 API를 사용해야 할 때 유용합니다.

어떤 이유로 현재 설치된 NumPy 버전에 맞춰 기본적으로 컴파일하고 싶다면 다음을 추가할 수 있습니다:

```python
#ifndef NPY_TARGET_VERSION
    #define NPY_TARGET_VERSION NPY_API_VERSION
#endif
```

이렇게 하면 사용자가 `-DNPY_TARGET_VERSION`으로 기본값을 재정의할 수 있습니다. 이 정의는 각 확장 모듈(`import_array()`를 사용하는 모듈)에서 일관되어야 하며 umath 모듈에도 적용됩니다.

NumPy로 컴파일할 때는 `pyproject.toml`에 적절한 버전 제한을 추가해야 합니다(PEP 517 참고). 확장이 NumPy의 새 메이저 릴리스와 호환되지 않으며 매우 오래된 버전과도 호환되지 않을 수 있기 때문입니다.

conda-forge 패키지의 경우 [여기](https://conda-forge.org/docs/maintainer/knowledge_base.html#building-against-numpy)에서 C API를 사용할 때 `numpy`에 대한 의존성을 선언하는 방법을 참고하세요.

### 런타임 의존성과 버전 범위

NumPy 자체와 많은 핵심 과학 Python 패키지는 오래된 Python 및 NumPy 버전의 지원을 중단하는 일정에 합의했습니다. NEP29를 참고하세요. NumPy에 의존하는 모든 패키지가 NEP 29의 권장 사항을 따르는 것을 권장합니다.

*런타임 의존성*의 경우 *pyproject.toml*에 버전 범위를 지정하세요.

NumPy에 의존하는 대부분의 라이브러리는 버전 상한을 설정할 필요가 없습니다. NumPy는 하위 호환성을 유지하도록 주의를 기울입니다.

그렇지만 (a) 자주 릴리스하는 것이 보장된 프로젝트이고, (b) NumPy API의 큰 부분을 사용하며, (c) NumPy의 변경이 코드를 깨뜨릴까 걱정된다면 `<MAJOR.MINOR + N`을 상한으로 설정할 수 있습니다. 여기서 N은 3 이상이고 `MAJOR.MINOR`는 NumPy의 현재 릴리스입니다 [[*]](#id3). NumPy C-API를 (직접 또는 Cython을 통해) 사용한다면 ABI가 깨지는 것을 막기 위해 현재 메이저 버전을 고정할 수도 있습니다. NumPy에 상한을 설정하면 [라이브러리를 다른 최신 패키지와 함께 설치하는 능력에 영향을 줄](https://iscinumpy.dev/post/bound-version-constraints/) 수 있다는 점에 유의하세요.

[[*](#id2)]

`N=3`으로 설정하는 이유는 NumPy가 드물게 호환성을 깨는 변경을 할 때 최소 두 번의 릴리스 동안 경고를 발생시키기 때문입니다. (NumPy는 약 6개월마다 한 번 릴리스하므로 이는 최소 1년의 기간에 해당합니다. 따라서 프로젝트가 적어도 그 주기로 릴리스해야 한다는 요구 사항이 뒤따릅니다.)

참고

SciPy가 휠을 빌드하고 빌드 시 및 런타임 의존성을 다루는 방법에 대한 추가 문서는 [여기](https://scipy.github.io/devdocs/dev/core-dev/index.html#distributing)에 있습니다.

NumPy와 SciPy의 휠 빌드 CI도 참고 자료로 유용할 수 있습니다. [NumPy는 여기](https://github.com/MacPython/numpy-wheels), [SciPy는 여기](https://github.com/MacPython/scipy-wheels)에서 찾을 수 있습니다.

### NumPy 2.0 관련 조언

NumPy 2.0은 ABI를 깨는 릴리스이지만, 2.0과 1.xx 릴리스 모두에서 동작하는 휠을 빌드하는 기능을 지원합니다. 다음을 이해하는 것이 중요합니다.

1. 빌드 시 NumPy 1.xx 버전을 사용해 패키지의 휠을 빌드하면 그 휠은 NumPy 2.0에서 **동작하지 않습니다**.
2. 빌드 시 NumPy 2.x 버전을 사용해 패키지의 휠을 빌드하면 그 휠은 NumPy 1.xx에서 **동작합니다**.

2.0의 NumPy ABI가 안정적이라고 처음으로 보장되는 시점은 2.0의 첫 번째 릴리스 후보(즉 2.0.0rc1)의 릴리스입니다. NumPy에 대한 의존성을 다루는 방법에 대한 조언은 다음과 같습니다.

1. 패키지의 main(개발) 브랜치에는 아무런 제약도 추가하지 마세요.
2. NumPy C-API에 의존한다면(예: C/C++에서 직접 사용하거나 NumPy를 사용하는 Cython 코드를 통해), 릴리스용으로/릴리스 브랜치에서 패키지의 의존성 메타데이터에 `numpy<2.0` 요구 사항을 추가하세요. numpy `2.0.0rc1`이 릴리스되어 이를 대상으로 할 수 있을 때까지 그렇게 하세요. *근거: 2.0에서 NumPy C ABI가 바뀌므로 NumPy에 의존하는 컴파일된 확장 모듈은 모두 깨지며, 다시 컴파일해야 합니다.*
3. NumPy Python API의 넓은 부분에 의존한다면, 코드가 2.0의 변경에 맞게 갱신되었다고 확신할 때까지(즉 `2.0.0rc1`로 동작을 테스트했을 때까지) 같은 `numpy<2.0` 요구 사항을 메타데이터에 추가하는 것도 고려하세요. *근거: 상당한 API 정리를 할 예정이며, 많은 별칭과 사용 중단되었거나 권장되지 않는 객체가 제거됩니다(예를 들어* [NumPy 2.0 마이그레이션 안내서](../numpy_2_0_migration_guide.md#numpy-2-migration-guide) *와* [NEP52](https://numpy.org/neps/nep-0052-python-api-cleanup.html) *참고). 따라서 현대적인/권장되는 함수와 객체만 사용하지 않는 한 코드를 적어도 조금은 조정해야 할 가능성이 큽니다.*
4. `numpy`에 의존하는 자체 패키지를 첫 번째 NumPy 2.0 릴리스 후보가 릴리스된 직후(아마 2024년 2월 1일 무렵)에 릴리스하도록 계획하세요. *근거: 그 시점에는 2.0과 1.X 모두에서 동작하는 패키지를 릴리스할 수 있으므로 최종 사용자가 혼란을 거의 또는 전혀 겪지 않습니다(NumPy 2.0이 릴리스되는 날에도* `pip install mypackage` *가 계속 동작하기를 원할 것입니다).*
5. `2.0.0rc1`을 사용할 수 있게 되면 아래에 설명하는 방식으로 `pyproject.toml`의 메타데이터를 조정할 수 있습니다.

두 가지 경우가 있습니다. numpy 1.xx와의 호환성을 유지하면서 2.0도 지원해야 하는 경우와, 패키지의 새 릴리스에서 numpy 1.xx 지원을 중단하고 >=2.0만 지원할 수 있는 경우입니다. 후자가 더 간단하지만 사용자에게 더 제한적일 수 있습니다. 이 경우 빌드 및 런타임 요구 사항에 `numpy>=2.0`(또는 `numpy>=2.0.0rc1`)을 추가하기만 하면 됩니다. 이제 조금 더 복잡한 “1.xx 및 2.x와의 호환성 유지”에 초점을 맞추겠습니다.

*NumPy C-API를 (C/Cython 등을 통해) 사용하며 NumPy 1.23.5 이상을 지원하려는 패키지의 예*:

```ini
[build-system]
build-backend = ...
requires = [
    # Note for packagers: this constraint is specific to wheels
    # for PyPI; it is also supported to build against 1.xx still.
    # If you do so, please ensure to include a `numpy<2.0`
    # runtime requirement for those binary packages.
    "numpy>=2.0.0rc1",
    ...
]

[project]
dependencies = [
    "numpy>=1.23.5",
]
```

휠을 통해 빌드/설치한 다음 패키지가 지원하는 가장 오래된 numpy 버전으로 테스트를 실행하는 CI 작업을 적어도 하나 두는 것을 권장합니다. 예를 들면 다음과 같습니다.

```yaml
- name: Build wheel via wheel, then install it
  run: |
    python -m build  # This will pull in numpy 2.0 in an isolated env
    python -m pip install dist/*.whl

- name: Test against oldest supported numpy version
  run: |
    python -m pip install numpy==1.23.5
    # now run test suite
```

위의 방법은 NumPy 2.0을 PyPI에서 사용할 수 있게 된 뒤에만 동작합니다. NumPy 2.0-dev 휠로 테스트하려면 numpy 나이틀리 빌드를 사용하거나(위쪽의 [이 절](#testing-prereleases) 참고) 소스에서 numpy를 빌드해야 합니다.
