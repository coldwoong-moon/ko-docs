<!-- 원문: https://pip.pypa.io/en/stable/installation.html | pip 26.3.1 | 라이선스: MIT | 번역 상태: 완료 -->

# 설치

보통 다음과 같은 경우 pip은 자동으로 설치되어 있습니다.

- [가상 환경](https://packaging.python.org/en/latest/tutorials/installing-packages/#creating-and-using-virtual-environments "(pypug에서)")에서 작업하는 경우
- [python.org](https://www.python.org)에서 내려받은 Python을 사용하는 경우
- 재배포자가 [`ensurepip`](../python/library/ensurepip.md#module-ensurepip "(in Python v3.15)")을 제거하도록 수정하지 않은 Python을 사용하는 경우

## 지원되는 방법

Python 환경에 pip이 설치되어 있지 않다면, pip 유지 관리자가 직접 지원하는 설치 방법은 두 가지입니다.

- [`ensurepip`](#ensurepip)
- [`get-pip.py`](#get-pip-py)

### `ensurepip`

Python에는 Python 환경에 pip을 설치할 수 있는 [`ensurepip`](../python/library/ensurepip.md#module-ensurepip "(in Python v3.15)") 모듈[[1]](#python)이 함께 제공됩니다.

LinuxMacOSWindows

```console
$ python -m ensurepip --upgrade
```

```console
$ python -m ensurepip --upgrade
```

```doscon
C:> py -m ensurepip --upgrade
```

[`ensurepip`](../python/library/ensurepip.md#module-ensurepip "(in Python v3.15)")의 작동 방식과 사용 방법에 대한 자세한 내용은 표준 라이브러리 문서에 있습니다.

### `get-pip.py`

부트스트랩 로직을 사용하여 pip을 설치하는 Python 스크립트입니다.

- <https://bootstrap.pypa.io/get-pip.py>에서 스크립트를 내려받습니다.
- 터미널/명령 프롬프트를 열고 `get-pip.py` 파일이 있는 폴더로 `cd`한 다음 실행합니다.

  LinuxMacOSWindows

  ```console
  $ python get-pip.py
  ```

  ```console
  $ python get-pip.py
  ```

  ```doscon
  C:> py get-pip.py
  ```

이 스크립트에 대한 자세한 내용은 [pypa/get-pip](https://github.com/pypa/get-pip)의 README에서 확인할 수 있습니다.

### 독립 실행형 zip 애플리케이션

참고

zip 애플리케이션은 현재 실험적입니다. pip이 이 형태로 올바르게 실행되는지 테스트하지만, 일부 상황에서는 문제가 있을 수 있습니다. 그런 경우 버그 보고를 받겠지만, 지금은 프로덕션 환경에서 zip 애플리케이션을 사용하지 않아야 합니다.

환경에 pip을 설치하는 방법 외에도, pip은 독립 실행형 [zip 애플리케이션](https://docs.python.org/3.11/library/zipapp.html)으로 제공됩니다. <https://bootstrap.pypa.io/pip/pip.pyz>에서 내려받을 수 있습니다. 특정 pip 버전용 zip 애플리케이션도 `pip-X.Y.Z.pyz`라는 이름으로 제공됩니다.

zip 애플리케이션은 지원되는 모든 Python 버전으로 실행할 수 있습니다.

LinuxMacOSWindows

```console
$ python pip.pyz --help
```

```console
$ python pip.pyz --help
```

```doscon
C:> py pip.pyz --help
```

직접 실행하면

LinuxMacOSWindows

```console
$ chmod +x ./pip.pyz
$ ./pip.pyz
```

현재 활성 Python 인터프리터가 사용됩니다.

```console
$ chmod +x ./pip.pyz
$ ./pip.pyz
```

현재 활성 Python 인터프리터가 사용됩니다.

```doscon
C:> .\pip.pyz
```

현재 활성 Python 인터프리터가 사용됩니다.

이 방법이 작동하려면 먼저 시스템이 `.pyz` 확장자를 인식하도록 구성해야 할 수 있습니다.

## 다른 방법

Python을 설치한 방법에 따라 [Linux 패키지 관리자를 사용하는 방법](https://packaging.python.org/en/latest/guides/installing-using-linux-tools/#installing-pip-setuptools-wheel-with-linux-package-managers "(pypug에서)") 등 pip을 설치하는 다른 방법을 사용할 수도 있습니다.

이러한 방법은 pip의 재배포자가 제공하며, 재배포자가 pip의 동작을 변경하도록 수정했을 수 있습니다. 이 때문에 이 문서에 설명된 동작과 수정 후 pip의 동작이 달라져 사용자가 자주 혼란을 겪어 왔습니다.

이러한 방법으로 설치한 Python과 pip을 사용하다가 문제가 생기면 해당 제공자(예: Linux 배포판 커뮤니티, 클라우드 제공자 지원 채널 등)에 지원을 요청하는 것이 좋습니다.

## `pip` 업그레이드하기

다음을 실행하여 `pip`을 업그레이드합니다.

LinuxMacOSWindows

```console
$ python -m pip install --upgrade pip
```

```console
$ python -m pip install --upgrade pip
```

```doscon
C:> py -m pip install --upgrade pip
```

## 호환성

현재 버전의 pip은 다음에서 작동합니다.

- Windows, Linux, macOS
- CPython 3.10, 3.11, 3.12, 3.13, 3.14, 3.15와 최신 PyPy3

Pip은 위에 나열된 각 마이너 버전에 대해 Python 인터프리터의 최신 패치 버전에서 작동하는지 테스트합니다. 이전 패치 버전은 가능한 범위에서 최선을 다해 지원합니다.

다른 운영 체제와 Python 버전은 pip 유지 관리자가 지원하지 않습니다.

지원되지 않는 플랫폼의 사용자는 문제가 생기면 직접 해결해야 할 수 있다는 점을 알고 있어야 합니다. 해당 플랫폼을 지원하는 곳에서 pip을 받았다면 그곳에 pip 지원을 요청해야 합니다.

---

[[1](#id1)]

`ensurepip` 모듈은 Python 3.4에서 Python 표준 라이브러리에 추가되었습니다.
