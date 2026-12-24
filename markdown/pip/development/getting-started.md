<!-- 원문: https://pip.pypa.io/en/stable/development/getting-started.html | pip 26.3.1 | 라이선스: MIT | 번역 상태: 완료 -->

# 시작하기

pip 작업에 관심을 가져 주셔서 기쁩니다.

이 문서는 pip 작업을 위한 설정을 돕고, 개발 환경 설정에 대한 안내서이자 참고 자료 역할을 하기 위한 것입니다. 이 과정에서 문제가 생기면 이슈 트래커에 그에 관한 [이슈를 열어](https://github.com/pypa/pip/issues/new?title=Trouble+with+pip+development+environment) 주세요.

## 소스 코드 얻기

pip 작업을 하려면 먼저 pip의 소스 코드를 얻어야 합니다. 소스 코드는 [GitHub](https://github.com/pypa/pip)에 있습니다.

```console
$ git clone https://github.com/pypa/pip
$ cd pip
```

## 개발 환경

Pip는 Python으로 작성된 명령줄 애플리케이션입니다. pip를 개발하려면 컴퓨터에 [Python을 설치](https://realpython.com/installing-python/)해야 합니다.

pip를 개발하려면 [nox](https://pypi.org/project/nox)를 설치해야 합니다. 전체 개발 환경 설정은 다음과 같습니다.

Unix/macOSWindows

```shell
python -m venv .venv
source .venv/bin/activate
python -m pip install nox
```

```shell
py -m venv .venv
.venv\Scripts\activate
py -m pip install nox
```

## 소스 트리에서 pip 실행하기

개발 중에 소스 트리에서 pip 실행 파일을 실행하려면 (virtualenv 안에서) 편집 가능한 설치를 사용해 pip를 로컬에 설치하세요. 그러면 로컬 소스 트리의 pip를 평소처럼 호출할 수 있습니다(virtualenv가 활성화되어 있는지 확인하세요).

Unix/macOSWindows

```shell
python -m pip install -e .
python -m pip --version
```

```shell
py -m pip install -e .
py -m pip --version
```

## 테스트 실행하기

Pip의 테스트는 [pytest](https://pypi.org/project/pytest) 테스트 프레임워크와 [`unittest.mock`](../../python/library/unittest.mock.md#module-unittest.mock "(in Python v3.15)")을 사용해 작성되었습니다. [nox](https://pypi.org/project/nox)는 pip 테스트의 설정과 실행을 자동화하는 데 사용합니다.

테스트를 순차적으로 실행하면 끝나는 데 오래 걸릴 수 있으므로, 개발 중에 더 나은 경험을 위해 테스트를 병렬로 실행하는 것이 좋습니다.

테스트를 실행하려면 다음과 같이 합니다.

```console
$ nox -s test-3.10 -- -n auto
```

병렬화 없이 테스트를 실행하려면 다음을 실행하세요.

```console
$ nox -s test-3.10
```

위 예는 Python 3.10에 대해 테스트를 실행합니다. `3.15`, `pypy3` 같은 다른 버전도 사용할 수 있습니다.

`nox`는 주어진 추가 인수를 모두 `pytest`에 전달하도록 구성되어 있습니다. 따라서 pytest의 [풍부한 CLI](https://docs.pytest.org/en/latest/how-to/usage.html#specifying-which-tests-to-run)를 사용할 수 있습니다. 예를 들어 pytest가 제공하는 여러 방법으로 테스트를 선택할 수 있습니다.

```console
$ # Using file name
$ nox -s test-3.10 -- tests/functional/test_install.py
$ # Using markers
$ nox -s test-3.10 -- -m unit
$ # Using keywords
$ nox -s test-3.10 -- -k "install and not wheel"
```

참고

OS 배포판의 Python 버전으로 pip의 테스트를 실행할 때는 배포판이 적용했을 수 있는 패치 때문에 일부 기능 테스트가 실패할 수 있다는 점에 유의하세요. 모든 테스트를 통과하려면 다음을 고려하세요.

- [python.org](https://www.python.org/downloads/)에서 Python을 설치하거나 소스에서 컴파일하기
- 또는 [pyenv](https://github.com/pyenv/pyenv)를 사용해 소스 컴파일을 도움받기

pip의 전체 테스트 스위트를 실행하려면 지원되는 버전 관리 도구(subversion, bazaar, git, mercurial)가 설치되어 있어야 합니다. 이 VCS 중 없는 것이 있으면 해당 테스트는 자동으로 건너뛰어야 합니다. pytest에 그 테스트를 건너뛰도록 명시적으로 지시할 수도 있습니다.

```console
$ nox -s test-3.10 -- -k "not svn"
$ nox -s test-3.10 -- -k "not (svn or git)"
```

## 린터 실행하기

Pip는 코드베이스의 린트를 관리하는 데 [pre-commit](https://pypi.org/project/pre-commit)을 사용합니다. `pre-commit`은 pip의 모든 파일에 여러 검사를 수행하고, 코드베이스 안에서 일관된 코드 스타일을 따르도록 돕는 도구를 사용합니다.

로컬에서 린터를 사용하려면 다음을 실행하세요.

```console
$ nox -s lint
```

참고

린터 경고를 억제하기 위해 `# noqa` 주석을 사용하지 마세요. 가능하면 경고를 수정해야 합니다. `# noqa` 주석은 권장 스타일이 가독성에 심각한 문제를 일으키는 드문 경우를 위한 것입니다.

## 디버거에서 pip 실행하기

pip의 동작을 디버그하려면 다음과 같이 디버거에서 실행할 수 있습니다.

```console
$ python -m pdb -m pip --debug ...
```

Python 3.10에서는 대신 pip 체크아웃에서 스크립트를 실행하세요.

```console
$ python -m pdb src/pip/__main__.py --debug ...
```

`...`을 pip를 실행할 때 사용하려는 인수로 바꾸세요. 그런 다음 PDB에 `c`(“continue”) 명령을 입력해 프로세스를 실행합니다.

`--debug` 플래그는 pip의 예외 핸들러를 비활성화합니다. 이 핸들러는 보통 처리되지 않은 모든 예외를 잡습니다. 이 플래그를 사용하면 pip는 이 예외들이 주 서브루틴 밖으로 전파되게 하여 디버거가 잡을 수 있게 합니다. 이렇게 하면 PDB로 예외를 사후에(post-mortem) 디버그할 수 있습니다.

## pip 프로파일링하기

pip를 프로파일링하려면 `cProfile`을 사용하세요.

```console
$ python -m cProfile -o pip.prof -m pip install ...
```

결과를 저장하는 대신 출력하려면 `-o pip.prof`를 생략하세요.

순수 Python `profile` 모듈의 경우 결과를 저장하고 별도의 프로세스에서 살펴보세요.

```console
$ python -m profile -o pip.prof -m pip install ...
$ python -m pstats pip.prof
```

기본으로 출력되는 보고서는 설치 후에 `pstats`를 임포트하는데, 이때는 pip가 새로운 임포트를 차단합니다.

## 문서 빌드하기

Pip의 문서는 [Sphinx](https://pypi.org/project/Sphinx)를 사용해 빌드합니다. 문서는 reStructuredText로 작성되어 있습니다.

로컬에서 빌드하려면 다음을 실행하세요.

```console
$ nox -s docs
```

빌드된 문서는 `docs/build` 폴더에 있습니다.

각 풀 리퀘스트마다 문서가 다음 링크에 배포됩니다.

```text
https://pip--<PR-NUMBER>.org.readthedocs.build/en/<PR-NUMBER>
```

## 다음 단계

다음 페이지는 새로운 기여자가 기여를 시작하기 위해 다음에 어디를 볼지 아는 데 도움이 될 수 있습니다.

- 새로운 기여자를 위한 GitHub의 [처음 하기 좋은 이슈](https://github.com/pypa/pip/labels/good%20first%20issue)
- [pip의 아키텍처](https://pip.pypa.io/en/latest/development/architecture/) 심층 분석
- 이슈 트래커의 [이슈 분류](https://pip.pypa.io/en/latest/development/issue-triage/) 안내서
- Git 시작하기

  - [Hello World for Git](https://docs.github.com/en/get-started/start-your-journey/hello-world)
  - [Understanding the GitHub flow](https://docs.github.com/en/get-started/using-github/github-flow)
  - [Start using Git on the command line](https://docs.gitlab.com/topics/git/)
