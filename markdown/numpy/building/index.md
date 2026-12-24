<!-- 원문: https://numpy.org/doc/stable/building/index.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 소스에서 빌드

참고

NumPy를 설치하기만 하려는 경우에는 바이너리를 사용하는 것을 권장합니다. 자세한 내용은 [설치](https://numpy.org/install)를 참고하세요.

소스에서 NumPy를 빌드하려면 먼저 시스템 수준 의존성(컴파일러, BLAS/LAPACK 라이브러리 등)을 설정한 다음 빌드를 호출해야 합니다. 빌드는 로컬에서 사용할 NumPy를 설치하거나, NumPy 자체를 개발하거나, 재배포 가능한 바이너리 패키지를 만들기 위해 할 수 있습니다. 그리고 빌드 방식의 여러 측면을 사용자 정의하고 싶을 수도 있습니다. 이 가이드는 이 모든 측면을 다룹니다. 또한 NumPy 빌드가 어떻게 동작하는지에 대한 배경 정보와, 관련된 일반적인 Python 빌드 및 패키징 문서의 최신 가이드로 가는 링크를 제공합니다.

## 시스템 수준 의존성

NumPy는 속도를 위해 컴파일된 코드를 사용합니다. 따라서 시스템에서 NumPy를 빌드하려면 컴파일러와 그 밖의 몇 가지 시스템 수준(즉 Python이나 PyPI에 속하지 않는) 의존성이 필요합니다.

참고

Conda를 사용한다면 Windows용 컴파일러나 macOS용 Apple Developer Tools 설치를 제외하고 이 절의 단계를 건너뛸 수 있습니다. 다른 모든 의존성은 `mamba env create -f environment.yml` 명령으로 자동 설치됩니다.

Linux
macOS
Windows
ARM64 기반 Windows

시스템 Python과 `pip`를 사용하려면 다음이 필요합니다.

- C 및 C++ 컴파일러(보통 GCC).
- Python 헤더 파일(보통 `python3-dev` 또는 `python3-devel`이라는 이름의 패키지)
- BLAS와 LAPACK 라이브러리. [OpenBLAS](https://github.com/OpenMathLib/OpenBLAS/)가 NumPy의 기본값이며, 다른 변형으로는 Apple Accelerate, [MKL](https://software.intel.com/en-us/intel-mkl), [ATLAS](https://math-atlas.sourceforge.net/), 그리고 [Netlib](https://www.netlib.org/lapack/index.html)(또는 “Reference”) BLAS와 LAPACK이 있습니다.
- 의존성 감지를 위한 `pkg-config`.
- Fortran 컴파일러는 `f2py` 테스트를 실행할 때만 필요합니다. 아래 안내에는 Fortran 컴파일러가 포함되어 있지만 빼도 문제가 없습니다.

Debian/Ubuntu Linux
Fedora
CentOS/RHEL
Arch

NumPy 빌드 요구 사항을 설치하려면 다음과 같이 합니다:

```python
sudo apt install -y gcc g++ gfortran libopenblas-dev liblapack-dev pkg-config python3-pip python3-dev
```

또는 다음과 같이 할 수도 있습니다:

```python
sudo apt build-dep numpy
```

이 명령은 NumPy를 빌드하는 데 필요한 모든 것을 설치하며, 새 의존성이나 요구 버전의 갱신을 패키지 관리자가 처리해 준다는 장점이 있습니다.

NumPy 빌드 요구 사항을 설치하려면 다음과 같이 합니다:

```python
sudo dnf install gcc-gfortran python3-devel openblas-devel lapack-devel pkgconfig
```

또는 다음과 같이 할 수도 있습니다:

```python
sudo dnf builddep numpy
```

이 명령은 NumPy를 빌드하는 데 필요한 모든 것을 설치하며, 새 의존성이나 요구 버전의 갱신을 패키지 관리자가 처리해 준다는 장점이 있습니다.

NumPy 빌드 요구 사항을 설치하려면 다음과 같이 합니다:

```python
sudo yum install gcc-gfortran python3-devel openblas-devel lapack-devel pkgconfig
```

또는 다음과 같이 할 수도 있습니다:

```python
sudo yum-builddep numpy
```

이 명령은 NumPy를 빌드하는 데 필요한 모든 것을 설치하며, 새 의존성이나 요구 버전의 갱신을 패키지 관리자가 처리해 준다는 장점이 있습니다.

NumPy 빌드 요구 사항을 설치하려면 다음과 같이 합니다:

```python
sudo pacman -S gcc-fortran openblas pkgconf
```

Apple Developer Tools를 설치합니다. 쉬운 방법은 [터미널 창을 열고](https://blog.teamtreehouse.com/introduction-to-the-mac-os-x-command-line) 다음 명령을 입력한 뒤:

```python
xcode-select --install
```

프롬프트를 따르는 것입니다. Apple Developer Tools에는 Git, Clang C/C++ 컴파일러, 그리고 필요할 수 있는 그 밖의 개발 유틸리티가 포함되어 있습니다.

macOS 시스템 Python은 사용하지 *마세요*. 대신 [python.org 설치 프로그램](https://www.python.org/downloads/)이나 Homebrew, MacPorts, Fink 같은 패키지 관리자로 Python을 설치하세요.

macOS >=13.3에서 가장 쉬운 빌드 옵션은 Accelerate를 사용하는 것으로, 이미 설치되어 있으며 기본적으로 자동 사용됩니다.

이전 macOS 버전에서는 다른 BLAS 라이브러리(아마도 OpenBLAS)와, OpenBLAS를 감지하기 위한 pkg-config가 필요합니다. 이들은 [Homebrew](https://brew.sh/)로 설치하는 것이 가장 쉽습니다:

```python
brew install openblas pkg-config gfortran
```

Windows에서 NumPy를 빌드하는 것은 컴파일러를 설정해야 하므로 macOS나 Linux에 비해 조금 더 어렵습니다. 먼저 Microsoft Visual Studio를 설치합니다. 2019 Community Edition 또는 그보다 새로운 버전이면 됩니다([Visual Studio 다운로드 사이트](https://visualstudio.microsoft.com/downloads/)를 참고하세요). 이는 Windows Universal C Runtime을 확보하기 위해 필요합니다. 권장되는 UCRT 버전은 10.0.22621.0 이상입니다.

MSVC 설치 프로그램은 컴파일러를 시스템 경로에 넣지 않으며, 설치 위치가 바뀔 수 있습니다. 설치 위치를 조회할 수 있도록 MSVC에는 `vswhere.exe` 명령줄 유틸리티가 함께 제공됩니다. 그리고 사용 중인 셸 안에서 C/C++ 컴파일러를 사용할 수 있게 하려면 올바른 비트 수와 아키텍처에 맞는 `.bat` 파일을 실행해야 합니다(예: 64비트 Intel CPU에서는 `vcvars64.bat`를 사용합니다).

자세한 안내는 [명령줄에서 Microsoft C++ 도구 집합 사용하기](https://learn.microsoft.com/en-us/cpp/build/building-on-the-command-line?view=msvc-170)를 참고하세요.

`f2py`가 필요 없다면 MSVC만으로 충분합니다. (`f2py`에 필요한) Fortran 컴파일러 설정은 [F2PY와 Windows](https://numpy.org/doc/2.5/f2py/windows/index.html#f2py-windows "(numpyref에서)")를 참고하세요.

참고

컴파일러를 찾을 수 있으려면 컴파일러가 시스템 경로에 있어야 합니다(즉 `PATH` 환경 변수에 컴파일러 실행 파일을 찾을 수 있는 디렉터리가 포함되어야 합니다). 단, MSVC는 예외로, `PATH`에 다른 컴파일러가 없는 경우에만 자동으로 발견됩니다. 빌드를 호출할 때는 어떤 셸(예: Powershell, `cmd`, Git Bash)이든 사용할 수 있습니다.

경고

conda 환경을 사용할 때 오래된 Fortran 컴파일러 때문에 환경 생성이 되지 않을 수 있습니다. 그런 일이 생기면 `environment.yml`에서 `compilers` 항목을 제거하고 다시 시도하세요. Fortran 컴파일러는 [F2PY Windows 문서](https://numpy.org/doc/2.5/f2py/windows/index.html#f2py-windows "(numpyref에서)")에 설명된 대로 설치해야 합니다.

ARM64 기반 Windows에서는 NumPy를 빌드하는 데 사용할 수 있는 컴파일러 선택지가 제한적입니다. GCC와 gfortran은 아직 지원되지 않습니다. 현재 ARM64 기반 Windows용 NumPy 빌드는 MSVC와 LLVM 툴체인에서 지원됩니다.

먼저 Microsoft Visual Studio를 설치합니다. 2022 Community Edition이면 됩니다([Visual Studio 다운로드 사이트](https://visualstudio.microsoft.com/downloads/)를 참고하세요). WoA에서 NumPy를 빌드하는 데 필요한 Visual Studio 구성 요소를 [여기](https://gist.github.com/Mugundanmcw/c3bb93018d5da9311fb2b222f205ba19)를 참고해 설치했는지 확인하세요.

MSVC 설치 프로그램은 컴파일러를 시스템 경로에 넣지 않으며, 설치 위치가 바뀔 수 있습니다. 설치 위치를 조회할 수 있도록 MSVC에는 `vswhere.exe` 명령줄 유틸리티가 함께 제공됩니다. 그리고 사용 중인 셸 안에서 C/C++ 컴파일러를 사용할 수 있게 하려면 올바른 비트 수와 아키텍처에 맞는 `.bat` 파일을 실행해야 합니다(예: ARM64 기반 CPU에서는 `vcvarsarm64.bat`를 사용합니다).

자세한 안내는 [명령줄에서 Microsoft C++ 도구 집합 사용하기](https://learn.microsoft.com/en-us/cpp/build/building-on-the-command-line?view=msvc-170)를 참고하세요.

`f2py`가 필요 없다면 MSVC만으로 충분합니다. (`f2py`에 필요한) Fortran 컴파일러 설정은 [F2PY와 Windows](https://numpy.org/doc/2.5/f2py/windows/index.html#f2py-windows "(numpyref에서)")를 참고하세요.

참고

컴파일러를 찾을 수 있으려면 컴파일러가 시스템 경로에 있어야 합니다(즉 `PATH` 환경 변수에 컴파일러 실행 파일을 찾을 수 있는 디렉터리가 포함되어야 합니다). 단, MSVC는 예외로, `PATH`에 다른 컴파일러가 없는 경우에만 자동으로 발견됩니다. 빌드를 호출할 때는 어떤 셸(예: Powershell, `cmd`, Git Bash)이든 사용할 수 있습니다.

경고

현재 Conda 환경은 [ARM64 기반 Windows](https://github.com/conda-forge/conda-forge.github.io/issues/1940)에서 아직 공식적으로 지원되지 않습니다. 현재의 접근 방식은 ARM64 기반 Windows에서 NumPy를 소스로부터 빌드하는 데 virtualenv를 사용합니다.

## 소스에서 NumPy 빌드하기

소스에서 NumPy를 한 번만 설치하고 개발 작업은 하지 않을 것이라면, `pip`를 사용해 빌드하고 설치하는 방법을 권장합니다. 그렇지 않다면 conda를 권장합니다.

참고

아직 conda가 설치되어 있지 않다면 [Miniforge](https://github.com/conda-forge/miniforge) 사용을 권장합니다. 다만 어떤 종류의 conda든 동작합니다.

### NumPy를 사용하기 위해 소스에서 빌드하기

Conda 환경
가상 환경 또는 시스템 Python

conda 환경을 사용하더라도 NumPy의 소스 빌드를 호출하는 데 쓰는 도구는 여전히 `pip`입니다. PyPI의 `numpy` 휠을 대상으로 빌드하지 않도록 `pip install` 명령에 항상 `--no-build-isolation` 플래그를 사용하는 것이 중요합니다. 이것이 동작하려면 먼저 나머지 빌드 의존성을 conda 환경에 설치해야 합니다:

```python
# Either install all NumPy dev dependencies into a fresh conda environment
mamba env create -f environment.yml

# Or, install only the required build dependencies
mamba install python numpy cython compilers openblas meson-python pkg-config

# To build the latest stable release:
pip install numpy --no-build-isolation --no-binary numpy

# To build a development version, you need a local clone of the NumPy git repository:
git clone https://github.com/numpy/numpy.git
cd numpy
git submodule update --init
pip install . --no-build-isolation
```

경고

Windows에서는 AR, LD, LDFLAGS 환경 변수가 설정되어 있어 pip install 명령이 실패할 수 있습니다. 이 변수들은 flang에만 필요하므로 pip install을 실행하기 전에 설정을 해제해도 안전합니다.

```python
# To build the latest stable release:
pip install numpy --no-binary numpy

# To build a development version, you need a local clone of the NumPy git repository:
git clone https://github.com/numpy/numpy.git
cd numpy
git submodule update --init
pip install .
```

### NumPy 개발을 위해 소스에서 빌드하기

NumPy 자체를 작업하기 위해 소스에서 빌드하려면 먼저 NumPy 저장소를 복제합니다:

```python
git clone https://github.com/numpy/numpy.git
cd numpy
git submodule update --init
```

그런 다음 다음 작업을 합니다.

1. 전용 개발 환경(가상 환경 또는 conda 환경)을 만듭니다.
2. 필요한 모든 의존성(*빌드* 의존성과 *테스트*, *문서*, *선택적* 의존성)을 설치합니다.
3. `spin` 개발자 인터페이스로 NumPy를 빌드합니다.

(3)단계는 항상 같고, (1)단계와 (2)단계는 conda 환경과 가상 환경에서 서로 다릅니다.

Conda 환경
가상 환경 또는 시스템 Python

필수 의존성과 선택적 의존성이 모두 설치된 `numpy-dev` 개발 환경을 만들려면 다음을 실행합니다:

```python
mamba env create -f environment.yml
mamba activate numpy-dev
```

참고

가상 환경을 관리하는 도구는 `venv`, `virtualenv`/`virtualenvwrapper`, `pyenv`/`pyenv-virtualenv`, Poetry, PDM, Hatch 등 많이 있습니다. 여기서는 Python 표준 라이브러리에 포함된 기본 `venv` 도구를 사용합니다. 다른 어떤 도구를 사용해도 되며, 필요한 것은 활성화된 Python 환경뿐입니다.

`venv`라는 새 디렉터리에 가상 환경을 만들고 활성화합니다(정확한 활성화 명령은 운영 체제와 셸에 따라 다를 수 있습니다. `venv` 문서의 [“How venvs work”](https://docs.python.org/3/library/venv.html#how-venvs-work)를 참고하세요).

Linux
macOS
Windows
ARM64 기반 Windows

```python
python -m venv venv
source venv/bin/activate
```

```python
python -m venv venv
source venv/bin/activate
```

```python
python -m venv venv
.\venv\Scripts\activate
```

```python
python -m venv venv
.\venv\Scripts\activate
```

참고

BLAS와 LAPACK 함수를 사용하는 NumPy를 빌드하려면 런타임에 OpenBLAS 라이브러리가 필요합니다. ARM64 기반 Windows에서는 OpenBLAS 의존성을 위한 pkg-config를 설정하면 됩니다. ARM64 기반 Windows용 OpenBLAS의 빌드 단계는 [여기](http://www.openmathlib.org/OpenBLAS/docs/install/#windows-on-arm)에서 볼 수 있습니다.

그런 다음 PyPI에서 Python 수준 의존성을 설치합니다:

```python
python -m pip install -r requirements/build_requirements.txt
```

활성화된 개발 환경에서 NumPy를 빌드하려면 다음을 실행합니다:

```python
spin build
```

이렇게 하면 NumPy가 저장소 안에(기본적으로 `build-install` 디렉터리에) 설치됩니다. 그런 다음 테스트를 실행하거나(`spin test`), IPython으로 들어가거나(`spin ipython`), html 문서 빌드나 벤치마크 실행 같은 다른 개발 단계를 수행할 수 있습니다. `spin` 인터페이스는 자체적으로 설명을 제공하므로 자세한 안내는 `spin --help`와 `spin <subcommand> --help`를 참고하세요.

경고

Windows의 활성화된 conda 환경에서는 AR, LD, LDFLAGS 환경 변수가 설정되어 있어 빌드가 실패할 수 있습니다. 이 변수들은 flang에만 필요하므로 빌드할 때 설정을 해제해도 안전합니다.

IDE 지원과 편집 가능 설치

`spin` 인터페이스는 NumPy를 작업할 때 권장하는 방법이지만 한 가지 제한이 있습니다. 사용자 정의 설치 위치 때문에 `spin`으로 설치한 NumPy는 IDE 안에서 자동으로 인식되지 않습니다(예: “run” 버튼으로 스크립트를 실행하거나 시각적으로 중단점을 설정할 때). 이는 *제자리 빌드*(또는 “편집 가능 설치”)에서 더 잘 동작합니다.

편집 가능 설치(editable install)가 지원됩니다. **하나의 저장소 복제본에서는 편집 가능 설치나** `spin` **중 하나를 사용할 수 있지만 둘 다 사용할 수는 없다**는 점을 이해하는 것이 중요합니다. 편집 가능 설치를 사용한다면 `spin` 대신 `pytest`와 다른 개발 도구를 직접 사용해야 합니다.

편집 가능 설치를 사용하려면 깨끗한 저장소에서 시작하고(이전에 `spin`으로 빌드했다면 `git clean -xdf`를 실행하세요) 이 페이지 위쪽에 설명된 대로 모든 의존성이 올바르게 설정되어 있는지 확인하세요. 그런 다음 다음과 같이 합니다:

```python
# Note: the --no-build-isolation is important!
pip install -e . --no-build-isolation

# To run the tests for, e.g., the `numpy.linalg` module:
pytest numpy/linalg
```

컴파일된 코드를 포함해 NumPy 코드를 변경할 때 수동으로 다시 빌드하거나 다시 설치할 필요가 없습니다. NumPy는 Python 인터프리터가 NumPy를 임포트할 때마다 자동으로 다시 빌드됩니다. 이것이 내부적으로 어떻게 동작하는지에 대한 자세한 내용은 편집 가능 설치에 관한 [meson-python](https://mesonbuild.com/meson-python/) 문서를 참고하세요.

빌드된 확장 모듈을 제거하는 `git clean -xdf`를 실행할 때는 `pip uninstall numpy`로 NumPy도 제거하는 것을 잊지 마세요.

경고

편집 가능 설치는 근본적으로 불완전한 설치라는 점에 유의하세요. 보장하는 것은 `import numpy`가 동작한다는 것뿐이므로, NumPy 자체를 작업하거나 NumPy에 의존하는 순수 Python 패키지를 작업하는 데 적합합니다. 헤더, 엔트리 포인트 등은 편집 가능 설치에서 사용하지 못할 수 있습니다.

## 빌드 사용자 정의하기

- [컴파일러 선택과 빌드 사용자 정의](compilers_and_options.md)
- [BLAS와 LAPACK](blas_lapack.md)
- [CPU 지원과 SIMD](cpu_simd.md)
- [크로스 컴파일](cross_compilation.md)
- [재배포 가능한 바이너리 빌드하기](redistributable_binaries.md)

## 배경 정보

- [Meson 이해하기](understanding_meson.md)
- [빌드 단계 들여다보기](introspecting_a_build.md)
- [Meson과 `distutils`의 작업 방식](distutils_equivalents.md)
