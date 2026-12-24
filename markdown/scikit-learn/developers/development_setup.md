<!-- 원문: https://scikit-learn.org/stable/developers/development_setup.html | scikit-learn 1.10.0 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 개발 환경 설정하기

## scikit-learn 저장소 포크하기

먼저 (아직 계정이 없다면) GitHub에서 [계정을 만들고](https://github.com/join), 페이지 위쪽의 ‘Fork’ 버튼을 클릭해 [프로젝트 저장소](https://github.com/scikit-learn/scikit-learn)를 포크해야 합니다. 그러면 GitHub 사용자 계정 아래에 코드의 사본이 만들어집니다. 저장소를 포크하는 방법에 관한 자세한 내용은 [이 안내서](https://help.github.com/articles/fork-a-repo/)를 참고하세요.

다음 단계에서는 포크한 git 저장소의 로컬 복제본을 설정하는 방법과 운영 체제에 따라 scikit-learn을 로컬에 설치하는 방법을 설명합니다.

## 포크의 로컬 복제본 설정하기

GitHub 계정에 있는 scikit-learn 저장소의 포크를 로컬 디스크에 복제합니다.

```console
$ git clone https://github.com/YourLogin/scikit-learn.git  # add --depth 1 if your connection is slow
```

그리고 그 디렉터리로 이동합니다.

```console
$ cd scikit-learn
```

다음으로 `upstream` 원격 저장소를 추가합니다. 이렇게 하면 주 scikit-learn 저장소에 대한 참조가 저장되며, 이를 사용해 자신의 저장소를 최신 변경 사항과 동기화할 수 있습니다(나중에 [개발 작업 흐름](contributing.md#development-workflow)에서 필요합니다).

```console
$ git remote add upstream https://github.com/scikit-learn/scikit-learn.git
```

다음을 실행해 `upstream`과 `origin` 원격 별칭이 올바르게 설정되었는지 확인합니다.

```console
$ git remote -v
```

다음과 같이 표시되어야 합니다.

```text
origin    https://github.com/YourLogin/scikit-learn.git (fetch)
origin    https://github.com/YourLogin/scikit-learn.git (push)
upstream  https://github.com/scikit-learn/scikit-learn.git (fetch)
upstream  https://github.com/scikit-learn/scikit-learn.git (push)
```

## 전용 환경을 설정하고 의존성 설치하기

[venv](https://docs.python.org/3/tutorial/venv.html)나 [conda](https://docs.conda.io/projects/conda/en/latest/user-guide/tasks/manage-environments.html) 같은 격리된 환경을 사용하면 이전에 설치된 Python 패키지와 독립적으로 특정 버전의 scikit-learn과 그 의존성을 pip나 conda로 설치할 수 있으며, 다른 패키지와의 잠재적인 충돌을 피할 수 있습니다.

필요한 Python 의존성 외에도 scikit-learn의 [cython](https://cython.org) 확장을 빌드하려면 [OpenMP](https://en.wikipedia.org/wiki/OpenMP)를 지원하는 동작하는 C/C++ 컴파일러가 필요합니다. 아래의 플랫폼별 지침은 적합한 컴파일러를 설정하고 필요한 패키지를 설치하는 방법을 설명합니다.

Windows
MacOS
Linux

conda
pip

먼저 [OpenMP](https://en.wikipedia.org/wiki/OpenMP)를 지원하는 컴파일러를 설치해야 합니다. [Build Tools for Visual Studio 설치 프로그램](https://aka.ms/vs/17/release/vs_buildtools.exe)을 내려받고, 내려받은 `vs_buildtools.exe` 파일을 실행합니다. 설치 중에 이 스크린샷과 비슷하게 “Desktop development with C++”를 선택해야 합니다.

![../../../../scikit-learn/_images/visual-studio-build-tools-selection.png.webp](../../../scikit-learn/_images/visual-studio-build-tools-selection.png.webp)

다음으로 시스템에 맞는 [the conda-forge installer](https://conda-forge.org/download/)(Miniforge)를 내려받아 설치합니다. Conda-forge는 conda 기반의 Python 배포판과 가장 널리 쓰이는 과학 라이브러리를 제공합니다. 내려받은 “Miniforge Prompt”를 열고 필요한 Python 패키지가 있는 새 conda 환경을 만듭니다.

```bat
conda create -n sklearn-dev -c conda-forge ^
  python numpy scipy narwhals cython meson-python ninja ^
  pytest pytest-cov ruff==0.12.2 pyrefly numpydoc ^
  joblib threadpoolctl pre-commit
```

새로 만든 conda 환경을 활성화합니다.

```bat
conda activate sklearn-dev
```

먼저 [OpenMP](https://en.wikipedia.org/wiki/OpenMP)를 지원하는 컴파일러를 설치해야 합니다. [Build Tools for Visual Studio 설치 프로그램](https://aka.ms/vs/17/release/vs_buildtools.exe)을 내려받고, 내려받은 `vs_buildtools.exe` 파일을 실행합니다. 설치 중에 이 스크린샷과 비슷하게 “Desktop development with C++”를 선택해야 합니다.

![../../../../scikit-learn/_images/visual-studio-build-tools-selection.png.webp](../../../scikit-learn/_images/visual-studio-build-tools-selection.png.webp)

다음으로, 예를 들어 [공식 웹사이트](https://www.python.org/downloads/windows/)에서 64비트 버전의 Python(3.12 이상)을 설치합니다.

이제 가상 환경([venv](https://docs.python.org/3/tutorial/venv.html))을 만들고 필요한 Python 패키지를 설치합니다.

```bat
python -m venv sklearn-dev
```

```bat
sklearn-dev\Scripts\activate  # activate
```

```bat
pip install wheel numpy scipy cython meson-python ninja ^
  pytest pytest-cov ruff==0.12.2 pyrefly numpydoc ^
  joblib threadpoolctl pre-commit
```

conda
pip

macOS의 기본 C 컴파일러는 OpenMP를 직접 지원하지 않습니다. conda-forge 채널의 `compilers` 메타 패키지는 LLVM 도구 모음에 기반한 OpenMP 지원 C/C++ 컴파일러를 제공합니다. 이 패키지를 설치할 수 있게 하려면 먼저 macOS 명령줄 도구를 설치해야 합니다.

```console
$ xcode-select --install
```

다음으로 시스템에 맞는 [the conda-forge installer](https://conda-forge.org/download/)(Miniforge)를 내려받아 설치합니다. Conda-forge는 conda 기반의 Python 배포판과 가장 널리 쓰이는 과학 라이브러리를 제공합니다. 필요한 Python 패키지가 있는 새 conda 환경을 만듭니다.

```console
$ conda create -n sklearn-dev -c conda-forge python \
  numpy scipy cython meson-python ninja \
  pytest pytest-cov ruff==0.12.2 pyrefly numpydoc \
  joblib threadpoolctl compilers llvm-openmp pre-commit
```

그리고 새로 만든 conda 환경을 활성화합니다.

```console
$ conda activate sklearn-dev
```

macOS의 기본 C 컴파일러는 OpenMP를 직접 지원하지 않으므로 먼저 OpenMP 지원을 활성화해야 합니다.

macOS 명령줄 도구를 설치합니다.

```console
$ xcode-select --install
```

다음으로 [Homebrew](https://brew.sh)로 LLVM OpenMP 라이브러리를 설치합니다.

```console
$ brew install libomp
```

[Homebrew](https://brew.sh)를 사용하거나(`brew install python`) [공식 웹사이트](https://www.python.org/downloads/macos/)에서 패키지를 수동으로 설치해 최신 버전의 Python(3.12 이상)을 설치합니다.

이제 가상 환경([venv](https://docs.python.org/3/tutorial/venv.html))을 만들고 필요한 Python 패키지를 설치합니다.

```console
$ python -m venv sklearn-dev
```

```console
$ source sklearn-dev/bin/activate  # activate
```

```console
$ pip install wheel numpy scipy cython meson-python ninja \
  pytest pytest-cov ruff==0.12.2 pyrefly numpydoc \
  joblib threadpoolctl pre-commit
```

conda
pip

시스템에 맞는 [the conda-forge installer](https://conda-forge.org/download/)(Miniforge)를 내려받아 설치합니다. Conda-forge는 conda 기반의 Python 배포판과 가장 널리 쓰이는 과학 라이브러리를 제공합니다. 필요한 Python 패키지(OpenMP를 지원하는 동작하는 C/C++ 컴파일러를 위한 `compilers` 포함)가 있는 새 conda 환경을 만듭니다.

```console
$ conda create -n sklearn-dev -c conda-forge python \
  numpy scipy cython meson-python ninja \
  pytest pytest-cov ruff==0.12.2 pyrefly numpydoc \
  joblib threadpoolctl compilers pre-commit
```

그리고 새로 만든 환경을 활성화합니다.

```console
$ conda activate sklearn-dev
```

설치된 Python 버전을 확인하려면 다음을 실행합니다.

```console
$ python3 --version
```

Python 3.12 이상이 없다면 배포판의 패키지 관리자에서 `python3`를 설치하세요.

다음으로 빌드 의존성, 구체적으로는 시스템에 맞는 OpenMP 지원 C/C++ 컴파일러를 설치해야 합니다. 다음은 가장 널리 쓰이는 배포판의 명령입니다.

- 데비안 기반 배포판(예: Ubuntu)에서는 컴파일러가 `build-essential` 패키지에 포함되어 있으며, Python 헤더 파일도 필요합니다.

  ```console
  $ sudo apt-get install build-essential python3-dev
  ```
- 레드햇 기반 배포판(예: CentOS)에서는 C와 C++를 위한 `` gcc` ``와 Python 헤더 파일을 설치합니다.

  ```console
  $ sudo yum -y install gcc gcc-c++ python3-devel
  ```
- Arche Linux에서는 Python 헤더 파일이 이미 Python 설치에 포함되어 있고, `` gcc` ``에 필요한 C 및 C++ 컴파일러가 포함되어 있습니다.

  ```console
  $ sudo pacman -S gcc
  ```

이제 가상 환경([venv](https://docs.python.org/3/tutorial/venv.html))을 만들고 필요한 Python 패키지를 설치합니다.

```console
$ python -m venv sklearn-dev
```

```console
$ source sklearn-dev/bin/activate  # activate
```

```console
$ pip install wheel numpy scipy cython meson-python ninja \
  pytest pytest-cov ruff==0.12.2 pyrefly numpydoc \
  joblib threadpoolctl pre-commit
```

## 편집 가능한 버전의 scikit-learn 설치하기

`scikit-learn` 디렉터리에 있고 venv 또는 conda `sklearn-dev` 환경이 활성화되어 있는지 확인하세요. 이제 `pip`로 편집 가능한 버전의 scikit-learn을 설치할 수 있습니다.

```console
$ pip install --editable . --verbose --no-build-isolation --config-settings editable-verbose=true
```

`--config-settings` 참고 사항

`--config-settings editable-verbose=true`는 선택 사항이지만 `sklearn`을 임포트할 때 당황하지 않으려면 사용하는 것을 권장합니다. `meson-python`은 `import sklearn`을 실행할 때 `sklearn`을 다시 빌드하는 방식으로 편집 가능한 설치를 구현합니다. 권장 설정을 사용하면, 피드백 없이 기다리며 왜 이렇게 오래 걸리는지 궁금해하는 대신 이 작업이 일어날 때 메시지를 볼 수 있습니다. 덤으로, `pip install` 명령을 한 번만 실행하면 `sklearn`을 임포트할 때 `sklearn`이 자동으로 다시 빌드됩니다.

`--config-settings`는 `pip` 23.1 이상에서만 지원됩니다. `pip`를 호환되는 버전으로 업그레이드하려면 `pip install -U pip`를 실행하세요.

설치를 확인하려면 설치된 scikit-learn의 버전 번호가 `.dev0`로 끝나는지 확인합니다.

```console
$ python -c "import sklearn; sklearn.show_versions()"
```

이제 동작하는 scikit-learn 설치본과 올바르게 설정된 git 저장소가 준비되었습니다.

설치를 검증하고 자신의 기여와 관련 없는 경고와 오류를 파악하기 위해 (시간이 좀 걸리더라도) 지금 테스트를 실행해 보면 유용할 수 있습니다.

```console
$ pytest
```

테스트에 관한 자세한 내용은 [풀 리퀘스트 체크리스트](contributing.md#pr-checklist)와 [유용한 pytest 별칭과 플래그](tips.md#pytest-tips)도 참고하세요.

## pre-commit 설정하기

추가로 [pre-commit 훅](https://pre-commit.com)을 설치하세요. [개발 작업 흐름](contributing.md#development-workflow)에서 커밋할 때마다 그 전에 코드의 린팅 문제를 자동으로 검사합니다.

```console
$ pre-commit install
```
