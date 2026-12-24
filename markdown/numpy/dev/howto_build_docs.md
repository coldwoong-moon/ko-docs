<!-- 원문: https://numpy.org/doc/stable/dev/howto_build_docs.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# NumPy API와 레퍼런스 문서 빌드하기

문서를 얻기만 하려는 경우 미리 빌드된 버전을 다음에서 찾을 수 있습니다.

<https://numpy.org/doc/>

여러 가지 형식으로 제공됩니다.

## 개발 환경

더 진행하기 전에, 문서는 Windows에서 기본적으로 사용할 수 없는 `make` 도구로 빌드한다는 점에 유의해야 합니다. MacOS나 Linux 사용자는 [사전 준비](#how-todoc-prerequisites)로 건너뛸 수 있습니다. Windows 사용자는 GitHub Codespaces([권장하는 개발 설정](development_environment.md#recommended-development-setup) 참고)나 [Linux용 Windows 하위 시스템(WSL)](https://learn.microsoft.com/en-us/windows/wsl/install)에 개발 환경을 설정하는 것을 권장합니다. WSL은 지속적인 로컬 설정에 좋은 선택지입니다.

## 사전 준비

NumPy 문서와 API 레퍼런스를 빌드하려면 다음이 필요합니다.

### NumPy

주요 문서의 상당 부분은 `import numpy`로 NumPy를 임포트하고 docstring을 검사해 얻으므로, 먼저 NumPy를 [빌드](development_environment.md#development-environment)하고 설치해 올바른 버전이 임포트되도록 해야 합니다. 저장소의 최신 버전을 가져올 때마다 문서를 생성하기 전에 NumPy를 다시 빌드하고 다시 설치해야 합니다. 그러면 NumPy 버전과 git 저장소 버전이 일치합니다.

예를 들어 NumPy를 임시 위치에 설치하고 PYTHONPATH 환경 변수를 적절히 설정할 수 있습니다. 또는 (예: `conda`, `virtualenv`, `venv` 모듈을 통해) Python 가상 환경을 사용한다면 새 가상 환경에 NumPy를 설치하는 것을 권장합니다.

### 의존성

[Doxygen](https://www.doxygen.nl/index.html)을 제외하고 NumPy 문서를 빌드하는 데 필요한 모든 의존성은 다음과 같이 설치할 수 있습니다:

```python
pip install -r requirements/doc_requirements.txt
```

참고

문서를 로컬에서 빌드하려면 문서 의존성의 개발 버전을 설치해야 할 수도 있습니다:

```python
pip install --pre --force-reinstall --extra-index-url \
https://pypi.anaconda.org/scientific-python-nightly-wheels/simple \
-r requirements/doc_requirements.txt
```

현재 NumPy의 API 및 레퍼런스 문서를 생성하기 위해 [Sphinx](https://www.sphinx-doc.org/)를 [Doxygen](https://www.doxygen.nl/index.html)과 함께 사용합니다. 또한 문서를 빌드하려면 [Matplotlib](https://numpy.org/doc/2.5/dev/matplotlib:index.html)과 함께 제공되는 Sphinx 확장 *plot_directive*가 필요합니다. 생성된 API 문서에서 docstring을 렌더링하는 데는 [numpydoc](https://numpydoc.readthedocs.io/en/latest/index.html)도 사용합니다. 문서의 일부에 SciPy 함수가 필요하므로 [SciPy](https://numpy.org/doc/2.5/dev/scipy:index.html)도 설치됩니다.

[Doxygen](https://www.doxygen.nl/index.html)을 설치하려면 공식 [다운로드](https://www.doxygen.nl/download.html#srcbin) 및 [설치](https://www.doxygen.nl/manual/install.html) 페이지를 확인하세요. Linux를 사용한다면 배포판의 패키지 관리자를 통해 설치할 수 있습니다.

참고

[Doxygen](https://www.doxygen.nl/index.html) 1.8.10보다 새로운 버전을 설치하세요. 그렇지 않으면 빌드하는 동안 경고가 나올 수 있습니다.

### 하위 모듈

git으로 NumPy를 받았다면 문서를 빌드하는 데 필요한 추가 부분이 들어 있는 git 서브모듈도 받으세요:

```python
git submodule update --init
```

## 안내

이제 문서를 생성할 준비가 되었으므로 다음을 입력하세요:

```python
spin docs
```

이 명령은 아직 빌드하지 않았다면 소스에서 NumPy를 빌드하고, Sphinx를 실행해 `html` 문서를 빌드합니다. 모든 것이 잘되면 `/doc` 디렉터리에 빌드된 문서가 들어 있는 `build/html` 하위 디렉터리가 생성됩니다.

<https://numpy.org/doc> 에서 html과 pdf 형식으로 배포되는 NumPy 문서도 `make dist`로 빌드합니다. <https://numpy.org/doc> 을 갱신하는 방법에 대한 자세한 내용은 [HOWTO RELEASE](https://github.com/numpy/numpy/blob/main/doc/HOWTO_RELEASE.rst)를 참고하세요.
