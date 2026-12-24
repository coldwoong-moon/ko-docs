<!-- 원문: https://pandas.pydata.org/docs/development/contributing_environment.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 개발 환경 만들기

코드 변경을 테스트하려면 pandas를 소스에서 빌드해야 하며, 여기에는 C/C++ 컴파일러와 Python 환경이 필요합니다. 문서를 변경하는 경우에는 [문서에 기여하기](contributing_documentation.md#contributing-documentation)로 건너뛸 수 있지만, 개발 환경을 만들지 않으면 변경 사항을 푸시하기 전에 로컬에서 문서를 빌드할 수 없습니다. [pre-commit 훅](contributing_codebase.md#contributing-pre-commit)도 설치하기를 권장합니다.

## 1단계: C 컴파일러 설치

C 컴파일러를 설치하는 방법은 운영 체제에 따라 다릅니다

### Windows

[Build Tools for Visual Studio 2026](https://visualstudio.microsoft.com/downloads/#build-tools-for-visual-studio-2026)이 필요합니다.

참고

`cl.exe`를 가리키는 오류가 나면 설치 프로그램을 다시 열고 설치를 위해 오른쪽 창에서 선택적 구성 요소 **MSVC v142 - VS 2019 C++ x64/x86 build tools**도 선택하세요. 그래도 문제가 해결되지 않으면 대신 **MSVC v143 - VS 2022 C++ x64/x86 build tools**를 설치해 보세요. Build Tools for Visual Studio 2022는 Visual Studio Build Tools 2026으로 배포될 수도 있습니다.

또는 [vs_BuildTools.exe](https://learn.microsoft.com/en-us/visualstudio/install/use-command-line-parameters-to-install-visual-studio?source=recommendations&view=vs-2022)를 사용해 명령줄에서 필요한 구성 요소를 설치할 수 있습니다.

또는 [WSL](https://learn.microsoft.com/en-us/windows/wsl/install)을 사용하고 아래의 `Linux` 지침을 참고할 수 있습니다.

### MacOS

[conda](#contributing-conda) 기반 컴파일러를 사용하려면 `xcode-select --install`로 Developer Tools를 설치해야 합니다.

다른 컴파일러를 사용하고 싶다면 [Python 개발자 가이드](https://devguide.python.org/setup/#macos)에서 일반적인 정보를 볼 수 있습니다.

### Linux

Linux 기반 [conda](#contributing-conda) 설치에서는 conda 환경 밖에 추가 구성 요소를 설치할 필요가 없습니다. 아래 지침은 설정이 conda 환경에 기반하지 않을 때만 필요합니다.

일부 Linux 배포판에는 C 컴파일러가 미리 설치되어 있습니다. 시스템에 설치된 컴파일러(와 버전)를 알아보려면 다음을 실행하세요.

```bash
# for Debian/Ubuntu:
dpkg --list | grep compiler
# for Red Hat/RHEL/CentOS/Fedora:
yum list installed | grep -i --color compiler
```

[GCC(GNU Compiler Collection)](https://gcc.gnu.org/)는 널리 사용되는 컴파일러이며 C와 여러 다른 언어를 지원합니다. GCC가 설치된 컴파일러로 표시되면 더 필요한 것은 없습니다.

설치된 C 컴파일러가 없거나, 업그레이드하고 싶거나, 다른 Linux 배포판을 사용한다면 즐겨 쓰는 검색 엔진에서 컴파일러 설치/갱신 지침을 찾아보세요.

어려움이 있으면 이슈를 열거나 기여자 커뮤니티 [Slack](community.md#community-slack)에 연락해 알려 주세요.

## 2단계: 가상 환경 만들기

진행하기 전에 다음을 확인하세요.

- [저장소를 복제](contributing.md#contributing-forking)했는지 확인합니다
- `cd`로 방금 복제 명령으로 만든 pandas 소스 디렉터리에 들어갑니다

### 방법 1: conda 사용(권장)

- miniforge를 설치해 [conda](https://github.com/conda-forge/miniforge?tab=readme-ov-file#install)를 얻습니다
- 다음 명령으로 `pandas-dev` conda 환경을 만들고 활성화합니다.

```bash
conda env create --file environment.yml
conda activate pandas-dev
```

### 방법 2: pip 사용

적어도 pandas가 지원하는 [최소 Python 버전](../getting_started/install.md#install-version)이 필요합니다.

**virtualenv를 사용하는 Unix**/**macOS**

```bash
# Create a virtual environment
# Use an ENV_DIR of your choice. We'll use ~/virtualenvs/pandas-dev
# Any parent directories should already exist
python3 -m venv ~/virtualenvs/pandas-dev

# Activate the virtualenv
. ~/virtualenvs/pandas-dev/bin/activate

# Install the build dependencies
python -m pip install -r requirements-dev.txt
```

**pyenv를 사용하는 Unix**/**macOS**

pyenv 설정은 [문서](https://github.com/pyenv/pyenv)를 참고하세요.

```bash
# Create a virtual environment
# Use an ENV_DIR of your choice. We'll use ~/.pyenv/versions/pandas-dev
pyenv virtualenv 3.11 pandas-dev

# Activate the virtualenv
pyenv activate pandas-dev

# Now install the build dependencies in the cloned pandas repo
python -m pip install -r requirements-dev.txt
```

**Windows**

아래는 Windows의 Powershell에서 가상 환경을 설정하는 방법에 관한 짧은 개요입니다. 자세한 내용은 [공식 virtualenv 사용자 가이드](https://virtualenv.pypa.io/en/latest/how-to/usage.html#activate-a-virtual-environment)를 참고하세요.

원하는 ENV_DIR을 사용하세요. 여기서는 `~\\virtualenvs\\pandas-dev`를 사용하며, `~`는 `$env:USERPROFILE`(Powershell) 또는 `%USERPROFILE%`(cmd.exe) 환경 변수가 가리키는 폴더입니다. 상위 디렉터리는 이미 있어야 합니다.

```powershell
# Create a virtual environment
python -m venv $env:USERPROFILE\virtualenvs\pandas-dev

# Activate the virtualenv. Use activate.bat for cmd.exe
~\virtualenvs\pandas-dev\Scripts\Activate.ps1

# Install the build dependencies
python -m pip install -r requirements-dev.txt
```

## 3단계: pandas 빌드와 설치

pandas는 [PEP 517](https://peps.python.org/pep-0517/)을 통해 [Meson](https://mesonbuild.com/) 빌드 백엔드를 사용하여 C 확장을 빌드하고 라이브러리를 설치합니다.

pandas를 편집 가능 모드로 컴파일하고 설치하려면 다음을 실행하세요.

```bash
python -m pip install --verbose --editable . --no-build-isolation
```

`pip install` 명령에 추가 Meson 옵션을 전달해 설치를 조정할 수 있습니다. 유용한 옵션은 다음과 같습니다.

- `-Ceditable-verbose=true`: 다시 빌드하는 동안, 심지어 `import` 중에도 자세한 로그를 출력합니다.
- `-Cbuilddir="your builddir here"`: C 확장의 빌드 디렉터리를 다르게 지정합니다.
- `-Csetup-args="-Ddebug=true"`: C 확장을 디버그 기호와 함께 컴파일합니다.

참고

pandas를 `--editable` 모드로 설치하면 `import`할 때 pandas가 라이브러리를 자동으로 다시 빌드하며, `-Ceditable-verbose=true`도 전달했다면 빌드 로그가 표시됩니다.

이제 pandas가 가상 환경에 설치되었으며, 버전 번호는 이것이 개발 버전임을 나타내고 pandas를 빌드한 최신 Git 해시를 가리킵니다.

```ipython
In [1]: import pandas

# Your version will be structured similar, but not match, this example.
In [2]: print(pandas.__version__)
3.0.0.dev0+880.g2b9e661fbb.dirty
```

참고

버전 번호는 저장소의 최신 태그에서 가져오므로 포크에서 [저장소를 복제할 때](contributing.md#contributing-forking) 태그를 가져왔는지 확인하세요.

추가로 [테스트 모음 실행하기](contributing_codebase.md#contributing-running-tests)를 시도해 볼 수 있습니다.
