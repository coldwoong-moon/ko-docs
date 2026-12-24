<!-- 원문: https://pip.pypa.io/en/stable/getting-started.html | pip 26.3.1 | 라이선스: MIT | 번역 상태: 완료 -->

# 시작하기

pip을 사용하려면 시스템에 [Python을 설치](https://realpython.com/installing-python/)해야 합니다.

## 작동하는 pip이 있는지 확인하기

첫 단계로, pip이 설치된 Python이 제대로 작동하는지 확인해야 합니다. 다음 명령을 실행하고 출력이 비슷한지 확인하면 됩니다.

LinuxMacOSWindows

```console
$ python --version
Python 3.N.N
$ python -m pip --version
pip X.Y.Z from ... (python 3.N.N)
```

```console
$ python --version
Python 3.N.N
$ python -m pip --version
pip X.Y.Z from ... (python 3.N.N)
```

```doscon
C:> py --version
Python 3.N.N
C:> py -m pip --version
pip X.Y.Z from ... (python 3.N.N)
```

잘 되었다면 축하합니다! 환경에 작동하는 pip이 있습니다.

위 예시와 다른 출력이 나왔다면 [설치](installation.md) 페이지를 읽어 보세요. pip이 없는 Python 환경에 pip을 설치하는 방법을 안내합니다.

## 일반적인 작업

### 패키지 설치하기

LinuxMacOSWindows

```console
$ python -m pip install sampleproject
[...]
Successfully installed sampleproject
```

```console
$ python -m pip install sampleproject
[...]
Successfully installed sampleproject
```

```doscon
C:> py -m pip install sampleproject
[...]
Successfully installed sampleproject
```

기본적으로 pip은 Python 프로그래밍 언어용 소프트웨어 저장소인 [Python 패키지 인덱스](https://pypi.org/)에서 패키지를 가져옵니다. 이 저장소에는 누구나 패키지를 업로드할 수 있습니다.

### GitHub에서 패키지 설치하기

LinuxMacOSWindows

```console
$ python -m pip install git+https://github.com/pypa/sampleproject.git@main
[...]
Successfully installed sampleproject
```

```console
$ python -m pip install git+https://github.com/pypa/sampleproject.git@main
[...]
Successfully installed sampleproject
```

```doscon
C:> py -m pip install git+https://github.com/pypa/sampleproject.git@main
[...]
Successfully installed sampleproject
```

이 구문에 대한 자세한 내용은 [VCS 지원](topics/vcs-support.md)를 참고하세요.

### 배포 파일에서 패키지 설치하기

Pip은 배포 파일에서 직접 설치할 수도 있습니다. 배포 파일에는 두 가지 형태가 있습니다.

- [소스 배포판](https://packaging.python.org/en/latest/glossary/#term-Source-Distribution-or-sdist "(pypug에서)")(보통 “sdist”로 줄여 부름)
- [휠 배포판](https://packaging.python.org/en/latest/glossary/#term-Wheel "(pypug에서)")(보통 “wheel”로 줄여 부름)

LinuxMacOSWindows

```console
$ python -m pip install sampleproject-1.0.tar.gz
[...]
Successfully installed sampleproject
$ python -m pip install sampleproject-1.0-py3-none-any.whl
[...]
Successfully installed sampleproject
```

```console
$ python -m pip install sampleproject-1.0.tar.gz
[...]
Successfully installed sampleproject
$ python -m pip install sampleproject-1.0-py3-none-any.whl
[...]
Successfully installed sampleproject
```

```doscon
C:> py -m pip install sampleproject-1.0.tar.gz
[...]
Successfully installed sampleproject
C:> py -m pip install sampleproject-1.0-py3-none-any.whl
[...]
Successfully installed sampleproject
```

### 요구 사항 파일로 여러 패키지 설치하기

많은 Python 프로젝트는 `requirements.txt` 파일을 사용하여 프로젝트를 실행하는 데 설치해야 하는 패키지 목록을 지정합니다. 그 파일에 나열된 패키지를 설치하려면 다음을 실행합니다.

LinuxMacOSWindows

```console
$ python -m pip install -r requirements.txt
[...]
Successfully installed sampleproject
```

```console
$ python -m pip install -r requirements.txt
[...]
Successfully installed sampleproject
```

```doscon
C:> py -m pip install -r requirements.txt
[...]
Successfully installed sampleproject
```

### 패키지 업그레이드하기

LinuxMacOSWindows

```console
$ python -m pip install --upgrade sampleproject
   [...]
Successfully installed sampleproject
```

```console
$ python -m pip install --upgrade sampleproject
   [...]
Successfully installed sampleproject
```

```doscon
C:> py -m pip install --upgrade sampleproject
   [...]
Successfully installed sampleproject
```

### 패키지 제거하기

LinuxMacOSWindows

```console
$ python -m pip uninstall sampleproject
Uninstalling sampleproject:
   [...]
Proceed (Y/n)? y
Successfully uninstalled sampleproject
```

```console
$ python -m pip uninstall sampleproject
Uninstalling sampleproject:
   [...]
Proceed (Y/n)? y
Successfully uninstalled sampleproject
```

```doscon
C:> py -m pip uninstall sampleproject
Uninstalling sampleproject:
   [...]
Proceed (Y/n)? y
Successfully uninstalled sampleproject
```

## 다음 단계

가상 환경이 무엇이며 어떻게 사용하는지 알아보는 것이 좋습니다. 이 내용은 packaging.python.org의 [패키지 설치하기](https://packaging.python.org/en/latest/tutorials/installing-packages/ "(pypug에서)") 자습서에서 다룹니다.
