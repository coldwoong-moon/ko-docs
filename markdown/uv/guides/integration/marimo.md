<!-- 원문: https://docs.astral.sh/uv/guides/integration/marimo/ | uv 0.14.0 | 라이선스: MIT 또는 Apache-2.0 | 번역 상태: 완료 -->


# marimo와 함께 uv 사용하기

[marimo](https://github.com/marimo-team/marimo)는 대화형 컴퓨팅에 전통적인 소프트웨어의 재현성과 재사용성을 결합한
오픈 소스 Python 노트북으로, Git으로 버전을 관리하고, 스크립트로 실행하고, 앱으로 공유할 수 있습니다. marimo
노트북은 순수한 Python 스크립트로 저장되므로 uv와 긴밀하게 통합할 수 있습니다.

marimo는 독립 실행형 도구, 자체 완결형 스크립트, 프로젝트, 프로젝트가 아닌 환경에서 모두 쉽게 사용할 수 있습니다.

## 독립 실행형 도구로 marimo 사용하기

marimo 노트북을 임시로 사용하려면 언제든지 다음과 같이 격리된 환경에서 marimo 서버를 시작하세요:

```console
$ uvx marimo edit
```

특정 노트북을 시작하려면 다음과 같이 합니다:

```console
$ uvx marimo edit my_notebook.py
```

## 인라인 스크립트 메타데이터와 함께 marimo 사용하기

marimo 노트북은 Python 스크립트로 저장되므로, uv의 [스크립트 지원](../scripts.md)을 통해 인라인 스크립트
메타데이터로 자체 의존성을 담을 수 있습니다. 예를 들어 노트북에 `numpy`를 의존성으로 추가하려면 다음 명령을
사용하세요:

```console
$ uv add --script my_notebook.py numpy
```

인라인 스크립트 메타데이터가 있는 노트북을 대화형으로 편집하려면 다음을 사용하세요:

```console
$ uvx marimo edit --sandbox my_notebook.py
```

marimo는 자동으로 uv를 사용하여 스크립트의 의존성을 갖춘 격리된 가상 환경에서 노트북을 시작합니다. marimo UI에서
설치한 패키지는 노트북의 스크립트 메타데이터에 자동으로 추가됩니다.

선택적으로 대화형 세션을 열지 않고 이러한 노트북을 Python 스크립트로 실행할 수 있습니다:

```console
$ uv run my_notebook.py
```

## 프로젝트에서 marimo 사용하기

[프로젝트](../../concepts/projects/index.md)에서 작업하고 있다면, 다음 명령으로 프로젝트의 가상 환경에 접근할 수
있는 marimo 노트북을 시작할 수 있습니다(marimo가 프로젝트의 의존성이라고 가정):

```console
$ uv run marimo edit my_notebook.py
```

노트북에서 추가 패키지를 사용하려면 `uv add`로 프로젝트에 추가하거나, 대신 `uv add`를 호출해 주는 marimo의 내장
패키지 설치 UI를 사용하세요.

marimo가 프로젝트의 의존성이 아니더라도 다음 명령으로 노트북을 실행할 수 있습니다:

```console
$ uv run --with marimo marimo edit my_notebook.py
```

이렇게 하면 노트북을 편집하는 동안 프로젝트의 모듈을 임포트할 수 있습니다. 하지만 이 방식으로 실행할 때 marimo의 UI로
설치한 패키지는 프로젝트에 추가되지 않으며, 다음에 marimo를 호출할 때 사라질 수 있습니다.

## 프로젝트가 아닌 환경에서 marimo 사용하기

[프로젝트](../../concepts/projects/index.md)와 연결되지 않은 가상 환경에서 marimo를 실행하려면 환경에 marimo를
직접 추가하세요:

```console
$ uv venv
$ uv pip install numpy
$ uv pip install marimo
$ uv run marimo edit
```

이제 노트북 안에서 `import numpy`가 작동하며, marimo의 UI 설치 프로그램이 `uv pip install`로 환경에 패키지를
추가해 줍니다.

## marimo 노트북을 스크립트로 실행하기

의존성을 어떻게 관리하든(인라인 스크립트 메타데이터, 프로젝트, 프로젝트가 아닌 환경), 다음과 같이 marimo 노트북을
스크립트로 실행할 수 있습니다:

```console
$ uv run my_notebook.py
```

이렇게 하면 브라우저에서 대화형 세션을 열지 않고 노트북을 Python 스크립트로 실행합니다.
