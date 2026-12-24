<!-- 원문: https://pip.pypa.io/en/stable/topics/python-option.html | pip 26.3.1 | 라이선스: MIT | 번역 상태: 완료 -->

# 다른 Python 인터프리터 관리하기

버전 22.3에 추가.

가끔 pip이 설치된 Python이 아닌 다른 Python 설치를 pip으로 관리하고 싶을 수 있습니다. 이 경우 `--python` 옵션을 사용하여 관리할 인터프리터를 지정할 수 있습니다. 이 옵션은 다음 두 값 중 하나를 받을 수 있습니다.

1. Python 실행 파일의 경로
2. 가상 환경의 경로

두 경우 모두 pip은 해당 Python 환경에서 호출된 것과 똑같이 실행됩니다.

이 옵션이 유용한 한 가지 예는 pip이 설치되지 않은 가상 환경을 관리하는 것입니다.

LinuxMacOSWindows

```console
$ python -m venv .venv --without-pip
$ python -m pip --python .venv install SomePackage
[...]
Successfully installed SomePackage
```

```console
$ python -m venv .venv --without-pip
$ python -m pip --python .venv install SomePackage
[...]
Successfully installed SomePackage
```

```doscon
C:> py -m venv .venv --without-pip
C:> py -m pip --python .venv install SomePackage
[...]
Successfully installed SomePackage
```

명시적으로 지정하고 싶다면 `--python .venv/bin/python`(또는 Windows에서는 `--python .venv\Scripts\python.exe`)을 사용할 수도 있지만, 가상 환경 이름이 더 짧고 똑같이 작동합니다.
