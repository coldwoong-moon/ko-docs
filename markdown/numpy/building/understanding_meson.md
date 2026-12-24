<!-- 원문: https://numpy.org/doc/stable/building/understanding_meson.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# Meson 이해하기

NumPy 빌드는 빌드 시스템의 일부로 볼 수 있는 다음 도구들에 의존합니다.

- `meson`: Meson 빌드 시스템. PyPI나 conda-forge에서 순수 Python 패키지로 설치할 수 있습니다.
- `ninja`: 실제 빌드(예: 컴파일러 호출)를 수행하기 위해 Meson이 호출하는 빌드 도구. 역시 PyPI(모든 일반적인 플랫폼)나 conda-forge에서 설치할 수 있습니다.
- `pkg-config`: 의존성(특히 BLAS/LAPACK)을 찾는 데 사용되는 도구. conda-forge(그리고 Homebrew, Chocolatey, Linux 패키지 관리자)에서 사용할 수 있지만 PyPI에는 패키징되어 있지 않습니다.
- `meson-python`: Python 빌드 백엔드(즉 `pip`나 `pypa/build` 같은 빌드 프런트엔드가 `pyproject.toml`의 훅을 통해 호출하는 것). Meson 위의 얇은 계층으로, 주된 역할은 (a) 빌드 프런트엔드와 연결하고 (b) 유효한 파일 이름과 메타데이터를 갖춘 sdist와 휠을 만드는 것입니다.

경고

2023년 12월 기준으로 NumPy는 업스트림 Meson에서 아직 사용할 수 없는 SIMD 및 BLAS/LAPACK 기능에 필요한 사용자 정의 버전의 Meson을 저장소에 포함하고 있습니다. 따라서 `meson` 실행 파일을 직접 사용할 수는 없습니다. 대신 안내에서 `meson xxx`라고 하는 곳에서는 모두 `python vendored-meson/meson/meson.py xxx`를 사용하세요.

Meson을 사용한 빌드는 여러 단계로 이루어집니다.

- 컴파일러, 의존성, 빌드 옵션을 감지하고 빌드 디렉터리와 `build.ninja` 파일을 만드는 구성 단계(`meson setup`),
- 빌드된 NumPy 패키지에 속하는 확장 모듈이 컴파일되는 컴파일 단계(`meson compile` 또는 `ninja`),
- 설치 가능한 파일을 소스 디렉터리와 빌드 디렉터리에서 대상 설치 디렉터리로 설치하는 설치 단계(`meson install`),

Meson에는 좋은 빌드 의존성 추적 시스템이 있으므로, 빌드를 두 번째로 호출하면 소스나 의존성이 변경된 대상만 다시 빌드됩니다.

## Meson에 대해 더 알아보기

Meson에는 [매우 좋은 문서](https://mesonbuild.com/)가 있습니다. 읽어 둘 가치가 있으며, “X를 하는 방법”에 대한 가장 좋은 답을 얻을 수 있는 곳인 경우가 많습니다. 또한 Meson에 관한 방대한 pdf 책을 <https://nibblestew.blogspot.com/2021/12/this-year-receive-gift-of-free-meson.html> 에서 무료로 받을 수 있습니다.

Meson이 사용하는 설계 원칙에 대해 더 알아보려면 [mesonbuild.com/Videos](https://mesonbuild.com/Videos.html)에 링크된 최근 발표들도 좋은 자료입니다.

## 빌드 단계 설명

*이것은 학습 목적일 뿐이며, 이 단계들을 따로 실행할 필요는 없습니다!*

깨끗한 저장소와 완전히 설정된 conda 환경에서 시작한다고 가정합니다:

```python
git clone git@github.com:numpy/numpy.git
git submodule update --init
mamba env create -f environment.yml
mamba activate numpy-dev
```

이제 빌드의 구성 단계를 실행하면서 저장소 루트를 기준으로 빌드 산출물은 `build/`에, 로컬 설치는 `build-install/` 아래에 두도록 Meson에 지시하려면 다음과 같이 합니다:

```python
meson setup build --prefix=$PWD/build-install
```

그런 다음 빌드의 컴파일 단계를 실행하려면 다음과 같이 합니다:

```python
ninja -C build
```

위 명령에서 `-C` 뒤에는 빌드 디렉터리의 이름이 옵니다. 동시에 여러 빌드 디렉터리를 둘 수 있습니다. Meson은 완전한 소스 외부(out-of-place) 방식이므로 그 빌드들은 서로 간섭하지 않습니다. 예를 들어 GCC 빌드, Clang 빌드, 디버그 빌드를 서로 다른 디렉터리에 둘 수 있습니다.

그런 다음 NumPy를 지정한 접두 경로에 설치하려면 다음과 같이 합니다(여기서는 `build-install/`이지만, 이는 임의로 고른 이름일 뿐입니다):

```python
meson install -C build
```

그러면 `build-install/lib/python3.12/site-packages/numpy`에 설치되는데, 이 위치는 Python 경로에 없으므로 추가하려면 다음과 같이 합니다(*다시 말하지만 이것은 학습 목적이며, 보통* `PYTHONPATH`*를 명시적으로 사용하는 것은 가장 좋은 방법이 아닙니다*):

```python
export PYTHONPATH=$PWD/build-install/lib/python3.12/site-packages/
```

이제 `numpy`를 임포트하고 테스트를 실행할 수 있어야 합니다. 로컬 `numpy/` 소스 디렉터리가 아니라 패키지를 사용하도록 저장소 루트 밖으로 이동해야 한다는 점을 기억하세요:

```python
cd doc
python -c "import numpy as np; np.test()"
```

위 명령은 “빠른” numpy 테스트 모음을 실행합니다. 테스트를 실행하는 다른 방법도 동작해야 합니다. 예를 들면 다음과 같습니다:

```python
pytest --pyargs numpy
```

전체 테스트 모음은 통과해야 하며, Linux에서는(적어도 CI에서 `-Werror`를 강제하는 GCC 버전에서는) 빌드 경고가 없어야 하고 다른 플랫폼에서는 많아야 적당한 수의 경고만 있어야 합니다.
