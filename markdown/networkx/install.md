<!-- 원문: https://networkx.org/documentation/stable/install.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 설치

NetworkX에는 Python 3.12, 3.13 또는 3.14가 필요합니다. NetworkX는 필수 의존성이 없는 순수 Python 패키지입니다. 하지만 일부 기능(예: 그래프 그리기, 스펙트럼 분석, 링크 분석 등)은 과학용 Python 스택에 의존합니다. 이러한 선택적 의존성은 `default` 선택적 의존성 그룹에 정리되어 있으며, 예를 들어 `pip install networkx[default]`로 설치할 수 있습니다. 더 자세한 정보는 전체 [과학용 Python 스택](https://scipy.org/install.html) 설치에 대한 SciPy의 안내를 확인하세요.

아래에서는 컴퓨터에 이미 Python 환경이 구성되어 있고 그 안에 `networkx`를 설치하려 한다고 가정합니다. Python에 내장된 `venv` 모듈부터 `uv`, `conda/mamba`, `pixi` 같은 도구 체인까지, 환경 설정과 관리 도구에 대한 자세한 내용은 [Scientific Python 개발 가이드](https://learn.scientific-python.org/development/tutorials/dev-environment/#development-environment)를 확인하세요.

먼저 최신 버전의 `pip`(Python 패키지 관리자)가 설치되어 있는지 확인하세요. 설치되어 있지 않다면 [Pip 문서](https://pip.pypa.io/en/stable/installation/)를 참고해 `pip`를 먼저 설치하세요.

## 릴리스된 버전 설치하기

`pip`로 `networkx`의 현재 릴리스를 설치합니다:

```python
$ pip install networkx
```

이렇게 하면 의존성 없이 NetworkX가 설치됩니다. NetworkX의 추가 기능을 활용하려면 기본 과학용 Python 의존성(예: `numpy`, `scipy`, `matplotlib`)을 설치하는 것이 좋습니다:

```python
$ pip install networkx[default]
```

새 릴리스로 업그레이드하려면 `--upgrade` 플래그를 사용하세요:

```python
$ pip install --upgrade networkx[default]
```

## 개발 버전 설치하기

시스템에 [Git](https://git-scm.com/)이 설치되어 있다면 `networkx`의 개발 버전을 설치할 수도 있습니다.

먼저 소스 코드를 `git clone`합니다:

```python
$ git clone https://github.com/networkx/networkx.git
$ cd networkx
```

그런 다음 새 개발 환경에서 다음을 실행합니다:

```python
$ pip install -e .[default]
```

`pip install -e .[default]` 명령은 적절한 위치에 링크를 만들고 명령줄 스크립트를 알맞은 위치에 설치하여, 개발 브랜치가 변경되는 대로 따라갈 수 있게 합니다.

이후 `networkx`를 업데이트하고 싶을 때는 언제든지 같은 디렉터리에서 다음을 실행하세요:

```python
$ git pull
```

## 백엔드

NetworkX는 별도로 설치하는 선택적 서드 파티 백엔드로 함수 호출을 디스패치할 수 있습니다. NetworkX 백엔드를 사용하면 NetworkX Python 코드를 바꾸지 않고도 향상된 성능과 추가 기능을 경험할 수 있습니다.

NetworkX는 의존성이 거의 또는 전혀 없는 순수 Python 구현이지만, 백엔드는 다른 언어로 작성될 수 있고 특수한 하드웨어나 OS 지원, 추가 소프트웨어 의존성, 심지어 별도의 서비스를 요구할 수도 있습니다.

설치 방법은 백엔드에 따라 다르며, 추가 정보는 [백엔드](backends.md) 절에 나열된 개별 백엔드 프로젝트 페이지에서 찾을 수 있습니다.

## 추가 패키지

다음 추가 패키지는 추가 기능을 제공합니다. 구체적인 버전 요구 사항에 대한 정보는 `requirements/` 디렉터리의 파일을 참고하세요.

- [PyGraphviz](https://pygraphviz.github.io/)는 [GraphViz](https://graphviz.org/)를 통해 그래프 그리기와 그래프 레이아웃 알고리즘을 제공합니다.
- [lxml](https://lxml.de/)은 GraphML XML 형식의 파싱 성능을 높입니다.

`networkx`와 추가 패키지를 설치하려면 다음을 실행하세요:

```python
$ pip install networkx[default,extra]
```

모든 선택적 패키지를 명시적으로 설치하려면 다음을 실행하세요:

```python
$ pip install pygraphviz lxml
```

또는 선택적 패키지(예: `pygraphviz`)를 개별적으로 설치하세요:

```python
$ pip install pygraphviz
```

## 테스트

NetworkX는 Python `pytest` 테스트 패키지를 사용합니다. pytest에 대한 자세한 내용은 pytest의 [홈페이지](https://pytest.org)에서 확인할 수 있습니다.

### 소스 배포판 테스트하기

압축을 푼 소스 디렉터리에서 다음 명령으로 전체 패키지를 테스트할 수 있습니다:

```python
pytest networkx
```

### 설치된 패키지 테스트하기

셸 명령 프롬프트에서 다음 명령으로 설치된 패키지를 테스트할 수 있습니다:

```python
pytest --pyargs networkx
```
