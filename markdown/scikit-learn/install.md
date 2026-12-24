<!-- 원문: https://scikit-learn.org/stable/install.html | scikit-learn 1.10.0 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# scikit-learn 설치하기

scikit-learn을 설치하는 방법은 여러 가지가 있습니다.

- [최신 공식 릴리스 설치](#install-official-release). 대부분의 사용자에게 가장 좋은 방법입니다. 안정 버전을 제공하며, 대부분의 플랫폼에서 미리 빌드된 패키지를 사용할 수 있습니다.
- 사용 중인 [운영 체제나 Python 배포판](#install-by-distribution)이 제공하는 scikit-learn 버전을 설치합니다. scikit-learn을 배포하는 운영 체제나 Python 배포판을 사용하는 사람에게는 빠른 방법입니다. 최신 릴리스 버전을 제공하지 않을 수도 있습니다.
- [야간 빌드 설치](#install-nightly-builds). 다음 릴리스에 포함될 새 기능(즉 최근 main 브랜치에 병합된 풀 리퀘스트의 기능)을 시험해 보거나, 발견한 버그가 마지막 릴리스 이후 수정되었는지 확인하는 가장 빠른 방법입니다.
- [소스에서 패키지 빌드](https://scikit-learn.org/stable/developers/development_setup.html#setup-development-environment). 프로젝트의 편집 가능한 버전을 설치할 수 있으므로 주로 프로젝트에 기여하려는 사용자에게 필요합니다.

## 최신 릴리스 설치하기

Windows
MacOS
Linux

pip
conda

64비트 버전의 Python 3를 설치합니다. 예를 들어 [공식 웹사이트](https://www.python.org/downloads/windows/)에서 받을 수 있습니다.

이제 [가상 환경(venv)](https://docs.python.org/3/tutorial/venv.html)을 만들고 scikit-learn을 설치합니다. 가상 환경은 선택 사항이지만, 다른 패키지와 충돌할 가능성을 피하기 위해 사용하기를 강력히 권장합니다.

```ps1con
PS C:\> python -m venv sklearn-env
PS C:\> sklearn-env\Scripts\activate  # activate
PS C:\> pip install -U scikit-learn
```

설치를 확인하려면 다음을 사용할 수 있습니다.

```ps1con
PS C:\> python -m pip show scikit-learn  # show scikit-learn version and location
PS C:\> python -m pip freeze             # show all installed packages in the environment
PS C:\> python -c "import sklearn; sklearn.show_versions()"
```

[conda-forge 설치 프로그램](https://conda-forge.org/download/)으로 conda를 설치합니다(관리자 권한이 필요하지 않습니다). 그런 다음 다음을 실행합니다.

```console
$ conda create -n sklearn-env -c conda-forge scikit-learn
$ conda activate sklearn-env
```

설치를 확인하려면 다음을 사용할 수 있습니다.

```console
$ conda list scikit-learn  # show scikit-learn version and location
$ conda list               # show all installed packages in the environment
$ python -c "import sklearn; sklearn.show_versions()"
```

pip
conda

[homebrew](https://brew.sh/)를 사용하거나(`brew install python`) [공식 웹사이트](https://www.python.org/downloads/macos/)의 패키지를 직접 설치해 Python 3를 설치합니다.

이제 [가상 환경(venv)](https://docs.python.org/3/tutorial/venv.html)을 만들고 scikit-learn을 설치합니다. 가상 환경은 선택 사항이지만, 다른 패키지와 충돌할 가능성을 피하기 위해 사용하기를 강력히 권장합니다.

```console
$ python -m venv sklearn-env
$ source sklearn-env/bin/activate  # activate
$ pip install -U scikit-learn
```

설치를 확인하려면 다음을 사용할 수 있습니다.

```console
$ python -m pip show scikit-learn  # show scikit-learn version and location
$ python -m pip freeze             # show all installed packages in the environment
$ python -c "import sklearn; sklearn.show_versions()"
```

[conda-forge 설치 프로그램](https://conda-forge.org/download/)으로 conda를 설치합니다(관리자 권한이 필요하지 않습니다). 그런 다음 다음을 실행합니다.

```console
$ conda create -n sklearn-env -c conda-forge scikit-learn
$ conda activate sklearn-env
```

설치를 확인하려면 다음을 사용할 수 있습니다.

```console
$ conda list scikit-learn  # show scikit-learn version and location
$ conda list               # show all installed packages in the environment
$ python -c "import sklearn; sklearn.show_versions()"
```

pip
conda

Python 3는 대부분의 Linux 배포판에 기본으로 설치되어 있습니다. 설치되어 있는지 확인하려면 다음을 실행해 보세요.

```console
$ python3 --version
$ pip3 --version
```

Python 3가 설치되어 있지 않다면 배포판의 패키지 관리자에서 `python3`와 `python3-pip`를 설치하세요.

이제 [가상 환경(venv)](https://docs.python.org/3/tutorial/venv.html)을 만들고 scikit-learn을 설치합니다. 가상 환경은 선택 사항이지만, 다른 패키지와 충돌할 가능성을 피하기 위해 사용하기를 강력히 권장합니다.

```console
$ python3 -m venv sklearn-env
$ source sklearn-env/bin/activate  # activate
$ pip3 install -U scikit-learn
```

설치를 확인하려면 다음을 사용할 수 있습니다.

```console
$ python3 -m pip show scikit-learn  # show scikit-learn version and location
$ python3 -m pip freeze             # show all installed packages in the environment
$ python3 -c "import sklearn; sklearn.show_versions()"
```

[conda-forge 설치 프로그램](https://conda-forge.org/download/)으로 conda를 설치합니다(관리자 권한이 필요하지 않습니다). 그런 다음 다음을 실행합니다.

```console
$ conda create -n sklearn-env -c conda-forge scikit-learn
$ conda activate sklearn-env
```

설치를 확인하려면 다음을 사용할 수 있습니다.

```console
$ conda list scikit-learn  # show scikit-learn version and location
$ conda list               # show all installed packages in the environment
$ python -c "import sklearn; sklearn.show_versions()"
```

pip venv나 conda 같은 격리된 환경을 사용하면, 이전에 설치한 Python 패키지와 관계없이 특정 버전의 scikit-learn과 그 의존성을 pip나 conda로 설치할 수 있습니다. 특히 Linux에서는 배포판의 패키지 관리자(apt, dnf, pacman…)가 관리하는 패키지와 함께 pip 패키지를 설치하는 것을 권장하지 않습니다.

새 터미널 세션을 시작할 때마다 Python 명령을 실행하기 전에 선택한 환경을 활성화해야 한다는 점을 항상 기억하세요.

NumPy나 SciPy를 아직 설치하지 않았다면 conda나 pip로 함께 설치할 수 있습니다. pip를 사용할 때는 *바이너리 휠*이 사용되도록 하고, NumPy와 SciPy가 소스에서 다시 컴파일되지 않도록 하세요. 특정 운영 체제와 하드웨어 구성(예: Raspberry Pi의 Linux)을 사용할 때 이런 일이 일어날 수 있습니다.

Scikit-learn의 그래프 그리기 기능(즉 `plot_`으로 시작하는 함수와 `Display`로 끝나는 클래스)에는 Matplotlib이 필요합니다. 예제에는 Matplotlib이 필요하고, 일부 예제에는 scikit-image, pandas, seaborn이 필요합니다. scikit-learn 의존성의 최소 버전과 그 용도는 아래에 나와 있습니다.

| 의존성 | 최소 버전 | 용도 |
| --- | --- | --- |
| numpy | 1.26.3 | 빌드, 설치 |
| scipy | 1.12.0 | 빌드, 설치 |
| joblib | 1.4.0 | 설치 |
| narwhals | 2.0.1 | 설치 |
| threadpoolctl | 3.5.0 | 설치 |
| cython | 3.1.2 | 빌드 |
| meson-python | 0.17.1 | 빌드 |
| matplotlib | 3.8.0 | 벤치마크, 문서, 예제, 테스트 |
| scikit-image | 0.24.0 | 문서, 예제 |
| pandas | 2.2.0 | 벤치마크, 문서, 예제, 테스트 |
| rich | 14.1.0 | 문서, 예제, 테스트 |
| seaborn | 0.13.0 | 문서, 예제 |
| memory_profiler | 0.57.0 | 벤치마크, 문서 |
| pytest | 7.1.2 | 테스트 |
| pytest-cov | 2.9.0 | 테스트 |
| ruff | 0.12.2 | 테스트 |
| pyrefly | 1.2.0 | 테스트 |
| cython-lint | 0.21.1 | 테스트 |
| sphinx-lint | 1.0.2 | 테스트 |
| codespell | 2.4.1 | 테스트 |
| pyamg | 5.1.0 | 테스트 |
| polars | 1.16.0 | 문서, 테스트 |
| pyarrow | 14.0.0 | 테스트 |
| sphinx | 7.3.7 | 문서 |
| sphinx-copybutton | 0.5.2 | 문서 |
| sphinx-gallery | 0.17.1 | 문서 |
| numpydoc | 1.2.0 | 문서, 테스트 |
| Pillow | 12.1.1 | 문서 |
| pooch | 1.8.0 | 문서, 예제, 테스트 |
| sphinxext-opengraph | 0.9.1 | 문서 |
| plotly | 5.24.0 | 문서, 예제 |
| sphinx-remove-toctrees | 1.0.0.post1 | 문서 |
| sphinx-design | 0.6.0 | 문서 |
| pydata-sphinx-theme | 0.15.3 | 문서 |
| towncrier | 24.8.0 | 문서 |
| conda-lock | 4.0.5 | 유지 관리 |

경고

Scikit-learn 0.20은 Python 2.7과 Python 3.4를 지원한 마지막 버전입니다.

Scikit-learn 0.21은 Python 3.5~3.7을 지원했습니다.

Scikit-learn 0.22는 Python 3.5~3.8을 지원했습니다.

Scikit-learn 0.23에는 Python 3.6~3.8이 필요했습니다.

Scikit-learn 0.24에는 Python 3.6~3.9가 필요했습니다.

Scikit-learn 1.0은 Python 3.7~3.10을 지원했습니다.

Scikit-learn 1.1, 1.2, 1.3은 Python 3.8~3.12를 지원했습니다.

Scikit-learn 1.4와 1.5는 Python 3.9~3.12를 지원했습니다.

Scikit-learn 1.6은 Python 3.9~3.13을 지원했습니다.

Scikit-learn 1.7은 Python 3.10~3.13을 지원했습니다.

Scikit-learn 1.8은 Python 3.11~3.14를 지원했습니다.

Scikit-learn 1.9에는 Python 3.11 이상이 필요합니다.

## scikit-learn의 서드파티 배포판

일부 서드파티 배포판은 자체 패키지 관리 시스템과 통합된 scikit-learn 버전을 제공합니다.

이런 통합에는 scikit-learn에 필요한 의존성(numpy, scipy)을 자동으로 설치하는 기능이 포함되므로 설치와 업그레이드가 훨씬 쉬워집니다.

다음은 자체 scikit-learn 버전을 제공하는 OS와 Python 배포판의 목록이며, 전부는 아닙니다.

### Alpine Linux

Alpine Linux 패키지는 [공식 저장소](https://pkgs.alpinelinux.org/packages?name=py3-scikit-learn)를 통해 Python용 `py3-scikit-learn`으로 제공됩니다. 다음 명령을 입력해 설치할 수 있습니다.

```console
$ sudo apk add py3-scikit-learn
```

### Arch Linux

Arch Linux 패키지는 [공식 저장소](https://www.archlinux.org/packages/?q=scikit-learn)를 통해 Python용 `python-scikit-learn`으로 제공됩니다. 다음 명령을 입력해 설치할 수 있습니다.

```console
$ sudo pacman -S python-scikit-learn
```

### Debian/Ubuntu

Debian/Ubuntu 패키지는 `python3-sklearn`(Python 모듈), `python3-sklearn-lib`(저수준 구현과 바인딩), `python-sklearn-doc`(문서)이라는 세 가지 패키지로 나뉘어 있습니다. scikit-learn에는 Python 3가 필요하므로 `python3-` 접두사가 붙은 패키지 이름을 사용해야 합니다. 패키지는 `apt-get`으로 설치할 수 있습니다.

```console
$ sudo apt-get install python3-sklearn python3-sklearn-lib python-sklearn-doc
```

### Fedora

Fedora 패키지는 Python 3 버전용으로 `python3-scikit-learn`이라고 하며, Fedora에서 사용할 수 있는 유일한 버전입니다. `dnf`로 설치할 수 있습니다.

```console
$ sudo dnf install python3-scikit-learn
```

### NetBSD

scikit-learn은 [pkgsrc-wip](https://pkgsrc-wip.sourceforge.net/)를 통해 사용할 수 있습니다. <https://pkgsrc.se/math/py-scikit-learn>

### Mac OSX용 MacPorts

MacPorts 패키지의 이름은 `py<XY>-scikit-learn`이며, `XY`는 Python 버전을 나타냅니다. 다음 명령을 입력해 설치할 수 있습니다.

```console
$ sudo port install py312-scikit-learn
```

### 지원되는 모든 플랫폼용 Anaconda와 Enthought Deployment Manager

[Anaconda](https://www.anaconda.com/download)와 [Enthought Deployment Manager](https://assets.enthought.com/downloads/)는 모두 Windows, Mac OSX, Linux용 과학 Python 라이브러리 모음과 함께 scikit-learn을 제공합니다.

Anaconda는 무료 배포판의 일부로 scikit-learn을 제공합니다.

### Intel Extension for Scikit-learn

Intel은 최적화된 x86_64 패키지를 유지 관리하며, PyPI(`pip` 사용)와 `main`, `conda-forge`, `intel` conda 채널에서 사용할 수 있습니다.

```console
$ conda install scikit-learn-intelex
```

이 패키지에는 많은 추정기의 Intel 최적화 버전이 들어 있습니다. 대체 구현이 없을 때는 scikit-learn 구현이 대신 사용됩니다. 이 최적화된 솔버는 oneDAL C++ 라이브러리에서 가져온 것으로, x86_64 아키텍처와 멀티코어 Intel CPU에 최적화되어 있습니다.

이 솔버는 기본적으로 활성화되어 있지 않습니다. 사용 시나리오에 관한 자세한 내용은 [scikit-learn-intelex](https://uxlfoundation.github.io/scikit-learn-intelex/latest/patching.html) 문서를 참고하세요. 직접 내보내는 예제는 다음과 같습니다.

```python
from sklearnex.neighbors import NearestNeighbors
```

표준 scikit-learn 솔버와의 호환성은 <https://github.com/intel/scikit-learn-intelex> 에 보고되는 자동화된 지속적 통합으로 scikit-learn 전체 테스트 스위트를 실행해 확인합니다. `scikit-learn-intelex`에서 문제를 발견하면 해당 프로젝트의 [이슈 트래커](https://github.com/intel/scikit-learn-intelex/issues)에 보고하세요.

### Windows용 WinPython

[WinPython](https://winpython.github.io/) 프로젝트는 scikit-learn을 추가 플러그인으로 배포합니다.

## 문제 해결

scikit-learn을 설치할 때 예상치 못한 실패가 발생하면 [이슈 트래커](https://github.com/scikit-learn/scikit-learn/issues)에 이슈를 제출할 수 있습니다. 그 전에 다음의 흔한 문제도 확인하세요.

### Windows의 파일 경로 길이 제한으로 인한 오류

Python이 사용자 홈 디렉터리 아래의 `AppData` 폴더 구조처럼 깊이 중첩된 위치에 설치되어 있으면, Windows의 기본 경로 길이 제한에 도달해 pip가 패키지를 설치하지 못할 수 있습니다. 예를 들면 다음과 같습니다:

```python
C:\Users\username>C:\Users\username\AppData\Local\Microsoft\WindowsApps\python.exe -m pip install scikit-learn
Collecting scikit-learn
...
Installing collected packages: scikit-learn
ERROR: Could not install packages due to an OSError: [Errno 2] No such file or directory: 'C:\\Users\\username\\AppData\\Local\\Packages\\PythonSoftwareFoundation.Python.3.7_qbz5n2kfra8p0\\LocalCache\\local-packages\\Python37\\site-packages\\sklearn\\datasets\\tests\\data\\openml\\292\\api-v1-json-data-list-data_name-australian-limit-2-data_version-1-status-deactivated.json.gz'
```

이 경우 `regedit` 도구를 사용해 Windows 레지스트리에서 그 제한을 해제할 수 있습니다.

1. Windows 시작 메뉴에 “regedit”을 입력해 `regedit`을 실행합니다.
2. `Computer\HKEY_LOCAL_MACHINE\SYSTEM\CurrentControlSet\Control\FileSystem` 키로 이동합니다.
3. 그 키의 `LongPathsEnabled` 프로퍼티 값을 편집해 1로 설정합니다.
4. scikit-learn을 다시 설치합니다(이전의 깨진 설치는 무시합니다).

   ```ps1con
   PS C:\> pip install --exists-action=i scikit-learn
   ```

## 야간 빌드 설치하기

scikit-learn 프로젝트의 지속적 통합 서버는 최신 Python 버전용 휠 패키지를 매일 밤 빌드하고 테스트하고 업로드합니다.

`anaconda.org`의 PyPI 레지스트리에 있는 `scientific-python-nightly-wheels` 인덱스를 사용해 scikit-learn 야간 빌드를 설치할 수 있습니다.

```console
$ pip install --pre --extra-index https://pypi.anaconda.org/scientific-python-nightly-wheels/simple scikit-learn
```

scikit-learn 야간 빌드를 설치하려면 먼저 scikit-learn을 제거해야 할 수도 있습니다.
