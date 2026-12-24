<!-- 원문: https://numpy.org/doc/stable/dev/releasing.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 버전 릴리스하기

다음 가이드에는 NumPy 릴리스를 준비하는 방법에 대한 자세한 정보가 있습니다.

## 릴리스를 준비하는 방법

이 안내는 NumPy의 바이너리 릴리스를 빌드하는 데 필요한 사항의 개요를 제공합니다.

### 현재 빌드 및 릴리스 정보

유용한 정보는 문서의 *building-from-source*와 다음 세 파일에서 찾을 수 있습니다.

- [HOWTO_RELEASE.rst](https://github.com/numpy/numpy/blob/main/doc/HOWTO_RELEASE.rst)
- [RELEASE_WALKTHROUGH.rst](https://github.com/numpy/numpy/blob/main/doc/RELEASE_WALKTHROUGH.rst)
- [BRANCH_WALKTHROUGH.rst](https://github.com/numpy/numpy/blob/main/doc/BRANCH_WALKTHROUGH.rst)

### 지원하는 플랫폼과 버전

NEP 29는 *최소한* 어떤 Python 버전을 지원하는지 설명합니다. 우리는 다른 프로젝트에 문제를 일으키지 않도록 보통 특정 Python 버전을 그 최소 기간보다 조금 더 오래 지원하기로 결정합니다. 이는 릴리스 관리자의 재량입니다.

- **macOS**

  특정 Python 버전에 대해 Python.org와 [cibuildwheel](https://cibuildwheel.readthedocs.io/en/stable/)이 지원하는 것과 같은 macOS 버전을 지원하는 것을 목표로 합니다. python.org, `python-build-standalone`(`uv`가 설치하는 것), 시스템 Python, conda-forge, Homebrew, MacPorts 등 일반적인 Python 설치 방법과 호환되는 macOS용 바이너리 휠을 빌드합니다.
- **Windows**

  Windows에서 32비트 및 64비트 휠을 빌드합니다. Windows 7, 8, 10을 지원합니다. (2025년 8월 기준) x86/x86-64용 MSVC와 arm64용 Clang-cl이라는 가장 편리한 컴파일러와 [cibuildwheel](https://cibuildwheel.readthedocs.io/en/stable/), GitHub Actions를 사용해 NumPy를 빌드합니다.

- **Linux**

  PyPI에서 x86-64 및 aarch64 플랫폼용 `manylinux`와 `musllinux` 휠을 빌드하고 제공합니다. 32비트 플랫폼용 휠은 현재 제공하지 않습니다. 수명이 다하지 않은 가장 낮은 버전을 지원하는 것을 목표로 하며, 대체로 [cibuildwheel](https://cibuildwheel.readthedocs.io/en/stable/)과 보조를 맞추어 업그레이드합니다. 자세한 내용은 [pypa/manylinux](https://github.com/pypa/manylinux)와 [이 배포판 호환성 표](https://github.com/mayeut/pep600_compliance?tab=readme-ov-file#distro-compatibility)를 참고하세요.
- **BSD / Solaris / AIX**

  PyPI에서 바이너리 휠을 제공하지 않지만, 이러한 플랫폼에서 소스로 빌드하는 것은 문제없이 동작할 것으로 예상합니다.

### 툴체인

휠을 빌드하는 데 다음 툴체인을 사용합니다.

- Linux: `manylinux`/`musllinux` Docker 이미지의 기본 컴파일러를 사용하며, 보통 비교적 최신 GCC 버전입니다.
- macOS: GitHub Actions 러너 이미지에 설치된 Apple Clang 컴파일러와 XCode 버전을 사용합니다.
- Windows: x86 및 x86-64의 경우 해당 GitHub actions 러너 이미지에 설치된 기본 MSVC 및 Visual Studio 툴체인을 사용합니다. 과거에는 SciPy용 정적 `libnpymath` 라이브러리를 통해 문제를 일으키지 않도록 더 오래된 툴체인을 사용해야 했던 적이 있습니다. 정확한 버전 번호를 확인해야 한다면 [numpy/numpy-release](https://github.com/numpy/numpy-release) 코드와 CI 로그를 살펴보세요.

소스에서 빌드하는 경우 최소 컴파일러 버전은 최상위 `meson.build` 파일에서 관리합니다.

#### OpenBLAS

대부분의 휠은 [openblas-libs](https://github.com/MacPython/openblas-libs) 저장소를 통해 제공되는 [OpenBLAS](https://github.com/OpenMathLib/OpenBLAS) 버전에 링크합니다. 공유 객체(또는 DLL)는 휠 안에 포함해 제공되며, 파일 시스템에 있을 수 있는 다른 OpenBLAS 공유 객체와 이름이 충돌하지 않도록 이름을 바꿉니다.

#### 문서 빌드하기

더 이상 `pdf` 파일을 빌드하지 않습니다. `html` 문서를 빌드하기 위한 요구 사항은 일반 개발과 다르지 않습니다. 자세한 내용은 [numpy/doc](https://github.com/numpy/doc) 저장소의 README와 `doc/RELEASE_WALKTHROUGH.rst`의 단계별 안내를 참고하세요.

#### PyPI에 업로드하기

PyPI에 릴리스를 만들고 휠과 sdist를 업로드하는 작업은 CI에서 자동화되어 있으며 [PyPI의 신뢰할 수 있는 게시](https://docs.pypi.org/trusted-publishers/)를 사용합니다. 자세한 내용은 [numpy/numpy-release](https://github.com/numpy/numpy-release) 저장소의 README와 `doc/RELEASE_WALKTHROUGH.rst`의 단계별 안내를 참고하세요.

#### 작성자/PR 목록 생성하기

스크립트가 GitHub NumPy 저장소에 접근할 수 있도록 개인 접근 토큰 <https://help.github.com/articles/creating-a-personal-access-token-for-the-command-line/>이 필요합니다. 그 토큰으로 `spin changelog`를 실행하면 작성자/PR 변경 로그 내용을 생성할 수 있습니다. `gitpython`과 `pygithub` 같은 추가 패키지가 몇 개 필요할 수 있습니다.

### 릴리스하는 항목

PyPI에는 (위에서 설명한) 여러 플랫폼용 휠과 sdist를 릴리스합니다.

GitHub Releases에는 같은 sdist(GitHub가 자동 생성하는 소스 아카이브는 완전하지 않기 때문)와 릴리스 노트, 변경 로그를 릴리스합니다.

### 릴리스 과정

#### 릴리스 일정에 합의하기

기능 릴리스의 일반적인 릴리스 일정은 릴리스 후보 두 번과 최종 릴리스입니다. 사람들이 커밋을 제때 넣을 수 있도록 먼저 메일링 리스트에서 시기를 논의하는 것이 가장 좋습니다. 날짜가 정해지면 새 `maintenance/x.y.z` 브랜치를 만들고, main 브랜치에 다음 버전의 비어 있는 새 릴리스 노트를 추가하고, 이슈 트래커의 마일스톤을 갱신합니다.

#### 사용 중단 확인하기

[릴리스 브랜치를 만들기](#branching) 전에, 제거해야 할 모든 사용 중단된 코드가 실제로 제거되었는지, 그리고 모든 새 사용 중단이 코드가 제거될 버전을 docstring이나 사용 중단 경고에 밝히고 있는지 확인해야 합니다.

#### C API 버전 번호 확인하기

C API 버전은 세 곳에서 추적해야 합니다.

- numpy/_core/meson.build
- numpy/_core/code_generators/cversions.txt
- numpy/_core/include/numpy/numpyconfig.h

이 과정에는 세 단계가 있습니다.

1. API가 변경되었다면 numpy/core/meson.build의 C_API_VERSION을 증가시킵니다. 현재 API로 컴파일한 모든 코드가 마지막으로 릴리스된 NumPy 버전과 하위 호환되는 경우에만 API가 변경되지 않은 것입니다. C 구조체에 대한 변경이나 공개 인터페이스에 대한 추가는 새 API를 하위 호환되지 않게 만듭니다.
2. 첫 번째 단계의 C_API_VERSION이 변경되었거나 API의 해시가 변경되었다면 cversions.txt 파일을 갱신해야 합니다. 해시를 확인하려면 numpy/_core/cversions.py 스크립트를 실행하고 출력되는 API 해시를 기록하세요. 그 해시가 numpy/_core/code_generators/cversions.txt의 마지막 해시와 일치하지 않으면 해시가 변경된 것입니다. 적절한 C_API_VERSION과 해시를 모두 사용해 cversions.txt에 새 항목을 추가하세요. API 버전은 변경되지 않았지만 해시가 다르다면 그 API 버전의 이전 항목을 주석 처리해야 합니다. 예를 들어 NumPy 1.9에서는 어노테이션이 추가되어 해시가 바뀌었지만 API는 1.8과 같았습니다. 해시는 API 변경을 확인하는 역할을 하지만 결정적인 것은 아닙니다.

   1단계와 2단계를 올바르게 수행했다면 릴리스를 컴파일할 때 “API mismatch detect at the beginning of the build” 경고가 나오지 않아야 합니다.
3. numpy/_core/include/numpy/numpyconfig.h에는 새 NPY_X_Y_API_VERSION 매크로가 필요하며, 여기서 X와 Y는 릴리스의 메이저 및 마이너 버전 번호입니다. 그 매크로에 부여하는 값은 포함 파일의 함수나 매크로 중 일부가 사용 중단된 경우에만 이전 버전보다 증가시키면 됩니다.

numpy/_core/meson.build의 C ABI 버전 번호는 메이저 릴리스에서만 갱신해야 합니다.

#### 릴리스 노트 확인하기

[towncrier](https://pypi.org/project/towncrier/)를 사용해 릴리스 노트를 빌드하고 변경을 커밋하세요. 그러면 `doc/release/upcoming_changes`의 모든 조각이 제거되고 `doc/release/<version>-note.rst`가 추가됩니다:

```python
towncrier build --version "<version>"
git commit -m"Create release note"
```

릴리스 노트가 최신 상태인지 확인하세요.

릴리스 노트에 Highlights 절을 갱신하세요. 다음 중 일부를 언급하세요.

- 주요 새 기능
- 사용 중단된 기능과 제거된 기능
- 지원하는 Python 버전
- SciPy의 경우 지원하는 NumPy 버전
- 가까운 미래에 대한 전망

## 단계별 안내

이 문서는 Linux에서 NumPy 2.4.0을 릴리스하는 과정을 단계별로 설명하며, 이는 [numpy/numpy-release](https://github.com/numpy/numpy-release) 저장소를 사용하는 첫 번째 기능 릴리스입니다.

명령을 명령줄에 복사할 수 있지만 2.4.0을 올바른 버전으로 꼭 바꾸세요. 이 문서는 [일반 릴리스 가이드](#prepare-release)와 함께 읽어야 합니다.

### 시설 준비

릴리스를 만들기 시작하기 전에 `requirements/*_requirements.txt` 파일을 사용해 필요한 소프트웨어가 있는지 확인하세요. 대부분의 소프트웨어는 pip로 설치할 수 있지만, 일부는 apt-get, dnf 또는 시스템이 소프트웨어 설치에 사용하는 도구가 필요합니다. 문서를 푸시하려면 GitHub 개인 접근 토큰(PAT)도 필요합니다. 작업을 간소화하는 방법이 몇 가지 있습니다.

- GitHub 개인 접근 토큰을 저장하는 데 키링을 사용하도록 Git을 설정할 수 있습니다. 자세한 내용은 온라인에서 검색하세요.

### 릴리스 이전

#### Python 버전 추가/제거하기

Python 버전을 추가하거나 제거할 때는 `pyproject.toml`의 최소 버전을 변경하는 것 외에 여러 설정 및 CI 파일을 편집해야 합니다. 이러한 변경은 main에 대한 일반 PR로 하고 필요하면 백포트하세요. 현재 우리는 첫 Python RC가 나온 뒤 manylinux와 cibuildwheel이 그 새 Python 버전을 지원하게 되면 새 Python 버전용 휠을 릴리스합니다.

#### 풀 리퀘스트 백포트하기

이 릴리스 대상으로 표시된 변경은 maintenance/2.4.x 브랜치에 백포트해야 합니다.

#### 2.4.0 마일스톤 갱신하기

2.4.0 마일스톤이 있는 이슈/PR을 살펴보고 나중 버전으로 미루거나 마일스톤을 제거하세요. 마일스톤을 추가해야 할 수도 있습니다.

#### numpy-release 저장소 확인하기

확인할 사항은 `.github/workflows/wheels.yml`의 `cibuildwheel` 버전과 `openblas_requirements.txt`의 `openblas` 버전입니다.

### 릴리스 PR 만들기

릴리스 PR을 위해 보통 네 가지 문서를 갱신하거나 만들어야 합니다.

- 변경 로그
- 릴리스 노트
- `.mailmap` 파일
- `pyproject.toml` 파일

이러한 변경은 유지 관리 브랜치에 대한 일반 PR로 해야 합니다. 다른 작고 잡다한 수정이 이 PR의 일부가 될 수 있습니다. 커밋 메시지는 다음과 같을 수 있습니다:

```python
REL: Prepare for the NumPy 2.4.0 release

- Create 2.4.0-changelog.rst.
- Update 2.4.0-notes.rst.
- Update .mailmap.
- Update pyproject.toml
```

#### 릴리스 버전 설정하기

`pyproject.toml` 파일을 확인해 릴리스 버전을 설정하고 필요하면 분류자(classifier)를 갱신하세요:

```python
$ gvim pyproject.toml
```

#### `doc/source/release.rst` 파일 확인하기

릴리스 노트의 항목이 `release.rst` 파일에 있는지 확인하세요:

```python
$ gvim doc/source/release.rst
```

#### 변경 로그 생성하기

변경 로그는 변경 로그 도구(`spin changelog`)로 생성합니다. 이 도구는 병합된 풀 리퀘스트를 수집해 릴리스에 바로 쓸 수 있는 변경 로그 형식으로 만듭니다:

```python
$ spin changelog $GITHUB v2.3.0..maintenance/2.4.x > doc/changelog/2.4.0-changelog.rst
```

여기서 `GITHUB`에는 GitHub 접근 토큰이 들어 있습니다. 텍스트에 표준이 아닌 기여자 이름이 있는지 확인해야 합니다. PR 제목에 있을 수 있는 링크는 Markdown으로 잘 변환되지 않으므로 제거하고 고정폭 텍스트로 바꾸는 것도 좋습니다. 표준이 아닌 기여자 이름은 `.mailmap` 파일을 갱신해 고쳐야 하는데, 이는 많은 작업이 필요합니다. 이 시점에 이르기 전에 여러 번 시험 실행하고, 필요한 정보를 얻기 위해 GitHub 이슈로 해당 기여자에게 알리는 것이 가장 좋습니다.

#### 릴리스 노트 마무리하기

`doc/release/upcoming_changes/`에 릴리스 노트 조각이 있다면 `spin notes`를 실행하세요. 그러면 조각이 `doc/source/release/notes-towncrier.rst` 파일에 통합되고 조각은 삭제됩니다:

```python
$ spin notes
$ gvim doc/source/release/notes-towncrier.rst doc/source/release/2.4.0-notes.rst
```

`notes-towncrier`의 내용을 릴리스 노트에 통합한 뒤에는 `.. include:: notes-towncrier.rst` 지시문을 제거할 수 있습니다. 노트는 항상 약간의 손질이 필요하며, 소개를 작성하고 중요한 변경을 강조해야 합니다. 패치 릴리스에서는 변경 로그 텍스트를 덧붙일 수도 있지만, 첫 릴리스에서는 너무 길기 때문에 덧붙이지 않습니다. 어떻게 하는지는 이전 릴리스 노트를 확인하세요.

#### 휠 빌드 테스트하기

릴리스 PR이 병합되면 브라우저에서 `numpy-release` 저장소로 이동해 `actions`의 `Run workflow` 버튼으로 `maintenance/2.4.x` 브랜치에서 작업 흐름을 수동으로 실행하세요. *environment* 드롭다운에서 업로드 대상이 `none`인지 확인하세요. 휠을 빌드하는 데 약 1시간이 걸리지만 때때로 GitHub가 매우 느립니다. 일부 휠 빌드가 관련 없는 이유로 실패하면 GitHub Actions UI에서 평소처럼 `re-run failed`로 다시 실행할 수 있습니다. 휠이 빌드되면 결과를 검토해 아티팩트 수가 올바른지, 휠 이름이 예상과 같은지 등을 확인하세요. 모든 것이 좋아 보이면 릴리스를 진행하세요.

### 릴리스 단계별 안내

아래의 코드 조각에서 `upstream`은 GitHub의 루트 저장소를, `origin`은 개인 GitHub 저장소에 있는 그 포크를 가리킵니다. 저장소를 포크하지 않고 로컬에 복제하기만 했다면 조정이 필요할 수 있습니다. `upstream`이 아직 없다면 `.git/config`를 편집해 추가할 수도 있습니다.

#### 1. 릴리스 커밋에 태그 달기

릴리스용 브랜치를 체크아웃하고, 최신 상태인지 확인하고, 저장소를 정리하세요:

```python
$ git checkout maintenance/2.4.x
$ git pull upstream maintenance/2.4.x
$ git submodule update
$ git clean -xdfq
```

정상인지 확인합니다:

```python
$ python3 -m spin test -m full
```

릴리스에 태그를 달고 태그를 푸시하세요. numpy 저장소에 대한 쓰기 권한이 필요합니다:

```python
$ git tag -a -s v2.4.0 -m"NumPy 2.4.0 release"
$ git push upstream v2.4.0
```

오류 때문에 태그를 삭제해야 한다면 다음을 실행합니다:

```python
$ git tag -d v2.4.0
$ git push --delete upstream v2.4.0
```

#### 2. 휠과 sdist 빌드하기

브라우저에서 `numpy-release` 저장소로 이동해 `actions`의 `Run workflow` 버튼으로 `maintenance/2.4.x` 브랜치에서 작업 흐름을 수동으로 실행하세요. *environment* 드롭다운에서 업로드 대상이 `pypi`인지 확인하세요. 휠을 빌드하는 데 약 1시간이 걸리지만 때때로 GitHub가 매우 느립니다. 일부 휠 빌드가 관련 없는 이유로 실패하면 GitHub Actions UI에서 평소처럼 `re-run failed`로 다시 실행할 수 있습니다. 휠이 빌드되면 결과를 검토해 아티팩트 수가 올바른지, 휠 이름이 예상과 같은지 등을 확인하세요. 모든 것이 좋아 보이면 업로드를 실행하세요.

#### 3. GitHub Releases에 파일 업로드하기

<https://github.com/numpy/numpy/releases>로 이동하면 `v2.4.0` 태그가 있을 것입니다. 그 태그를 클릭하고 편집 버튼을 누른 다음 제목을 “v2.4.0 (<date>)”로 갱신하세요. 파일을 추가하는 방법은 편집 가능한 텍스트 창을 사용하는 것과 바이너리로 업로드하는 것 두 가지입니다. 텍스트 창에는 markdown이 필요하므로 릴리스 노트를 rst에서 md로 변환하세요:

```python
$ python tools/write_release.py 2.4.0
```

그러면 편집할 수 있는 `release/README.md` 파일이 만들어집니다. 결과가 올바르게 보이는지 확인하세요. 고쳐야 할 수 있는 것은 줄바꿈을 풀어야 하는 줄과 고정폭 텍스트로 바꿔야 하는 링크입니다. 그런 다음 내용을 클립보드에 복사해 텍스트 창에 붙여 넣으세요. 제대로 보이게 하려면 여러 번 시도해야 할 수 있습니다. 그런 다음 아래와 같이 합니다.

- PyPI에서 sdist(`numpy-2.4.0.tar.gz`)를 내려받아 GitHub에 바이너리 파일로 업로드하세요. pip로는 이 작업을 할 수 없습니다.
- `release/README.rst`를 바이너리 파일로 업로드하세요.
- `doc/changelog/2.4.0-changelog.rst`를 바이너리 파일로 업로드하세요.
- 사전 릴리스라면 pre-release 버튼을 체크하세요.
- 하단의 `Publish release` 버튼을 누르세요.

참고

업로드한 파일 3개가 모두 있고 릴리스 텍스트가 완전한지 확인하세요. 릴리스는 변경할 수 없도록 설정되어 있으므로 실수를 더 이상 (쉽게) 고칠 수 없습니다.

#### 4. numpy.org에 문서 업로드하기(사전 릴리스에서는 건너뛰기)

참고

갱신을 푸시하려면 GitHub 개인 접근 토큰이 필요합니다.

이 단계는 최종 릴리스에만 필요하며 사전 릴리스와 대부분의 패치 릴리스에서는 건너뛸 수 있습니다. `make merge-doc`은 `numpy/doc` 저장소를 `doc/build/merge`로 복제하고 새 문서로 갱신합니다:

```python
$ git clean -xdfq
$ git co v2.4.0
$ rm -rf doc/build  # want version to be current
$ python -m spin docs merge-doc --build
$ pushd doc/build/merge
```

새 릴리스 계열이라면 `doc/build/merge/index.html` 첫 페이지의 “insert here” 주석 바로 뒤에 새 절을 추가해야 합니다:

```python
$ gvim index.html +/'insert here'
```

또한 version-switcher json 파일을 갱신해 새 릴리스를 추가하고 `(stable)`과 `preferred`로 표시된 버전을 갱신하세요:

```python
$ gvim _static/versions.json
```

그런 다음 `update.py`를 실행해 `_static`의 버전을 갱신하세요:

```python
$ python3 update.py
```

링크가 동작하는지 확인하기 위해 브라우저에서 새 문서를 “시험 실행”할 수 있습니다. 다만 버전 드롭다운은 `numpy.org`에서 정보를 가져오므로 바뀌지 않습니다:

```python
$ firefox index.html  # or google-chrome, etc.
```

stable 링크를 갱신하고 업데이트하세요:

```python
$ ln -sfn 2.4 stable
$ ls -l  # check the link
```

모든 것이 만족스러워 보이면 변경을 갱신, 커밋, 업로드하세요:

```python
$ git commit -a -m"Add documentation for v2.4.0"
$ git push git@github.com:numpy/doc
$ popd
```

#### 5. 유지 관리 브랜치를 개발 상태로 재설정하기(사전 릴리스에서는 건너뛰기)

다음 릴리스의 릴리스 노트를 만들고 편집해 버전을 설정하세요. 이 노트는 뼈대이며 내용이 거의 없습니다:

```python
$ git checkout -b begin-2.4.1 maintenance/2.4.x
$ cp doc/source/release/template.rst doc/source/release/2.4.1-notes.rst
$ gvim doc/source/release/2.4.1-notes.rst
$ git add doc/source/release/2.4.1-notes.rst
```

새 릴리스 노트에 대한 링크를 추가하세요:

```python
$ gvim doc/source/release.rst
```

`pyproject.toml`의 `version`을 갱신하세요:

```python
$ gvim pyproject.toml
```

결과를 커밋하고, 커밋 메시지를 편집하고, 커밋에 포함된 파일을 적고, `[skip cirrus] [skip actions]` 줄을 추가한 다음 푸시하세요:

```python
$ git commit -a -m"MAINT: Prepare 2.4.x for further development"
$ git rebase -i HEAD^
$ git push origin HEAD
```

GitHub로 이동해 PR을 만드세요. 곧 병합되어야 합니다.

#### 6. numpy.org에 릴리스 공지하기(사전 릴리스에서는 건너뛰기)

<https://github.com/numpy/numpy.org>를 포크했다고 가정합니다:

```python
$ cd ../numpy.org
$ git checkout main
$ git pull upstream main
$ git checkout -b announce-numpy-2.4.0
$ gvim content/en/news.md
```

- 모든 릴리스에서 페이지 하단으로 이동해 한 줄 링크를 추가하세요. 이전 링크를 예로 참고하세요.
- 주기의 `*.0` 릴리스인 경우 다음과 같이 합니다.

  - 상단에 새 기능에 대한 짧은 설명이 담긴 새 절을 추가하고 뉴스 링크가 그 절을 가리키게 하세요.
  - news.md 상단의 newsHeader와 date 필드를 편집하세요.
  - content/en/config.yaml 14행의 buttonText도 편집하세요.

커밋하고 푸시하세요:

```python
$ git commit -a -m"announce the NumPy 2.4.0 release"
$ git push origin HEAD
```

GitHub로 이동해 PR을 만드세요.

#### 7. 메일링 리스트에 공지하기

릴리스는 numpy-discussion 및 python-announce-list 메일링 리스트에 공지해야 합니다. 기본 템플릿은 이전 공지를 참고하세요. 기여자 및 PR 목록은 위에서 릴리스 노트용으로 생성한 것과 같습니다. 여러 리스트에 함께 게시한다면, 답장이 python-announce-list로 가지 않도록 그 리스트를 BCC로 지정하세요.

#### 8. 릴리스 후 main 갱신하기(사전 릴리스에서는 건너뛰기)

main을 체크아웃하고 문서 변경을 포워드 포트하세요. 절차가 바뀌거나 개선되었다면 이 안내도 갱신하는 것이 좋습니다:

```python
$ git checkout -b post-2.4.0-release-update main
$ git checkout maintenance/2.4.x doc/source/release/2.4.0-notes.rst
$ git checkout maintenance/2.4.x doc/changelog/2.4.0-changelog.rst
$ git checkout maintenance/2.4.x .mailmap  # only if updated for release.
$ gvim doc/source/release.rst  # Add link to new notes
$ git status  # check status before commit
$ git commit -a -m"MAINT: Update main after 2.4.0 release."
$ git push origin HEAD
```

GitHub로 이동해 PR을 만드세요.

## 브랜치 만들기 단계별 안내

이 가이드에는 Linux에서 NumPy 2.3.x 브랜치를 만드는 과정의 단계별 안내가 있습니다. 명령을 명령줄에 복사할 수 있지만 2.3과 2.4를 올바른 버전으로 꼭 바꾸세요. 브랜치를 만들기 전에 `.mailmap`을 가능한 한 최신 상태로 만드는 것이 좋으며, 이는 몇 주가 걸릴 수 있습니다.

이 문서는 [일반 릴리스 가이드](#prepare-release)와 함께 읽어야 합니다.

### 브랜치 만들기

#### 브랜치 생성하기

이 작업은 새 유지 관리 브랜치를 시작할 때만 필요합니다. main 브랜치에서 새 개발 주기의 시작에는 주석이 달린 태그를 달아야 합니다. 다음과 같이 합니다:

```python
$ git checkout main
$ git pull upstream main
$ git commit --allow-empty -m'REL: Begin NumPy 2.4.0 development'
$ git push upstream HEAD
```

새 PR이 병합되어 푸시가 실패하면 다음을 실행하세요:

```python
$ git pull --rebase upstream
```

그리고 푸시를 반복하세요. 푸시가 성공하면 태그를 다세요:

```python
$ git tag -a -s v2.4.0.dev0 -m'Begin NumPy 2.4.0 development'
$ git push upstream v2.4.0.dev0
```

그런 다음 새 브랜치를 만들고 푸시하세요:

```python
$ git branch maintenance/2.3.x HEAD^
$ git push upstream maintenance/2.3.x
```

#### main 브랜치의 추가 개발 준비하기

추가 개발을 위해 `main`을 준비하는 PR 브랜치를 만드세요:

```python
$ git checkout -b 'prepare-main-for-2.4.0-development' v2.4.0.dev0
```

릴리스 노트 조각을 삭제하세요:

```python
$ git rm doc/release/upcoming_changes/[0-9]*.*.rst
```

새 릴리스 노트 뼈대를 만들고 색인에 추가하세요:

```python
$ cp doc/source/release/template.rst doc/source/release/2.4.0-notes.rst
$ gvim doc/source/release/2.4.0-notes.rst  # put the correct version
$ git add doc/source/release/2.4.0-notes.rst
$ gvim doc/source/release.rst  # add new notes to notes index
$ git add doc/source/release.rst
```

`cversions.txt`를 갱신해 현재 릴리스를 추가하세요. 이 이른 시점에는 걱정할 새 해시가 없을 것이므로 이전 관행을 따라 주석만 추가하세요:

```python
$ gvim numpy/_core/code_generators/cversions.txt
$ git add numpy/_core/code_generators/cversions.txt
```

작업을 확인하고, 커밋하고, 푸시하세요:

```python
$ git status  # check work
$ git commit -m'REL: Prepare main for NumPy 2.4.0 development'
$ git push origin HEAD
```

이제 풀 리퀘스트를 만드세요.
